import { useState, useEffect } from 'react';

export function useEditField(
    defaultValue: string = '',
    fetchFn?: () => Promise<string>,
    saveFn?: (value: string) => Promise<void>
) {
    const [value, setValue] = useState(defaultValue);
    const [editValue, setEditValue] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [loading, setLoading] = useState(false);

    // Update value when defaultValue changes
    useEffect(() => {
        setValue(defaultValue);
    }, [defaultValue]);

    // Fetch initial value if fetchFn provided
    useEffect(() => {
        if (fetchFn) {
            fetchFn().then(setValue).catch(console.error);
        }
    }, [fetchFn]);

    const open = () => {
        setEditValue(value);
        setIsModalVisible(true);
    };

    const close = () => {
        setIsModalVisible(false);
    };

    const save = async () => {
        if (saveFn) {
            setLoading(true);
            try {
                await saveFn(editValue);
                setValue(editValue);
                setIsModalVisible(false);
            } finally {
                setLoading(false);
            }
        } else {
            setIsModalVisible(false);
        }
    };

    return {
        value,
        editValue,
        setEditValue,
        isModalVisible,
        loading,
        open,
        close,
        save,
    };
}
