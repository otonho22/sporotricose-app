// src/screens/OnboardingScreen.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius } from '../theme';

const SLIDES = [
  {
    emoji:    '🐱',
    titulo:   'Esporotricose Felina',
    texto:    'Uma doença fúngica séria que pode ser transmitida para humanos. Com tratamento correto, a cura é possível.',
  },
  {
    emoji:    '💊',
    titulo:   'Tratamento de 3–6 Meses',
    texto:    'O abandono precoce é a principal causa de recidiva. Este app vai te ajudar a manter o tratamento em dia.',
  },
  {
    emoji:    '🧤',
    titulo:   'Proteção é Essencial',
    texto:    'Use luvas e máscara ao manusear o gato. Higiene é fundamental para proteger sua família.',
  },
];

export default function OnboardingScreen({ navigation }) {
  const [slide, setSlide] = React.useState(0);
  const atual = SLIDES[slide];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.emoji}>{atual.emoji}</Text>
        <Text style={styles.titulo}>{atual.titulo}</Text>
        <Text style={styles.texto}>{atual.texto}</Text>

        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[styles.dot, i === slide && styles.dotActive]} />
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        {slide < SLIDES.length - 1 ? (
          <TouchableOpacity style={styles.btn} onPress={() => setSlide(slide + 1)}>
            <Text style={styles.btnText}>Próximo →</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.btn} onPress={() => navigation.replace('Login')}>
            <Text style={styles.btnText}>Começar</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: colors.primary },
  content:    { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  emoji:      { fontSize: 80, marginBottom: spacing.lg },
  titulo:     { fontSize: typography.xxl, fontWeight: typography.extraBold, color: colors.textOnDark, textAlign: 'center', marginBottom: spacing.md },
  texto:      { fontSize: typography.base, color: 'rgba(255,255,255,0.85)', textAlign: 'center', lineHeight: 24 },
  dots:       { flexDirection: 'row', gap: 8, marginTop: spacing.xl },
  dot:        { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive:  { backgroundColor: colors.textOnDark, width: 20 },
  footer:     { padding: spacing.xl },
  btn:        { backgroundColor: colors.textOnDark, borderRadius: radius.full, paddingVertical: 16, alignItems: 'center' },
  btnText:    { fontSize: typography.base, fontWeight: typography.bold, color: colors.primary },
});
