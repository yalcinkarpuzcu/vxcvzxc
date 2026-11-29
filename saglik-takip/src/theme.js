import { useColorScheme } from 'react-native';

const acik = {
  bg: '#F4F5F7', kart: '#FFFFFF', yazi: '#14171C', soluk: '#6B7280', cizgi: '#E3E6EA',
  ana: '#16A34A', anaYazi: '#FFFFFF', bos: '#E8EBEE', izin: '#9CA3AF', tehlike: '#DC2626',
};
const koyu = {
  bg: '#0E1013', kart: '#1A1D23', yazi: '#F2F3F5', soluk: '#9AA1AD', cizgi: '#2A2E37',
  ana: '#22C55E', anaYazi: '#06210F', bos: '#272B33', izin: '#6B7280', tehlike: '#F87171',
};

export const useTema = () => (useColorScheme() === 'dark' ? koyu : acik);

export const RENKLER = ['#16A34A', '#2563EB', '#9333EA', '#EA580C', '#DB2777', '#0891B2', '#CA8A04', '#475569'];
export const IKONLAR = ['💧', '🏃', '📚', '🧘', '😴', '🥗', '💊', '🚶', '🏋️', '🚭', '✍️', '🦷', '☀️', '🧹', '🎯', '🍎'];
