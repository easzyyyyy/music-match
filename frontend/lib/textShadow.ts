import { Platform } from 'react-native';

interface TextShadowProps {
    color: string;
    offsetWidth?: number;
    offsetHeight?: number;
    radius?: number;
}

/**
 * Creates a cross-platform text shadow style
 * Uses native textShadow* props on mobile and CSS textShadow on web
 */
export function createTextShadow({
    color,
    offsetWidth = 0,
    offsetHeight = 0,
    radius = 0,
}: TextShadowProps) {
    return Platform.select({
        native: {
            textShadowColor: color,
            textShadowOffset: { width: offsetWidth, height: offsetHeight },
            textShadowRadius: radius,
        },
        web: {
            textShadow: `${offsetWidth}px ${offsetHeight}px ${radius}px ${color}`,
        } as any,
    });
}
