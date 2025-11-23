import React, { ReactNode } from 'react';
import { View, Text } from 'react-native';
import { Colors } from '@/constants/theme';

interface SectionProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export function Section({ title, children, className = 'mb-8' }: SectionProps) {
  return (
    <View className={className}>
      <Text className="text-sm font-medium mb-3" style={{ color: Colors.profile.heading }}>
        {title}
      </Text>
      {children}
    </View>
  );
}
