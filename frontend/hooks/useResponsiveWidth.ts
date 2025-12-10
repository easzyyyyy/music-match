import { useWindowDimensions } from 'react-native';

/**
 * Hook pour obtenir une largeur responsive
 * @param mobilePercent - Pourcentage de largeur sur mobile (défaut: 90%)
 * @param maxWidth - Largeur maximale en pixels (défaut: 400)
 * @param breakpoint - Point de rupture pour considérer comme desktop (défaut: 600)
 * @returns Largeur calculée
 */
export function useResponsiveWidth(
    mobilePercent: number = 90,
    maxWidth: number = 400,
    breakpoint: number = 600
): number {
    const { width } = useWindowDimensions();

    if (width > breakpoint) {
        return maxWidth;
    }

    return Math.min((width * mobilePercent) / 100, maxWidth);
}
