// src/screens/PerfilScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons }     from '@expo/vector-icons';
import { signOut }      from 'firebase/auth';
import { auth }         from '../firebase/config';
import { buscarTutor, listarGatos } from '../firebase/services';
import { colors, typography, spacing, radius, shadows } from '../theme';

export default function PerfilScreen({ navigation }) {
  const [tutor, setTutor] = useState(null);
  const [gatos, setGatos] = useState([]);

  useEffect(() => {
    async function load() {
      const uid = auth.currentUser?.uid;
      const t = await buscarTutor(uid);
      const g = await listarGatos(uid);
      setTutor(t);
      setGatos(g);
    }
    load();
  }, []);

  async function handleLogout() {
    Alert.alert('Sair', 'Deseja sair da sua conta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => signOut(auth) },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <View style={styles.avatarBox}>
          <Ionicons name="person-circle" size={72} color={colors.primary} />
          <Text style={styles.nome}>{tutor?.nome || 'Tutor'}</Text>
          <Text style={styles.email}>{auth.currentUser?.email}</Text>
        </View>

        <Text style={styles.sectionTitle}>Meus Gatos</Text>
        {gatos.map(g => (
          <View key={g.id} style={[styles.gatoCard, shadows.card]}>
            <Text style={styles.gatoNome}>🐱 {g.nome}</Text>
            <Text style={styles.gatoInfo}>{g.perfilTemperamento} · {g.idade}</Text>
          </View>
        ))}

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('CadastroCat')}
        >
          <Ionicons name="add-circle" size={20} color={colors.primary} />
          <Text style={styles.addBtnText}>Cadastrar outro gato</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          <Text style={styles.logoutText}>Sair da conta</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: colors.background },
  content:      { flex: 1, padding: spacing.md },
  avatarBox:    { alignItems: 'center', paddingVertical: spacing.xl },
  nome:         { fontSize: typography.xl, fontWeight: typography.bold, color: colors.textPrimary, marginTop: spacing.sm },
  email:        { fontSize: typography.sm, color: colors.textMuted },
  sectionTitle: { fontSize: typography.md, fontWeight: typography.bold, color: colors.textPrimary, marginBottom: spacing.sm },
  gatoCard:     { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  gatoNome:     { fontSize: typography.base, fontWeight: typography.bold, color: colors.textPrimary },
  gatoInfo:     { fontSize: typography.xs, color: colors.textMuted, marginTop: 2 },
  addBtn:       { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.primary, borderStyle: 'dashed', marginTop: spacing.sm },
  addBtnText:   { color: colors.primary, fontWeight: typography.semiBold },
  logoutBtn:    { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, marginTop: 'auto' },
  logoutText:   { color: colors.danger, fontWeight: typography.semiBold },
});
