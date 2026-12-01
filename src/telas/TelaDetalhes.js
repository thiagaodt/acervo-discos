import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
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

        // Atualiza os detalhes no SQLite somente se o disco ainda estiver favoritado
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

  return (
    <ScrollView style={styles.tela} contentContainerStyle={styles.conteudo}>
      <View style={styles.topo}>
        <CapaDisco uri={disco.imagem} tamanho={164} estilo={styles.capa} />
        <Text style={styles.titulo}>{disco.titulo || 'Título desconhecido'}</Text>
        <Text style={styles.artista}>{disco.artista || 'Artista desconhecido'}</Text>

        <View style={styles.metaLinha}>
          <BadgeFormato formato={disco.formato} />
          {disco.ano ? <Text style={styles.ano}>{disco.ano}</Text> : null}
        </View>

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
            color={favoritado ? '#A94B2B' : '#FFFFFF'}
          />
          <Text
            style={[
              styles.textoBotaoFavorito,
              favoritado && styles.textoBotaoFavoritado,
            ]}
          >
            {favoritado ? 'Remover dos Favoritos' : 'Favoritar'}
          </Text>
        </TouchableOpacity>
      </View>

      {avisoOffline ? (
        <View style={styles.bannerAviso}>
          <Ionicons name="information-circle-outline" size={18} color="#7A4F2B" />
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
          {carregandoMeta ? <ActivityIndicator size="small" color="#A94B2B" /> : null}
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
              <View key={`${faixa.arquivo}-${index}`} style={styles.itemFaixa}>
                <Text style={styles.numeroFaixa}>{index + 1}.</Text>
                <Text style={styles.nomeFaixa} numberOfLines={2}>
                  {faixa.nome}
                </Text>
                {faixa.duracao ? (
                  <Text style={styles.duracaoFaixa}>{faixa.duracao}</Text>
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
    backgroundColor: '#F7F2EC',
  },
  conteudo: {
    padding: 18,
    paddingBottom: 32,
    gap: 16,
  },
  topo: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E7DDD1',
    gap: 8,
  },
  capa: {
    marginBottom: 6,
  },
  titulo: {
    fontSize: 19,
    fontWeight: '800',
    color: '#231C16',
    textAlign: 'center',
  },
  artista: {
    fontSize: 15,
    color: '#6A5B4E',
    textAlign: 'center',
  },
  metaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
  },
  ano: {
    fontSize: 13,
    fontWeight: '600',
    color: '#7A6B5D',
  },
  botaoFavorito: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#A94B2B',
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 8,
    width: '100%',
  },
  botaoFavoritado: {
    backgroundColor: '#FCEEEB',
    borderWidth: 1,
    borderColor: '#E3B4A8',
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
  textoBotaoFavorito: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  textoBotaoFavoritado: {
    color: '#A94B2B',
  },
  bannerAviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F6EAD8',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E6D0B3',
  },
  textoAviso: {
    flex: 1,
    fontSize: 13,
    color: '#6E4726',
  },
  secao: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E7DDD1',
    gap: 6,
  },
  rotuloSecao: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: '#8B7B6B',
  },
  valorSecao: {
    fontSize: 14,
    color: '#2B231C',
    lineHeight: 21,
  },
  cabecalhoFaixas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  semFaixas: {
    fontSize: 14,
    color: '#7A6B5D',
    fontStyle: 'italic',
  },
  listaFaixas: {
    gap: 8,
    marginTop: 4,
  },
  itemFaixa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F1EAE1',
  },
  numeroFaixa: {
    fontSize: 13,
    fontWeight: '700',
    color: '#A94B2B',
    width: 24,
  },
  nomeFaixa: {
    flex: 1,
    fontSize: 14,
    color: '#231C16',
  },
  duracaoFaixa: {
    fontSize: 12,
    color: '#7A6B5D',
    fontWeight: '600',
  },
});
