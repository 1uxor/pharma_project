import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, type ViewStyle } from 'react-native';
import { Colors, Radius, Spacing } from '../theme';

interface SkeletonLoaderProps {
  style?: ViewStyle;
}

/** A single shimmer skeleton block. Low-contrast shimmer per spec §3.5. */
export function SkeletonBlock({ style }: SkeletonLoaderProps) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(shimmer, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [shimmer]);

  const opacity = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 1],
  });

  return (
    <Animated.View
      style={[styles.block, style, { opacity }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}

/** A full pharmacy card skeleton. */
export function PharmacyCardSkeleton() {
  return (
    <View style={styles.card}>
      <View style={styles.accentBar} />
      <View style={styles.content}>
        <SkeletonBlock style={{ width: '70%', height: 16, marginBottom: 8 }} />
        <SkeletonBlock style={{ width: '40%', height: 13, marginBottom: 6 }} />
        <SkeletonBlock style={{ width: '55%', height: 13, marginBottom: 12 }} />
        <SkeletonBlock style={{ width: 64, height: 20, borderRadius: Radius.full }} />
      </View>
    </View>
  );
}

/** Multiple card skeletons for a list. */
export function PharmacyListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <PharmacyCardSkeleton key={i} />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: Colors.skeletonBase,
    borderRadius: Radius.sm,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 8,
    marginBottom: Spacing['3'],
    overflow: 'hidden',
  },
  accentBar: {
    width: 4,
    backgroundColor: Colors.skeletonBase,
  },
  content: {
    flex: 1,
    padding: Spacing['3'],
  },
});
