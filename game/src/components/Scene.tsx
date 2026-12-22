import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

// [x as a fraction of width, y (fraction of height; negative = fraction of the grass band), colour, size 0-1]
const FLOWERS: [number, number, string, number][] = [
  [0.2, 0.72, '#FF7FB0', 0.6], [0.24, 0.8, '#FFFFFF', 0.4], [0.17, 0.86, '#FFD23C', 0.7], [0.3, -0.3, '#FF7FB0', 0.8],
  [0.36, -0.6, '#6EC1FF', 0.5], [0.42, -0.25, '#FFD23C', 0.6], [0.5, -0.7, '#FF8A5C', 0.5], [0.58, -0.3, '#FFFFFF', 0.7],
  [0.64, -0.65, '#FF7FB0', 0.6], [0.7, -0.25, '#6EC1FF', 0.8], [0.76, -0.55, '#FFD23C', 0.5], [0.83, 0.84, '#FF7FB0', 0.7],
  [0.8, 0.74, '#FFFFFF', 0.5], [0.26, -0.8, '#FFD23C', 0.5], [0.46, -0.45, '#6EC1FF', 0.4], [0.88, 0.9, '#FF8A5C', 0.6],
  [0.14, -0.4, '#FFFFFF', 0.6], [0.22, 0.64, '#FFD23C', 0.4], [0.82, 0.66, '#6EC1FF', 0.5], [0.54, -0.2, '#FF8A5C', 0.6],
];
const BUTTERFLIES: [number, number, string][] = [[0.28, 0.46, '#FF8FC0'], [0.72, 0.4, '#7FC4FF'], [0.62, 0.68, '#FFC24A']];
const SPARKLES: [number, number, number][] = [
  [0.3, 0.3, 0.8], [0.7, 0.27, 0.5], [0.5, 0.2, 0.6], [0.35, 0.58, 0.4], [0.66, 0.55, 0.9], [0.45, 0.42, 0.5], [0.57, 0.36, 0.7],
];

