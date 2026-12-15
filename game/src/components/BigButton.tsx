import React from 'react';
import { Pressable, Text, StyleSheet, ViewStyle } from 'react-native';
import { COLORS } from '../theme';

export function BigButton({
  label, onPress, color = COLORS.button, style, disabled,
}: { label: string; onPress: () => void; color?: string; style?: ViewStyle; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn, { backgroundColor: color, opacity: disabled ? 0.45 : 1, transform: [{ scale: pressed ? 0.95 : 1 }] }, style,
      ]}
    >
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    minWidth: 96, minHeight: 96, paddingHorizontal: 28, borderRadius: 32,
    alignItems: 'center', justifyContent: 'center',
    borderBottomWidth: 6, borderBottomColor: 'rgba(0,0,0,0.2)',
  },
  text: { color: COLORS.white, fontSize: 40, fontWeight: '800' },
});
