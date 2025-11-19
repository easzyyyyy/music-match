import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { useAuthSession } from '@/providers/AuthProvider';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { Section } from '@/components/section';
import { MenuItem } from '@/components/menu-item';
import { EditableText } from '@/components/editable-text';
import { EditModal } from '@/components/edit-modal';
import { SectionButton } from '@/components/section-button';
import { TopList } from '@/components/top-list';

const test = ""
const descriptionText = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";

const topTitres = [
    { id: 1, label: "Titres 1", image: "https://placehold.co/400.png" },
    { id: 2, label: "Titres 2", image: "https://placehold.co/400.png" },
    { id: 3, label: "Titres 3", image: "https://placehold.co/400.png" },
    { id: 4, label: "Titres 4", image: "https://placehold.co/400.png" },
    { id: 5, label: "Titres 5", image: "https://placehold.co/400.png" },
];

const topArtistes = [
    { id: 1, label: "Artiste 1", image: "https://placehold.co/400.png" },
    { id: 2, label: "Artiste 5", image: "https://placehold.co/400.png" },
    { id: 3, label: "Artiste 4", image: "https://placehold.co/400.png" },
    { id: 4, label: "Artiste 3", image: "https://placehold.co/400.png" },
    { id: 5, label: "Artiste 2", image: "https://placehold.co/400.png" },
];

const musicApps = [
    { id: 1, name: "Spotify", connected: false },
    { id: 2, name: "Apple Music", connected: true },
    { id: 3, name: "Soundcloud", connected: false },
    { id: 4, name: "Youtube Music", connected: false },
];

