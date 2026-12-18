import React, { useEffect, useRef } from 'react';
import { Animated, ViewStyle } from 'react-native';

/** Springs its children in with a bouncy pop whenever `trigger` changes. */
export function Pop({ children, trigger, style }: { children: React.ReactNode; trigger: unknown; style?: ViewStyle }) {
  const scale = useRef(new Animated.Value(0.2)).current;
  useEffect(() => {
    scale.setValue(0.2);
    Animated.spring(scale, { toValue: 1, friction: 6, tension: 140, useNativeDriver: true }).start(); // settles in about half a second
  }, [trigger, scale]);
  return <Animated.View style={[{ transform: [{ scale }] }, style]}>{children}</Animated.View>;
}
