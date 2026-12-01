const ARCHIVE_SEARCH_URL = 'https://archive.org/advancedsearch.php';
const ARCHIVE_METADATA_URL = 'https://archive.org/metadata';
const ARCHIVE_IMAGE_URL = 'https://archive.org/services/img';

export const FORMATOS = {
  TODOS: 'Todos',
  LP: 'LP',
  RPM_78: '78rpm',
};

const FILTROS_QUERY = {
  [FORMATOS.RPM_78]: 'collection:georgeblood AND mediatype:audio',
  [FORMATOS.LP]: '(subject:LP OR subject:Vinyl OR subject:"Long-playing") AND mediatype:audio',
  [FORMATOS.TODOS]: '((collection:georgeblood) OR (subject:LP OR subject:Vinyl)) AND mediatype:audio',
};

const CAMPOS_BUSCA = [
  'identifier',
  'title',
  'creator',
  'date',
  'subject',
  'description',
  'collection',
];

const EXTENSOES_AUDIO = /\.(mp3|ogg|flac|wav|m4a|aac)$/i;
const FORMATOS_AUDIO = new Set([
  'vbr mp3',
  'mp3',
  'ogg vorbis',
  'flac',
  '24bit flac',
  'wave',
  'aac',
  'm4a',
]);

/**
 * Normaliza um campo do Archive.org que pode vir como string, array ou undefined.
 */
export function normalizarTexto(valor, separador = ', ') {
  if (valor === null || valor === undefined) return '';
  if (Array.isArray(valor)) {
    return valor
      .map((item) => (item === null || item === undefined ? '' : String(item).trim()))
      .filter(Boolean)
      .join(separador);
  }
  return String(valor).trim();
}

const ENTIDADES_HTML = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
};

/**
 * Remove tags HTML e decodifica entidades em passagem única.
 */
export function limparHtml(texto, separador = '\n') {
  const bruto = normalizarTexto(texto, separador);
  if (!bruto) return '';
  return bruto
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (match, entidade) => {
      if (entidade.startsWith('#x') || entidade.startsWith('#X')) {
        const codigo = Number.parseInt(entidade.slice(2), 16);
        return Number.isFinite(codigo) ? String.fromCodePoint(codigo) : match;
      }
      if (entidade.startsWith('#')) {
        const codigo = Number.parseInt(entidade.slice(1), 10);
        return Number.isFinite(codigo) ? String.fromCodePoint(codigo) : match;
      }
      const chave = entidade.toLowerCase();
      return Object.prototype.hasOwnProperty.call(ENTIDADES_HTML, chave)
        ? ENTIDADES_HTML[chave]
        : match;
    })
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Extrai um ano com 4 dígitos a partir do campo date.
 */
export function extrairAno(dataBruta) {
  const texto = normalizarTexto(dataBruta);
  if (!texto) return '';
  const match = texto.match(/\b(18\d{2}|19\d{2}|20\d{2})\b/) || texto.match(/\b(\d{4})\b/);
  return match ? match[1] : '';
}

/**
 * Classifica o formato do disco entre '78rpm' e 'LP'.
 */
export function classificarFormato(colecao, assunto) {
  const textoColecao = normalizarTexto(colecao).toLowerCase();
  const textoAssunto = normalizarTexto(assunto).toLowerCase();

  if (
    textoColecao.includes('georgeblood') ||
    textoAssunto.includes('78rpm') ||
    textoAssunto.includes('78 rpm')
  ) {
    return FORMATOS.RPM_78;
  }
  return FORMATOS.LP;
}

/**
 * Sanitiza o termo de busca para evitar quebra da sintaxe Lucene do Archive.org,
 * removendo tokens booleanos reservados (AND, OR, NOT, TO).
 */
