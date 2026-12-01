import * as SQLite from 'expo-sqlite';

const DB_NAME = 'acervo_discos.db';

const SQL_CREATE_FAVORITOS = `
  CREATE TABLE IF NOT EXISTS favoritos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo_api TEXT UNIQUE,
    titulo TEXT NOT NULL,
    imagem TEXT,
    artista TEXT,
    formato TEXT,
    ano TEXT,
    detalhes TEXT
  );
`;

let dbPromise = null;

/**
 * Inicializa o banco SQLite garantindo instância única sem condição de corrida.
 */
export function inicializarBanco() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync(SQL_CREATE_FAVORITOS);
      return db;
    })().catch((erro) => {
      dbPromise = null;
      throw erro;
    });
  }
  return dbPromise;
}

function serializarDetalhes(detalhes) {
  if (!detalhes) return null;
  if (typeof detalhes === 'string') return detalhes;
  try {
    return JSON.stringify(detalhes);
  } catch {
    return null;
  }
}

export function desserializarDetalhes(detalhesTexto) {
  if (!detalhesTexto) return null;
  if (typeof detalhesTexto === 'object') return detalhesTexto;
  try {
    return JSON.parse(detalhesTexto);
  } catch {
    return null;
  }
}

/**
 * Salva ou atualiza um disco na tabela de favoritos.
 */
export async function salvarFavorito(disco) {
  if (!disco?.codigo_api || !disco?.titulo) {
    throw new Error('Dados inválidos para salvar favorito.');
  }

  const db = await inicializarBanco();
  const detalhesSerializados = serializarDetalhes(disco.detalhes);

  await db.runAsync(
    `INSERT INTO favoritos (codigo_api, titulo, imagem, artista, formato, ano, detalhes)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(codigo_api) DO UPDATE SET
       titulo = excluded.titulo,
       imagem = excluded.imagem,
       artista = excluded.artista,
       formato = excluded.formato,
       ano = excluded.ano,
       detalhes = COALESCE(excluded.detalhes, favoritos.detalhes);`,
    [
      disco.codigo_api,
      disco.titulo,
      disco.imagem || '',
      disco.artista || '',
      disco.formato || 'LP',
      disco.ano || '',
      detalhesSerializados,
    ]
  );
}

/**
 * Lista todos os discos favoritados em ordem decrescente de inserção.
 */
export async function listarFavoritos() {
  const db = await inicializarBanco();
  const linhas = await db.getAllAsync(
    'SELECT id, codigo_api, titulo, imagem, artista, formato, ano, detalhes FROM favoritos ORDER BY id DESC;'
  );

  return linhas.map((linha) => ({
    ...linha,
    detalhesObj: desserializarDetalhes(linha.detalhes),
  }));
}

/**
 * Verifica se um disco já está salvo nos favoritos pelo codigo_api.
 */
export async function verificarFavorito(codigoApi) {
  if (!codigoApi) return false;
  const db = await inicializarBanco();
  const linhas = await db.getAllAsync(
    'SELECT id FROM favoritos WHERE codigo_api = ? LIMIT 1;',
    [codigoApi]
  );
  return linhas.length > 0;
}

/**
 * Remove um disco dos favoritos pelo codigo_api.
 */
export async function removerFavorito(codigoApi) {
  if (!codigoApi) return;
  const db = await inicializarBanco();
  await db.runAsync('DELETE FROM favoritos WHERE codigo_api = ?;', [codigoApi]);
}
