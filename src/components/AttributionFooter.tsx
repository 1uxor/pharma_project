import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors, FontFamily, FontSize, Spacing } from '../theme';

/**
 * OSM ODbL attribution — required in a visible place per spec §2.1.
 * Shown on the map screen and in Settings/About.
 */
export function AttributionFooter() {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {t('attribution.mapData')} · {t('attribution.dataLicense')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing['3'],
    paddingVertical: Spacing['1'],
    backgroundColor: 'rgba(250, 247, 242, 0.85)',
  },
  text: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    color: Colors.textTertiary,
  },
});
