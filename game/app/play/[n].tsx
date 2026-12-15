import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Text, View, StyleSheet, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { NumberCharacter } from '../../src/components/NumberCharacter';
import { BigButton } from '../../src/components/BigButton';
import { Pop } from '../../src/components/Pop';
import { buildChoices, basicChallenge, isCorrect, MAX_NUMBER } from '../../src/engine/additionEngine';
import { useProgress } from '../../src/hooks/useProgress';
import { narrate, stopNarration, textFor } from '../../src/services/narrator';
import { COLORS, NUMBER_COLORS } from '../../src/theme';

type Phase = 'count' | 'add' | 'merge' | 'done';

export default function Play() {
  const router = useRouter();
  const { n: nParam } = useLocalSearchParams<{ n: string }>();
  const n = Math.min(MAX_NUMBER, Math.max(1, Number(nParam) || 1));
  const { progress, update } = useProgress();
  const { width, height } = useWindowDimensions();

  const [phase, setPhase] = useState<Phase>('count');
  const [subtitle, setSubtitle] = useState('');
  const [happy, setHappy] = useState(false);
  const [lastKey, setLastKey] = useState(`hello_${n}`);

  const challenge = useMemo(() => (n < MAX_NUMBER ? basicChallenge(n) : null), [n]);
  const countChoices = useMemo(() => buildChoices(n), [n]);
  const addChoices = useMemo(() => (challenge ? buildChoices(challenge.answer) : []), [challenge]);

  const bigSize = Math.max(200, Math.min(width * 0.85, height * 0.4, 420));
  const pairSize = Math.max(140, Math.min(width * 0.44, height * 0.3, 300));

  const leftX = useRef(new Animated.Value(0)).current;
  const rightX = useRef(new Animated.Value(0)).current;
  const wipe = useRef(new Animated.Value(1)).current; // 1 = screen covered, 0 = revealed

  const say = (key: string) => {
    setLastKey(key);
    setSubtitle(textFor(key));
    narrate(key, progress.soundEnabled);
  };

  useEffect(() => {
    Animated.timing(wipe, { toValue: 0, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    say(`hello_${n}`);
    return () => stopNarration();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finishLevel = () => {
    setPhase('done');
    setHappy(true);
    update((p) => ({
      ...p,
      completedLevels: p.completedLevels.includes(n) ? p.completedLevels : [...p.completedLevels, n],
      highestNumber: Math.max(p.highestNumber, Math.min(MAX_NUMBER, n + 1)),
      stars: p.completedLevels.includes(n) ? p.stars : p.stars + 3,
    }));
  };

  const onCount = (given: number) => {
    if (given !== n) return say('count_try');
    setHappy(true);
    if (challenge) {
      say(`count_right_${n}`);
      setPhase('add');
      setTimeout(() => setHappy(false), 1500);
    } else {
      say('count_right_10');
      finishLevel();
    }
  };

  const onAdd = (given: number) => {
    if (!challenge) return;
    if (!isCorrect(challenge, given)) return say(`add_try_${n}`);
    say(`add_right_${n}`);
    setPhase('merge');
    setHappy(true);
    const slide = pairSize * 0.55;
    // both characters hop for a moment, then slide together and become the new number
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(leftX, { toValue: slide, duration: 500, easing: Easing.in(Easing.back(1.2)), useNativeDriver: true }),
        Animated.timing(rightX, { toValue: -slide, duration: 500, easing: Easing.in(Easing.back(1.2)), useNativeDriver: true }),
      ]).start(() => { leftX.setValue(0); rightX.setValue(0); finishLevel(); });
    }, 900);
  };

  const goTo = (path: string) => {
    stopNarration();
    Animated.timing(wipe, { toValue: 1, duration: 450, easing: Easing.in(Easing.cubic), useNativeDriver: true })
      .start(() => router.replace(path as never));
  };

  const target = challenge?.target ?? n;
  const wipeScale = wipe.interpolate({ inputRange: [0, 1], outputRange: [0.001, 6] });
  const wipeColor = NUMBER_COLORS[n] === '#F5F5F5' ? '#FFC107' : NUMBER_COLORS[n];

  return (
    <View style={styles.wrap}>
      {/* equation in big friendly numerals */}
      <View style={styles.eqRow}>
        {phase !== 'count' && (
          <>
            <Text style={styles.eq}>{n}</Text>
            <Text style={styles.eq}>+</Text>
            {phase === 'add' ? <View style={styles.qSlot}><Text style={styles.q}>?</Text></View> : <Text style={styles.eq}>{challenge?.answer}</Text>}
            <Text style={styles.eq}>=</Text>
            {phase === 'done'
              ? <Pop trigger="eq"><Text style={[styles.eq, styles.eqAnswer]}>{target}</Text></Pop>
              : <View style={styles.qSlot}><Text style={styles.q}>?</Text></View>}
          </>
        )}
      </View>

      {/* subtitle bubble sits in its own row, so it never covers the block */}
      <View style={styles.bubble}><Text style={styles.bubbleText}>{subtitle}</Text></View>

      <View style={styles.stage}>
        {phase === 'count' && <Pop trigger={n}><NumberCharacter n={n} size={bigSize} happy={happy} /></Pop>}
        {(phase === 'add' || phase === 'merge') && challenge && (
          <View style={styles.pair}>
            <Animated.View style={{ transform: [{ translateX: leftX }] }}>
              <NumberCharacter n={n} size={pairSize} happy={happy} />
            </Animated.View>
            <Animated.View style={{ transform: [{ translateX: rightX }] }}>
              {phase === 'add'
                ? <View style={[styles.ghost, { width: pairSize * 0.45, height: pairSize * 0.45 }]} />
                : <Pop trigger="addend"><NumberCharacter n={challenge.answer} size={pairSize} happy /></Pop>}
            </Animated.View>
          </View>
        )}
        {phase === 'done' && <Pop trigger={`done${n}`}><NumberCharacter n={target} size={bigSize} happy /></Pop>}
      </View>

      <View style={styles.row}>
        {phase === 'count' && countChoices.map((c) => <BigButton key={c} label={`${c}`} onPress={() => onCount(c)} />)}
        {phase === 'add' && addChoices.map((c) => <BigButton key={c} label={`${c}`} onPress={() => onAdd(c)} />)}
        {phase === 'done' && (
          <BigButton
            label={n < MAX_NUMBER ? 'Next ➜' : 'Hooray!'}
            color={COLORS.good}
            onPress={() => goTo(n < MAX_NUMBER ? `/play/${n + 1}` : '/world')}
          />
        )}
      </View>

      <View style={styles.row}>
        <BigButton label="🔊" color={COLORS.ink} style={styles.small} onPress={() => say(lastKey)} />
        <BigButton label="Back" color={COLORS.ink} style={styles.small} onPress={() => goTo('/world')} />
      </View>

      {/* circular colour wipe between screens */}
      <Animated.View
        pointerEvents="none"
        style={[styles.wipe, { backgroundColor: wipeColor, transform: [{ scale: wipeScale }] }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, paddingHorizontal: 12, overflow: 'hidden' },
  eqRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  eq: { fontSize: 60, fontWeight: '900', color: '#111' },
  eqAnswer: { color: '#D9402A' },
  q: { fontSize: 44, fontWeight: '900', color: '#D9402A' },
  qSlot: {
    width: 76, height: 76, borderRadius: 14, borderWidth: 3, borderColor: '#D9402A',
    backgroundColor: 'rgba(255,205,205,0.75)', alignItems: 'center', justifyContent: 'center',
  },
  bubble: {
    backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 24, paddingVertical: 8, paddingHorizontal: 18,
    maxWidth: 560, minHeight: 40, justifyContent: 'center',
  },
  bubbleText: { fontSize: 18, fontWeight: '800', color: COLORS.ink, textAlign: 'center' },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', marginVertical: 4 },
  pair: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  ghost: { borderWidth: 3, borderColor: '#D9402A', borderRadius: 14, backgroundColor: 'rgba(255,205,205,0.7)' },
  row: { flexDirection: 'row', gap: 14, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 },
  small: { minHeight: 64, minWidth: 80, borderRadius: 22 },
  wipe: { position: 'absolute', width: 400, height: 400, borderRadius: 200, alignSelf: 'center', top: '40%', marginTop: -200 },
});
