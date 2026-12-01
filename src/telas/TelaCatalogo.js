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
import { FORMATOS, buscarDiscos } from '../services/archiveApi';

export default function TelaCatalogo({ navigation }) {
  const [termoDigitado, setTermoDigitado] = useState('');
  const [termoAplicado, setTermoAplicado] = useState('');
  const [formatoAtivo, setFormatoAtivo] = useState(FORMATOS.TODOS);
  const [discos, setDiscos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');

  const reqIdRef = useRef(0);
  const abortControllerRef = useRef(null);

  const carregarDiscos = useCallback(async (termo, formato, { pullToRefresh = false } = {}) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const reqId = ++reqIdRef.current;

    if (pullToRefresh) {
      setAtualizando(true);
    } else {
      setCarregando(true);
    }
    setErro('');

    try {
      const resultados = await buscarDiscos({
        termo,
        formato,
        pagina: 1,
        linhas: 25,
        signal: controller.signal,
      });

      if (reqId !== reqIdRef.current) return;
      setDiscos(resultados);
    } catch (e) {
      if (e?.name === 'AbortError' || reqId !== reqIdRef.current) return;
      setErro(e?.message || 'Não foi possível carregar o catálogo.');
      setDiscos([]);
    } finally {
      if (reqId === reqIdRef.current) {
        setCarregando(false);
        setAtualizando(false);
      }
    }
  }, []);

  useEffect(() => {
    carregarDiscos(termoAplicado, formatoAtivo);
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [termoAplicado, formatoAtivo, carregarDiscos]);

  const aoBuscar = () => {
    const termo = termoDigitado.trim();
    if (termo === termoAplicado) {
      carregarDiscos(termo, formatoAtivo);
    } else {
      setTermoAplicado(termo);
    }
  };

  const aoLimpar = () => {
    setTermoDigitado('');
    if (termoAplicado === '') {
      carregarDiscos('', formatoAtivo);
    } else {
      setTermoAplicado('');
    }
  };

  const abrirDetalhes = (disco) => {
    navigation.navigate('Detalhes', { disco });
  };

  const renderizarConteudo = () => {
    if (carregando) {
      return (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color="#A94B2B" />
          <Text style={styles.textoCarregando}>Consultando acervo no Archive.org...</Text>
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
          aoPressionarBotao={() => carregarDiscos(termoAplicado, formatoAtivo)}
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
          carregarDiscos(termoAplicado, formatoAtivo, { pullToRefresh: true })
        }
      />
    );
  };

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <View style={styles.cabecalho}>
        <Text style={styles.tituloApp}>Acervo Discos — LPs & 78rpm</Text>
        <Text style={styles.subtituloApp}>Catálogo histórico via Archive.org</Text>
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
});
