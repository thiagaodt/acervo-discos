import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function EstadoLista({
  icone = 'disc-outline',
  titulo,
  subtitulo,
  textoBotao,
  aoPressionarBotao,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.circuloIcone}>
        <Ionicons name={icone} size={34} color="#A94B2B" />
      </View>
      <Text style={styles.titulo}>{titulo}</Text>
      {subtitulo ? <Text style={styles.subtitulo}>{subtitulo}</Text> : null}
      {textoBotao && aoPressionarBotao ? (
        <TouchableOpacity style={styles.botao} onPress={aoPressionarBotao} activeOpacity={0.85}>
          <Text style={styles.textoBotao}>{textoBotao}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 40,
  },
  circuloIcone: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#F3E7DF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  titulo: {
    fontSize: 17,
    fontWeight: '700',
    color: '#231C16',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitulo: {
    fontSize: 14,
    color: '#6E5E50',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  botao: {
    backgroundColor: '#A94B2B',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  textoBotao: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
