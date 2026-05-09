// src/screens/ProtocoloScreen.js
// Protocolo veterinário + Educação em saúde — Sócio B (Front-end/UI)

import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons }     from '@expo/vector-icons';
import { colors, typography, spacing, radius, shadows } from '../theme';

// ─── Dados educativos ─────────────────────────

const MEDICAMENTOS_COMUNS = [
  {
    nome:        'Itraconazol',
    classe:      'Antifúngico azólico',
    comoFunciona:'Inibe a síntese de ergosterol, componente essencial da parede celular do fungo Sporothrix. Sem ergosterol, o fungo morre.',
    dica:        'Administrar com alimento gorduroso (ex: ração úmida) para aumentar a absorção.',
    duracao:     'Mínimo 3–6 meses, mesmo após a cura aparente.',
    icone:       'flask',
  },
  {
    nome:        'Iodeto de Potássio (KI)',
    classe:      'Antifúngico inorgânico',
    comoFunciona:'Mecanismo não totalmente elucidado, mas modula a resposta imune e tem ação fungistática. Usado em associação.',
    dica:        'Diluir em água ou comida úmida. Monitorar sinais de iodismo (lacrimejamento, descarga nasal).',
    duracao:     'Conforme orientação veterinária.',
    icone:       'water',
  },
];

const LIMPEZAS = [
  {
    titulo:  'Limpeza das Feridas',
    passos: [
      'Coloque LUVAS de procedimento e MÁSCARA.',
      'Use soro fisiológico 0,9% ou clorexidina 0,2% para limpar delicadamente.',
      'Nunca espremer as lesões — risco de dispersar esporos.',
      'Descarte o material em saco plástico fechado.',
      'Lave as mãos por pelo menos 20 segundos com água e sabão.',
    ],
    icone:  'bandage',
    cor:    colors.accent,
  },
  {
    titulo:  'Limpeza do Ambiente',
    passos: [
      'Use hipoclorito de sódio 1% em superfícies (piso, caixinha, comedouro).',
      'Lave camas e roupas que o gato usa separadamente com água quente.',
      'Mantenha o ambiente ventilado durante a limpeza.',
      'Descarte areia da caixinha diariamente.',
    ],
    icone:  'home',
    cor:    colors.primaryLight,
  },
];

// ─── Sub-componentes ──────────────────────────

function MedCard({ med, expanded, onToggle }) {
  return (
    <TouchableOpacity
      style={[styles.medCard, shadows.card]}
      onPress={onToggle}
      activeOpacity={0.8}
    >
      <View style={styles.medHeader}>
        <View style={styles.medIconBox}>
          <Ionicons name={med.icone} size={22} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.medNome}>{med.nome}</Text>
          <Text style={styles.medClasse}>{med.classe}</Text>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20} color={colors.textMuted}
        />
      </View>

      {expanded && (
        <View style={styles.medBody}>
          <InfoRow icon="bulb" label="Como funciona" text={med.comoFunciona} />
          <InfoRow icon="nutrition" label="Dica de admin." text={med.dica} />
          <InfoRow icon="time" label="Duração" text={med.duracao} />
        </View>
      )}
    </TouchableOpacity>
  );
}

function InfoRow({ icon, label, text }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={`${icon}-outline`} size={16} color={colors.primary} style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoText}>{text}</Text>
      </View>
    </View>
  );
}

