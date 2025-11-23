import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useAuthSession } from '@/providers/AuthProvider';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';
import { Section } from '@/components/section';
import { MenuItem } from '@/components/menu-item';
import { EditableText } from '@/components/editable-text';
import { EditableModal } from '@/components/editable-modal';
import { SectionButton } from '@/components/section-button';
import { TopList } from '@/components/top-list';
import { useEditField } from '@/hooks/use-edit-field';

const descriptionText =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.';

const topTitres = [
  { id: 1, label: 'Titres 1', image: 'https://placehold.co/400.png' },
  { id: 2, label: 'Titres 2', image: 'https://placehold.co/400.png' },
  { id: 3, label: 'Titres 3', image: 'https://placehold.co/400.png' },
  { id: 4, label: 'Titres 4', image: 'https://placehold.co/400.png' },
  { id: 5, label: 'Titres 5', image: 'https://placehold.co/400.png' },
];

const topArtistes = [
  { id: 1, label: 'Artiste 1', image: 'https://placehold.co/400.png' },
  { id: 2, label: 'Artiste 5', image: 'https://placehold.co/400.png' },
  { id: 3, label: 'Artiste 4', image: 'https://placehold.co/400.png' },
  { id: 4, label: 'Artiste 3', image: 'https://placehold.co/400.png' },
  { id: 5, label: 'Artiste 2', image: 'https://placehold.co/400.png' },
];

const musicApps = [
  { id: 1, name: 'Spotify', connected: false },
  { id: 2, name: 'Apple Music', connected: true },
  { id: 3, name: 'Soundcloud', connected: false },
  { id: 4, name: 'Youtube Music', connected: false },
];

export default function ProfileScreen() {
  const { signOut, token } = useAuthSession();
  const router = useRouter();

  // All fields use the same hook
  const pseudo = useEditField(token || 'Pseudo');
  const description = useEditField(descriptionText);
  const email = useEditField('user@example.com');
  const password = useEditField('');

  return (
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: Colors.profile.background }}
    >
      {/* Header */}
      <View className="flex-row items-center px-4 pt-5 pb-4">
        <TouchableOpacity onPress={router.back} className="py-5 px-3">
          <Text className="text-2xl">←</Text>
        </TouchableOpacity>
      </View>

      {/* Main content */}
      <View className="px-4 pb-8">
        {/* Pseudo */}
        <View className="mb-6 items-center">
          <EditableText text={pseudo.value} onEdit={pseudo.open} size="lg" />
        </View>

        {/* Description */}
        <View className="mb-8 items-center">
          <TouchableOpacity
            onPress={description.open}
            className="flex-row items-end gap-2 w-full justify-center"
          >
            <Text
              className="text-base italic leading-5 text-center flex-1"
              style={{ color: Colors.profile.description }}
            >
              {description.value}
            </Text>
            <Text className="text-lg">✏️</Text>
          </TouchableOpacity>
        </View>

        {/* Top lists */}
        <View className="mb-8 flex-row gap-4">
          <TopList title="TOP TITRES" items={topTitres} />
          <TopList title="TOP ARTISTES" items={topArtistes} />
        </View>

        {/* Compte */}
        <Section title="Compte">
          <MenuItem text="Changer mon adresse e-mail" onPress={email.open} />
          <MenuItem text="Changer de mot de passe" onPress={password.open} />
        </Section>

        {/* Music apps */}
        <Section title="Associer une application de musique">
          {musicApps.map((app) => (
            <MenuItem
              key={app.id}
              text={app.name}
              onPress={() => console.log(`Toggle ${app.name}`)}
              rightContent={
                <TouchableOpacity>
                  <Text
                    className="text-sm"
                    style={{ color: Colors.profile.button }}
                  >
                    {app.connected ? 'Dissocier' : 'Associer'}
                  </Text>
                </TouchableOpacity>
              }
            />
          ))}
        </Section>

        {/* Logout */}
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

      {/* MODALS */}
      <EditableModal
        visible={pseudo.visible}
        title="Modifier votre pseudo"
        value={pseudo.value}
        onChange={pseudo.setValue}
        onClose={pseudo.close}
        onSave={() => pseudo.save((v) => console.log('New pseudo:', v))}
        placeholder="Entrez votre pseudo"
      />

      <EditableModal
        visible={description.visible}
        title="Modifier votre description"
        value={description.value}
        onChange={description.setValue}
        onClose={description.close}
        onSave={() =>
          description.save((v) => console.log('New description:', v))
        }
        multiline
        placeholder="Entrez votre description"
      />

      <EditableModal
        visible={email.visible}
        title="Modifier votre e-mail"
        value={email.value}
        onChange={email.setValue}
        onClose={email.close}
        onSave={() => email.save((v) => console.log('New email:', v))}
        keyboardType="email-address"
        placeholder="Entrez votre e-mail"
      />

      <EditableModal
        visible={password.visible}
        title="Modifier votre mot de passe"
        value={password.value}
        onChange={password.setValue}
        onClose={password.close}
        onSave={() => password.save(() => console.log('Password updated'))}
        secureTextEntry
        placeholder="Entrez votre nouveau mot de passe"
      />
    </ScrollView>
  );
}
