import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import BarraBusca from '../componentes/BarraBusca';
import CardDisco from '../componentes/CardDisco';
import EstadoLista from '../componentes/EstadoLista';
import SeletorFormato from '../componentes/SeletorFormato';
import { FORMATOS, buscarDiscosPaginado } from '../services/archiveApi';
import { CORES, SOMBRA_CARD } from '../theme/cores';

const SUGESTOES_RAPIDAS = [
  'Tião Carreiro',
  'Zé Carreiro e Carreirinho',
  'Tonico e Tinoco',
  'Cartola',
  'Miles Davis',
  'Noel Rosa',
];

function EsqueletoCatalogo() {
  return (
    <View style={styles.lista}>
      {[0, 1, 2, 3, 4].map((idx) => (
        <View key={idx} style={styles.esqueletoCard}>
          <View style={styles.esqueletoCapa} />
          <View style={styles.esqueletoCorpo}>
            <View style={[styles.esqueletoLinha, { width: '82%' }]} />
            <View style={[styles.esqueletoLinha, { width: '54%', height: 12 }]} />
            <View style={styles.esqueletoBadges}>
              <View style={styles.esqueletoPill} />
              <View style={[styles.esqueletoPill, { width: 42 }]} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

export default function TelaCatalogo({ navigation }) {
  const [termoDigitado, setTermoDigitado] = useState('');
  const [termoAplicado, setTermoAplicado] = useState('');
  const [formatoAtivo, setFormatoAtivo] = useState(FORMATOS.TODOS);
  const [discos, setDiscos] = useState([]);
  const [totalResultados, setTotalResultados] = useState(0);
  const [temMais, setTemMais] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [erro, setErro] = useState('');

  const reqIdRef = useRef(0);
  const paginaRef = useRef(1);
  const carregandoMaisRef = useRef(false);
  const abortControllerRef = useRef(null);

  const carregarDiscos = useCallback(
    async (termo, formato, { pullToRefresh = false, pagina = 1, acrescentar = false } = {}) => {
      if (acrescentar) {
        if (carregandoMaisRef.current) return;
        carregandoMaisRef.current = true;
        setCarregandoMais(true);
      } else {
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
        }
        carregandoMaisRef.current = false;
        setCarregandoMais(false);
        if (pullToRefresh) {
          setAtualizando(true);
        } else {
          setCarregando(true);
        }
        setErro('');
      }

      const controller = new AbortController();
      if (!acrescentar) {
        abortControllerRef.current = controller;
      }
      const reqId = acrescentar ? reqIdRef.current : ++reqIdRef.current;

      try {
        const { itens, total, temMais: mais } = await buscarDiscosPaginado({
          termo,
          formato,
          pagina,
          linhas: 25,
          signal: controller.signal,
        });

        if (reqId !== reqIdRef.current) return;

        paginaRef.current = pagina;
        setTotalResultados(total);
        setTemMais(mais);

        if (acrescentar) {
          setDiscos((prev) => {
            const vistos = new Set(prev.map((d) => d.codigo_api));
            const novos = itens.filter((d) => !vistos.has(d.codigo_api));
            return [...prev, ...novos];
          });
        } else {
          setDiscos(itens);
        }
      } catch (e) {
        if (e?.name === 'AbortError' || reqId !== reqIdRef.current) return;
        if (!acrescentar) {
          setErro(e?.message || 'Não foi possível carregar o catálogo.');
          setDiscos([]);
          setTemMais(false);
          setTotalResultados(0);
        }
      } finally {
        if (acrescentar) {
          carregandoMaisRef.current = false;
          setCarregandoMais(false);
        } else if (reqId === reqIdRef.current) {
          setCarregando(false);
          setAtualizando(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    carregarDiscos(termoAplicado, formatoAtivo, { pagina: 1, acrescentar: false });
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [termoAplicado, formatoAtivo, carregarDiscos]);

  const aoBuscar = () => {
    const termo = termoDigitado.trim();
    if (termo === termoAplicado) {
      carregarDiscos(termo, formatoAtivo, { pagina: 1, acrescentar: false });
    } else {
      setTermoAplicado(termo);
    }
  };

  const aoSelecionarSugestao = (sugestao) => {
    if (termoAplicado.toLowerCase() === sugestao.toLowerCase()) {
      setTermoDigitado('');
      setTermoAplicado('');
      return;
    }
    setTermoDigitado(sugestao);
    setTermoAplicado(sugestao);
  };

  const aoLimpar = () => {
    setTermoDigitado('');
    if (termoAplicado === '') {
      carregarDiscos('', formatoAtivo, { pagina: 1, acrescentar: false });
    } else {
      setTermoAplicado('');
    }
  };

  const aoCarregarMais = () => {
    if (!temMais || carregando || atualizando || carregandoMaisRef.current) return;
    carregarDiscos(termoAplicado, formatoAtivo, {
      pagina: paginaRef.current + 1,
      acrescentar: true,
    });
  };

  const abrirDetalhes = (disco) => {
    navigation.navigate('Detalhes', { disco });
  };

  const subtitulo = termoAplicado
    ? carregando
      ? `Buscando "${termoAplicado}"...`
      : `${discos.length} de ${totalResultados || discos.length} discos encontrados`
    : 'Acervo histórico no Archive.org & Deezer';

  const renderizarRodape = () => {
    if (carregandoMais) {
      return (
        <View style={styles.rodapeLista}>
          <ActivityIndicator size="small" color={CORES.primaria} />
          <Text style={styles.textoRodape}>Carregando mais discos...</Text>
        </View>
      );
    }
    if (!temMais && discos.length > 0) {
      return (
        <View style={styles.rodapeLista}>
          <Text style={styles.textoRodape}>
            {discos.length} {discos.length === 1 ? 'disco exibido' : 'discos exibidos'}
          </Text>
        </View>
      );
    }
    return null;
  };

  const renderizarConteudo = () => {
    if (carregando) {
      return <EsqueletoCatalogo />;
    }

    if (erro) {
      return (
        <EstadoLista
          icone="cloud-offline-outline"
          titulo="Erro ao carregar catálogo"
          subtitulo={erro}
          textoBotao="Tentar novamente"
          aoPressionarBotao={() =>
            carregarDiscos(termoAplicado, formatoAtivo, { pagina: 1, acrescentar: false })
          }
        />
      );
    }

    if (discos.length === 0) {
      return (
        <EstadoLista
          icone="disc-outline"
          titulo="Nenhum disco encontrado"
          subtitulo="Tente outro artista ou altere o filtro de formato para Todos."
          textoBotao={termoAplicado ? 'Limpar busca' : undefined}
          aoPressionarBotao={termoAplicado ? aoLimpar : undefined}
        />
      );
    }

    return (
      <FlatList
        data={discos}
        keyExtractor={(item) => item.codigo_api}
        renderItem={({ item }) => (
          <CardDisco disco={item} aoPressionar={() => abrirDetalhes(item)} />
        )}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        refreshing={atualizando}
        onRefresh={() =>
          carregarDiscos(termoAplicado, formatoAtivo, {
            pullToRefresh: true,
            pagina: 1,
            acrescentar: false,
          })
        }
        onEndReached={aoCarregarMais}
        onEndReachedThreshold={0.4}
        ListFooterComponent={renderizarRodape}
      />
    );
  };

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <View style={styles.cabecalho}>
        <View style={styles.marcaLinha}>
          <View style={styles.iconeMarca}>
            <Ionicons name="disc" size={20} color={CORES.branco} />
          </View>
          <View style={styles.marcaTextos}>
            <Text style={styles.tituloApp}>Acervo Discos</Text>
            <Text style={styles.subtituloApp}>{subtitulo}</Text>
          </View>
        </View>

        <BarraBusca
          valor={termoDigitado}
          aoMudarTexto={setTermoDigitado}
          aoBuscar={aoBuscar}
          aoLimpar={aoLimpar}
        />

        <SeletorFormato
          formatoAtivo={formatoAtivo}
          aoSelecionar={setFormatoAtivo}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.sugestoesLinha}
        >
          {SUGESTOES_RAPIDAS.map((item) => {
            const ativo = termoAplicado.toLowerCase() === item.toLowerCase();
            return (
              <TouchableOpacity
                key={item}
                style={[styles.chipSugestao, ativo && styles.chipSugestaoAtivo]}
                onPress={() => aoSelecionarSugestao(item)}
                activeOpacity={0.75}
              >
                <Text style={[styles.textoChip, ativo && styles.textoChipAtivo]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.conteudo}>{renderizarConteudo()}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },
  cabecalho: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 10,
    backgroundColor: CORES.fundo,
    borderBottomWidth: 1,
    borderBottomColor: CORES.borda,
  },
  marcaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconeMarca: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: CORES.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marcaTextos: {
    flex: 1,
  },
  tituloApp: {
    fontSize: 21,
    fontWeight: '800',
    color: CORES.textoPrincipal,
    letterSpacing: -0.3,
  },
  subtituloApp: {
    fontSize: 12,
    color: CORES.textoSecundario,
    fontWeight: '500',
    marginTop: 1,
  },
  sugestoesLinha: {
    gap: 7,
    paddingRight: 8,
  },
  chipSugestao: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: CORES.superficie,
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  chipSugestaoAtivo: {
    backgroundColor: CORES.primariaSuave,
    borderColor: CORES.primaria,
  },
  textoChip: {
    fontSize: 12,
    fontWeight: '600',
    color: CORES.textoSecundario,
  },
  textoChipAtivo: {
    color: CORES.primaria,
  },
  conteudo: {
    flex: 1,
  },
  lista: {
    padding: 16,
    gap: 12,
  },
  rodapeLista: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  textoRodape: {
    fontSize: 12,
    fontWeight: '600',
    color: CORES.textoSuave,
  },
  esqueletoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CORES.superficie,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: CORES.borda,
    gap: 12,
    ...SOMBRA_CARD,
  },
  esqueletoCapa: {
    width: 78,
    height: 78,
    borderRadius: 12,
    backgroundColor: CORES.superficieSecundaria,
  },
  esqueletoCorpo: {
    flex: 1,
    gap: 8,
  },
  esqueletoLinha: {
    height: 14,
    borderRadius: 6,
    backgroundColor: CORES.superficieSecundaria,
  },
  esqueletoBadges: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  esqueletoPill: {
    width: 56,
    height: 18,
    borderRadius: 999,
    backgroundColor: CORES.superficieSecundaria,
  },
});
