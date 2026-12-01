import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function BadgeFormato({ formato }) {
  const eh78 = formato === '78rpm';

  return (
    <View style={[styles.badge, eh78 ? styles.badge78 : styles.badgeLp]}>
      <Text style={[styles.texto, eh78 ? styles.texto78 : styles.textoLp]}>
        {eh78 ? '78rpm' : 'LP'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  badgeLp: {
    backgroundColor: '#E9DFD3',
  },
  badge78: {
    backgroundColor: '#F3DFD6',
  },
  texto: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  textoLp: {
    color: '#4B3A2C',
  },
  texto78: {
    color: '#993F22',
  },
});
