import React, { useEffect, useRef } from 'react';
import { Animated, ViewStyle } from 'react-native';

/** Springs its children in with a bouncy pop whenever `trigger` changes. */
export function Pop({ children, trigger, style, origin }: { children: React.ReactNode; trigger: unknown; style?: ViewStyle; origin?: string }) {
  const scale = useRef(new Animated.Value(0.2)).current;
  useEffect(() => {
    scale.setValue(0.2);
    Animated.spring(scale, { toValue: 1, friction: 6, tension: 140, useNativeDriver: true }).start(); // settles in about half a second
  }, [trigger, scale]);
  // `origin` (e.g. '50% 88%') makes characters grow from their feet, so they never hover while popping in
  return <Animated.View style={[{ transform: [{ scale }] }, origin ? ({ transformOrigin: origin } as ViewStyle) : null, style]}>{children}</Animated.View>;
}
