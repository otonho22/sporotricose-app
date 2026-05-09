// src/screens/SplashScreen.js
import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { colors, typography } from '../theme';

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🐾</Text>
      <Text style={styles.titulo}>EsporoApp</Text>
      <ActivityIndicator color={colors.primaryLight} style={{ marginTop: 24 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  emoji:     { fontSize: 64 },
  titulo:    { fontSize: typography.xxl, fontWeight: typography.extraBold, color: colors.textOnDark, marginTop: 16 },
});
