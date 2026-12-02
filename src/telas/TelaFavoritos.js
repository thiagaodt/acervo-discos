import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import BarraBusca from '../componentes/BarraBusca';
import CardDisco from '../componentes/CardDisco';
import EstadoLista from '../componentes/EstadoLista';
import SeletorFormato from '../componentes/SeletorFormato';
import { listarFavoritos, removerFavorito } from '../database/favoritosDb';
import { CORES } from '../theme/cores';

export default function TelaFavoritos({ navigation }) {
  const [favoritos, setFavoritos] = useState([]);
  const [filtroTexto, setFiltroTexto] = useState('');
  const [formatoAtivo, setFormatoAtivo] = useState('Todos');
  const [carregandoInicial, setCarregandoInicial] = useState(true);
  const [erro, setErro] = useState('');
  const jaCarregouRef = useRef(false);

  const carregarFavoritos = useCallback(async () => {
    if (!jaCarregouRef.current) {
      setCarregandoInicial(true);
    }
    setErro('');
    try {
      const lista = await listarFavoritos();
      setFavoritos(lista);
      jaCarregouRef.current = true;
    } catch (e) {
      setErro(e?.message || 'Não foi possível ler os favoritos do banco local.');
    } finally {
      setCarregandoInicial(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarFavoritos();
    }, [carregarFavoritos])
  );

  const favoritosFiltrados = useMemo(() => {
    const termo = filtroTexto.trim().toLowerCase();
    return favoritos.filter((item) => {
      if (formatoAtivo !== 'Todos' && item.formato !== formatoAtivo) {
        return false;
      }
      if (!termo) return true;
      return (
        String(item.titulo || '').toLowerCase().includes(termo) ||
        String(item.artista || '').toLowerCase().includes(termo) ||
        String(item.ano || '').toLowerCase().includes(termo)
      );
    });
  }, [favoritos, filtroTexto, formatoAtivo]);

  const confirmarRemocao = (disco) => {
    Alert.alert(
      'Remover dos favoritos',
      `Deseja remover "${disco.titulo}" da sua coleção offline?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: async () => {
            try {
              await removerFavorito(disco.codigo_api);
              setFavoritos((atual) =>
                atual.filter((item) => item.codigo_api !== disco.codigo_api)
              );
            } catch (e) {
              Alert.alert(
                'Erro ao remover favorito',
                e?.message || 'Não foi possível remover o disco do banco local.'
              );
            }
          },
        },
      ]
    );
  };

  const abrirDetalhes = (disco) => {
    navigation.navigate('Detalhes', { disco });
  };

  const irParaCatalogo = () => {
    navigation.navigate('Catálogo');
  };

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <View style={styles.cabecalho}>
        <View style={styles.marcaLinha}>
          <View style={styles.iconeMarca}>
            <Ionicons name="heart" size={19} color={CORES.branco} />
          </View>
          <View style={styles.marcaTextos}>
            <Text style={styles.titulo}>Meus Favoritos</Text>
            <Text style={styles.subtitulo}>
              {favoritos.length}{' '}
              {favoritos.length === 1 ? 'disco salvo offline' : 'discos salvos offline'}
            </Text>
          </View>
        </View>

        {favoritos.length > 0 ? (
          <View style={styles.controlesFiltro}>
            <BarraBusca
              valor={filtroTexto}
              aoMudarTexto={setFiltroTexto}
              aoBuscar={() => {}}
              aoLimpar={() => setFiltroTexto('')}
              placeholder="Filtrar favoritos offline..."
              mostrarBotaoEnviar={false}
            />
            <SeletorFormato
              formatoAtivo={formatoAtivo}
              aoSelecionar={setFormatoAtivo}
            />
          </View>
        ) : null}
      </View>

      {carregandoInicial ? (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color={CORES.primaria} />
        </View>
      ) : erro ? (
        <EstadoLista
          icone="alert-circle-outline"
          titulo="Erro ao carregar favoritos"
          subtitulo={erro}
          textoBotao="Tentar novamente"
          aoPressionarBotao={carregarFavoritos}
        />
      ) : favoritos.length === 0 ? (
        <EstadoLista
          icone="heart-outline"
          titulo="Nenhum favorito salvo"
          subtitulo="Explore o catálogo e toque em Favoritar para guardar discos e acessá-los mesmo offline."
          textoBotao="Explorar catálogo"
          aoPressionarBotao={irParaCatalogo}
        />
      ) : favoritosFiltrados.length === 0 ? (
        <EstadoLista
          icone="search-outline"
          titulo="Nenhum favorito corresponde ao filtro"
          subtitulo="Limpe a pesquisa ou mude o formato selecionado."
          textoBotao="Limpar filtros"
          aoPressionarBotao={() => {
            setFiltroTexto('');
            setFormatoAtivo('Todos');
          }}
        />
      ) : (
        <FlatList
          data={favoritosFiltrados}
          keyExtractor={(item) => item.codigo_api}
          renderItem={({ item }) => (
            <CardDisco
              disco={item}
              aoPressionar={() => abrirDetalhes(item)}
              aoRemover={() => confirmarRemocao(item)}
            />
          )}
          contentContainerStyle={styles.lista}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
        />
      )}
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
  titulo: {
    fontSize: 21,
    fontWeight: '800',
    color: CORES.textoPrincipal,
    letterSpacing: -0.3,
  },
  subtitulo: {
    fontSize: 12,
    color: CORES.textoSecundario,
    fontWeight: '500',
    marginTop: 1,
  },
  controlesFiltro: {
    gap: 10,
  },
  lista: {
    padding: 16,
    gap: 12,
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
