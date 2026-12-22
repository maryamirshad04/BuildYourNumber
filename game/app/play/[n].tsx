import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View, StyleSheet, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { NumberCharacter, frameOf, groundFraction, standMetrics } from '../../src/components/NumberCharacter';
import { BigButton } from '../../src/components/BigButton';
import { Pop } from '../../src/components/Pop';
import { DragChoice } from '../../src/components/DragChoice';
import { HelpButton } from '../../src/components/HelpButton';
import { merge, tada } from '../../src/services/sfx';
import {
  addOneChallenge, buildChoices, comboChoices, isComboCorrect, isCorrect, otherWays, MAX_NUMBER,
} from '../../src/engine/additionEngine';
import { useProgress } from '../../src/hooks/useProgress';
import { useVoiceAnswer } from '../../src/hooks/useVoiceAnswer';
import { narrate, stopNarration, textFor } from '../../src/services/narrator';
import { COLORS, NUMBER_COLORS } from '../../src/theme';

// Level N has up to three steps:
//   count   - "how many blocks?"
//   add     - 1 + ? = N          (N >= 2)
//   combo   - ? + ? = N, two empty slots: "how else can we make N?"   (N >= 4)
//   merge   - the two parts slide together, then the finished number shows big and centred
// 'result' is the finished number between add and combo; 'done' is the end of the level.
type Phase = 'count' | 'add' | 'combo' | 'merge' | 'result' | 'done';
type Slots = (number | null)[];

const GAP = 0; // blocks sit right next to the "+"
const OP_W = 30;

