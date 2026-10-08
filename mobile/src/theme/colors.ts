// Tokens do design (PetStay.dc.html), convertidos de oklch para hex.
export const light = {
  bg: '#fbf4eb',
  surface: '#fffdf9',
  surface2: '#f3e7da',
  ink: '#33221a',
  muted: '#6c594f',
  line: '#e4d8cd',
  accent: '#c35f36',
  accentInk: '#fefbf8',
  soft: '#ffddca',
  softInk: '#81300f',
  greenSoft: '#d1f2d7',
  greenInk: '#115629',
  amberSoft: '#fae6bb',
  amberInk: '#784900',
  redSoft: '#ffd8d4',
  redInk: '#932b2a',
  stripe1: '#f1e2d4',
  stripe2: '#f7ede2',
  shadow: '#422518',
};

export type Colors = typeof light;

export const dark: Colors = {
  bg: '#1c1410',
  surface: '#281e19',
  surface2: '#362b25',
  ink: '#f5ede4',
  muted: '#bbaea5',
  line: '#433831',
  accent: '#e7885d',
  accentInk: '#1e130e',
  soft: '#512d1c',
  softInk: '#ffc9a9',
  greenSoft: '#193b22',
  greenInk: '#a1e4ae',
  amberSoft: '#48340e',
  amberInk: '#f6d389',
  redSoft: '#542523',
  redInk: '#ffbab3',
  stripe1: '#2f241e',
  stripe2: '#362b25',
  shadow: '#000000',
};

export const fonts = {
  display: 'Fredoka_600SemiBold',
  regular: 'Nunito_400Regular',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extrabold: 'Nunito_800ExtraBold',
  mono: 'JetBrainsMono_400Regular',
};

export const radius = { sm: 14, md: 16, lg: 22, xl: 28, xxl: 32, pill: 999 };
