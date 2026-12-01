import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

// Dublê fiel de expo-sqlite apoiado em SQLite real em memória (node:sqlite)
const sqliteMem = new DatabaseSync(':memory:');
let openCalls = 0;

await mock.module('expo-sqlite', {
  namedExports: {
    async openDatabaseAsync(name) {
      openCalls += 1;
      assert.equal(name, 'acervo_discos.db');
      return {
        async execAsync(sql) {
          sqliteMem.exec(sql);
        },
        async runAsync(sql, params = []) {
          const stmt = sqliteMem.prepare(sql);
          return stmt.run(...params);
        },
        async getAllAsync(sql, params = []) {
          const stmt = sqliteMem.prepare(sql);
          return stmt.all(...params);
        },
      };
    },
  },
});

const {
  inicializarBanco,
  salvarFavorito,
  listarFavoritos,
  verificarFavorito,
  removerFavorito,
  desserializarDetalhes,
} = await import('../src/database/favoritosDb.js');

test('inicializarBanco garante instância única em chamadas concorrentes e cria schema correto', async () => {
  const [db1, db2, db3] = await Promise.all([
    inicializarBanco(),
    inicializarBanco(),
    inicializarBanco(),
  ]);

  assert.equal(db1, db2);
  assert.equal(db2, db3);
  assert.equal(openCalls, 1, 'openDatabaseAsync deve ser chamado apenas uma vez');

  const colunas = sqliteMem.prepare('PRAGMA table_info(favoritos);').all();
  const mapaColunas = Object.fromEntries(colunas.map((c) => [c.name, c]));

  assert.equal(mapaColunas.id.pk, 1);
  assert.equal(mapaColunas.codigo_api.type, 'TEXT');
  assert.equal(mapaColunas.titulo.notnull, 1);
  assert.ok(mapaColunas.imagem);
  assert.ok(mapaColunas.artista);
  assert.ok(mapaColunas.formato);
  assert.ok(mapaColunas.ano);
  assert.ok(mapaColunas.detalhes);

  const indices = sqliteMem.prepare('PRAGMA index_list(favoritos);').all();
  assert.ok(indices.some((idx) => idx.unique === 1), 'codigo_api deve possuir restrição UNIQUE');
});

test('salvarFavorito valida campos obrigatórios, persiste e evita duplicidade de codigo_api', async () => {
  await assert.rejects(() => salvarFavorito(null), /Dados inválidos/);
  await assert.rejects(() => salvarFavorito({ codigo_api: 'abc' }), /Dados inválidos/);
  await assert.rejects(() => salvarFavorito({ titulo: 'Sem código' }), /Dados inválidos/);

  const detalhes1 = {
    seloOuColecao: 'Elenco',
    descricao: 'Clássico da Bossa Nova',
    faixas: [{ nome: 'Garota de Ipanema', duracao: '3:15', arquivo: '01.mp3' }],
  };

  await salvarFavorito({
    codigo_api: 'lp_001',
    titulo: 'Getz/Gilberto',
    imagem: 'https://archive.org/services/img/lp_001',
    artista: 'Stan Getz & João Gilberto',
    formato: 'LP',
    ano: '1964',
    detalhes: detalhes1,
  });

  await salvarFavorito({
    codigo_api: '78_002',
    titulo: 'Carinhoso',
    artista: 'Pixinguinha',
    formato: '78rpm',
    ano: '1928',
  });

  // Atualizar lp_001 sem passar detalhes deve preservar detalhes existentes via COALESCE
  await salvarFavorito({
    codigo_api: 'lp_001',
    titulo: 'Getz/Gilberto (Remaster)',
    artista: 'Stan Getz & João Gilberto',
    formato: 'LP',
    ano: '1964',
  });

  const lista = await listarFavoritos();
  assert.equal(lista.length, 2, 'Não deve duplicar codigo_api');
  // Ordem decrescente de id: 78_002 primeiro, lp_001 segundo
  assert.equal(lista[0].codigo_api, '78_002');
  assert.equal(lista[1].codigo_api, 'lp_001');
  assert.equal(lista[1].titulo, 'Getz/Gilberto (Remaster)');
  assert.deepEqual(lista[1].detalhesObj, detalhes1);
});

test('verificarFavorito e removerFavorito funcionam corretamente', async () => {
  assert.equal(await verificarFavorito(''), false);
  assert.equal(await verificarFavorito('lp_001'), true);
  assert.equal(await verificarFavorito('nao_existe'), false);

  await removerFavorito('');
  await removerFavorito('lp_001');

  assert.equal(await verificarFavorito('lp_001'), false);
  const lista = await listarFavoritos();
  assert.equal(lista.length, 1);
  assert.equal(lista[0].codigo_api, '78_002');
});

test('desserializarDetalhes lida com JSON válido, inválido, objeto e nulo', () => {
  assert.deepEqual(desserializarDetalhes('{"a":1}'), { a: 1 });
  assert.deepEqual(desserializarDetalhes({ a: 2 }), { a: 2 });
  assert.equal(desserializarDetalhes('json-quebrado{'), null);
  assert.equal(desserializarDetalhes(null), null);
});
