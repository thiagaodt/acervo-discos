import React from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function BarraBusca({ valor, aoMudarTexto, aoBuscar, aoLimpar }) {
  return (
    <View style={styles.container}>
      <Ionicons name="search" size={18} color="#7A6B5D" style={styles.iconeBusca} />
      <TextInput
        style={styles.input}
        placeholder="Buscar por álbum, artista ou assunto..."
        placeholderTextColor="#9A8C7E"
        value={valor}
        onChangeText={aoMudarTexto}
        returnKeyType="search"
        onSubmitEditing={aoBuscar}
        autoCorrect={false}
      />
      {valor ? (
        <TouchableOpacity
          onPress={aoLimpar}
          style={styles.botaoIcone}
          accessibilityLabel="Limpar busca"
        >
          <Ionicons name="close-circle" size={18} color="#8E7E70" />
        </TouchableOpacity>
      ) : null}
      <TouchableOpacity
        onPress={aoBuscar}
        style={styles.botaoBuscar}
        accessibilityLabel="Executar busca"
      >
        <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E3D9CE',
    paddingLeft: 12,
    paddingRight: 6,
    height: 46,
  },
  iconeBusca: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#231C16',
    paddingVertical: 8,
  },
  botaoIcone: {
    padding: 6,
  },
  botaoBuscar: {
    backgroundColor: '#A94B2B',
    borderRadius: 8,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
});
