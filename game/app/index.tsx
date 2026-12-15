import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { NumberCharacter } from '../src/components/NumberCharacter';
import { BigButton } from '../src/components/BigButton';
import { COLORS } from '../src/theme';

export default function Welcome() {
  const router = useRouter();
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Build Your Number</Text>
      <NumberCharacter n={1} size={260} happy />
      <BigButton label="Play" onPress={() => router.push('/world')} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'space-evenly', padding: 24 },
  title: { fontSize: 48, fontWeight: '900', color: COLORS.ink, textAlign: 'center' },
});