export default function Play() {
  const router = useRouter();
  const { n: nParam } = useLocalSearchParams<{ n: string }>();
  const n = Math.min(MAX_NUMBER, Math.max(1, Number(nParam) || 1));
  const { progress, update } = useProgress();
  const { width, height } = useWindowDimensions();

  const [phase, setPhase] = useState<Phase>('count');
  const [subtitle, setSubtitle] = useState('');
  const [happy, setHappy] = useState(false);
  const [lastKey, setLastKey] = useState('hello');
  const [slots, setSlots] = useState<Slots>([null, null]);
  const [hover, setHover] = useState(-1);
  const [stage, setStage] = useState({ w: width, h: height * 0.4 }); // real space left for the blocks

  const challenge = useMemo(() => (n >= 2 ? addOneChallenge(n) : null), [n]);
  const pair = useMemo(() => {
    const ways = otherWays(n);
    return ways.length ? ways[Math.floor(Math.random() * ways.length)] : null;
  }, [n]);
  const countChoices = useMemo(() => buildChoices(n), [n]);
  const addChoices = useMemo(() => (challenge ? buildChoices(challenge.answer) : []), [challenge]);
  const comboTiles = useMemo(() => (pair ? comboChoices(n, pair) : []), [n, pair]);

  // One scale for every block on this screen, so a 1 beside a 4 really is smaller and feet line up.
  // The frame covers EVERY number that can appear here (1..n): the widest one (4, 6, 9) sets the width, the tallest sets the height.
  // With only n, a wide part such as the 4 got a different camera than the 1 and stood on a different line.
  const frame = useMemo(() => frameOf(...Array.from({ length: n }, (_, i) => i + 1)), [n]);

  // ---- sizes come from the space that is actually free, not from the window ----
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  // never larger than the free space (a minimum size would push blocks under the caption or the buttons)
  // canvases are as wide as the width allows and as TALL as the free height allows (not squares), so on a tall phone
  // a 5 or a 9 fills the space instead of sitting tiny in the middle
  const bigW = clamp(stage.w * 0.92, 60, 760);
  const bigH = clamp(stage.h, 60, 760);
  const slotSize = clamp((stage.w - OP_W - GAP * 2) / 2, 60, 520); // width of one slot
  const slotH = clamp(stage.h, 60, 760);
  const stand = standMetrics(frame, slotSize, slotH);
  const ghostSz = Math.min(slotSize * 0.8, slotH * 0.4);
  // the "+" rides at the middle height of whatever stands beside it: a drop box, or a block's body (rows tall)
  const plusRise = Math.max(...[0, 1].map((i) => (slots[i] === null || slots[i] === undefined ? ghostSz / 2 : (stand.unit * frameOf(slots[i] as number).rows) / 2)));
  // equation text scales smoothly with the window height (about 8%), no breakpoints
  const eqFont = clamp(Math.min(height * 0.08, width * 0.1), 24, 72); // also fits the plate (5 items) on a narrow phone
  const small = { paddingHorizontal: 16 } as const; // the 🔊 🎤 Back row: tighter than the answer tiles
  // controls and caption shrink smoothly on small windows (full size from about 640 px tall), so blocks keep room
  const ui = clamp(Math.min(height / 640, width / 520), 0.42, 1);
  const qBox = Math.round(eqFont * 1.27);
  // on narrow screens the equation is as wide as the screen, so it starts below the round help button instead of under it
  const helpRoom = width < 640 ? 58 : 14;

  const slide = useRef(new Animated.Value(0)).current; // 0 apart, 1 together
  const wipe = useRef(new Animated.Value(1)).current; // 1 = screen covered, 0 = revealed
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(setTimeout(fn, ms)); };

  const say = (key: string) => {
    setLastKey(key);
    setSubtitle(textFor(key));
    narrate(key, progress.soundEnabled);
  };

  useEffect(() => {
    Animated.timing(wipe, { toValue: 0, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    say('hello');
    const pending = timers.current;
    return () => { stopNarration(); pending.forEach(clearTimeout); };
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

  /** Both parts hop, slide together, then `after` shows the finished number. */
  const mergeThen = (a: number, b: number, after: () => void) => {
    setSlots([a, b]);
    setPhase('merge');
    setHappy(true);
    slide.setValue(0);
    later(() => {
      merge(); // whoosh while the two parts slide together
      Animated.timing(slide, { toValue: 1, duration: 550, easing: Easing.in(Easing.back(1.2)), useNativeDriver: true })
        .start(({ finished }) => { if (finished) { slide.setValue(0); tada(); after(); } }); // ta-da on the new number
    }, 900);
  };

  // ---------- step 1: count ----------
  const onCount = (given: number) => {
    if (given !== n) return say('count_try');
    setHappy(true);
    say(`count_right_${n}`);
    if (!challenge) return finishLevel(); // level 1 is just counting
    later(() => {
      setHappy(false);
      setSlots([1, null]);
      setPhase('add');
    }, 1800);
  };

  // ---------- step 2: 1 + ? = N ----------
  const onAdd = (given: number) => {
    if (!challenge || phase !== 'add') return;
    if (!isCorrect(challenge, given)) return say(`add_try_${n}`);
    say(`add_right_${n}`);
    mergeThen(1, given, () => {
      setHappy(true);
      if (!pair) return finishLevel();
      setPhase('result');
      later(() => {
        setHappy(false);
        setSlots([null, null]);
        setPhase('combo');
        say(`combo_intro_${n}`);
      }, 2200);
    });
  };

  // ---------- step 3: ? + ? = N ----------
  const fillSlot = (value: number, index?: number) => {
    if (phase !== 'combo') return;
    const next = [...slots];
    const i = index ?? next.indexOf(null);
    if (i < 0) return;
    next[i] = value;
    setSlots(next);
    if (next.every((v) => v !== null)) {
      const [a, b] = next as number[];
      if (isComboCorrect(n, a, b)) {
        say(`combo_right_${n}`);
        mergeThen(a, b, finishLevel);
      } else {
        say('combo_try');
        later(() => setSlots([null, null]), 1100);
      }
    }
  };
  const clearSlot = (i: number) => {
    if (phase !== 'combo') return;
    setSlots((s) => s.map((v, k) => (k === i ? null : v)));
  };

  // ---------- dragging a tile onto a slot ----------
  const slotRefs = useRef<(React.ComponentRef<typeof View> | null)[]>([null, null]);
  const zones = useRef<({ x: number; y: number; w: number; h: number } | null)[]>([null, null]);
  const measureZones = () => slotRefs.current.forEach((r, i) => r?.measureInWindow((x, y, w, h) => { zones.current[i] = { x, y, w, h }; }));
  const zoneAt = (x: number, y: number) => {
    const pad = 28; // forgiving for small fingers
    // in the add step only the empty right-hand slot is a target
    const candidates = phase === 'add' ? [1] : [0, 1];
    return candidates.find((i) => {
      const z = zones.current[i];
      return !!z && x >= z.x - pad && x <= z.x + z.w + pad && y >= z.y - pad && y <= z.y + z.h + pad;
    }) ?? -1;
  };
  const onTileRelease = (c: number) => (x: number, y: number, moved: boolean) => {
    setHover(-1);
    if (phase === 'add') { if (!moved || zoneAt(x, y) >= 0) onAdd(c); return; }
    if (!moved) return fillSlot(c); // a tap fills the next empty slot
    const i = zoneAt(x, y);
    if (i >= 0) fillSlot(c, i);
  };

  // ---------- say the answer ----------
  const voice = useVoiceAnswer(
    (spoken) => {
      if (phase === 'count') onCount(spoken);
      else if (phase === 'add') onAdd(spoken);
      else if (phase === 'combo') fillSlot(spoken);
    },
    () => say('voice_retry'),
  );
  const canTalk = voice.supported && (phase === 'count' || phase === 'add' || phase === 'combo');
  const onMic = () => {
    if (voice.listening) return voice.stop();
    stopNarration(); // so the mic does not hear the narrator
    voice.start();
  };

  const goTo = (path: string) => {
    stopNarration();
    Animated.timing(wipe, { toValue: 1, duration: 450, easing: Easing.in(Easing.cubic), useNativeDriver: true })
      .start(() => router.replace(path as never));
  };

  // ---------- equation across the top ----------
  // add step: "1 + ? = N"; other-ways step: "? + ? = N". Both read straight from the two slots.
  const showEq = phase !== 'count' && n > 1; // level 1 is only counting
  const eqA = phase === 'add' ? 1 : slots[0];
  const eqB = slots[1];
  const finished = phase === 'result' || phase === 'done';

  const wipeScale = wipe.interpolate({ inputRange: [0, 1], outputRange: [0.001, 6] });
  const wipeColor = NUMBER_COLORS[n] === '#F5F5F5' ? '#FFC107' : NUMBER_COLORS[n];
  const shift = (slotSize + OP_W) / 2;
  const leftX = slide.interpolate({ inputRange: [0, 1], outputRange: [0, shift] });
  const rightX = slide.interpolate({ inputRange: [0, 1], outputRange: [0, -shift] });
  const opFade = slide.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });

  const renderSlot = (i: 0 | 1) => {
    const v = slots[i];
    const canClear = phase === 'combo' && v !== null;
    if (v === null) {
      return (
        // same square as a character, with the box standing on the same ground line as the feet
        <View style={{ width: slotSize, height: slotH, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: slotH * groundFraction(frame, slotSize / slotH) }}>
          <View
            ref={(r) => { slotRefs.current[i] = r; }}
            collapsable={false}
            onLayout={measureZones}
            style={[styles.ghost, hover === i && styles.ghostHover, { width: ghostSz, height: ghostSz }]}
          >
            <Text style={[styles.ghostText, { fontSize: clamp(slotSize * 0.09, 11, 18) }]}>drop{'\n'}here</Text>
          </View>
        </View>
      );
    }
    return (
      <Pressable disabled={!canClear} onPress={() => clearSlot(i)} accessibilityLabel={`${v}, tap to remove`}>
        <Pop trigger={`${i}-${v}`} origin="50% 88%"><NumberCharacter n={v} size={slotSize} boxH={slotH} happy={happy} frame={frame} /></Pop>
      </Pressable>
    );
  };

  const tiles =
    phase === 'count' ? countChoices : phase === 'add' ? addChoices : phase === 'combo' ? comboTiles : [];

  return (
    <View style={[styles.wrap, { paddingTop: helpRoom }]}>
      <HelpButton
        title="How to play"
        lines={[
          'First, count the blocks and pick the right number.',
          'Next, find the block that makes the number with the one block. Drag it into the box, or just tap it.',
          'Later, find two blocks that add up to the number. Tap or drag them into the two boxes.',
          'Stuck? Press the speaker to hear it again, or the microphone to say your answer.',
        ]}
      />
      {/* equation in big friendly numerals */}
      {showEq && (
        // a white plate keeps every number readable over the trees; the target number sits in a solid badge so it is never missed
        <View style={[styles.eqPlate, { minHeight: qBox, paddingHorizontal: eqFont * 0.3, paddingVertical: eqFont * 0.1, gap: eqFont * 0.2, borderRadius: eqFont * 0.5 }]}>
          {eqA !== null && eqA !== undefined
            ? <Text style={[styles.eq, { fontSize: eqFont }]}>{eqA}</Text>
            : <View style={[styles.qSlot, { width: qBox, height: qBox }]}><Text style={[styles.q, { fontSize: eqFont * 0.75 }]}>?</Text></View>}
          <Text style={[styles.eq, { fontSize: eqFont }]}>+</Text>
          {eqB !== null && eqB !== undefined
            ? <Text style={[styles.eq, { fontSize: eqFont }]}>{eqB}</Text>
            : <View style={[styles.qSlot, { width: qBox, height: qBox }]}><Text style={[styles.q, { fontSize: eqFont * 0.75 }]}>?</Text></View>}
          <Text style={[styles.eq, { fontSize: eqFont }]}>=</Text>
          <Pop trigger={finished ? `eq${phase}${n}` : `eq${n}`}>
            <View style={[styles.answerBadge, { minWidth: qBox, height: qBox, borderRadius: qBox * 0.3 }]}>
              <Text style={[styles.eq, styles.eqAnswer, { fontSize: eqFont }]}>{n}</Text>
            </View>
          </Pop>
        </View>
      )}

      {/* subtitle bubble sits in its own row, so it never covers the blocks */}
      <View style={[styles.bubble, { paddingVertical: 8 * ui, paddingHorizontal: 18 * ui, minHeight: 40 * ui, borderRadius: 24 * ui }]}>
        <Text style={[styles.bubbleText, { fontSize: Math.max(13, 18 * ui) }]}>{subtitle}</Text>
      </View>

      <View style={styles.stage} onLayout={(e) => setStage({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {phase === 'count' && <Pop trigger={n}><NumberCharacter n={n} size={bigW} boxH={bigH} happy={happy} /></Pop>}
        {(phase === 'add' || phase === 'combo' || phase === 'merge') && (
          <View style={styles.pair}>
            <Animated.View style={{ transform: [{ translateX: leftX }] }}>{renderSlot(0)}</Animated.View>
            {/* the + sits at the middle height of the tallest block, on the same standing line as every character */}
            <Animated.View style={{ opacity: opFade, height: slotH, justifyContent: 'flex-end', paddingBottom: stand.groundPx + plusRise - 22 }}>
              <Text style={styles.op}>+</Text>
            </Animated.View>
            <Animated.View style={{ transform: [{ translateX: rightX }] }}>{renderSlot(1)}</Animated.View>
          </View>
        )}
        {(phase === 'result' || phase === 'done') && (
          <Pop trigger={`${phase}${n}`}><NumberCharacter n={n} size={bigW} boxH={bigH} happy /></Pop>
        )}
      </View>

      <View style={styles.row}>
        {phase === 'count' && tiles.map((c) => <BigButton key={c} label={`${c}`} scale={ui} onPress={() => onCount(c)} />)}
        {(phase === 'add' || phase === 'combo') && tiles.map((c) => (
          <DragChoice
            key={c}
            label={`${c}`}
            scale={ui}
            onDragStart={measureZones}
            onDragMove={(x, y) => setHover(zoneAt(x, y))}
            onRelease={onTileRelease(c)}
          />
        ))}
        {phase === 'done' && (
          <BigButton
            label={n < MAX_NUMBER ? 'Next ➜' : 'Hooray!'}
            scale={ui}
            color={COLORS.good}
            onPress={() => goTo(n < MAX_NUMBER ? `/play/${n + 1}` : '/world')}
          />
        )}
      </View>

      <View style={styles.row}>
        <BigButton label="🔊" color={COLORS.ink} scale={ui * 0.75} style={small} onPress={() => say(lastKey)} />
        {canTalk && (
          <BigButton
            label={voice.listening ? '👂 …' : voice.denied ? '🎤 ✖' : '🎤'}
            color={voice.listening ? COLORS.good : COLORS.ink}
            scale={ui * 0.75}
            style={small}
            onPress={onMic}
          />
        )}
        <BigButton label="Back" color={COLORS.ink} scale={ui * 0.75} style={small} onPress={() => goTo('/world')} />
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
  eqPlate: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.94)', borderWidth: 3, borderColor: '#F9C23C' },
  eq: { fontSize: 60, fontWeight: '900', color: '#111' },
  eqAnswer: { color: '#fff' },
  answerBadge: { backgroundColor: '#D9402A', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, borderBottomWidth: 4, borderBottomColor: 'rgba(0,0,0,0.25)' },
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
  stage: { flex: 1, minHeight: 0, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', marginVertical: 4 },
  pair: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: GAP },
  op: { width: OP_W - GAP, fontSize: 38, fontWeight: '900', color: '#111', textAlign: 'center' },
  ghost: {
    borderWidth: 3, borderColor: '#D9402A', borderStyle: 'dashed', borderRadius: 14,
    backgroundColor: 'rgba(255,205,205,0.7)', alignItems: 'center', justifyContent: 'center',
  },
  ghostHover: { backgroundColor: 'rgba(120,230,140,0.85)', borderColor: '#2E9E4A', transform: [{ scale: 1.08 }] },
  ghostText: { fontSize: 16, fontWeight: '800', color: '#D9402A', textAlign: 'center' },
  row: { flexDirection: 'row', gap: 14, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 },
  small: { minHeight: 64, minWidth: 80, paddingHorizontal: 16, borderRadius: 22 },
  wipe: { position: 'absolute', width: 400, height: 400, borderRadius: 200, alignSelf: 'center', top: '40%', marginTop: -200 },
});
