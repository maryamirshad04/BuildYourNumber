import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View, StyleSheet, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { NumberCharacter } from '../src/components/NumberCharacter';
import { BigButton } from '../src/components/BigButton';
import { Intro } from '../src/components/Intro';
import { narrate, stopNarration } from '../src/services/narrator';
import { bling } from '../src/services/sfx';
import { COLORS } from '../src/theme';

// The intro plays once per visit; coming back to the title screen later goes straight to the menu.
let introPlayed = false;

export default function Welcome() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const [showIntro, setShowIntro] = useState(!introPlayed);
  const [spin, setSpin] = useState(0);
  const fadeIn = useRef(new Animated.Value(introPlayed ? 1 : 0)).current;

  // mascot and title grow and shrink with the free space
  const mascot = Math.max(120, Math.min(width * 0.6, height * 0.42, 360));
  const ui = Math.max(0.5, Math.min(1, height / 640, width / 520)); // menu buttons shrink on small windows

  const greet = () => {
    setSpin((s) => s + 1);
    narrate('welcome');
  };

  const onReveal = () => {
    Animated.timing(fadeIn, { toValue: 1, duration: 700, useNativeDriver: true }).start();
    greet();
  };
  const onDone = () => { introPlayed = true; setShowIntro(false); };

  useEffect(() => () => stopNarration(), []);

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.content, { opacity: fadeIn }]}>
        <Text style={[styles.title, { fontSize: Math.max(30, Math.min(56, width / 14, height / 9)) }]}>Build Your Number</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Number one, tap to say hello" onPress={() => { bling(); greet(); }}>
          <NumberCharacter n={1} size={mascot} happy spin={spin} />
        </Pressable>
        <View style={styles.buttons}>
          <BigButton label="Play" note={2} scale={ui} onPress={() => router.push('/world')} />
          <BigButton label="Build" note={5} scale={ui} color="#5E35B1" onPress={() => router.push('/build')} />
        </View>
      </Animated.View>
      {showIntro && <Intro onReveal={onReveal} onDone={onDone} />}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'space-evenly', padding: 24 },
  title: { fontWeight: '900', color: COLORS.ink, textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: 18, justifyContent: 'center' },
});
