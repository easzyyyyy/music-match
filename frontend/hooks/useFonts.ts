import * as Font from 'expo-font';
import { useEffect, useState } from 'react';

export function useFonts() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    async function loadFonts() {
      try {
        await Font.loadAsync({
          'Roboto-Black': require('@/assets/fonts/Roboto-Black.ttf'),
          'Roboto-Bold': require('@/assets/fonts/Roboto-Bold.ttf'),
          'Roboto-Regular': require('@/assets/fonts/Roboto-Regular.ttf'),
        });
        setFontsLoaded(true);
      } catch (error) {
        console.error('Error loading fonts:', error);
      }
    }

    loadFonts();
  }, []);

  return fontsLoaded;
}
