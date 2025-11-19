import React from 'react';
import { TouchableOpacity, Text, ViewStyle } from 'react-native';
import { Colors } from '@/constants/theme';

interface SectionButtonProps {
  text: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  style?: ViewStyle;
}

export function SectionButton({ text, onPress, variant = 'secondary', style }: SectionButtonProps) {
  const isPrimary = variant === 'primary';
  const backgroundColor = isPrimary ? Colors.profile.button : Colors.profile.buttonLight;
  const textColor = isPrimary ? 'white' : Colors.profile.heading;

  return (
    <TouchableOpacity
      onPress={onPress}
      className="px-4 py-2 rounded-lg"
      style={[{ backgroundColor }, style]}
    >
      <Text style={{ color: textColor }} className="font-medium">
        {text}
      </Text>
    </TouchableOpacity>
  );
}