export default function ProfileScreen() {
    const { signOut, token } = useAuthSession();
    const router = useRouter();
    const [editingPseudo, setEditingPseudo] = useState(false);
    const [editingDescription, setEditingDescription] = useState(false);
    const [editingEmail, setEditingEmail] = useState(false);
    const [editingPassword, setEditingPassword] = useState(false);
    const [pseudoValue, setPseudoValue] = useState(token || 'Pseudo');
    const [descriptionValue, setDescriptionValue] = useState(descriptionText);
    const [emailValue, setEmailValue] = useState('user@example.com');
    const [passwordValue, setPasswordValue] = useState('');

    return (
        <ScrollView
            className="flex-1"
            style={{ backgroundColor: Colors.profile.background }}
        >
            {/* Header */}
            <View className="flex-row items-center px-4 pt-5 pb-4">
                <TouchableOpacity onPress={() => router.back()} className="py-5 px-3">
                    <Text className="text-2xl">←</Text>
                </TouchableOpacity>
            </View>

            {/* Main Content */}
            <View className="px-4 pb-8">
                {/* Pseudo Section */}
                <View className="mb-6 items-center justify-center">
                    <EditableText
                        text={pseudoValue}
                        onEdit={() => setEditingPseudo(true)}
                        size="lg"
                    />
                </View>

                {/* Description Section */}
                <View className="mb-8 items-center">
                    <TouchableOpacity onPress={() => setEditingDescription(true)} className="flex-row items-end gap-2 w-full justify-center">
                        <Text
                            className="text-base italic leading-5 text-center flex-1"
                            style={{ color: Colors.profile.description }}
                        >
                            {descriptionValue}
                        </Text>
                        <Text className="text-lg">✏️</Text>
                    </TouchableOpacity>
                </View>

                {/* Top Titres and Artistes Section */}
                <View className="mb-8 flex-row gap-4">
                    <TopList title="TOP TITRES" items={topTitres} />
                    <TopList title="TOP ARTISTES" items={topArtistes} />
                </View>

                {/* Compte Section */}
                <Section title="Compte">
                    <MenuItem
                        text="Changer mon adresse e-mail"
                        onPress={() => setEditingEmail(true)}
                    />
                    <MenuItem
                        text="Changer de mot de passe"
                        onPress={() => setEditingPassword(true)}
                    />
                </Section>

                {/* Music Apps Section */}
                <Section title="Associer une application de musique">
                    {musicApps.map((app) => (
                        <MenuItem
                            key={app.id}
                            text={app.name}
                            onPress={() => console.log(`Toggle ${app.name}`)}
                            rightContent={
                                <TouchableOpacity>
                                    <Text className="text-sm" style={{ color: Colors.profile.button }}>
                                        {app.connected ? 'Dissocier' : 'Associer'}
                                    </Text>
                                </TouchableOpacity>
                            }
                        />
                    ))}
                </Section>

                {/* Logout and Delete Account */}
                <View className="gap-3">
                    <SectionButton
                        text="Se déconnecter"
                        onPress={signOut}
                        variant="primary"
                    />
                    <SectionButton
                        text="Supprimer mon compte"
                        onPress={() => console.log('Delete account')}
                        variant="secondary"
                    />
                </View>
            </View>

            {/* Edit Pseudo Modal */}
            <EditModal
                visible={editingPseudo}
                title="Modifier votre pseudo"
                onClose={() => {
                    setPseudoValue(token || 'Pseudo');
                    setEditingPseudo(false);
                }}
                onSave={() => {
                    console.log('Update pseudo to:', pseudoValue);
                    setEditingPseudo(false);
                }}
            >
                <TextInput
                    className="border rounded-lg px-3 py-2 mb-4 text-base"
                    style={{ borderColor: Colors.profile.heading, color: Colors.profile.heading }}
                    value={pseudoValue}
                    onChangeText={setPseudoValue}
                    placeholder="Entrez votre pseudo"
                    placeholderTextColor={Colors.profile.description}
                />
            </EditModal>

            {/* Edit Description Modal */}
            <EditModal
                visible={editingDescription}
                title="Modifier votre description"
                onClose={() => {
                    setDescriptionValue(descriptionText);
                    setEditingDescription(false);
                }}
                onSave={() => {
                    console.log('Update description to:', descriptionValue);
                    setEditingDescription(false);
                }}
            >
                <TextInput
                    className="border rounded-lg px-3 py-2 mb-4 text-base"
                    style={{ borderColor: Colors.profile.heading, color: Colors.profile.heading, minHeight: 100 }}
                    value={descriptionValue}
                    onChangeText={setDescriptionValue}
                    placeholder="Entrez votre description"
                    placeholderTextColor={Colors.profile.description}
                    multiline
                    numberOfLines={6}
                />
            </EditModal>

            {/* Edit Email Modal */}
            <EditModal
                visible={editingEmail}
                title="Modifier votre e-mail"
                onClose={() => {
                    setEmailValue('user@example.com');
                    setEditingEmail(false);
                }}
                onSave={() => {
                    console.log('Update email to:', emailValue);
                    setEditingEmail(false);
                }}
            >
                <TextInput
                    className="border rounded-lg px-3 py-2 mb-4 text-base"
                    style={{ borderColor: Colors.profile.heading, color: Colors.profile.heading }}
                    value={emailValue}
                    onChangeText={setEmailValue}
                    placeholder="Entrez votre e-mail"
                    placeholderTextColor={Colors.profile.description}
                    keyboardType="email-address"
                />
            </EditModal>

            {/* Edit Password Modal */}
            <EditModal
                visible={editingPassword}
                title="Modifier votre mot de passe"
                onClose={() => {
                    setPasswordValue('');
                    setEditingPassword(false);
                }}
                onSave={() => {
                    console.log('Update password');
                    setPasswordValue('');
                    setEditingPassword(false);
                }}
            >
                <TextInput
                    className="border rounded-lg px-3 py-2 mb-4 text-base"
                    style={{ borderColor: Colors.profile.heading, color: Colors.profile.heading }}
                    value={passwordValue}
                    onChangeText={setPasswordValue}
                    placeholder="Entrez votre nouveau mot de passe"
                    placeholderTextColor={Colors.profile.description}
                    secureTextEntry
                />
            </EditModal>
        </ScrollView>
    );
}
