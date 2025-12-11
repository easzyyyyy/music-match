import { TouchableOpacity } from 'react-native';
import { EditIcon } from '@/components/icons/EditIcon';
import { ItalicText } from '@/components/ItalicText';

interface EditableTextProps {
    text: string;
    onEdit: () => void;
}

export function EditableText({ text, onEdit }: EditableTextProps) {
    return (
        <TouchableOpacity
            onPress={onEdit}
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
            }}
        >
            <ItalicText>{text}</ItalicText>
            <EditIcon size={20} />
        </TouchableOpacity>
    );
}
