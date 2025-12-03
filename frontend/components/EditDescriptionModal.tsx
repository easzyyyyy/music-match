import React from 'react';
import { View, Modal, Text, TextInput, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/theme';

interface EditDescriptionModalProps {
    visible: boolean;
    value: string;
    onChange: (text: string) => void;
    onClose: () => void;
    onSave: () => void;
}

export function EditDescriptionModal({
    visible,
    value,
    onChange,
    onClose,
    onSave,
}: EditDescriptionModalProps) {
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
                        Edit Description
                    </Text>

                    <TextInput
                        style={{
                            borderColor: Colors.primary,
                            borderWidth: 1,
                            borderRadius: 8,
                            padding: 12,
                            color: Colors.darkGray,
                            fontFamily: 'Roboto',
                            fontSize: 14,
                            minHeight: 120,
                            textAlignVertical: 'top',
                        }}
                        placeholder="Enter your description..."
                        placeholderTextColor={Colors.lightGray}
                        value={value}
                        onChangeText={onChange}
                        multiline
                        maxLength={200}
                    />

                    <Text
                        style={{
                            fontSize: 12,
                            color: Colors.lightGray,
                            marginTop: 8,
                            textAlign: 'right',
                        }}
                    >
                        {value.length}/200
                    </Text>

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
                                    color: Colors.darkGray,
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
