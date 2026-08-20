/**
 * Web stub for react-native-maps.
 * Maps are not supported on web; renders a placeholder div.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const MapView = ({ style, children }) => (
  <View style={[styles.container, style]}>
    <Text style={styles.text}>Map view is not available on web</Text>
    {children}
  </View>
);

const Marker = () => null;
const Callout = () => null;
const Circle = () => null;
const Polyline = () => null;
const Polygon = () => null;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#e8f0e9',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  text: {
    color: '#0F6E4F',
    fontSize: 14,
  },
});

export default MapView;
export { Marker, Callout, Circle, Polyline, Polygon };
