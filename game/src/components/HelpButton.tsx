import React, { useRef, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme';
import { bling } from '../services/sfx';

/**
 * Round "?" in the top-right corner. Tap it to read what the screen is for.
 * Place it as a direct child of a screen's root view.
 */
export function HelpButton({ title, lines }: { title: string; lines: string[] }) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const pop = useRef(new Animated.Value(0)).current;

  const show = () => {
    bling();
    setOpen(true);
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, friction: 6, tension: 140, useNativeDriver: true }).start();
  };
  const hide = () => setOpen(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Help"
        onPress={show}
        onHoverIn={() => setHover(true)}
        onHoverOut={() => setHover(false)}
        style={[styles.icon, hover && styles.iconHover]}
      >
        <Text style={styles.iconText}>?</Text>
      </Pressable>

      <Modal transparent visible={open} animationType="fade" onRequestClose={hide}>
        <Pressable style={styles.backdrop} onPress={hide}>
          <Animated.View
            style={[styles.card, { opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }]}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.title}>{title}</Text>
              {lines.map((l, i) => (
                <View key={i} style={styles.line}>
                  <Text style={styles.bullet}>★</Text>
                  <Text style={styles.text}>{l}</Text>
                </View>
              ))}
              <Pressable accessibilityRole="button" accessibilityLabel="Got it" onPress={hide} style={styles.gotIt}>
                <Text style={styles.gotItText}>Got it!</Text>
              </Pressable>
            </ScrollView>
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  icon: {
    position: 'absolute', top: 10, right: 10, zIndex: 20,
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#5E35B1',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: '#fff', borderBottomWidth: 5, borderBottomColor: 'rgba(0,0,0,0.25)',
  },
  iconHover: { backgroundColor: '#7E57C2', transform: [{ scale: 1.12 }] },
  iconText: { color: '#fff', fontSize: 26, fontWeight: '900' },
  backdrop: { flex: 1, backgroundColor: 'rgba(20,20,50,0.55)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: {
    backgroundColor: '#FFF8E7', borderRadius: 28, padding: 20, maxWidth: 460, width: '100%', maxHeight: '92%',
    borderWidth: 4, borderColor: '#F9C23C',
  },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.ink, textAlign: 'center', marginBottom: 10 },
  line: { flexDirection: 'row', gap: 8, marginVertical: 4, alignItems: 'flex-start' },
  bullet: { color: '#F28C28', fontSize: 18, fontWeight: '900', marginTop: 1 },
  text: { flex: 1, fontSize: 17, fontWeight: '700', color: COLORS.ink, lineHeight: 23 },
  gotIt: { alignSelf: 'center', marginTop: 14, backgroundColor: COLORS.good, borderRadius: 22, paddingVertical: 10, paddingHorizontal: 28, borderBottomWidth: 5, borderBottomColor: 'rgba(0,0,0,0.2)' },
  gotItText: { color: '#fff', fontSize: 22, fontWeight: '900' },
});