/** Storybook scene drawn to the real screen size: teal sky, rainbow arch, cream stage, trees, grass. */
export function Scene({ children }: { children: React.ReactNode }) {
  const { width: W, height: H } = useWindowDimensions();
  const u = Math.min(W, H) / 540; // one design unit
  const cx = W / 2;
  const cy = H * 0.6;
  const rx = Math.max(W * 0.56, 300 * u);
  const ry = H * 0.62;
  const floorY = H * 0.88;
  const tree = (side: 1 | -1) => {
    const x = side === 1 ? 0 : W;
    const s = side;
    return (
      <G key={side}>
        <Path d={`M${x} ${H} L${x} ${H * 0.25} L${x + s * 60 * u} ${H * 0.25} C${x + s * 90 * u} ${H * 0.55} ${x + s * 70 * u} ${H * 0.75} ${x + s * 110 * u} ${H} Z`} fill="#9C4A25" />
        <Circle cx={x + s * 30 * u} cy={H * 0.2} r={100 * u} fill="#3E8E41" />
        <Circle cx={x + s * 110 * u} cy={H * 0.13} r={70 * u} fill="#4CA64F" />
        <Circle cx={x - s * 10 * u} cy={H * 0.3} r={70 * u} fill="#357F3A" />
      </G>
    );
  };
  return (
    <View style={styles.root}>
      <Svg style={StyleSheet.absoluteFill} width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Rect width={W} height={H} fill="#1F9AA3" />
        {[[0.12, 0.06, 1], [0.45, 0.03, 0.7], [0.82, 0.08, 0.9]].map(([fx, fy, s], i) => (
          <G key={i} transform={`translate(${W * fx} ${H * fy + 30}) scale(${s * u})`}>
            <Circle r="26" fill="#fff" /><Circle cx="34" cy="-8" r="32" fill="#fff" /><Circle cx="72" cy="4" r="24" fill="#fff" />
          </G>
        ))}
        <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#D9402A" />
        <Ellipse cx={cx} cy={cy} rx={rx - 28 * u} ry={ry - 26 * u} fill="#F28C28" />
        <Ellipse cx={cx} cy={cy} rx={rx - 56 * u} ry={ry - 52 * u} fill="#F9C23C" />
        <Ellipse cx={cx} cy={cy} rx={rx - 84 * u} ry={ry - 78 * u} fill="#F6E7CC" />
        <Ellipse cx={cx} cy={cy + 10 * u} rx={rx - 110 * u} ry={ry - 105 * u} fill="#FBF1DC" />
        <Rect y={floorY} width={W} height={H - floorY} fill="#5BAA3A" />
        <Ellipse cx={cx} cy={floorY + 26 * u} rx={rx * 0.6} ry={16 * u} fill="#E8CF8C" />
        {Array.from({ length: Math.ceil(W / (38 * u)) }, (_, i) => (
          <Path key={i} d={`M${i * 38 * u} ${floorY + 2} l${6 * u} ${-22 * u} l${5 * u} ${20 * u} l${6 * u} ${-18 * u} l${3 * u} ${20 * u} z`} fill="#3F8A2B" />
        ))}
        {tree(1)}
        {tree(-1)}
        {/* meadow: soft rolling hills, bushes at the tree roots, flowers, butterflies and floating sparkles, so the stage never feels empty */}
        <Ellipse cx={cx - rx * 0.45} cy={floorY + 6 * u} rx={rx * 0.55} ry={70 * u} fill="#A6DB7B" opacity={0.85} />
        <Ellipse cx={cx + rx * 0.5} cy={floorY + 10 * u} rx={rx * 0.5} ry={60 * u} fill="#9AD36F" opacity={0.85} />
        {[1, -1].map((s) => {
          const bx = s === 1 ? 118 * u : W - 118 * u; // just inside each tree trunk
          return (
            <G key={`bush${s}`}>
              <Circle cx={bx + s * 6 * u} cy={floorY - 6 * u} r={26 * u} fill="#3F9A45" />
              <Circle cx={bx + s * 34 * u} cy={floorY} r={20 * u} fill="#52B055" />
              <Circle cx={bx - s * 10 * u} cy={floorY + 2 * u} r={18 * u} fill="#357F3A" />
            </G>
          );
        })}
        {FLOWERS.map(([fx, fy, c, k], i) => {
          const x = fx * W;
          const y = fy < 0 ? floorY + (-fy) * (H - floorY) : fy * H; // negative = a fraction of the grass band
          const r = (5 + k * 3) * u;
          return (
            <G key={`f${i}`}>
              <Path d={`M${x} ${y} l0 ${r * 1.8}`} stroke="#3F8A2B" strokeWidth={1.6 * u} />
              {[0, 72, 144, 216, 288].map((a) => (
                <Circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * r * 0.75} cy={y + Math.sin((a * Math.PI) / 180) * r * 0.75} r={r * 0.5} fill={c} />
              ))}
              <Circle cx={x} cy={y} r={r * 0.4} fill="#FFE27A" />
            </G>
          );
        })}
        {BUTTERFLIES.map(([fx, fy, c], i) => (
          <G key={`b${i}`} transform={`translate(${W * fx} ${H * fy}) scale(${u}) rotate(${i % 2 ? -18 : 14})`}>
            <Ellipse cx="-8" cy="-4" rx="9" ry="6" fill={c} />
            <Ellipse cx="8" cy="-4" rx="9" ry="6" fill={c} />
            <Ellipse cx="-6" cy="6" rx="6" ry="4.5" fill={c} opacity={0.85} />
            <Ellipse cx="6" cy="6" rx="6" ry="4.5" fill={c} opacity={0.85} />
            <Rect x="-1.2" y="-8" width="2.4" height="18" rx="1.2" fill="#4A2A6A" />
          </G>
        ))}
        {SPARKLES.map(([fx, fy, k], i) => (
          <Circle key={`s${i}`} cx={W * fx} cy={H * fy} r={(2 + k * 2) * u} fill="#FFF6C8" opacity={0.75} />
        ))}
      </Svg>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1F9AA3', overflow: 'hidden' },
  content: { flex: 1 },
});
