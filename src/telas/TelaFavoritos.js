import React, { useCallback, useRef, useState } from 'react';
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
import CardDisco from '../componentes/CardDisco';
import EstadoLista from '../componentes/EstadoLista';
import { listarFavoritos, removerFavorito } from '../database/favoritosDb';

export default function TelaFavoritos({ navigation }) {
  const [favoritos, setFavoritos] = useState([]);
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

  const aoRemover = async (codigoApi) => {
    try {
      await removerFavorito(codigoApi);
      setFavoritos((atual) => atual.filter((item) => item.codigo_api !== codigoApi));
    } catch (e) {
      Alert.alert(
        'Erro ao remover favorito',
        e?.message || 'Não foi possível remover o disco do banco local.'
      );
    }
  };

  const abrirDetalhes = (disco) => {
    navigation.navigate('Detalhes', { disco });
  };

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <View style={styles.cabecalho}>
        <Text style={styles.titulo}>Meus Favoritos</Text>
        <Text style={styles.subtitulo}>
          Discos salvos localmente ({favoritos.length})
        </Text>
      </View>

      {carregandoInicial ? (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color="#A94B2B" />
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
        />
      ) : (
        <FlatList
          data={favoritos}
          keyExtractor={(item) => item.codigo_api}
          renderItem={({ item }) => (
            <CardDisco
              disco={item}
              aoPressionar={() => abrirDetalhes(item)}
              aoRemover={() => aoRemover(item.codigo_api)}
            />
          )}
          contentContainerStyle={styles.lista}
          showsVerticalScrollIndicator={false}
        />
      )}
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
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFD4',
  },
  titulo: {
    fontSize: 20,
    fontWeight: '800',
    color: '#231C16',
  },
  subtitulo: {
    fontSize: 13,
    color: '#736355',
    marginTop: 2,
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
