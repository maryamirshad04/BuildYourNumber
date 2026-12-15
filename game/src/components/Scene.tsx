import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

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
        {/* little tower and party cones tucked by the trees */}
        <G transform={`translate(${W * 0.2} ${floorY - 74 * u}) scale(${u})`}>
          <Rect width="56" height="74" rx="8" fill="#F4B63A" />
          <Polygon points="-8,2 28,-64 64,2" fill="#3AA8E0" />
          <Ellipse cx="28" cy="46" rx="14" ry="18" fill="#5A2E12" />
        </G>
        <G transform={`translate(${W * 0.74} ${floorY}) scale(${u})`}>
          <Ellipse cx="0" cy="-20" rx="34" ry="24" fill="#E8564A" />
          <Ellipse cx="42" cy="-16" rx="26" ry="20" fill="#F28C28" />
          <Polygon points="-60,0 -34,-70 -8,0" fill="#F9C23C" />
          <Polygon points="60,0 82,-60 104,0" fill="#3AA8E0" />
        </G>
      </Svg>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1F9AA3', overflow: 'hidden' },
  content: { flex: 1 },
});
