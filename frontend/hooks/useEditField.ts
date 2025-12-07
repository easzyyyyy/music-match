import { useState } from 'react';

export function useEditField(initialValue: string = '') {
    const [value, setValue] = useState(initialValue);
    const [isModalVisible, setIsModalVisible] = useState(false);

    return {
        value,
        setValue,
        isModalVisible,
        open: () => setIsModalVisible(true),
        close: () => setIsModalVisible(false),
    };
}
