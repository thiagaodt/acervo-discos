import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CORES } from '../theme/cores';

export default function EstadoLista({
  icone = 'disc-outline',
  titulo,
  subtitulo,
  textoBotao,
  aoPressionarBotao,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.circuloExterno}>
        <View style={styles.circuloIcone}>
          <Ionicons name={icone} size={32} color={CORES.primaria} />
        </View>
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
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  circuloExterno: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: CORES.superficieSecundaria,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  circuloIcone: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: CORES.primariaSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: {
    fontSize: 18,
    fontWeight: '800',
    color: CORES.textoPrincipal,
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitulo: {
    fontSize: 14,
    color: CORES.textoSecundario,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  botao: {
    backgroundColor: CORES.primaria,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 12,
  },
  textoBotao: {
    color: CORES.branco,
    fontSize: 14,
    fontWeight: '700',
  },
});
