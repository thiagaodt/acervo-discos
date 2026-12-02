import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CORES } from '../theme/cores';

export default function CapaDisco({ uri, tamanho = 72, estilo, mostrarCarregamento = false }) {
  const [erroImagem, setErroImagem] = useState(false);
  const [carregando, setCarregando] = useState(Boolean(uri));

  useEffect(() => {
    setErroImagem(false);
    setCarregando(Boolean(uri));
  }, [uri]);

  const mostrarPlaceholder = !uri || erroImagem;
  const raio = tamanho >= 140 ? 16 : 12;

  if (mostrarPlaceholder) {
    return (
      <View
        style={[
          styles.placeholder,
          { width: tamanho, height: tamanho, borderRadius: raio },
          estilo,
        ]}
      >
        <View
          style={[
            styles.vinilExterno,
            {
              width: tamanho * 0.76,
              height: tamanho * 0.76,
              borderRadius: tamanho * 0.38,
            },
          ]}
        >
          <View
            style={[
              styles.sulcoInterno,
              {
                width: tamanho * 0.54,
                height: tamanho * 0.54,
                borderRadius: tamanho * 0.27,
              },
            ]}
          >
            <View
              style={[
                styles.vinilMiolo,
                {
                  width: tamanho * 0.28,
                  height: tamanho * 0.28,
                  borderRadius: tamanho * 0.14,
                },
              ]}
            >
              <Ionicons
                name="musical-notes"
                size={Math.max(12, Math.round(tamanho * 0.16))}
                color={CORES.branco}
              />
            </View>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.moldura,
        { width: tamanho, height: tamanho, borderRadius: raio },
        estilo,
      ]}
    >
      <Image
        source={{ uri }}
        style={[styles.imagem, { width: tamanho, height: tamanho, borderRadius: raio }]}
        resizeMode="cover"
        onLoadEnd={() => setCarregando(false)}
        onError={() => {
          setCarregando(false);
          setErroImagem(true);
        }}
      />
      {mostrarCarregamento && carregando ? (
        <View style={[styles.overlayCarregamento, { borderRadius: raio }]}>
          <ActivityIndicator size="small" color={CORES.branco} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  moldura: {
    overflow: 'hidden',
    backgroundColor: CORES.vinil,
    borderWidth: 1,
    borderColor: 'rgba(29, 23, 19, 0.08)',
  },
  imagem: {
    backgroundColor: CORES.vinil,
  },
  overlayCarregamento: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(29, 23, 19, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    backgroundColor: '#29211B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: CORES.vinilBorda,
  },
  vinilExterno: {
    backgroundColor: '#14100E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#4A3B31',
  },
  sulcoInterno: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2F2620',
  },
  vinilMiolo: {
    backgroundColor: CORES.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
