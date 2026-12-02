import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BadgeFormato from '../componentes/BadgeFormato';
import CapaDisco from '../componentes/CapaDisco';
import {
  desserializarDetalhes,
  removerFavorito,
  salvarFavorito,
  verificarFavorito,
} from '../database/favoritosDb';
import { buscarDetalhesDisco } from '../services/archiveApi';
import { CORES, SOMBRA_CAPA, SOMBRA_CARD } from '../theme/cores';

function obterUrlExterna(codigoApi) {
  if (!codigoApi) return '';
  if (String(codigoApi).startsWith('deezer:')) {
    const id = String(codigoApi).slice('deezer:'.length);
    return `https://www.deezer.com/album/${encodeURIComponent(id)}`;
  }
  return `https://archive.org/details/${encodeURIComponent(codigoApi)}`;
}

function obterNomeFonte(codigoApi) {
  return String(codigoApi || '').startsWith('deezer:') ? 'Deezer' : 'Archive.org';
}

export default function TelaDetalhes({ route }) {
  const disco = route?.params?.disco || {};
  const detalhesSalvos = disco.detalhesObj || desserializarDetalhes(disco.detalhes);

  const [favoritado, setFavoritado] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [carregandoMeta, setCarregandoMeta] = useState(true);
  const [avisoOffline, setAvisoOffline] = useState('');
  const [detalhes, setDetalhes] = useState(() => ({
    seloOuColecao:
      detalhesSalvos?.seloOuColecao || disco.colecao || 'Coleção não informada',
    descricao:
      detalhesSalvos?.descricao ||
      disco.descricao ||
      'Sem descrição disponível para este disco.',
    faixas: Array.isArray(detalhesSalvos?.faixas) ? detalhesSalvos.faixas : [],
  }));

  useEffect(() => {
    let ativo = true;
    const controller = new AbortController();

    async function carregarEstado() {
      if (!disco.codigo_api) {
        if (ativo) setCarregandoMeta(false);
        return;
      }

      try {
        const estaNosFavoritos = await verificarFavorito(disco.codigo_api);
        if (ativo) setFavoritado(estaNosFavoritos);
      } catch {
        // Mantém estado padrão se verificação inicial falhar
      }

      if (ativo) {
        setCarregandoMeta(true);
        setAvisoOffline('');
      }

      try {
        const meta = await buscarDetalhesDisco(disco.codigo_api, {
          signal: controller.signal,
        });
        if (!ativo) return;

        const novosDetalhes = {
          seloOuColecao: meta.seloOuColecao,
          descricao: meta.descricao,
          faixas: meta.faixas,
        };
        setDetalhes(novosDetalhes);

        try {
          const aindaFavorito = await verificarFavorito(disco.codigo_api);
          if (ativo && aindaFavorito) {
            await salvarFavorito({
              codigo_api: disco.codigo_api,
              titulo: disco.titulo,
              imagem: disco.imagem,
              artista: disco.artista,
              formato: disco.formato,
              ano: disco.ano,
              detalhes: novosDetalhes,
            });
          }
        } catch {
          // Não bloqueia a exibição se a atualização em segundo plano falhar
        }
      } catch (e) {
        if (!ativo || e?.name === 'AbortError') return;
        if (detalhesSalvos) {
          setAvisoOffline('Exibindo detalhes salvos localmente (modo offline).');
        } else {
          setAvisoOffline('Sem conexão para buscar faixas e metadados completos.');
        }
      } finally {
        if (ativo) setCarregandoMeta(false);
      }
    }

    carregarEstado();

    return () => {
      ativo = false;
      controller.abort();
    };
  }, [disco.codigo_api]);

  const alternarFavorito = async () => {
    if (!disco.codigo_api || salvando) return;
    setSalvando(true);
    try {
      if (favoritado) {
        await removerFavorito(disco.codigo_api);
        setFavoritado(false);
      } else {
        await salvarFavorito({
          codigo_api: disco.codigo_api,
          titulo: disco.titulo,
          imagem: disco.imagem,
          artista: disco.artista,
          formato: disco.formato,
          ano: disco.ano,
          detalhes,
        });
        setFavoritado(true);
      }
    } catch (e) {
      Alert.alert(
        'Erro ao atualizar favoritos',
        e?.message || 'Não foi possível salvar a alteração no banco local.'
      );
    } finally {
      setSalvando(false);
    }
  };

  const urlExterna = obterUrlExterna(disco.codigo_api);
  const nomeFonte = obterNomeFonte(disco.codigo_api);

  const compartilharDisco = async () => {
    try {
      await Share.share({
        message: `${disco.titulo || 'Disco'} — ${disco.artista || 'Artista desconhecido'}${urlExterna ? `\n${urlExterna}` : ''}`,
      });
    } catch {
      // Ignora cancelamento do compartilhamento
    }
  };

  const abrirNoNavegador = async () => {
    if (!urlExterna) return;
    try {
      await Linking.openURL(urlExterna);
    } catch {
      Alert.alert('Não foi possível abrir o link', urlExterna);
    }
  };

  return (
    <ScrollView style={styles.tela} contentContainerStyle={styles.conteudo}>
      <View style={styles.topo}>
        <View style={styles.capaWrapper}>
          <CapaDisco uri={disco.imagem} tamanho={184} mostrarCarregamento />
        </View>

        <Text style={styles.titulo}>{disco.titulo || 'Título desconhecido'}</Text>
        <Text style={styles.artista}>{disco.artista || 'Artista desconhecido'}</Text>

        <View style={styles.metaLinha}>
          <BadgeFormato formato={disco.formato} />
          {disco.ano ? (
            <View style={styles.chipMeta}>
              <Ionicons name="calendar-outline" size={12} color={CORES.textoSecundario} />
              <Text style={styles.textoChipMeta}>{disco.ano}</Text>
            </View>
          ) : null}
          {disco.codigo_api ? (
            <View style={styles.chipMeta}>
              <Ionicons name="globe-outline" size={12} color={CORES.textoSecundario} />
              <Text style={styles.textoChipMeta}>{nomeFonte}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.acoesLinha}>
          <TouchableOpacity
            style={[
              styles.botaoFavorito,
              favoritado && styles.botaoFavoritado,
              salvando && styles.botaoDesabilitado,
            ]}
            onPress={alternarFavorito}
            disabled={salvando}
            activeOpacity={0.85}
          >
            <Ionicons
              name={favoritado ? 'heart' : 'heart-outline'}
              size={20}
              color={favoritado ? CORES.primaria : CORES.branco}
            />
            <Text
              style={[
                styles.textoBotaoFavorito,
                favoritado && styles.textoBotaoFavoritado,
              ]}
            >
              {favoritado ? 'Salvo nos Favoritos' : 'Favoritar'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoSecundario}
            onPress={compartilharDisco}
            activeOpacity={0.85}
            accessibilityLabel="Compartilhar disco"
          >
            <Ionicons name="share-outline" size={20} color={CORES.textoPrincipal} />
          </TouchableOpacity>
        </View>

        {urlExterna ? (
          <TouchableOpacity
            style={styles.linkFonte}
            onPress={abrirNoNavegador}
            activeOpacity={0.75}
          >
            <Ionicons name="open-outline" size={14} color={CORES.primaria} />
            <Text style={styles.textoLinkFonte}>Abrir página no {nomeFonte}</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {avisoOffline ? (
        <View style={styles.bannerAviso}>
          <Ionicons name="cloud-offline-outline" size={18} color={CORES.avisoTexto} />
          <Text style={styles.textoAviso}>{avisoOffline}</Text>
        </View>
      ) : null}

      <View style={styles.secao}>
        <Text style={styles.rotuloSecao}>Selo / Coleção</Text>
        <Text style={styles.valorSecao}>{detalhes.seloOuColecao}</Text>
      </View>

      <View style={styles.secao}>
        <Text style={styles.rotuloSecao}>Descrição</Text>
        <Text style={styles.valorSecao}>{detalhes.descricao}</Text>
      </View>

      <View style={styles.secao}>
        <View style={styles.cabecalhoFaixas}>
          <Text style={styles.rotuloSecao}>Faixas de Áudio</Text>
          {carregandoMeta ? (
            <ActivityIndicator size="small" color={CORES.primaria} />
          ) : detalhes.faixas.length > 0 ? (
            <View style={styles.badgeTotalFaixas}>
              <Text style={styles.textoTotalFaixas}>
                {detalhes.faixas.length} {detalhes.faixas.length === 1 ? 'faixa' : 'faixas'}
              </Text>
            </View>
          ) : null}
        </View>

        {detalhes.faixas.length === 0 ? (
          <Text style={styles.semFaixas}>
            {carregandoMeta
              ? 'Carregando lista de faixas...'
              : 'Nenhuma faixa de áudio listada para este item.'}
          </Text>
        ) : (
          <View style={styles.listaFaixas}>
            {detalhes.faixas.map((faixa, index) => (
              <View
                key={`${faixa.arquivo}-${index}`}
                style={[
                  styles.itemFaixa,
                  index === detalhes.faixas.length - 1 && styles.itemFaixaUltimo,
                ]}
              >
                <View style={styles.badgeNumero}>
                  <Text style={styles.numeroFaixa}>
                    {String(index + 1).padStart(2, '0')}
                  </Text>
                </View>
                <Text style={styles.nomeFaixa} numberOfLines={2}>
                  {faixa.nome}
                </Text>
                {faixa.duracao ? (
                  <View style={styles.pillDuracao}>
                    <Text style={styles.duracaoFaixa}>{faixa.duracao}</Text>
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  conteudo: {
    padding: 16,
    paddingBottom: 36,
    gap: 14,
  },
  topo: {
    alignItems: 'center',
    backgroundColor: CORES.superficie,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: CORES.borda,
    gap: 8,
    ...SOMBRA_CARD,
  },
  capaWrapper: {
    marginBottom: 6,
    borderRadius: 16,
    ...SOMBRA_CAPA,
  },
  titulo: {
    fontSize: 20,
    fontWeight: '800',
    color: CORES.textoPrincipal,
    textAlign: 'center',
    lineHeight: 26,
  },
  artista: {
    fontSize: 15,
    fontWeight: '600',
    color: CORES.textoSecundario,
    textAlign: 'center',
  },
  metaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  chipMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: CORES.superficieSecundaria,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  textoChipMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: CORES.textoSecundario,
  },
  acoesLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
    marginTop: 10,
  },
  botaoFavorito: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: CORES.primaria,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 14,
  },
  botaoFavoritado: {
    backgroundColor: CORES.primariaSuave,
    borderWidth: 1,
    borderColor: CORES.primariaBorda,
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
  textoBotaoFavorito: {
    color: CORES.branco,
    fontSize: 15,
    fontWeight: '700',
  },
  textoBotaoFavoritado: {
    color: CORES.primaria,
  },
  botaoSecundario: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: CORES.superficieSecundaria,
    borderWidth: 1,
    borderColor: CORES.borda,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkFonte: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
    paddingVertical: 4,
  },
  textoLinkFonte: {
    fontSize: 13,
    fontWeight: '600',
    color: CORES.primaria,
  },
  bannerAviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: CORES.avisoFundo,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: CORES.avisoBorda,
  },
  textoAviso: {
    flex: 1,
    fontSize: 13,
    color: CORES.avisoTexto,
    fontWeight: '500',
  },
  secao: {
    backgroundColor: CORES.superficie,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: CORES.borda,
    gap: 8,
    ...SOMBRA_CARD,
  },
  rotuloSecao: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: CORES.textoSuave,
  },
  valorSecao: {
    fontSize: 14,
    color: CORES.textoPrincipal,
    lineHeight: 21,
  },
  cabecalhoFaixas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeTotalFaixas: {
    backgroundColor: CORES.superficieSecundaria,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  textoTotalFaixas: {
    fontSize: 11,
    fontWeight: '700',
    color: CORES.textoSecundario,
  },
  semFaixas: {
    fontSize: 14,
    color: CORES.textoSuave,
    fontStyle: 'italic',
  },
  listaFaixas: {
    marginTop: 2,
  },
  itemFaixa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: CORES.bordaSuave,
  },
  itemFaixaUltimo: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  badgeNumero: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: CORES.primariaSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numeroFaixa: {
    fontSize: 12,
    fontWeight: '800',
    color: CORES.primaria,
  },
  nomeFaixa: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: CORES.textoPrincipal,
  },
  pillDuracao: {
    backgroundColor: CORES.fundo,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  duracaoFaixa: {
    fontSize: 12,
    color: CORES.textoSecundario,
    fontWeight: '600',
  },
});
