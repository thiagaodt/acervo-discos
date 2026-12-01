import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CapaDisco from './CapaDisco';
import BadgeFormato from './BadgeFormato';

export default function CardDisco({ disco, aoPressionar, aoRemover }) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={aoPressionar}
      activeOpacity={0.85}
    >
      <CapaDisco uri={disco.imagem} tamanho={74} />

      <View style={styles.conteudo}>
        <Text style={styles.titulo} numberOfLines={2}>
          {disco.titulo}
        </Text>
        <Text style={styles.artista} numberOfLines={1}>
          {disco.artista || 'Artista desconhecido'}
        </Text>
        <View style={styles.rodape}>
          <BadgeFormato formato={disco.formato} />
          {disco.ano ? <Text style={styles.ano}>{disco.ano}</Text> : null}
        </View>
      </View>

      {aoRemover ? (
        <TouchableOpacity
          onPress={aoRemover}
          style={styles.botaoRemover}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Remover dos favoritos"
        >
          <Ionicons name="trash-outline" size={20} color="#B43C2B" />
        </TouchableOpacity>
      ) : (
        <Ionicons name="chevron-forward" size={18} color="#9C8D7E" />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E7DDD1',
    gap: 12,
  },
  conteudo: {
    flex: 1,
    gap: 4,
  },
  titulo: {
    fontSize: 15,
    fontWeight: '700',
    color: '#231C16',
    lineHeight: 20,
  },
  artista: {
    fontSize: 13,
    color: '#6A5B4E',
  },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  ano: {
    fontSize: 12,
    color: '#857566',
    fontWeight: '500',
  },
  botaoRemover: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#FCEEEB',
  },
});
