import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CORES, SOMBRA_CARD } from '../theme/cores';

export default function BarraBusca({
  valor,
  aoMudarTexto,
  aoBuscar,
  aoLimpar,
  placeholder = 'Buscar artista, álbum ou assunto...',
  mostrarBotaoEnviar = true,
}) {
  const [focado, setFocado] = useState(false);

  return (
    <View style={[styles.container, focado && styles.containerFocado]}>
      <Ionicons
        name="search"
        size={18}
        color={focado ? CORES.primaria : CORES.textoSuave}
        style={styles.iconeBusca}
      />
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={CORES.textoSuave}
        value={valor}
        onChangeText={aoMudarTexto}
        returnKeyType="search"
        onSubmitEditing={aoBuscar}
        onFocus={() => setFocado(true)}
        onBlur={() => setFocado(false)}
        autoCorrect={false}
        clearButtonMode="never"
      />
      {valor ? (
        <TouchableOpacity
          onPress={aoLimpar}
          style={styles.botaoIcone}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Limpar busca"
        >
          <Ionicons name="close-circle" size={19} color={CORES.textoSuave} />
        </TouchableOpacity>
      ) : null}
      {mostrarBotaoEnviar ? (
        <TouchableOpacity
          onPress={aoBuscar}
          style={styles.botaoBuscar}
          activeOpacity={0.85}
          accessibilityLabel="Executar busca"
        >
          <Ionicons name="arrow-forward" size={16} color={CORES.branco} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CORES.superficie,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: CORES.borda,
    paddingLeft: 12,
    paddingRight: 6,
    height: 48,
    ...SOMBRA_CARD,
  },
  containerFocado: {
    borderColor: CORES.primaria,
  },
  iconeBusca: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: CORES.textoPrincipal,
    paddingVertical: 8,
  },
  botaoIcone: {
    padding: 6,
  },
  botaoBuscar: {
    backgroundColor: CORES.primaria,
    borderRadius: 10,
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
});
