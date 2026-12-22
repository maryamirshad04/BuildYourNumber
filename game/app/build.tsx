import React, { useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View, StyleSheet, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { NumberCharacter, frameOf, standMetrics } from '../src/components/NumberCharacter';
import { BigButton } from '../src/components/BigButton';
import { HelpButton } from '../src/components/HelpButton';
import { merge, tada } from '../src/services/sfx';
import { Pop } from '../src/components/Pop';
import { canCombine, MAX_NUMBER } from '../src/engine/additionEngine';
import { COLORS, NUMBER_COLORS } from '../src/theme';

// Free play: pick any two numbers (sum up to 10) and watch them join into a new number.

const NUMS = Array.from({ length: MAX_NUMBER - 1 }, (_, i) => i + 1); // 1..9

function Chip({ n, dim, selected, disabled, onPress }: { n: number; dim: number; selected: boolean; disabled: boolean; onPress: () => void }) {
  const base = NUMBER_COLORS[n] === '#F5F5F5' ? '#9E9E9E' : NUMBER_COLORS[n];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${n}`}
      disabled={disabled}
      onPress={onPress}
      style={[styles.chip, { width: dim, height: dim, borderRadius: dim * 0.3, backgroundColor: base, opacity: disabled ? 0.3 : 1 }, selected && styles.chipOn]}
    >
      <Text style={[styles.chipText, { fontSize: dim * 0.52 }]}>{n}</Text>
    </Pressable>
  );
}

export default function Build() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [made, setMade] = useState(false);
  const slide = useRef(new Animated.Value(0)).current;

  const [stage, setStage] = useState({ w: width, h: height * 0.35 }); // the space actually left for the blocks
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  // tall canvases: as wide as the width allows and as tall as the free height allows, so numbers fill the space
  const size = clamp((stage.w - 30) / 2, 60, 400);
  const boxH = clamp(stage.h, 60, 560);
  const bigSize = clamp(stage.w * 0.9, 60, 520);
  const pairFrame = frameOf(a, b);
  const stand = standMetrics(pairFrame, size, boxH);
  // everything else scales smoothly with the window; the 9 number chips always fit on one row
  const ui = clamp(Math.min(height / 640, width / 520), 0.42, 1);
  const chip = clamp((width - 24 - 8 * 6) / 9, 18, 46);

  const reset = () => { setMade(false); slide.setValue(0); };

  const pick = (which: 'a' | 'b', n: number) => {
    const other = which === 'a' ? b : a;
    if (!canCombine(n, other)) return; // keeps the sum within 10
    (which === 'a' ? setA : setB)(n);
    reset();
  };

  const combine = () => {
    merge(); // whoosh while the two blocks slide together
    Animated.timing(slide, { toValue: 1, duration: 550, easing: Easing.in(Easing.back(1.2)), useNativeDriver: true }).start(() => {
      setMade(true);
      tada(); // ta-da when the new number appears
    });
  };

  const shift = size * 0.45;
  const left = slide.interpolate({ inputRange: [0, 1], outputRange: [0, shift] });
  const right = slide.interpolate({ inputRange: [0, 1], outputRange: [0, -shift] });

  return (
    <View style={[styles.wrap, width < 640 && { paddingTop: 14 }]}>
      <HelpButton
        title="How to build"
        lines={[
          'This is a play area. There is nothing to win, so try anything!',
          'Pick the first number on the top row. That is the left block.',
          'Pick the second number on the bottom row. That is the right block.',
          'Press Join and watch the two blocks make a brand new number!',
          'Greyed-out numbers would go past 10, so they are switched off.',
        ]}
      />
      <Text style={[styles.title, { fontSize: Math.max(18, 32 * ui) }]}>Build a number</Text>

      <View style={styles.stage} onLayout={(e) => setStage({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {!made ? (
          <View style={styles.pair}>
            <Animated.View style={{ transform: [{ translateX: left }] }}><NumberCharacter n={a} size={size} boxH={boxH} frame={frameOf(a, b)} /></Animated.View>
            <View style={{ height: boxH, justifyContent: 'flex-end', paddingBottom: stand.groundPx + stand.unit * pairFrame.rows * 0.5 - 24 }}>
              <Text style={styles.op}>+</Text>
            </View>
            <Animated.View style={{ transform: [{ translateX: right }] }}><NumberCharacter n={b} size={size} boxH={boxH} frame={frameOf(a, b)} /></Animated.View>
          </View>
        ) : (
          <Pop trigger={`${a}+${b}`}><NumberCharacter n={a + b} size={bigSize} boxH={boxH} happy /></Pop>
        )}
      </View>

      <Text style={[styles.eq, { fontSize: Math.max(24, 40 * ui) }]}>{a} + {b} = {made ? a + b : '?'}</Text>

      <Text style={[styles.rowLabel, { fontSize: Math.max(12, 15 * ui) }]}>First number (left block)</Text>
      <View style={styles.chips}>
        {NUMS.map((n) => <Chip key={`a${n}`} n={n} dim={chip} selected={n === a} disabled={!canCombine(n, b)} onPress={() => pick('a', n)} />)}
      </View>
      <Text style={[styles.rowLabel, { fontSize: Math.max(12, 15 * ui) }]}>Second number (right block)</Text>
      <View style={styles.chips}>
        {NUMS.map((n) => <Chip key={`b${n}`} n={n} dim={chip} selected={n === b} disabled={!canCombine(a, n)} onPress={() => pick('b', n)} />)}
      </View>

      <View style={styles.row}>
        <BigButton label={made ? 'Again!' : 'Join!'} color={COLORS.good} scale={ui * 0.75} style={styles.small} onPress={made ? reset : combine} />
        <BigButton label="Back" color={COLORS.ink} scale={ui * 0.75} style={styles.small} onPress={() => router.replace('/')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, paddingHorizontal: 12 },
  title: { fontSize: 32, fontWeight: '900', color: COLORS.ink },
  stage: { flex: 1, minHeight: 0, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  pair: { flexDirection: 'row', alignItems: 'center', gap: 0 },
  op: { width: 30, textAlign: 'center', fontSize: 38, fontWeight: '900', color: '#111' },
  eq: { fontSize: 40, fontWeight: '900', color: '#111', marginVertical: 4 },
  rowLabel: { fontSize: 15, fontWeight: '800', color: COLORS.ink, marginTop: 4 },
  chips: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 },
  chip: { alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4, borderBottomColor: 'rgba(0,0,0,0.2)' },
  chipOn: { borderWidth: 4, borderColor: '#fff', transform: [{ scale: 1.12 }] },
  chipText: { color: '#fff', fontWeight: '900' },
  row: { flexDirection: 'row', gap: 14, justifyContent: 'center', marginTop: 6 },
  small: { paddingHorizontal: 16 },
});
