export const GENERAL_MUSIC_SRC = '/audio/nirvana-something-in-the-way.mp3';
export const WOMEN_MUSIC_SRC = '/Justin Bieber - Beauty And A Beat ft. Nicki Minaj (Official Audio).mp3';
export const LIFTING_MUSIC_SRC = '/DAVID LAID - Outside GYM MOTIVATION.mp3';

export function getMusicTrack({ pathname = '', gender, productId }: { pathname?: string; gender?: string; productId?: number } = {}) {
  if (productId === 3 || productId === 2671 || /^\/product\/(3|2671)$/.test(pathname)) return LIFTING_MUSIC_SRC;
  if (gender === 'mujer' || pathname.startsWith('/mujeres')) return WOMEN_MUSIC_SRC;
  return GENERAL_MUSIC_SRC;
}

export function hasCollectionAudio(pathname: string) {
  return ['/coleccion/spiderman', '/spiderman', '/coleccion/demon-slayer', '/demon-slayer'].some(path => pathname === path || pathname.startsWith(`${path}/`));
}
