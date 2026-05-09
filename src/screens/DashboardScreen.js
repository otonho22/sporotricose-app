// src/screens/DashboardScreen.js
// Tela inicial — Sócio B (Front-end/UI)

import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView }    from 'react-native-safe-area-context';
import { Ionicons }        from '@expo/vector-icons';
import { format }          from 'date-fns';
import { ptBR }            from 'date-fns/locale';
import { colors, typography, spacing, radius, shadows } from '../theme';
import { registrarCheckin, listarCheckins } from '../firebase/services';
import { auth } from '../firebase/config';

// ─── Componentes locais ───────────────────────

function EPIBanner() {
  return (
    <View style={styles.epiBanner}>
      <Ionicons name="warning" size={18} color={colors.textOnDark} />
      <Text style={styles.epiText}>
        Use luvas e máscara ao manusear o gato ou limpar as feridas!
      </Text>
    </View>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <View style={[styles.statCard, shadows.card]}>
      <Ionicons name={icon} size={22} color={color || colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function DifficultyPicker({ value, onChange }) {
  const labels = ['', 'Fácil', 'Ok', 'Difícil', 'Muito\nDifícil', 'Impossível'];
  return (
    <View style={styles.diffRow}>
      <Text style={styles.diffTitle}>Dificuldade de hoje:</Text>
      <View style={styles.diffOptions}>
        {[1, 2, 3, 4, 5].map(n => (
          <TouchableOpacity
            key={n}
            onPress={() => onChange(n)}
            style={[styles.diffBtn, value === n && styles.diffBtnActive]}
          >
            <Text style={[styles.diffNum, value === n && styles.diffNumActive]}>{n}</Text>
            <Text style={[styles.diffLabel, value === n && styles.diffLabelActive]}>
              {labels[n]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ─── Tela ─────────────────────────────────────

export default function DashboardScreen({ navigation }) {
  const [checkins,    setCheckins]    = useState([]);
  const [dificuldade, setDificuldade] = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [gatoId] = useState('MEU_GATO_ID'); // TODO: pegar do contexto/store

  const userId    = auth.currentUser?.uid;
  const hoje      = format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR });
  const deuHoje   = checkins.some(c => {
    const d = c.registradoEm?.toDate?.() ?? new Date(c.registradoEm);
    return format(d, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
  });

  // Calcular sequência de dias consecutivos
  const sequencia = (() => {
    let count = 0;
    const hoje2 = new Date();
    for (let i = 0; i < 30; i++) {
      const dia = new Date(hoje2);
      dia.setDate(dia.getDate() - i);
      const diaStr = format(dia, 'yyyy-MM-dd');
      const achou  = checkins.some(c => {
        const d = c.registradoEm?.toDate?.() ?? new Date(c.registradoEm);
        return format(d, 'yyyy-MM-dd') === diaStr && c.deuRemedio;
      });
      if (achou) count++;
      else if (i > 0) break;
    }
    return count;
  })();

  useEffect(() => {
    carregarCheckins();
  }, []);

  async function carregarCheckins() {
    try {
      const data = await listarCheckins(userId, gatoId);
      setCheckins(data);
    } catch (e) {
      console.error('Erro ao carregar check-ins:', e);
    }
  }

  async function handleCheckin(deuRemedio) {
    if (!dificuldade && deuRemedio) {
      Alert.alert('Atenção', 'Selecione a dificuldade antes de confirmar.');
      return;
    }
    setLoading(true);
    try {
      await registrarCheckin(userId, gatoId, {
        deuRemedio,
        dificuldade: deuRemedio ? dificuldade : null,
        observacao:  '',
      });
      await carregarCheckins();
      Alert.alert(
        deuRemedio ? '✅ Ótimo trabalho!' : '⚠️ Registrado',
        deuRemedio
          ? 'Medicação confirmada! Continue assim.'
          : 'Não se esqueça amanhã. O tratamento é essencial!',
      );
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível registrar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Olá, Tutor! 🐾</Text>
            <Text style={styles.date}>{hoje}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Perfil')}>
            <Ionicons name="person-circle" size={40} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Banner EPI */}
        <EPIBanner />

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard icon="flame"    label="Sequência"  value={`${sequencia}d`}          color={colors.accent} />
          <StatCard icon="checkmark-circle" label="Doses OK" value={checkins.filter(c => c.deuRemedio).length} color={colors.success} />
          <StatCard icon="calendar" label="Registros"  value={checkins.length}           color={colors.primary} />
        </View>

        {/* Check-in card */}
        <View style={[styles.checkinCard, shadows.strong]}>
          <Text style={styles.checkinTitle}>
            {deuHoje ? '✅ Medicação registrada hoje!' : '💊 Deu o remédio hoje?'}
          </Text>

          {!deuHoje && (
            <>
              <DifficultyPicker value={dificuldade} onChange={setDificuldade} />

              <View style={styles.checkinBtns}>
                <TouchableOpacity
                  style={[styles.btn, styles.btnSim]}
                  onPress={() => handleCheckin(true)}
                  disabled={loading}
                >
                  {loading
                    ? <ActivityIndicator color="#fff" />
                    : <Text style={styles.btnText}>✅  Sim, dei!</Text>
                  }
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.btn, styles.btnNao]}
                  onPress={() => handleCheckin(false)}
                  disabled={loading}
                >
                  <Text style={[styles.btnText, { color: colors.danger }]}>
                    ❌  Não consegui
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>

        {/* Atalhos */}
        <Text style={styles.sectionTitle}>Acesso rápido</Text>
        <View style={styles.shortcutRow}>
          {[
            { icon: 'medkit',  label: 'Protocolo',  screen: 'Protocolo' },
            { icon: 'camera',  label: 'Foto',        screen: 'Evolucao'  },
          ].map(({ icon, label, screen }) => (
            <TouchableOpacity
              key={screen}
              style={[styles.shortcut, shadows.card]}
              onPress={() => navigation.navigate(screen)}
            >
              <Ionicons name={icon} size={28} color={colors.primary} />
              <Text style={styles.shortcutLabel}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Estilos ──────────────────────────────────

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: colors.background },
  scroll:        { padding: spacing.md, paddingBottom: spacing.xxl },

  header:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  greeting:      { fontSize: typography.xl, fontWeight: typography.bold, color: colors.textPrimary },
  date:          { fontSize: typography.sm, color: colors.textSecondary, marginTop: 2 },

  epiBanner:     { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.epiOrange, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  epiText:       { flex: 1, color: colors.textOnDark, fontSize: typography.sm, fontWeight: typography.semiBold },

  statsRow:      { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  statCard:      { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, alignItems: 'center', gap: 4 },
  statValue:     { fontSize: typography.lg, fontWeight: typography.bold, color: colors.textPrimary },
  statLabel:     { fontSize: typography.xs, color: colors.textSecondary, textAlign: 'center' },

  checkinCard:   { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
  checkinTitle:  { fontSize: typography.md, fontWeight: typography.bold, color: colors.textPrimary, marginBottom: spacing.md, textAlign: 'center' },

  diffTitle:     { fontSize: typography.sm, color: colors.textSecondary, marginBottom: spacing.sm },
  diffRow:       { marginBottom: spacing.md },
  diffOptions:   { flexDirection: 'row', gap: 6 },
  diffBtn:       { flex: 1, backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, padding: 8, alignItems: 'center', borderWidth: 1.5, borderColor: 'transparent' },
  diffBtnActive: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  diffNum:       { fontSize: typography.md, fontWeight: typography.bold, color: colors.textSecondary },
  diffNumActive: { color: colors.textOnDark },
  diffLabel:     { fontSize: 9, color: colors.textMuted, textAlign: 'center', marginTop: 2 },
  diffLabelActive:{ color: colors.textOnDark },

  checkinBtns:   { gap: spacing.sm },
  btn:           { borderRadius: radius.md, paddingVertical: 14, alignItems: 'center' },
  btnSim:        { backgroundColor: colors.primary },
  btnNao:        { backgroundColor: colors.surfaceAlt, borderWidth: 1.5, borderColor: colors.danger },
  btnText:       { fontSize: typography.base, fontWeight: typography.bold, color: colors.textOnDark },

  sectionTitle:  { fontSize: typography.md, fontWeight: typography.bold, color: colors.textPrimary, marginBottom: spacing.sm },
  shortcutRow:   { flexDirection: 'row', gap: spacing.sm },
  shortcut:      { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, alignItems: 'center', gap: spacing.sm },
  shortcutLabel: { fontSize: typography.sm, fontWeight: typography.semiBold, color: colors.textPrimary },
});
