import React from 'react';
import {
    Modal,
    View,
    Text,
    TextInput,
    KeyboardTypeOptions,
    TouchableOpacity,
} from 'react-native';
import { Colors, Fonts } from '@/constants/theme';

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
    maxLength?: number;
}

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
    maxLength = 200,
}: EditableModalProps) {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View
                style={{
                    flex: 1,
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: 16,
                }}
            >
                <View
                    style={{
                        backgroundColor: Colors.accent,
                        borderRadius: 12,
                        padding: 20,
                        width: '100%',
                        maxWidth: 400,
                    }}
                >
                    <Text
                        style={{
                            fontSize: 18,
                            fontWeight: '700',
                            color: Colors.primary,
                            marginBottom: 12,
                        }}
                    >
                        {title}
                    </Text>

                    <TextInput
                        style={{
                            borderColor: Colors.primary,
                            borderWidth: 1,
                            borderRadius: 8,
                            padding: 12,
                            color: Colors.darkGray,
                            fontFamily: Fonts.sans,
                            fontSize: 14,
                            minHeight: multiline ? 120 : 44,
                            textAlignVertical: multiline ? 'top' : 'center',
                        }}
                        placeholder={placeholder}
                        placeholderTextColor={Colors.lightGray}
                        value={value}
                        onChangeText={onChange}
                        multiline={multiline}
                        numberOfLines={multiline ? 6 : 1}
                        keyboardType={keyboardType}
                        secureTextEntry={secureTextEntry}
                        maxLength={maxLength}
                    />

                    {maxLength && (
                        <Text
                            style={{
                                fontSize: 12,
                                color: Colors.lightGray,
                                marginTop: 8,
                                textAlign: 'right',
                            }}
                        >
                            {value.length}/{maxLength}
                        </Text>
                    )}

                    <View
                        style={{
                            flexDirection: 'row',
                            gap: 12,
                            marginTop: 16,
                        }}
                    >
                        <TouchableOpacity
                            onPress={onClose}
                            style={{
                                flex: 1,
                                paddingVertical: 12,
                                borderRadius: 8,
                                backgroundColor: Colors.lightGray,
                                alignItems: 'center',
                            }}
                        >
                            <Text
                                style={{
                                    color: Colors.white,
                                    fontWeight: '600',
                                }}
                            >
                                Cancel
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={onSave}
                            style={{
                                flex: 1,
                                paddingVertical: 12,
                                borderRadius: 8,
                                backgroundColor: Colors.primary,
                                alignItems: 'center',
                            }}
                        >
                            <Text
                                style={{
                                    color: Colors.white,
                                    fontWeight: '600',
                                }}
                            >
                                Save
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
