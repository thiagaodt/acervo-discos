import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BarraBusca from '../componentes/BarraBusca';
import CardDisco from '../componentes/CardDisco';
import EstadoLista from '../componentes/EstadoLista';
import SeletorFormato from '../componentes/SeletorFormato';
import { FORMATOS, buscarDiscosPaginado } from '../services/archiveApi';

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
      : `${discos.length} de ${totalResultados || discos.length} discos carregados`
    : 'Catálogo histórico via Archive.org & Deezer';

  const renderizarRodape = () => {
    if (!carregandoMais) return null;
    return (
      <View style={styles.rodapeLista}>
        <ActivityIndicator size="small" color="#A94B2B" />
        <Text style={styles.textoRodape}>Carregando mais discos...</Text>
      </View>
    );
  };

  const renderizarConteudo = () => {
    if (carregando) {
      return (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color="#A94B2B" />
          <Text style={styles.textoCarregando}>Consultando acervo...</Text>
        </View>
      );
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
          subtitulo="Tente outro termo de busca ou altere o filtro de formato."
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
        <Text style={styles.tituloApp}>Acervo Discos — LPs & 78rpm</Text>
        <Text style={styles.subtituloApp}>{subtitulo}</Text>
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
      </View>

      <View style={styles.conteudo}>{renderizarConteudo()}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#F7F2EC',
  },
  cabecalho: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 10,
    backgroundColor: '#F7F2EC',
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFD4',
  },
  tituloApp: {
    fontSize: 20,
    fontWeight: '800',
    color: '#231C16',
  },
  subtituloApp: {
    fontSize: 13,
    color: '#736355',
    marginTop: -6,
  },
  conteudo: {
    flex: 1,
  },
  lista: {
    padding: 16,
    gap: 12,
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  textoCarregando: {
    fontSize: 14,
    color: '#6E5E50',
  },
  rodapeLista: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  textoRodape: {
    fontSize: 13,
    color: '#736355',
  },
});
