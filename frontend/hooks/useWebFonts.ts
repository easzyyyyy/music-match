import { useEffect } from 'react';
import { Platform } from 'react-native';

export function useWebFonts() {
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    // Load fonts dynamically on web using require
    const loadFonts = async () => {
      try {
        const robotoBlackUrl = require('@/assets/fonts/Roboto-Black.ttf');
        const robotoBoldUrl = require('@/assets/fonts/Roboto-Bold.ttf');

        const style = document.createElement('style');
        style.textContent = `
          @font-face {
            font-family: 'Roboto-Black';
            src: url('${robotoBlackUrl}') format('truetype');
            font-weight: 900;
            font-style: normal;
          }
          @font-face {
            font-family: 'Roboto-Bold';
            src: url('${robotoBoldUrl}') format('truetype');
            font-weight: 700;
            font-style: normal;
          }
        `;
        document.head.appendChild(style);
      } catch (error) {
        console.warn('Failed to load fonts:', error);
      }
    };

    loadFonts();
  }, []);
}
