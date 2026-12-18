import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { MarchingNumbers } from './NumberCharacter';
import { BigButton } from './BigButton';
import { COLORS } from '../theme';
import { bling, plink, reveal } from '../services/sfx';

// Opening sequence, played over the normal storybook scene (rainbow, hills, trees):
//   loading - the ten real number characters march along while the bar fills
//   rain    - grey clouds roll in over the scene and it rains
//   clear   - the storm fades away, the scene brightens (onReveal), then onDone
// This layer is transparent: the background you see IS the home-page scene.

const LOAD_MS = 4400; // bar fills over this long
const STORM_AT = 0.55; // clouds start gathering while the bar is still filling, so nothing switches abruptly
const STORM_IN_MS = 2000; // clouds and rain fade in slowly
const RAIN_MS = 2400; // rain keeps going after the bar is full
const STORM_OUT_MS = 1400; // storm fades away gently
const CLEAR_MS = 1600; // final crossfade into the home page

/** A single falling raindrop that loops. */
function Drop({ x, delay, speed, height }: { x: number; delay: number; speed: number; height: number }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(y, { toValue: 1, duration: speed, delay, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [y, delay, speed]);
  const ty = y.interpolate({ inputRange: [0, 1], outputRange: [-30, height] });
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.drop, { left: `${x}%`, transform: [{ translateY: ty }, { rotate: '12deg' }] }]}
    />
  );
}