function LimpezaCard({ item }) {
  const [open, setOpen] = useState(false);
  return (
    <TouchableOpacity
      style={[styles.limpezaCard, { borderLeftColor: item.cor }, shadows.card]}
      onPress={() => setOpen(!open)}
      activeOpacity={0.8}
    >
      <View style={styles.limpezaHeader}>
        <Ionicons name={item.icone} size={20} color={item.cor} />
        <Text style={styles.limpezaTitulo}>{item.titulo}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
      </View>
      {open && (
        <View style={styles.limpezaPassos}>
          {item.passos.map((p, i) => (
            <View key={i} style={styles.passo}>
              <Text style={[styles.passoNum, { color: item.cor }]}>{i + 1}</Text>
              <Text style={styles.passoText}>{p}</Text>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── Tela ─────────────────────────────────────

export default function ProtocoloScreen() {
  const [expandido, setExpandido] = useState(null);
  const [meuMed,    setMeuMed]    = useState('');
  const [minhaDose, setMinhaDose] = useState('');
  const [freq,      setFreq]      = useState('');
  const [saved,     setSaved]     = useState(false);

  function salvarProtocolo() {
    if (!meuMed || !minhaDose || !freq) {
      Alert.alert('Campos obrigatórios', 'Preencha medicamento, dose e frequência.');
      return;
    }
    // TODO: salvar no Firestore via services.js
    setSaved(true);
    Alert.alert('Salvo!', 'Protocolo registrado com sucesso.');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <Text style={styles.pageTitle}>Protocolo Veterinário</Text>

        {/* EPI mini-banner */}
        <View style={styles.epiMini}>
          <Ionicons name="shield-checkmark" size={16} color={colors.epiOrange} />
          <Text style={styles.epiMiniText}>
            Use EPI (luvas + máscara) em TODOS os manejos.
          </Text>
        </View>

        {/* Meu Protocolo */}
        <Text style={styles.sectionTitle}>Meu Protocolo Personalizado</Text>
        <View style={[styles.form, shadows.card]}>
          <Text style={styles.inputLabel}>Medicamento prescrito</Text>
          <TextInput style={styles.input} value={meuMed} onChangeText={setMeuMed}
            placeholder="Ex: Itraconazol 50mg" placeholderTextColor={colors.textMuted} />

          <Text style={styles.inputLabel}>Dose</Text>
          <TextInput style={styles.input} value={minhaDose} onChangeText={setMinhaDose}
            placeholder="Ex: 1 comprimido" placeholderTextColor={colors.textMuted} />

          <Text style={styles.inputLabel}>Frequência</Text>
          <View style={styles.freqRow}>
            {['1x/dia', '2x/dia', '3x/dia'].map(f => (
              <TouchableOpacity
                key={f}
                style={[styles.freqBtn, freq === f && styles.freqBtnActive]}
                onPress={() => setFreq(f)}
              >
                <Text style={[styles.freqLabel, freq === f && styles.freqLabelActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={salvarProtocolo}>
            <Text style={styles.saveBtnText}>
              {saved ? '✅ Salvo!' : 'Salvar protocolo'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Medicamentos educativos */}
        <Text style={styles.sectionTitle}>Medicamentos Comuns</Text>
        {MEDICAMENTOS_COMUNS.map((med, i) => (
          <MedCard
            key={i}
            med={med}
            expanded={expandido === i}
            onToggle={() => setExpandido(expandido === i ? null : i)}
          />
        ))}

        {/* Rotinas de limpeza */}
        <Text style={styles.sectionTitle}>Rotinas de Limpeza</Text>
        {LIMPEZAS.map((item, i) => <LimpezaCard key={i} item={item} />)}

        {/* Alerta de abandono */}
        <View style={styles.alertCard}>
          <Ionicons name="alert-circle" size={24} color={colors.danger} />
          <Text style={styles.alertText}>
            Interromper o tratamento antes do tempo pode causar recidiva e tornar o fungo resistente ao medicamento.
            Siga o protocolo até o fim, mesmo que as lesões pareçam curadas.
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Estilos ──────────────────────────────────

const styles = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: colors.background },
  scroll:          { padding: spacing.md, paddingBottom: spacing.xxl },
  pageTitle:       { fontSize: typography.xl, fontWeight: typography.extraBold, color: colors.textPrimary, marginBottom: spacing.md },
  sectionTitle:    { fontSize: typography.md, fontWeight: typography.bold, color: colors.textPrimary, marginTop: spacing.lg, marginBottom: spacing.sm },

  epiMini:         { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFF3E0', borderRadius: radius.sm, padding: spacing.sm, marginBottom: spacing.sm },
  epiMiniText:     { flex: 1, fontSize: typography.sm, color: colors.epiOrange, fontWeight: typography.semiBold },

  form:            { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  inputLabel:      { fontSize: typography.sm, fontWeight: typography.semiBold, color: colors.textSecondary },
  input:           { backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, padding: spacing.sm, fontSize: typography.base, color: colors.textPrimary, borderWidth: 1, borderColor: colors.border },
  freqRow:         { flexDirection: 'row', gap: spacing.sm },
  freqBtn:         { flex: 1, paddingVertical: 10, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt, alignItems: 'center', borderWidth: 1.5, borderColor: 'transparent' },
  freqBtnActive:   { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  freqLabel:       { fontSize: typography.sm, fontWeight: typography.semiBold, color: colors.textSecondary },
  freqLabelActive: { color: colors.textOnDark },
  saveBtn:         { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginTop: spacing.sm },
  saveBtnText:     { color: colors.textOnDark, fontSize: typography.base, fontWeight: typography.bold },

  medCard:         { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.sm },
  medHeader:       { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  medIconBox:      { width: 44, height: 44, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  medNome:         { fontSize: typography.base, fontWeight: typography.bold, color: colors.textPrimary },
  medClasse:       { fontSize: typography.xs, color: colors.textMuted },
  medBody:         { marginTop: spacing.md, gap: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
  infoRow:         { flexDirection: 'row', gap: spacing.sm },
  infoLabel:       { fontSize: typography.xs, fontWeight: typography.bold, color: colors.primary, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoText:        { fontSize: typography.sm, color: colors.textSecondary, marginTop: 2 },

  limpezaCard:     { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, borderLeftWidth: 4 },
  limpezaHeader:   { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  limpezaTitulo:   { flex: 1, fontSize: typography.base, fontWeight: typography.bold, color: colors.textPrimary },
  limpezaPassos:   { marginTop: spacing.md, gap: spacing.sm },
  passo:           { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  passoNum:        { fontSize: typography.base, fontWeight: typography.extraBold, width: 22 },
  passoText:       { flex: 1, fontSize: typography.sm, color: colors.textSecondary, lineHeight: 20 },

  alertCard:       { flexDirection: 'row', gap: spacing.sm, backgroundColor: '#FFF0F0', borderRadius: radius.md, padding: spacing.md, marginTop: spacing.lg, borderLeftWidth: 4, borderLeftColor: colors.danger },
  alertText:       { flex: 1, fontSize: typography.sm, color: colors.textSecondary, lineHeight: 20 },
});
