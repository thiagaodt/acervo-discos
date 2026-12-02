import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CORES } from '../theme/cores';

const OPCOES = [
  { id: 'Todos', label: 'Todos', icone: 'albums-outline' },
  { id: 'LP', label: 'LPs', icone: 'disc-outline' },
  { id: '78rpm', label: '78rpm', icone: 'radio-outline' },
];

export default function SeletorFormato({ formatoAtivo, aoSelecionar }) {
  return (
    <View style={styles.container}>
      {OPCOES.map((opcao) => {
        const ativo = formatoAtivo === opcao.id;
        return (
          <TouchableOpacity
            key={opcao.id}
            style={[styles.pill, ativo && styles.pillAtivo]}
            onPress={() => aoSelecionar(opcao.id)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={opcao.icone}
              size={14}
              color={ativo ? CORES.branco : CORES.textoSecundario}
            />
            <Text style={[styles.texto, ativo && styles.textoAtivo]}>{opcao.label}</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: CORES.superficieSecundaria,
    borderWidth: 1,
    borderColor: CORES.borda,
  },
  pillAtivo: {
    backgroundColor: CORES.vinil,
    borderColor: CORES.vinil,
  },
  texto: {
    fontSize: 13,
    fontWeight: '600',
    color: CORES.textoSecundario,
  },
  textoAtivo: {
    color: CORES.branco,
  },
});
