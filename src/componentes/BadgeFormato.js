import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CORES } from '../theme/cores';

export default function BadgeFormato({ formato }) {
  const eh78 = formato === '78rpm';

  return (
    <View style={[styles.badge, eh78 ? styles.badge78 : styles.badgeLp]}>
      <Ionicons
        name={eh78 ? 'radio-outline' : 'disc-outline'}
        size={12}
        color={eh78 ? CORES.primaria : CORES.ambar}
      />
      <Text style={[styles.texto, eh78 ? styles.texto78 : styles.textoLp]}>
        {eh78 ? '78rpm' : 'LP'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  badgeLp: {
    backgroundColor: CORES.ambarFundo,
  },
  badge78: {
    backgroundColor: CORES.primariaSuave,
  },
  texto: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  textoLp: {
    color: CORES.ambar,
  },
  texto78: {
    color: CORES.primaria,
  },
});