export function Intro({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const { width, height } = useWindowDimensions();
  const [stage, setStage] = useState<'ready' | 'loading' | 'rain' | 'clear'>('ready');

  const progress = useRef(new Animated.Value(0)).current;
  const storm = useRef(new Animated.Value(0)).current; // grey tint + dark clouds
  const fade = useRef(new Animated.Value(1)).current; // whole intro layer
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const finished = useRef(false);

  const drops = useMemo(
    () => Array.from({ length: 46 }, (_, i) => ({ id: i, x: (i * 37) % 100, delay: (i * 83) % 900, speed: 650 + ((i * 61) % 500) })),
    [],
  );

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    setStage('clear');
    reveal();
    Animated.timing(storm, { toValue: 0, duration: STORM_OUT_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start();
    timers.current.push(setTimeout(onReveal, 500));
    Animated.timing(fade, { toValue: 0, duration: CLEAR_MS, delay: 500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(() => onDone());
  };

  // Browsers keep a page silent until the first tap, so the sequence starts from a "Tap to start" button.
  // That tap unlocks sound for the plinks, the whoosh and the spoken welcome at the end.
  const start = () => {
    if (stage !== 'ready') return;
    setStage('loading');
    Animated.timing(progress, { toValue: 1, duration: LOAD_MS, easing: Easing.inOut(Easing.sin), useNativeDriver: false }).start();
    timers.current.push(setTimeout(() => {
      setStage('rain');
      Animated.timing(storm, { toValue: 1, duration: STORM_IN_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start();
    }, LOAD_MS * STORM_AT));
    timers.current.push(setTimeout(finish, LOAD_MS + RAIN_MS));
  };

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  // soft plinks while it rains
  useEffect(() => {
    if (stage !== 'rain') return;
    const id = setInterval(() => plink(700 + Math.random() * 900), 240);
    return () => clearInterval(id);
  }, [stage]);

  const [pct, setPct] = useState(0);
  useEffect(() => {
    const id = progress.addListener(({ value }) => setPct(Math.round(value * 100)));
    return () => progress.removeListener(id);
  }, [progress]);
  const barW = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const loadingText = stage === 'loading' ? 'Loading…' : stage === 'rain' ? 'Oh, a little rain!' : 'Here we go!';
  const ui = Math.max(0.55, Math.min(1, height / 640, width / 560));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.layer, { opacity: fade }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={bling} accessibilityLabel="Loading screen">
        {/* the real number characters, marching on the grass of the real scene */}
        <MarchingNumbers width={width} height={height * 0.6} feetY={height * 0.935} />

        {/* title and loading bar sit on the cream stage */}
        {stage === 'ready' && (
          <View style={[styles.top, { top: height * 0.1 }]}>
            <Text style={[styles.title, { fontSize: Math.min(48, width / 12) }]}>Build Your Number</Text>
            <BigButton label="Tap to start" scale={ui * 0.8} onPress={start} />
            <Text style={[styles.hint, { fontSize: 14 * ui }]}>Turn your sound on for the full story</Text>
          </View>
        )}
        <View style={[styles.top, { top: height * 0.1, opacity: stage === 'ready' ? 0 : 1 }]} pointerEvents="none">
          {stage !== 'ready' && <Text style={[styles.title, { fontSize: Math.min(48, width / 12) }]}>Build Your Number</Text>}
          <View style={[styles.barWrap, { width: Math.min(width * 0.8, 560), height: 52 * ui }]}>
            <View style={[styles.track, { height: 52 * ui, borderRadius: 26 * ui }]}>
              <Animated.View style={[styles.fill, { width: barW, borderRadius: 22 * ui }]}>
                <View style={[styles.shine, { height: 7 * ui }]} />
              </Animated.View>
            </View>
          </View>
          <Text style={[styles.pct, { fontSize: 22 * ui }]}>{pct}%</Text>
          <Text style={[styles.status, { fontSize: 18 * ui }]}>{loadingText}</Text>
          <Text style={[styles.hint, { fontSize: 14 * ui }]}>Tap anywhere for a little bling</Text>
        </View>

        {/* storm: grey tint, dark clouds, rain, all over the scene */}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: storm }]}>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(52,62,92,0.5)' }]} />
          {[[0.0, -0.03, 1.5], [0.3, -0.05, 1.8], [0.64, -0.03, 1.6]].map(([fx, fy, s], i) => (
            <View key={i} style={{ position: 'absolute', left: width * fx, top: height * fy, transform: [{ scale: s }], flexDirection: 'row' }}>
              <View style={[styles.stormPuff, { width: 70, height: 70 }]} />
              <View style={[styles.stormPuff, { width: 90, height: 90, marginLeft: -26, marginTop: -16 }]} />
              <View style={[styles.stormPuff, { width: 64, height: 64, marginLeft: -24 }]} />
            </View>
          ))}
          {stage !== 'loading' && drops.map((d) => <Drop key={d.id} x={d.x} delay={d.delay} speed={d.speed} height={height} />)}
        </Animated.View>
      </Pressable>

      <Pressable accessibilityRole="button" accessibilityLabel="Skip intro" onPress={finish} style={styles.skip}>
        <Text style={styles.skipText}>Skip ▸</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: { zIndex: 50, overflow: 'hidden' },
  stormPuff: { backgroundColor: '#454E6B', borderRadius: 100 },
  top: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: 10 },
  title: { fontWeight: '900', color: COLORS.ink, textAlign: 'center' },
  barWrap: { justifyContent: 'flex-end' },
  track: { width: '100%', backgroundColor: 'rgba(255,255,255,0.8)', borderWidth: 4, borderColor: '#fff', overflow: 'hidden', padding: 3 },
  fill: { height: '100%', backgroundColor: '#FF8A3D', minWidth: 10 },
  shine: { marginTop: 3, marginHorizontal: 8, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.45)' },
  pct: { fontWeight: '900', color: COLORS.ink },
  status: { fontWeight: '800', color: COLORS.ink },
  hint: { fontWeight: '700', color: 'rgba(43,43,82,0.7)', textAlign: 'center' },
  drop: { position: 'absolute', top: 0, width: 3, height: 18, borderRadius: 2, backgroundColor: 'rgba(210,235,255,0.9)' },
  skip: { position: 'absolute', right: 12, bottom: 12, backgroundColor: 'rgba(43,43,82,0.75)', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 14 },
  skipText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
