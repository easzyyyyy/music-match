import React from 'react';
import { TextInput, KeyboardTypeOptions } from 'react-native';
import { Colors } from '@/constants/theme';
import { EditModal } from './edit-modal';

// -------------------------
// TYPE DEFINITIONS
// -------------------------
export interface EditableModalProps {
  visible: boolean;
  title: string;
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  onSave: () => void;

  placeholder?: string;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
}

// -------------------------
// COMPONENT
// -------------------------
export function EditableModal({
  visible,
  title,
  value,
  onChange,
  onClose,
  onSave,
  placeholder,
  multiline = false,
  keyboardType = 'default',
  secureTextEntry = false,
}: EditableModalProps) {
  return (
    <EditModal
      visible={visible}
      title={title}
      onClose={onClose}
      onSave={onSave}
    >
      <TextInput
        className="border rounded-lg px-3 py-2 mb-4 text-base"
        style={{
          borderColor: Colors.profile.heading,
          color: Colors.profile.heading,
          minHeight: multiline ? 100 : undefined,
        }}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={Colors.profile.description}
        multiline={multiline}
        numberOfLines={multiline ? 6 : 1}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
      />
    </EditModal>
  );
}
