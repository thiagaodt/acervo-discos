import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function CapaDisco({ uri, tamanho = 72, estilo }) {
  const [erroImagem, setErroImagem] = useState(false);

  useEffect(() => {
    setErroImagem(false);
  }, [uri]);

  const mostrarPlaceholder = !uri || erroImagem;

  if (mostrarPlaceholder) {
    return (
      <View
        style={[
          styles.placeholder,
          { width: tamanho, height: tamanho, borderRadius: 10 },
          estilo,
        ]}
      >
        <View style={[styles.vinilExterno, { width: tamanho * 0.72, height: tamanho * 0.72, borderRadius: tamanho * 0.36 }]}>
          <View style={[styles.vinilMiolo, { width: tamanho * 0.26, height: tamanho * 0.26, borderRadius: tamanho * 0.13 }]}>
            <Ionicons name="musical-notes" size={Math.max(12, Math.round(tamanho * 0.16))} color="#F5EFE6" />
          </View>
        </View>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={[
        styles.imagem,
        { width: tamanho, height: tamanho, borderRadius: 10 },
        estilo,
      ]}
      resizeMode="cover"
      onError={() => setErroImagem(true)}
    />
  );
}

const styles = StyleSheet.create({
  imagem: {
    backgroundColor: '#2A231E',
  },
  placeholder: {
    backgroundColor: '#2A231E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#40352C',
  },
  vinilExterno: {
    backgroundColor: '#14110F',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#59483B',
  },
  vinilMiolo: {
    backgroundColor: '#B85D3B',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
