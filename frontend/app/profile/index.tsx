import React from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';
import { clearToken } from '@/lib/session';
import { useRouter } from 'expo-router';

export default function ProfilePage() {
  const router = useRouter();

  const handleLogout = async () => {
    await clearToken();
    router.replace('/login');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Successfully logged in!</Text>
      <Button title="Logout" onPress={handleLogout} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 16, marginBottom: 20 },
});
