import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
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
import { BACKEND_URL } from '@/constants/config';

const descriptionText =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.';

interface SpotifyUser {
  display_name: string;
  email: string;
  images?: { url: string }[];
  id: string;
}

interface TopItem {
  id: string;
  name: string;
  image: string;
  artist?: string;
}

export default function ProfileScreen() {
  const { signOut, token, connectedPlatforms } = useAuthSession();
  const router = useRouter();
  const [userData, setUserData] = useState<SpotifyUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [topTracks, setTopTracks] = useState<TopItem[]>([]);
  const [topArtists, setTopArtists] = useState<TopItem[]>([]);

  // All fields use the same hook
  const pseudo = useEditField('Pseudo');
  const description = useEditField(descriptionText);
  const email = useEditField('user@example.com');
  const password = useEditField('');

  useEffect(() => {
    const fetchUserData = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const headers = {
          'Authorization': `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true'
        };

        // Fetch user profile
        const profileResponse = await fetch(`${BACKEND_URL}/user/profile`, { headers });
        if (profileResponse.status === 401) {
          const errorData = await profileResponse.json().catch(() => ({}));
          console.log('Auth error:', errorData);
          
          // Show error message if it's a 403 (not authorized)
          if (errorData.statusCode === 403) {
            Alert.alert(
              'Account Not Authorized',
              errorData.error || 'Your Spotify account is not authorized to use this app yet. Please contact the administrator.',
              [{ text: 'OK', onPress: () => signOut() }]
            );
          } else {
            console.log('Token expired or invalid, logging out');
            signOut();
          }
          return;
        }
        if (profileResponse.ok) {
          const data = await profileResponse.json();
          setUserData(data);
          if (data.display_name) pseudo.setValue(data.display_name);
          if (data.email) email.setValue(data.email);
        }

        // Fetch top tracks
        const tracksResponse = await fetch(`${BACKEND_URL}/user/top/tracks`, { headers });
        if (tracksResponse.status === 401) {
          console.log('Token expired or invalid, logging out');
          signOut();
          return;
        }
        if (tracksResponse.ok) {
          const tracks = await tracksResponse.json();
          setTopTracks(tracks);
        }

        // Fetch top artists
        const artistsResponse = await fetch(`${BACKEND_URL}/user/top/artists`, { headers });
        if (artistsResponse.status === 401) {
          console.log('Token expired or invalid, logging out');
          signOut();
          return;
        }
        if (artistsResponse.ok) {
          const artists = await artistsResponse.json();
          setTopArtists(artists);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [token]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: Colors.profile.background }}>
        <ActivityIndicator size="large" color={Colors.profile.description} />
      </View>
    );
  }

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
          <TopList 
            title="TOP TITRES" 
            items={topTracks.length > 0 ? topTracks : [
              { id: '1', name: loading ? 'Loading...' : 'No data yet', image: 'https://via.placeholder.com/400', artist: loading ? '' : 'Start listening to music!' }
            ]} 
          />
          <TopList 
            title="TOP ARTISTES" 
            items={topArtists.length > 0 ? topArtists : [
              { id: '1', name: loading ? 'Loading...' : 'No data yet', image: 'https://via.placeholder.com/400' }
            ]} 
          />
        </View>

        {/* Compte */}
        <Section title="Compte">
          <MenuItem text="Changer mon adresse e-mail" onPress={email.open} />
          <MenuItem text="Changer de mot de passe" onPress={password.open} />
        </Section>

        {/* Music apps */}
        <Section title="Associer une application de musique">
          <MenuItem
            text="Spotify"
            onPress={() => console.log('Spotify login')}
            rightContent={
              <Text className="text-sm" style={{ color: connectedPlatforms.spotify ? Colors.profile.button : Colors.profile.description }}>
                {connectedPlatforms.spotify ? 'Connecté' : 'Non connecté'}
              </Text>
            }
          />
          <MenuItem
            text="YouTube Music"
            onPress={() => console.log('YouTube Music login')}
            rightContent={
              <Text className="text-sm" style={{ color: connectedPlatforms.youtubeMusic ? Colors.profile.button : Colors.profile.description }}>
                {connectedPlatforms.youtubeMusic ? 'Connecté' : 'Non connecté'}
              </Text>
            }
          />
          <MenuItem
            text="SoundCloud"
            onPress={() => console.log('SoundCloud login')}
            rightContent={
              <Text className="text-sm" style={{ color: connectedPlatforms.soundcloud ? Colors.profile.button : Colors.profile.description }}>
                {connectedPlatforms.soundcloud ? 'Connecté' : 'Non connecté'}
              </Text>
            }
          />
          <MenuItem
            text="Apple Music"
            onPress={() => console.log('Apple Music login')}
            rightContent={
              <Text className="text-sm" style={{ color: connectedPlatforms.appleMusic ? Colors.profile.button : Colors.profile.description }}>
                {connectedPlatforms.appleMusic ? 'Connecté' : 'Non connecté'}
              </Text>
            }
          />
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
