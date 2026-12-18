import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { COLORS } from '../theme';
import { bling, xylo } from '../services/sfx';

// buttons without an explicit note still get a stable one from their label
const noteFor = (label: string) => [...label].reduce((s, ch) => s + ch.charCodeAt(0), 0);

// ---- colour helpers: every effect is a shade of the button's own colour, never plain black ----
function rgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
}
const toHex = (c: number[]) => `#${c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
const lighten = (hex: string, t: number) => toHex(rgb(hex).map((v) => v + (255 - v) * t));
const deepen = (hex: string, t: number) => toHex(rgb(hex).map((v) => v * (1 - t)));
const glowOf = (hex: string, a: number) => { const [r, g, b] = rgb(lighten(hex, 0.12)); return `rgba(${r},${g},${b},${a})`; };

const STAR = 'M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0 Z';

/**
 * Chunky game button.
 *  - `scale` (default 1) shrinks the whole button on small windows so it never crowds out the game area.
 *  - Hover or press: the colour brightens into a lighter shade, a soft glow ring and coloured halo fade in,
 *    two little sparkles twinkle on the left, and the button lifts a touch. It all eases back when you leave.
 *  - Every press plays a fairy "bling" unless `silent`.
 */
export function BigButton({
  label, onPress, color = COLORS.button, style, disabled, scale = 1, silent, note,
}: { label: string; onPress: () => void; color?: string; style?: ViewStyle; disabled?: boolean; scale?: number; silent?: boolean; note?: number }) {
  const hover = useRef(new Animated.Value(0)).current;
  const to = (v: number) => Animated.timing(hover, { toValue: v, duration: v ? 180 : 260, useNativeDriver: true }).start();

  const base = color.startsWith('#') ? color : COLORS.button;
  const light = lighten(base, 0.3);
  const edge = deepen(base, 0.3); // the thick bottom edge: a darker shade of the same hue, not black
  const radius = 32 * scale;

  const lift = hover.interpolate({ inputRange: [0, 1], outputRange: [0, -3] });
  const grow = hover.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });
  const starScale = hover.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
  const starTurn = hover.interpolate({ inputRange: [0, 1], outputRange: ['-40deg', '0deg'] });
  const s1 = 16 * scale;
  const s2 = 9 * scale;

  return (
    <Animated.View style={{ transform: [{ translateY: lift }, { scale: grow }] }}>
      {/* soft coloured glow around the button */}
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { borderRadius: radius, opacity: hover, boxShadow: `0 0 ${26 * scale}px ${4 * scale}px ${glowOf(base, 0.65)}` },
        ]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={disabled}
        onHoverIn={() => { if (disabled) return; to(1); if (!silent) xylo(note ?? noteFor(label)); }}
        onHoverOut={() => to(0)}
        onPressIn={() => !disabled && to(1)}
        onPressOut={() => to(0)}
        onPress={() => { if (!silent) bling(); onPress(); }}
        style={[
          styles.btn,
          {
            minWidth: 96 * scale, minHeight: 96 * scale, paddingHorizontal: 28 * scale, borderRadius: radius,
            backgroundColor: base, borderBottomColor: edge, opacity: disabled ? 0.45 : 1, overflow: 'hidden',
          },
          style,
        ]}
      >
        {/* lighter shade fades in on top of the base colour */}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: light, opacity: hover }]} />
        {/* thin bright ring */}
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { borderRadius: radius, borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.7)', opacity: hover }]}
        />
        {/* twinkling sparkles */}
        <Animated.View pointerEvents="none" style={[styles.star, { left: 8 * scale, top: 12 * scale, opacity: hover, transform: [{ scale: starScale }, { rotate: starTurn }] }]}>
          <Svg width={s1} height={s1} viewBox="0 0 24 24"><Path d={STAR} fill="#ffffff" /></Svg>
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.star, { left: 6 * scale, top: 36 * scale, opacity: hover, transform: [{ scale: starScale }, { rotate: starTurn }] }]}>
          <Svg width={s2} height={s2} viewBox="0 0 24 24"><Path d={STAR} fill="rgba(255,255,255,0.85)" /></Svg>
        </Animated.View>
        <Text style={[styles.text, { fontSize: 40 * scale }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  btn: { alignItems: 'center', justifyContent: 'center', borderBottomWidth: 6 },
  text: { color: COLORS.white, fontWeight: '800' },
  star: { position: 'absolute' },
});
