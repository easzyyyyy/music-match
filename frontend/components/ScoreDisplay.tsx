import React, { useEffect } from 'react';
import { View, Dimensions, TextInput } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
    useSharedValue,
    useAnimatedProps,
    withTiming,
} from 'react-native-reanimated';
import { Colors } from '@/constants/theme';
import { createTextShadow } from '@/lib/textShadow';

interface ScoreDisplayProps {
    score: number; // 0 to 1
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

export const ScoreDisplay: React.FC<ScoreDisplayProps> = ({ score }) => {
    const progress = useSharedValue(0);

    // Calculate adaptive size based on screen width
    const { width } = Dimensions.get('window');
    const size = Math.min(width * 0.4, 150);

    // Circle dimensions
    const strokeWidth = size * 0.06;
    const glowWidth = strokeWidth * 1.5;
    const radius = (size - glowWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    // Text glow dimensions
    const textGlowRadius = strokeWidth * 0.8;

    // Start animation when score changes
    useEffect(() => {
        progress.value = withTiming(score, { duration: 1000 });
    });

    // Animated props for both circles
    const circleProps = useAnimatedProps(() => ({
        strokeDasharray: [progress.value * circumference, circumference],
    }));

    // Animated props for percentage text
    const textProps = useAnimatedProps(() => ({
        text: `${Math.round(progress.value * 100)}%`,
        defaultValue: `${Math.round(progress.value * 100)}%`,
    }));

    return (
        <View
            style={{
                width: size,
                height: size,
                justifyContent: 'center',
                alignItems: 'center',
            }}
        >
            {/* SVG container for circles */}
            <Svg
                width={size}
                height={size}
                style={{ position: 'absolute' }}
                viewBox={`0 0 ${size} ${size}`}
            >
                {/* Glow circle (background layer) */}
                <AnimatedCircle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={Colors.secondary}
                    strokeWidth={glowWidth}
                    fill="none"
                    animatedProps={circleProps}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    opacity={0.3}
                />

                {/* Progress circle (foreground layer) */}
                <AnimatedCircle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke={Colors.white}
                    strokeWidth={strokeWidth}
                    fill="none"
                    animatedProps={circleProps}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
            </Svg>

            {/* Animated percentage text */}
            <AnimatedTextInput
                animatedProps={textProps}
                editable={false}
                style={{
                    color: Colors.white,
                    fontSize: radius * 0.5,
                    fontWeight: 'bold',
                    textAlign: 'center',
                    width: size * 0.6, // Fixed width to prevent shifting
                    ...createTextShadow({
                        color: Colors.primary,
                        offsetWidth: 0,
                        offsetHeight: 0,
                        radius: textGlowRadius,
                    }),
                }}
            />
        </View>
    );
};
