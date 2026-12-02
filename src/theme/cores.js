import { Platform } from 'react-native';

export const CORES = {
  fundo: '#F6F0E8',
  superficie: '#FFFDF9',
  superficieSecundaria: '#EFE6DA',
  borda: '#E4D9CC',
  bordaSuave: '#EFE7DC',
  primaria: '#B34726',
  primariaSuave: '#FBECE6',
  primariaBorda: '#E7BBAE',
  vinil: '#1D1713',
  vinilBorda: '#3C3028',
  textoPrincipal: '#221B16',
  textoSecundario: '#6B5B4D',
  textoSuave: '#8E7D6E',
  ambar: '#8C4E19',
  ambarFundo: '#F6E7D4',
  avisoFundo: '#F7EBD9',
  avisoBorda: '#E5CFAF',
  avisoTexto: '#6E4726',
  perigo: '#B43C2B',
  perigoFundo: '#FCEEEB',
  branco: '#FFFFFF',
};

export const SOMBRA_CARD = Platform.select({
  ios: {
    shadowColor: '#221B16',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  android: {
    elevation: 2,
  },
  default: {},
});

export const SOMBRA_CAPA = Platform.select({
  ios: {
    shadowColor: '#1D1713',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
  },
  android: {
    elevation: 5,
  },
  default: {},
});
