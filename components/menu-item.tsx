import React from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { Colors } from '@/constants/theme';

interface MenuItemProps {
  text: string;
  icon?: string;
  onPress: () => void;
  rightContent?: React.ReactNode;
}

export function MenuItem({ text, icon, onPress, rightContent }: MenuItemProps) {
  return (
    <TouchableOpacity 
      onPress={onPress}
      className="flex-row items-center px-4 py-3 mb-2 rounded-lg bg-white bg-opacity-50"
    >
      {icon && (
        <Text className="text-sm mr-2" style={{ color: Colors.profile.button }}>
          {icon}
        </Text>
      )}
      <Text className="text-sm font-medium flex-1" style={{ color: Colors.profile.button }}>
        {text}
      </Text>
      {rightContent}
    </TouchableOpacity>
  );
}
