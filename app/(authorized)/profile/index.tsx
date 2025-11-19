import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, TextInput, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthSession } from '@/providers/AuthProvider';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';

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
    const [pseudoValue, setPseudoValue] = useState(token || 'Pseudo');
    const [descriptionValue, setDescriptionValue] = useState(descriptionText);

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
                    <TouchableOpacity onPress={() => setEditingPseudo(true)} className="flex-row items-center gap-2">
                        <Text
                            className="text-3xl font-semibold"
                            style={{ color: Colors.profile.heading }}
                        >
                            {pseudoValue}
                        </Text>
                        <Text className="text-xl">✏️</Text>
                    </TouchableOpacity>
                </View>

                {/* Description Section */}
                <View className="mb-8 items-center">
                    <TouchableOpacity onPress={() => setEditingDescription(true)} className="flex-row items-end gap-2">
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
                    {/* Top Titres */}
                    <View className="flex-1">
                        <Text
                            className="text-center font-semibold text-sm mb-4"
                            style={{ color: Colors.profile.heading, textShadowColor: Colors.profile.titleShadow, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 5 }}
                        >
                            TOP TITRES
                        </Text>
                        <LinearGradient
                            colors={[Colors.profile.gradientStart, Colors.profile.gradientMid, Colors.profile.gradientEnd]}
                            locations={[0, 0.41827, 1]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 0, y: 1 }}
                            style={{ borderRadius: 20, overflow: 'hidden' }}
                        >
                            {topTitres.map((titre) => (
                                <View key={titre.id} className="flex-row items-center px-3 py-2">
                                    <Image
                                        source={{ uri: titre.image }}
                                        className="w-6 h-6 rounded-full mr-3"
                                    />
                                    <Text className="text-white font-medium text-base">{titre.label}</Text>
                                </View>
                            ))}
                        </LinearGradient>
                    </View>

                    {/* Top Artistes */}
                    <View className="flex-1">
                        <Text
                            className="text-center font-semibold text-sm mb-4"
                            style={{ color: Colors.profile.heading, textShadowColor: Colors.profile.gradientStart, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 5 }}
                        >
                            TOP ARTISTES
                        </Text>
                        <LinearGradient
                            colors={[Colors.profile.gradientStart, Colors.profile.gradientMid, Colors.profile.gradientEnd]}
                            locations={[0, 0.41827, 1]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 0, y: 1 }}
                            style={{ borderRadius: 20, overflow: 'hidden' }}
                        >
                            {topArtistes.map((artiste) => (
                                <View key={artiste.id} className="flex-row items-center px-3 py-2">
                                    <Image
                                        source={{ uri: artiste.image }}
                                        className="w-6 h-6 rounded-full mr-3"
                                    />
                                    <Text className="text-white font-medium text-base">{artiste.label}</Text>
                                </View>
                            ))}
                        </LinearGradient>
                    </View>
                </View>

                {/* Compte Section */}
                <View className="mb-8">
                    <Text className="text-sm font-medium mb-3" style={{ color: Colors.profile.heading }}>
                        Compte
                    </Text>
                    
                    {/* Changer email */}
                    <TouchableOpacity className="flex-row items-center px-4 py-3 mb-2 rounded-lg bg-white bg-opacity-50">
                        <Text className="text-sm" style={{ color: Colors.profile.button }}>→</Text>
                        <Text className="text-sm font-medium ml-2 flex-1" style={{ color: Colors.profile.button }}>
                            Changer mon adresse e-mail
                        </Text>
                    </TouchableOpacity>

                    {/* Changer mot de passe */}
                    <TouchableOpacity className="flex-row items-center px-4 py-3 rounded-lg bg-white bg-opacity-50">
                        <Text className="text-sm" style={{ color: Colors.profile.button }}>→</Text>
                        <Text className="text-sm font-medium ml-2 flex-1" style={{ color: Colors.profile.button }}>
                            Changer de mot de passe
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Music Apps Section */}
                <View className="mb-8">
                    <Text className="text-sm font-medium mb-3" style={{ color: Colors.profile.heading }}>
                        Associer une application de musique
                    </Text>
                    
                    {musicApps.map((app) => (
                        <View key={app.id} className="flex-row items-center px-4 py-3 mb-2 rounded-lg bg-white bg-opacity-50">
                            <Text className="text-sm font-medium flex-1" style={{ color: Colors.profile.button }}>
                                {app.name}
                            </Text>
                            <TouchableOpacity>
                                <Text className="text-sm text-white text-opacity-50">
                                    {app.connected ? 'Dissocier' : 'Associer'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>

                {/* Logout and Delete Account */}
                <View className="gap-3">
                    {/* Se déconnecter */}
                    <TouchableOpacity
                        onPress={signOut}
                        className="flex-row items-center justify-center py-3 rounded-full"
                        style={{ backgroundColor: Colors.profile.button }}
                    >
                        <Text className="text-white font-medium text-base">→ Se déconnecter</Text>
                    </TouchableOpacity>

                    {/* Supprimer compte */}
                    <TouchableOpacity
                        className="flex-row items-center justify-center py-3"
                    >
                        <Text className="text-white text-opacity-50 font-medium text-base">× Supprimer mon compte</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Edit Pseudo Modal */}
            <Modal visible={editingPseudo} transparent animationType="fade">
                <View className="flex-1 bg-opacity-30 items-center justify-center px-4" style={{ backgroundColor: Colors.profile.background }}>
                    <View className="bg-white rounded-lg p-6 w-full" style={{ backgroundColor: Colors.profile.background }}>
                        <Text className="text-lg font-semibold mb-4" style={{ color: Colors.profile.heading }}>
                            Modifier votre pseudo
                        </Text>
                        <TextInput
                            className="border rounded-lg px-3 py-2 mb-4 text-base"
                            style={{ borderColor: Colors.profile.heading, color: Colors.profile.heading }}
                            value={pseudoValue}
                            onChangeText={setPseudoValue}
                            placeholder="Entrez votre pseudo"
                            placeholderTextColor={Colors.profile.description}
                        />
                        <View className="flex-row gap-2 justify-end">
                            <TouchableOpacity
                                onPress={() => {
                                    setPseudoValue(token || 'Pseudo');
                                    setEditingPseudo(false);
                                }}
                                className="px-4 py-2 rounded-lg"
                                style={{ backgroundColor: Colors.profile.buttonLight }}
                            >
                                <Text style={{ color: Colors.profile.heading }}>Annuler</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => {
                                    // TODO: Call API to update pseudo
                                    console.log('Update pseudo to:', pseudoValue);
                                    setEditingPseudo(false);
                                }}
                                className="px-4 py-2 rounded-lg"
                                style={{ backgroundColor: Colors.profile.button }}
                            >
                                <Text className="text-white font-medium">Sauvegarder</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Edit Description Modal */}
            <Modal visible={editingDescription} transparent animationType="fade">
                <View className="flex-1 bg-opacity-30 items-center justify-center px-4" style={{ backgroundColor: Colors.profile.background }}>
                    <View className="bg-white rounded-lg p-6 w-full" style={{ backgroundColor: Colors.profile.background }}>
                        <Text className="text-lg font-semibold mb-4" style={{ color: Colors.profile.heading }}>
                            Modifier votre description
                        </Text>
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
                        <View className="flex-row gap-2 justify-end">
                            <TouchableOpacity
                                onPress={() => {
                                    setDescriptionValue(descriptionText);
                                    setEditingDescription(false);
                                }}
                                className="px-4 py-2 rounded-lg"
                                style={{ backgroundColor: Colors.profile.buttonLight }}
                            >
                                <Text style={{ color: Colors.profile.heading }}>Annuler</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => {
                                    // TODO: Call API to update description
                                    console.log('Update description to:', descriptionValue);
                                    setEditingDescription(false);
                                }}
                                className="px-4 py-2 rounded-lg"
                                style={{ backgroundColor: Colors.profile.button }}
                            >
                                <Text className="text-white font-medium">Sauvegarder</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}
