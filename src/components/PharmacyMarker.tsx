import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import type { Pharmacy } from '../types';
import { Colors, FontFamily, FontSize, Radius } from '../theme';

interface PharmacyMarkerProps {
  pharmacy: Pharmacy;
  isSelected?: boolean;
  onPress: (pharmacy: Pharmacy) => void;
}

/**
 * Map marker for a pharmacy.
 * Selected marker scales up (via inline style, native animation handled by react-native-maps).
 * Colors: primary green (open/unknown), terracotta (duty), gray (closed).
 */
export function PharmacyMarker({ pharmacy, isSelected = false, onPress }: PharmacyMarkerProps) {
  const markerColor =
    pharmacy.isDuty
      ? Colors.markerDuty
      : pharmacy.isOpenNow === false
      ? Colors.markerClosed
      : Colors.markerDefault;

  return (
    <Marker
      coordinate={pharmacy.coordinates}
      onPress={() => onPress(pharmacy)}
      tracksViewChanges={isSelected}  // performance: only track changes when selected
      anchor={{ x: 0.5, y: 1 }}
    >
      <View style={[styles.container, isSelected && styles.containerSelected]}>
        <View style={[styles.bubble, { backgroundColor: markerColor }, isSelected && styles.bubbleSelected]}>
          {/* Cross symbol — pharmacy universal icon (NOT a red cross — spec §3.4) */}
          <View style={styles.crossH} />
          <View style={styles.crossV} />
        </View>
        {/* Pin tail */}
        <View style={[styles.tail, { borderTopColor: markerColor }]} />
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  containerSelected: {
    transform: [{ scale: 1.25 }],
  },
  bubble: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    // Muqarnas corner — small cut on bottom-right
    borderBottomRightRadius: 4,
  },
  bubbleSelected: {
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  crossH: {
    position: 'absolute',
    width: 14,
    height: 3,
    backgroundColor: Colors.surface,
    borderRadius: 1.5,
  },
  crossV: {
    position: 'absolute',
    width: 3,
    height: 14,
    backgroundColor: Colors.surface,
    borderRadius: 1.5,
  },
  tail: {
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },
});
