import React, { ReactNode } from 'react';
import { Modal, View, Text } from 'react-native';
import { Colors } from '@/constants/theme';
import { SectionButton } from './section-button';

interface EditModalProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  onSave: () => void;
  children: ReactNode;
}

export function EditModal({
  visible,
  title,
  onClose,
  onSave,
  children,
}: EditModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        className="flex-1 bg-opacity-30 items-center justify-center px-4"
        style={{ backgroundColor: Colors.profile.background }}
      >
        <View
          className="rounded-lg p-6 w-full"
          style={{ backgroundColor: Colors.profile.background }}
        >
          <Text
            className="text-lg font-semibold mb-4"
            style={{ color: Colors.profile.heading }}
          >
            {title}
          </Text>
          {children}
          <View className="flex-row gap-2 justify-end mt-4">
            <SectionButton
              text="Annuler"
              onPress={onClose}
              variant="secondary"
            />
            <SectionButton
              text="Sauvegarder"
              onPress={onSave}
              variant="primary"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
