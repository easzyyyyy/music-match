import React from 'react';
import { View } from 'react-native';
import { Match } from '@/lib/matchesService';
import { TopList } from '@/components/TopList';
import { UsernameDisplay } from '@/components/UsernameDisplay';
import { ItalicText } from '@/components/ItalicText';
import { Colors } from '@/constants/theme';
import { ScoreDisplay } from '@/components/ScoreDisplay';

interface MatchCardProps {
    card: Match;
}

export const MatchCard: React.FC<MatchCardProps> = ({ card }) => (
    <View
        style={{
            width: '100%',
            height: '100%',
            borderWidth: 2,
            borderColor: Colors.white,
            borderRadius: 24,
            backgroundColor: Colors.accent,
            padding: 16,
        }}
    >
        {/* Header section with username and score */}
        <View className="items-center mb-4">
            <UsernameDisplay username={card.username} />

            <View className="my-3">
                <ScoreDisplay score={card.score} />
            </View>

            {card.description ? (
                <ItalicText style={{ marginVertical: 8 }}>
                    {card.description}
                </ItalicText>
            ) : null}
        </View>

        {/* Top lists section - takes remaining space */}
        <View className="flex-1 flex-row gap-4">
            <View className="flex-1">
                <TopList title="Top Tracks" items={card.topTracks} />
            </View>
            <View className="flex-1">
                <TopList title="Top Artists" items={card.topArtists} />
            </View>
        </View>
    </View>
);
