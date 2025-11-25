import React, { useState, useRef, useEffect } from 'react';
import {
  Image,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  PanResponder,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import { Colors } from '@/constants/theme';
import { TopList } from '@/components/top-list';
import { useAuthSession } from '@/providers/AuthProvider';
import { BACKEND_URL } from '@/constants/config';

interface TopItem {
  id: string;
  name: string;
  image: string;
  artist?: string;
}

interface UserProfile {
  id: string;
  pseudo: string;
  compatibility: number;
  description: string;
  topTitres: TopItem[];
  topArtistes: TopItem[];
}

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.4;

export default function MatchScreen() {
  const router = useRouter();
  const { token, signOut } = useAuthSession();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<{ display_name?: string } | null>(null);

  // Animation values
  const position = useRef(new Animated.ValueXY()).current;
  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ['-10deg', '0deg', '10deg'],
    extrapolate: 'clamp',
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, SCREEN_WIDTH / 4],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const nopeOpacity = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 4, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true',
        };

        // Fetch current user profile
        const profileResponse = await fetch(`${BACKEND_URL}/user/profile`, { headers });
        if (profileResponse.status === 401) {
          console.log('Token expired or invalid, logging out');
          signOut();
          return;
        }
        if (profileResponse.ok) {
          const data = await profileResponse.json();
          setUserData(data);
        }

        // Fetch user's top tracks and artists
        const [tracksResponse, artistsResponse] = await Promise.all([
          fetch(`${BACKEND_URL}/user/top/tracks`, { headers }),
          fetch(`${BACKEND_URL}/user/top/artists`, { headers }),
        ]);

        let topTracks: TopItem[] = [];
        let topArtists: TopItem[] = [];

        if (tracksResponse.ok) {
          topTracks = await tracksResponse.json();
        }

        if (artistsResponse.ok) {
          topArtists = await artistsResponse.json();
        }

        // Create a mock profile for demonstration
        // TODO: Replace with actual matching algorithm and real user profiles from backend
        const mockProfile: UserProfile = {
          id: '1',
          pseudo: 'Utilisateur similaire',
          compatibility: 75,
          description: 'Cet utilisateur partage des goûts musicaux similaires avec vous. Connectez-vous pour découvrir de nouvelles musiques ensemble!',
          topTitres: topTracks.length > 0 ? topTracks : [],
          topArtistes: topArtists.length > 0 ? topArtists : [],
        };

        setProfiles([mockProfile]);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, signOut]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          swipeRight();
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          swipeLeft();
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      useNativeDriver: false,
    }).start();
  };

  const swipeRight = () => {
    Animated.timing(position, {
      toValue: { x: SCREEN_WIDTH + 100, y: 0 },
      duration: 250,
      useNativeDriver: false,
    }).start(() => onSwipeComplete('right'));
  };

  const swipeLeft = () => {
    Animated.timing(position, {
      toValue: { x: -SCREEN_WIDTH - 100, y: 0 },
      duration: 250,
      useNativeDriver: false,
    }).start(() => onSwipeComplete('left'));
  };

  const onSwipeComplete = (direction: 'left' | 'right') => {
    console.log(
      `Swiped ${direction} on profile:`,
      profiles[currentIndex]?.pseudo
    );
    position.setValue({ x: 0, y: 0 });
    setCurrentIndex((prev) => (prev + 1) % profiles.length);
  };

  const handleLike = () => swipeRight();
  const handlePass = () => swipeLeft();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: Colors.match.background }}>
        <ActivityIndicator size="large" color={Colors.match.primary} />
      </View>
    );
  }

  if (profiles.length === 0) {
    return (
      <View className="flex-1 items-center justify-center px-8" style={{ backgroundColor: Colors.match.background }}>
        <Text className="text-xl text-center mb-4" style={{ color: Colors.match.heading }}>
          Aucun profil disponible pour le moment
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/(authorized)/profile')}
          className="px-6 py-3 rounded-full"
          style={{ backgroundColor: Colors.match.primary }}
        >
          <Text className="text-white font-semibold">Aller au profil</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentProfile = profiles[currentIndex];
  const rotateAndTranslate = {
    transform: [{ rotate }, ...position.getTranslateTransform()],
  };

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: Colors.match.background }}
    >
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 pt-12 pb-4">
        <TouchableOpacity
          onPress={() => router.push('/(authorized)/profile')}
          className="px-6 py-2 rounded-full"
          style={{ backgroundColor: Colors.match.backgroundButton }}
        >
          <Text
            className="font-semibold text-base"
            style={{ color: Colors.match.heading }}
          >
            {userData?.display_name || 'Mon profil'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => console.log('Chat clicked')}
          className="p-2"
        >
          <Image
            source={require('@/assets/images/chat.png')}
            style={{ width: 32, height: 32 }}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>

      {/* Card Container */}
      <View className="flex-1 items-center justify-center">
        <Animated.View
          {...panResponder.panHandlers}
          style={[
            rotateAndTranslate,
            {
              width: SCREEN_WIDTH - 32,
              height: '85%',
            },
          ]}
        >
          {/* Like/Nope Overlays */}
          <Animated.View
            style={{
              opacity: likeOpacity,
              position: 'absolute',
              top: 50,
              left: 40,
              zIndex: 1000,
              transform: [{ rotate: '-30deg' }],
            }}
          >
            <View
              className="px-4 py-2 border-4 rounded-lg"
              style={{ borderColor: Colors.match.primary }}
            >
              <Text
                className="text-3xl font-bold"
                style={{ color: Colors.match.primary }}
              >
                LIKE
              </Text>
            </View>
          </Animated.View>

          <Animated.View
            style={{
              opacity: nopeOpacity,
              position: 'absolute',
              top: 50,
              right: 40,
              zIndex: 1000,
              transform: [{ rotate: '30deg' }],
            }}
          >
            <View
              className="px-4 py-2 border-4 rounded-lg"
              style={{ borderColor: Colors.match.descriptionText }}
            >
              <Text
                className="text-3xl font-bold"
                style={{ color: Colors.match.descriptionText }}
              >
                NOPE
              </Text>
            </View>
          </Animated.View>

          {/* Card Content */}
          <View
            className="flex-1 rounded-3xl overflow-hidden"
            style={{ backgroundColor: Colors.match.backgroundButton }}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            >
              {/* Pseudo */}
              <View className="mt-6 mb-4">
                <Text
                  className="text-center text-3xl font-bold"
                  style={{ color: Colors.match.heading }}
                >
                  {currentProfile.pseudo}
                </Text>
              </View>

              {/* Compatibility Circle */}
              <View className="items-center mb-6">
                <View className="w-32 h-32 items-center justify-center">
                  <Svg
                    width="128"
                    height="128"
                    style={{ position: 'absolute' }}
                  >
                    {/* Progress circle */}
                    <Circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke={Colors.match.circleColor}
                      strokeWidth="5"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 56}`}
                      strokeDashoffset={`${
                        2 *
                        Math.PI *
                        56 *
                        (1 - currentProfile.compatibility / 100)
                      }`}
                      strokeLinecap="round"
                    />
                  </Svg>
                  <Text
                    className="text-5xl font-bold"
                    style={{ color: Colors.match.circleColor }}
                  >
                    {currentProfile.compatibility}%
                  </Text>
                </View>
              </View>

              {/* Description */}
              <View className="px-6 mb-6">
                <Text
                  className="text-center italic text-m leading-5"
                  style={{ color: Colors.match.descriptionText }}
                >
                  {currentProfile.description}
                </Text>
              </View>

              {/* Top Lists */}
              <View className="flex-row px-4 gap-4">
                <TopList title="TOP TITRES" items={currentProfile.topTitres} />
                <TopList
                  title="TOP ARTISTES"
                  items={currentProfile.topArtistes}
                />
              </View>
            </ScrollView>
          </View>
        </Animated.View>
      </View>

      {/* Bottom Actions */}
      <View className="absolute bottom-0 w-full pb-8 items-center">
        {/* Scroll indicator */}
        <View className="mb-4">
          <Image
            source={require('@/assets/images/arrow-bottom.png')}
            style={{ width: 40, height: 40 }}
            resizeMode="contain"
          />
        </View>

        {/* Action Buttons */}
        <View className="flex-row justify-center items-center gap-16">
          {/* Pass Button */}
          <TouchableOpacity onPress={handlePass}>
            <Image
              source={require('@/assets/images/cross.png')}
              style={{ width: 40, height: 40 }}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {/* Like Button */}
          <TouchableOpacity onPress={handleLike}>
            <Image
              source={require('@/assets/images/heart.png')}
              style={{ width: 40, height: 40 }}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
