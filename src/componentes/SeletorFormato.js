import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const OPCOES = ['Todos', 'LP', '78rpm'];

export default function SeletorFormato({ formatoAtivo, aoSelecionar }) {
  return (
    <View style={styles.container}>
      {OPCOES.map((opcao) => {
        const ativo = formatoAtivo === opcao;
        return (
          <TouchableOpacity
            key={opcao}
            style={[styles.pill, ativo && styles.pillAtivo]}
            onPress={() => aoSelecionar(opcao)}
            activeOpacity={0.8}
          >
            <Text style={[styles.texto, ativo && styles.textoAtivo]}>{opcao}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#EFE7DD',
    borderWidth: 1,
    borderColor: '#DFD4C7',
  },
  pillAtivo: {
    backgroundColor: '#2A211B',
    borderColor: '#2A211B',
  },
  texto: {
    fontSize: 13,
    fontWeight: '600',
    color: '#5C4D40',
  },
  textoAtivo: {
    color: '#FAF6F0',
  },
});
