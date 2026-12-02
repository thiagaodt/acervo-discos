# Acervo Discos — LPs & 78rpm

Aplicativo mobile em **React Native + Expo (SDK 58)** para explorar acervos históricos e discografias de discos **LP** e **78rpm** por meio das APIs públicas do **Archive.org** e **Deezer**, com persistência local de favoritos em **SQLite** e suporte a consulta *offline* dos discos salvos.

> Projeto desenvolvido como Trabalho Final da disciplina de **Desenvolvimento Mobile** — **Análise e Desenvolvimento de Sistemas (FIPP / Unoeste)**.

---

## Funcionalidades

- **Catálogo online (`TelaCatalogo`)**
  - Listagem em `FlatList` com capas em alta definição, título, artista, ano, etiqueta de formato (`LP` ou `78rpm`), origem (`Archive.org` ou `Deezer`) e paginação contínua ao rolar a lista.
  - Busca ampla combinando gravações históricas do **Archive.org** (sem trava restritiva na pesquisa) e discografias completas via API pública do **Deezer**, com sanitização de operadores Lucene reservados (`AND`, `OR`, `NOT`, `TO`) e chips de sugestão rápida.
  - Filtro rápido por formato (**Todos**, **LPs** e **78rpm** — incluindo a coleção histórica *George Blood*).
  - Carregamento em *skeleton*, *pull-to-refresh* e estados dedicados de lista vazia e erro com botão para tentar novamente.
- **Detalhes do disco (`TelaDetalhes`)**
  - Capa em destaque com sombra e *placeholder* estilizado de vinil quando a imagem não estiver disponível.
  - Selo/coleção, ano, origem, descrição tratada (remoção de HTML e decodificação de entidades) e lista de faixas de áudio deduplicadas com numeração e duração.
  - Botão de **Favoritar / Salvo nos Favoritos** sincronizado com o SQLite local, além de botões para **compartilhar** o disco e abrir a página original no navegador.
  - Suporte **offline**: ao abrir um item salvo pelos Favoritos sem internet, o app exibe os metadados e faixas armazenados localmente.
- **Meus Favoritos (`TelaFavoritos`)**
  - Persistência local em **SQLite** (`expo-sqlite`) com atualização automática ao retornar para a aba (`useFocusEffect`).
  - Busca e filtro por formato *offline* dentro dos discos salvos, confirmação antes de excluir e atalho direto para explorar o catálogo quando vazio.

---

## Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Framework Mobile | React Native `0.88.1` + Expo `^58.1.0` (React `19.3.0`, JavaScript) |
| Navegação | React Navigation 7 (`native-stack` + `bottom-tabs`) |
| Banco Local | `expo-sqlite` (`~58.0.18`) |
| APIs Externas | Archive.org (`advancedsearch.php`, `/metadata/<id>`, `/services/img/<id>`) + Deezer Public API (`/search/album`, `/album/<id>`) |
| Ícones e Layout | `@expo/vector-icons` (`Ionicons`), `react-native-safe-area-context` |
| Testes | `node --test` com mocks de módulo + testes de integração real (Archive.org e Deezer) |

---

## Estrutura do Projeto

```text
acervo-discos/
├── App.js                        # Navegação (Bottom Tabs + Native Stack) e inicialização do banco
├── app.json                      # Configuração do app Expo e plugins (expo-font, expo-sqlite, expo-status-bar)
├── package.json                  # Dependências e scripts
├── assets/                       # Ícones e splash screen
├── src/
│   ├── componentes/
│   │   ├── BadgeFormato.js       # Etiqueta visual LP / 78rpm
│   │   ├── BarraBusca.js         # Campo de pesquisa com limpar e enviar
│   │   ├── CapaDisco.js          # Capa com fallback visual de vinil
│   │   ├── CardDisco.js          # Card reutilizado no Catálogo e nos Favoritos
│   │   ├── EstadoLista.js        # Estado vazio / erro com ação opcional
│   │   └── SeletorFormato.js     # Filtro Todos / LP / 78rpm
│   ├── database/
│   │   └── favoritosDb.js        # Schema SQLite e CRUD da tabela `favoritos`
│   ├── services/
│   │   └── archiveApi.js         # Consultas ao Archive.org, sanitização Lucene e normalização
│   └── telas/
│       ├── TelaCatalogo.js       # Aba principal de busca, sugestões e catálogo
│       ├── TelaDetalhes.js       # Detalhes completos, faixas, compartilhamento e favorito
│       └── TelaFavoritos.js      # Aba de discos salvos localmente com filtro offline
│   └── theme/
│       └── cores.js              # Paleta de cores e sombras do tema vinil/papel
└── tests/
    ├── archiveApi.test.mjs       # Testes unitários e de integração da API
    └── favoritosDb.test.mjs      # Testes do CRUD SQLite em memória
```

---

## Como Executar

### 1. Instalar dependências

```bash
npm install
```

### 2. Iniciar o servidor Expo

```bash
npx expo start -c
```

Escaneie o QR Code no aplicativo **Expo Go** (Android ou iOS) ou pressione `a` / `i` para abrir em emulador.

> **Dica (iOS / Expo Go SDK 58):** se o terminal exibir `You need to be signed in to Expo Go and Expo CLI`, autentique o CLI na mesma conta do Expo Go com `npx expo login` antes de iniciar.

### 3. Rodar os testes automatizados

```bash
npm test
```

Executa os **12 testes** em `tests/archiveApi.test.mjs` e `tests/favoritosDb.test.mjs` cobrindo montagem/sanitização de queries, tratamento de erros HTTP/rede, integração real com `archive.org` e operações CRUD do SQLite.

---

## Licença

Distribuído sob a licença **MIT**. Consulte [LICENSE](LICENSE) para mais detalhes.
