import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CapaDisco from './CapaDisco';
import BadgeFormato from './BadgeFormato';
import { CORES, SOMBRA_CARD } from '../theme/cores';

function obterFonte(codigoApi) {
  if (!codigoApi) return '';
  return String(codigoApi).startsWith('deezer:') ? 'Deezer' : 'Archive.org';
}

export default function CardDisco({ disco, aoPressionar, aoRemover }) {
  const fonte = obterFonte(disco.codigo_api);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={aoPressionar}
      activeOpacity={0.82}
    >
      <CapaDisco uri={disco.imagem} tamanho={78} />

      <View style={styles.conteudo}>
        <Text style={styles.titulo} numberOfLines={2}>
          {disco.titulo}
        </Text>
        <Text style={styles.artista} numberOfLines={1}>
          {disco.artista || 'Artista desconhecido'}
        </Text>
        <View style={styles.rodape}>
          <BadgeFormato formato={disco.formato} />
          {disco.ano ? (
            <View style={styles.tagAno}>
              <Text style={styles.ano}>{disco.ano}</Text>
            </View>
          ) : null}
          {fonte ? <Text style={styles.fonte}>{fonte}</Text> : null}
        </View>
      </View>

      {aoRemover ? (
        <TouchableOpacity
          onPress={aoRemover}
          style={styles.botaoRemover}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Remover dos favoritos"
        >
          <Ionicons name="trash-outline" size={19} color={CORES.perigo} />
        </TouchableOpacity>
      ) : (
        <View style={styles.setaBox}>
          <Ionicons name="chevron-forward" size={17} color={CORES.textoSuave} />
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CORES.superficie,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: CORES.borda,
    gap: 12,
    ...SOMBRA_CARD,
  },
  conteudo: {
    flex: 1,
    gap: 4,
  },
  titulo: {
    fontSize: 15,
    fontWeight: '700',
    color: CORES.textoPrincipal,
    lineHeight: 20,
  },
  artista: {
    fontSize: 13,
    color: CORES.textoSecundario,
    fontWeight: '500',
  },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 3,
  },
  tagAno: {
    backgroundColor: CORES.superficieSecundaria,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ano: {
    fontSize: 11,
    color: CORES.textoSecundario,
    fontWeight: '600',
  },
  fonte: {
    fontSize: 11,
    color: CORES.textoSuave,
    fontWeight: '500',
  },
  setaBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: CORES.fundo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoRemover: {
    padding: 9,
    borderRadius: 10,
    backgroundColor: CORES.perigoFundo,
  },
});
