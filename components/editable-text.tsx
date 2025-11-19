import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/theme';

interface EditableTextProps {
  text: string;
  onEdit: () => void;
  align?: 'left' | 'center';
  size?: 'small' | 'base' | 'lg';
  className?: string;
}

export function EditableText({ text, onEdit, align = 'center', size = 'base', className = '' }: EditableTextProps) {
  const sizeClasses = {
    small: 'text-sm',
    base: 'text-base',
    lg: 'text-3xl',
  };

  const alignClass = align === 'center' ? 'text-center' : 'text-left';

  return (
    <TouchableOpacity onPress={onEdit} className={`flex-row items-center gap-2 ${className}`}>
      <Text
        className={`${sizeClasses[size]} font-semibold ${alignClass} flex-1`}
        style={{ color: Colors.profile.heading }}
      >
        {text}
      </Text>
      <Text className="text-lg">✏️</Text>
    </TouchableOpacity>
  );
}
