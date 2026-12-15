import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { BigButton } from '../src/components/BigButton';
import { useProgress } from '../src/hooks/useProgress';
import { COLORS, NUMBER_COLORS } from '../src/theme';

export default function World() {
  const router = useRouter();
  const { progress } = useProgress();
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Pick a number</Text>
      <View style={styles.grid}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
          const unlocked = n <= progress.highestNumber;
          const done = progress.completedLevels.includes(n);
          return (
            <BigButton
              key={n}
              label={done ? `${n} ⭐` : unlocked ? `${n}` : '🔒'}
              color={NUMBER_COLORS[n] === '#F5F5F5' ? '#9E9E9E' : NUMBER_COLORS[n]}
              disabled={!unlocked}
              onPress={() => router.push(`/play/${n}`)}
            />
          );
        })}
      </View>
      <BigButton label="Home" color={COLORS.ink} onPress={() => router.replace('/')} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'space-evenly', padding: 16 },
  title: { fontSize: 40, fontWeight: '900', color: COLORS.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center', maxWidth: 560 },
});