export function sanitizarTermoBusca(termo) {
  if (!termo || typeof termo !== 'string') return '';
  return termo
    .replace(/[(){}\[\]"'~*^?:\\!+-]/g, ' ')
    .replace(/\b(AND|OR|NOT|TO)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Monta a URL de busca avançada do Archive.org com parâmetros fl[] repetidos.
 */
export function montarUrlBusca({ termo = '', formato = FORMATOS.TODOS, pagina = 1, linhas = 25 } = {}) {
  const filtroBase = FILTROS_QUERY[formato] || FILTROS_QUERY[FORMATOS.TODOS];
  const termoLimpo = sanitizarTermoBusca(termo);
  const query = termoLimpo ? `(${termoLimpo}) AND (${filtroBase})` : filtroBase;

  const params = [
    `q=${encodeURIComponent(query)}`,
    `rows=${encodeURIComponent(String(linhas))}`,
    `page=${encodeURIComponent(String(pagina))}`,
    'output=json',
    ...CAMPOS_BUSCA.map((campo) => `fl[]=${encodeURIComponent(campo)}`),
  ];

  return `${ARCHIVE_SEARCH_URL}?${params.join('&')}`;
}

export function obterUrlCapa(identifier) {
  if (!identifier) return '';
  return `${ARCHIVE_IMAGE_URL}/${encodeURIComponent(identifier)}`;
}

/**
 * Converte um documento retornado por advancedsearch.php para o modelo do app.
 */
export function normalizarItemBusca(doc) {
  const codigoApi = normalizarTexto(doc?.identifier);
  const titulo = limparHtml(doc?.title, ', ') || 'Título desconhecido';
  const artista = limparHtml(doc?.creator, ', ') || 'Artista desconhecido';
  const ano = extrairAno(doc?.date);
  const colecao = normalizarTexto(doc?.collection);
  const assunto = normalizarTexto(doc?.subject);
  const formato = classificarFormato(doc?.collection, doc?.subject);
  const descricao = limparHtml(doc?.description);

  return {
    codigo_api: codigoApi,
    titulo,
    artista,
    formato,
    ano,
    imagem: obterUrlCapa(codigoApi),
    colecao,
    assunto,
    descricao,
  };
}

/**
 * Busca discos na API pública do Archive.org.
 */
export async function buscarDiscos({
  termo = '',
  formato = FORMATOS.TODOS,
  pagina = 1,
  linhas = 25,
  signal,
} = {}) {
  const url = montarUrlBusca({ termo, formato, pagina, linhas });
  const resposta = await fetch(url, signal ? { signal } : undefined);

  if (!resposta.ok) {
    throw new Error(`Erro HTTP ${resposta.status} ao consultar o Archive.org.`);
  }

  const dados = await resposta.json();
  const docs = dados?.response?.docs;
  if (!Array.isArray(docs)) {
    throw new Error('Resposta inesperada da API do Archive.org.');
  }

  return docs
    .map(normalizarItemBusca)
    .filter((item) => Boolean(item.codigo_api));
}

function formatarDuracao(segundosBrutos) {
  if (!segundosBrutos) return '';
  const texto = String(segundosBrutos).trim();
  if (/^\d+:\d{2}$/.test(texto) || /^\d+:\d{2}:\d{2}$/.test(texto)) return texto;
  const num = Number(texto);
  if (!Number.isFinite(num) || num <= 0) return '';
  const min = Math.floor(num / 60);
  const seg = Math.floor(num % 60);
  return `${min}:${String(seg).padStart(2, '0')}`;
}

/**
 * Extrai faixas de áudio únicas a partir da lista `files` de /metadata/<identifier>.
 */
export function extrairFaixas(files) {
  if (!Array.isArray(files)) return [];

  const faixasPorChave = new Map();

  for (const arquivo of files) {
    const nomeArquivo = normalizarTexto(arquivo?.name);
    const formatoArquivo = normalizarTexto(arquivo?.format).toLowerCase();
    const ehAudio = FORMATOS_AUDIO.has(formatoArquivo) || EXTENSOES_AUDIO.test(nomeArquivo);

    if (!ehAudio || !nomeArquivo) continue;

    const baseSemExtensao = nomeArquivo.replace(/\.[^.]+$/, '').toLowerCase();
    const tituloFaixa = normalizarTexto(arquivo?.title) || nomeArquivo.replace(/\.[^.]+$/, '');
    const duracao = formatarDuracao(arquivo?.length);
    const ehMp3 = formatoArquivo.includes('mp3') || /\.mp3$/i.test(nomeArquivo);

    const existente = faixasPorChave.get(baseSemExtensao);
    if (!existente || (ehMp3 && !existente.ehMp3)) {
      faixasPorChave.set(baseSemExtensao, {
        nome: tituloFaixa,
        duracao,
        arquivo: nomeArquivo,
        ehMp3,
      });
    }
  }

  return Array.from(faixasPorChave.values()).map(({ nome, duracao, arquivo }) => ({
    nome,
    duracao,
    arquivo,
  }));
}

/**
 * Busca os metadados completos de um disco em /metadata/<identifier>.
 */
export async function buscarDetalhesDisco(identifier, { signal } = {}) {
  if (!identifier) {
    throw new Error('Identificador do disco não informado.');
  }

  const url = `${ARCHIVE_METADATA_URL}/${encodeURIComponent(identifier)}`;
  const resposta = await fetch(url, signal ? { signal } : undefined);

  if (!resposta.ok) {
    throw new Error(`Erro HTTP ${resposta.status} ao carregar detalhes do disco.`);
  }

  const dados = await resposta.json();
  const meta = dados?.metadata;
  if (!meta || Object.keys(meta).length === 0) {
    throw new Error('Disco não encontrado no Archive.org.');
  }

  const seloOuColecao =
    normalizarTexto(meta.publisher) ||
    normalizarTexto(meta.label) ||
    normalizarTexto(meta.collection) ||
    'Coleção não informada';

  const descricao = limparHtml(meta.description) || 'Sem descrição disponível para este disco.';
  const faixas = extrairFaixas(dados?.files);

  return {
    codigo_api: identifier,
    titulo: limparHtml(meta.title, ', '),
    artista: limparHtml(meta.creator, ', '),
    ano: extrairAno(meta.date),
    formato: classificarFormato(meta.collection, meta.subject),
    seloOuColecao,
    descricao,
    faixas,
  };
}
