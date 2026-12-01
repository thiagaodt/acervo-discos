import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORMATOS,
  buscarDetalhesDisco,
  buscarDiscos,
  buscarDiscosPaginado,
  classificarFormato,
  extrairAno,
  extrairFaixas,
  limparHtml,
  montarUrlBusca,
  montarUrlBuscaDeezer,
  normalizarItemBusca,
  normalizarItemDeezer,
  normalizarTexto,
  obterUrlCapa,
  sanitizarTermoBusca,
} from '../src/services/archiveApi.js';

test('sanitizarTermoBusca remove caracteres especiais Lucene e espaços extras', () => {
  assert.equal(sanitizarTermoBusca('  "Miles (Davis)"  +jazz -blues:1959* ? \\ ~ ^ ! \' '), 'Miles Davis jazz blues 1959');
  assert.equal(sanitizarTermoBusca('   '), '');
  assert.equal(sanitizarTermoBusca(null), '');
  assert.equal(sanitizarTermoBusca(123), '');
});

test('montarUrlBusca monta query correta para Todos, LP e 78rpm com e sem termo', () => {
  const urlTodos = new URL(montarUrlBusca({ formato: FORMATOS.TODOS }));
  assert.equal(urlTodos.searchParams.get('output'), 'json');
  assert.equal(urlTodos.searchParams.get('rows'), '25');
  assert.equal(urlTodos.searchParams.get('page'), '1');
  assert.match(urlTodos.searchParams.get('q'), /collection:georgeblood/);
  assert.match(urlTodos.searchParams.get('q'), /subject:LP OR subject:Vinyl/);

  const urlTodosBusca = new URL(montarUrlBusca({ termo: 'tiao carreiro', formato: FORMATOS.TODOS }));
  assert.equal(urlTodosBusca.searchParams.get('q'), '(tiao carreiro) AND (mediatype:audio)');

  const urlLP = new URL(montarUrlBusca({ termo: '  "Tom Jobim"  ', formato: FORMATOS.LP, pagina: 2, linhas: 10 }));
  assert.equal(urlLP.searchParams.get('rows'), '10');
  assert.equal(urlLP.searchParams.get('page'), '2');
  assert.match(urlLP.searchParams.get('q'), /^\(Tom Jobim\) AND \(\(subject:LP/);

  const url78 = new URL(montarUrlBusca({ termo: 'caruso: (1910)', formato: FORMATOS.RPM_78 }));
  assert.match(url78.searchParams.get('q'), /^\(caruso 1910\) AND \(\(collection:georgeblood/);

  const urlDeezer = new URL(montarUrlBuscaDeezer({ termo: 'ze carreiro', pagina: 2, linhas: 25 }));
  assert.equal(urlDeezer.searchParams.get('q'), 'ze carreiro');
  assert.equal(urlDeezer.searchParams.get('index'), '25');
  assert.equal(urlDeezer.searchParams.get('limit'), '25');

  assert.deepEqual(urlTodos.searchParams.getAll('fl[]'), [
    'identifier',
    'title',
    'creator',
    'date',
    'subject',
    'description',
    'collection',
  ]);
});

test('normalizarTexto, limparHtml, extrairAno e classificarFormato tratam arrays, strings e nulos', () => {
  assert.equal(normalizarTexto([' A ', null, 'B']), 'A, B');
  assert.equal(normalizarTexto(null), '');
  assert.equal(normalizarTexto(undefined), '');

  assert.equal(
    limparHtml(['<p>Linha 1<br/>Linha 2 &amp; &quot;teste&quot; &#39;ok&#39;&nbsp;!</p>', '<b>Extra</b>']),
    'Linha 1\nLinha 2 & "teste" \'ok\' !\n\nExtra'
  );
  assert.equal(limparHtml(null), '');

  assert.equal(extrairAno('1959-08-17'), '1959');
  assert.equal(extrairAno(['[ca. 1928]', '1929']), '1928');
  assert.equal(extrairAno(null), '');
  assert.equal(extrairAno('sem ano'), '');

  assert.equal(classificarFormato(['georgeblood', 'audio'], 'Jazz'), FORMATOS.RPM_78);
  assert.equal(classificarFormato('opensource_audio', ['Vinyl', '78 rpm']), FORMATOS.RPM_78);
  assert.equal(classificarFormato('opensource_audio', ['LP', 'MPB']), FORMATOS.LP);
  assert.equal(classificarFormato(null, null), FORMATOS.LP);
});

test('normalizarItemBusca e normalizarItemDeezer normalizam campos ausentes e arrays', () => {
  const itemVazio = normalizarItemBusca({});
  assert.deepEqual(itemVazio, {
    codigo_api: '',
    titulo: 'Título desconhecido',
    artista: 'Artista desconhecido',
    formato: FORMATOS.LP,
    ano: '',
    imagem: '',
    colecao: '',
    assunto: '',
    descricao: '',
  });

  const itemCompleto = normalizarItemBusca({
    identifier: 'lp_teste_01',
    title: ['Disco A', 'Edição Especial'],
    creator: ['Artista X'],
    date: ['1972-01-01'],
    collection: ['opensource_audio'],
    subject: ['Vinyl', 'MPB'],
    description: '<p>Álbum &amp; clássico</p>',
  });

  assert.equal(itemCompleto.codigo_api, 'lp_teste_01');
  assert.equal(itemCompleto.titulo, 'Disco A, Edição Especial');
  assert.equal(itemCompleto.artista, 'Artista X');
  assert.equal(itemCompleto.ano, '1972');
  assert.equal(itemCompleto.formato, FORMATOS.LP);
  assert.equal(itemCompleto.imagem, 'https://archive.org/services/img/lp_teste_01');
  assert.equal(itemCompleto.descricao, 'Álbum & clássico');

  const itemDeezer = normalizarItemDeezer({
    id: 1423053,
    title: 'Luar Do Sertão',
    artist: { name: 'Zé Carreiro E Carreirinho' },
    cover_big: 'https://cdn-images.dzcdn.net/cover.jpg',
    nb_tracks: 14,
  });
  assert.equal(itemDeezer.codigo_api, 'deezer:1423053');
  assert.equal(itemDeezer.artista, 'Zé Carreiro E Carreirinho');
  assert.equal(itemDeezer.formato, FORMATOS.LP);
  assert.equal(normalizarItemDeezer(null), null);
});

test('extrairFaixas deduplica formatos mantendo mp3 e formata duração', () => {
  const faixas = extrairFaixas([
    { name: '01_faixa.flac', format: 'Flac', title: 'Abertura', length: '125.4' },
    { name: '01_faixa.mp3', format: 'VBR MP3', title: 'Abertura MP3', length: '125' },
    { name: '02_faixa.ogg', format: 'Ogg Vorbis', length: '3:05' },
    { name: 'capa.jpg', format: 'JPEG' },
    { name: '', format: 'MP3' },
  ]);

  assert.equal(faixas.length, 2);
  assert.deepEqual(faixas[0], { nome: 'Abertura MP3', duracao: '2:05', arquivo: '01_faixa.mp3' });
  assert.deepEqual(faixas[1], { nome: '02_faixa', duracao: '3:05', arquivo: '02_faixa.ogg' });
  assert.deepEqual(extrairFaixas(null), []);
});

test('buscarDiscos e buscarDetalhesDisco tratam erro de rede, HTTP 404/500 e payload inesperado', async () => {
  const fetchOriginal = globalThis.fetch;
  try {
    globalThis.fetch = async () => {
      throw new Error('Network request failed');
    };
    await assert.rejects(() => buscarDiscos({ termo: 'jazz' }), /Network request failed/);
    await assert.rejects(() => buscarDetalhesDisco('id_qualquer'), /Network request failed/);

    globalThis.fetch = async () => ({ ok: false, status: 500 });
    await assert.rejects(() => buscarDiscos({}), /Erro HTTP 500/);

    globalThis.fetch = async () => ({ ok: false, status: 404 });
    await assert.rejects(() => buscarDetalhesDisco('id_404'), /Erro HTTP 404/);

    globalThis.fetch = async () => ({
      ok: true,
      json: async () => ({ response: { docs: null } }),
    });
    await assert.rejects(() => buscarDiscos({}), /Resposta inesperada/);

    globalThis.fetch = async () => ({
      ok: true,
      json: async () => {
        throw new SyntaxError('Unexpected token');
      },
    });
    await assert.rejects(() => buscarDiscos({}), /Unexpected token/);

    await assert.rejects(() => buscarDetalhesDisco(''), /Identificador do disco não informado/);
  } finally {
    globalThis.fetch = fetchOriginal;
  }
});

test('Integração real: Archive.org, busca ampla brasileira (Tião Carreiro e Zé Carreiro e Carreirinho) e paginação', async () => {
  const todos = await buscarDiscos({ formato: FORMATOS.TODOS, linhas: 3 });
  assert.ok(Array.isArray(todos) && todos.length > 0, 'Busca Todos deve retornar resultados');
  assert.ok(todos[0].codigo_api, 'Primeiro item deve ter codigo_api');

  const tiao = await buscarDiscosPaginado({ termo: 'tiao carreiro', formato: FORMATOS.TODOS, linhas: 10 });
  assert.ok(tiao.itens.length > 0, 'Busca por tiao carreiro deve retornar resultados');
  assert.ok(tiao.total > 10, 'Deve indicar total maior que 10 para paginar');
  assert.equal(tiao.temMais, true);

  const zeCarreiro = await buscarDiscosPaginado({
    termo: 'ze carreiro e carreirinho',
    formato: FORMATOS.TODOS,
    linhas: 10,
  });
  assert.ok(zeCarreiro.itens.length > 0, 'Busca por ze carreiro e carreirinho deve retornar resultados');
  const itemDeezer = zeCarreiro.itens.find((i) => i.codigo_api.startsWith('deezer:'));
  assert.ok(itemDeezer, 'Deve retornar álbuns do Deezer para Zé Carreiro e Carreirinho');

  const detalhesDeezer = await buscarDetalhesDisco(itemDeezer.codigo_api);
  assert.equal(detalhesDeezer.codigo_api, itemDeezer.codigo_api);
  assert.ok(Array.isArray(detalhesDeezer.faixas) && detalhesDeezer.faixas.length > 0, 'Álbum do Deezer deve trazer faixas');

  const especiais = await buscarDiscos({
    termo: 'jazz "blue" (1930) + - : * ?',
    formato: FORMATOS.RPM_78,
    linhas: 3,
  });
  assert.ok(Array.isArray(especiais), 'Busca com caracteres especiais não deve lançar erro HTTP/Lucene');

  const detalhesArchive = await buscarDetalhesDisco(todos[0].codigo_api);
  assert.equal(detalhesArchive.codigo_api, todos[0].codigo_api);
  assert.ok(typeof detalhesArchive.descricao === 'string' && detalhesArchive.descricao.length > 0);
  assert.ok(Array.isArray(detalhesArchive.faixas));

  const urlCapa = obterUrlCapa(todos[0].codigo_api);
  const respCapa = await fetch(urlCapa, { method: 'GET', redirect: 'follow' });
  assert.ok(respCapa.ok || respCapa.status === 404, `Resposta inesperada da capa: ${respCapa.status}`);
});

test('Bug: termo de busca com operador Lucene isolado ("AND" / "OR" / "NOT") quebra busca no Archive.org', async () => {
  const termoAnd = await buscarDiscos({ termo: 'AND', formato: FORMATOS.TODOS, linhas: 2 });
  assert.ok(Array.isArray(termoAnd), 'Busca com termo "AND" não deve quebrar Lucene');
});
