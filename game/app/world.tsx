import React from 'react';
import { Text, View, StyleSheet, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { BigButton } from '../src/components/BigButton';
import { useProgress } from '../src/hooks/useProgress';
import { COLORS, NUMBER_COLORS } from '../src/theme';

export default function World() {
  const router = useRouter();
  const { progress } = useProgress();
  const { width, height } = useWindowDimensions();
  // ten buttons and a title must fit the window: scale smoothly, full size on a laptop-sized screen
  const ui = Math.max(0.4, Math.min(1, height / 760, width / 600));
  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, { fontSize: Math.max(22, 40 * ui) }]}>Pick a number</Text>
      <View style={[styles.grid, { gap: 14 * ui }]}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
          const unlocked = n <= progress.highestNumber;
          const done = progress.completedLevels.includes(n);
          return (
            <BigButton
              key={n}
              label={done ? `${n} ⭐` : unlocked ? `${n}` : '🔒'}
              color={NUMBER_COLORS[n] === '#F5F5F5' ? '#9E9E9E' : NUMBER_COLORS[n]}
              scale={ui}
              note={n - 1}
              disabled={!unlocked}
              onPress={() => router.push(`/play/${n}`)}
            />
          );
        })}
      </View>
      <BigButton label="Home" color={COLORS.ink} scale={ui * 0.8} onPress={() => router.replace('/')} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'space-evenly', padding: 16 },
  title: { fontSize: 40, fontWeight: '900', color: COLORS.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center', maxWidth: 560 },
});
