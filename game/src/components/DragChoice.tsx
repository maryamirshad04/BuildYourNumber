import React, { useEffect, useRef } from 'react';
import { Animated, PanResponder, Platform, StyleSheet, Text } from 'react-native';
import { COLORS } from '../theme';
import { bling } from '../services/sfx';

// An answer tile that can be tapped OR dragged. The screen decides what a drop means:
//   onDragStart  - the finger picked it up (measure the drop zone now)
//   onDragMove   - live finger position in window coordinates (highlight the zone)
//   onRelease    - finger lifted; `moved` is false for a plain tap
// The tile always springs back to its slot afterwards.

const TAP_SLOP = 10; // px of movement still counted as a tap

export function DragChoice({
  label, color = COLORS.button, scale = 1, onDragStart, onDragMove, onRelease,
}: {
  label: string;
  color?: string;
  scale?: number; // shrinks the tile on small windows
  onDragStart?: () => void;
  onDragMove?: (x: number, y: number) => void;
  onRelease: (x: number, y: number, moved: boolean) => void;
}) {
  const pos = useRef(new Animated.ValueXY()).current;
  const lift = useRef(new Animated.Value(0)).current;
  const handlers = useRef({ onDragStart, onDragMove, onRelease });
  useEffect(() => { handlers.current = { onDragStart, onDragMove, onRelease }; }); // latest props, so a re-render never freezes a drag

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        pos.setOffset({ x: 0, y: 0 });
        Animated.spring(lift, { toValue: 1, useNativeDriver: true, friction: 6 }).start();
        handlers.current.onDragStart?.();
      },
      onPanResponderMove: (e, g) => {
        pos.setValue({ x: g.dx, y: g.dy });
        handlers.current.onDragMove?.(e.nativeEvent.pageX ?? g.moveX, e.nativeEvent.pageY ?? g.moveY);
      },
      onPanResponderRelease: (e, g) => {
        const moved = Math.hypot(g.dx, g.dy) > TAP_SLOP;
        bling();
        const x = e.nativeEvent.pageX ?? g.moveX;
        const y = e.nativeEvent.pageY ?? g.moveY;
        Animated.spring(pos, { toValue: { x: 0, y: 0 }, useNativeDriver: true, friction: 6 }).start();
        Animated.spring(lift, { toValue: 0, useNativeDriver: true, friction: 6 }).start();
        handlers.current.onRelease(x, y, moved);
      },
      onPanResponderTerminate: () => {
        Animated.spring(pos, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
        Animated.spring(lift, { toValue: 0, useNativeDriver: true }).start();
      },
    }),
  ).current;

  const lifted = lift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] });

  return (
    <Animated.View
      {...pan.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.tile,
        { backgroundColor: color, minWidth: 96 * scale, minHeight: 96 * scale, paddingHorizontal: 28 * scale, borderRadius: 32 * scale },
        { transform: [{ translateX: pos.x }, { translateY: pos.y }, { scale: lifted }] },
        Platform.OS === 'web' ? ({ touchAction: 'none', cursor: 'grab', userSelect: 'none' } as object) : null,
      ]}
    >
      <Text style={[styles.text, { fontSize: 40 * scale }]}>{label}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tile: {
    zIndex: 10, alignItems: 'center', justifyContent: 'center',
    borderBottomWidth: 6, borderBottomColor: 'rgba(0,0,0,0.2)',
  },
  text: { color: COLORS.white, fontWeight: '800' },
});
