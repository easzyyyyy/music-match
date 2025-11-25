import { useState } from 'react';

export function useEditField(initialValue: string) {
  const [value, setValue] = useState(initialValue);
  const [visible, setVisible] = useState(false);

  return {
    value,
    setValue,
    visible,
    open: () => setVisible(true),
    close: () => {
      setValue(initialValue);
      setVisible(false);
    },
    save: (callback?: (v: string) => void) => {
      callback?.(value);
      setVisible(false);
    },
  };
}
