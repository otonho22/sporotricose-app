// src/screens/EvolucaoScreen.js
// Registro fotográfico da evolução das lesões — Sócio B (Front-end/UI)

import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  Image, TextInput, StyleSheet, Alert, FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView }       from 'react-native-safe-area-context';
import { Ionicons }           from '@expo/vector-icons';
import * as ImagePicker       from 'expo-image-picker';
import { format }             from 'date-fns';
import { ptBR }               from 'date-fns/locale';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage }            from '../firebase/config';
import { auth }               from '../firebase/config';
import { salvarEvolucao, listarEvolucoes } from '../firebase/services';
import { colors, typography, spacing, radius, shadows } from '../theme';

// ─── Componentes locais ───────────────────────

function EvolucaoItem({ item, index }) {
  const data = item.registradoEm?.toDate?.() ?? new Date(item.registradoEm);
  return (
    <View style={[styles.evoCard, shadows.card]}>
      <View style={styles.evoHeader}>
        <View style={styles.semanaTag}>
          <Text style={styles.semanaText}>Semana {item.semana ?? index + 1}</Text>
        </View>
        <Text style={styles.evoData}>
          {format(data, "d 'de' MMM, yyyy", { locale: ptBR })}
        </Text>
      </View>
      {item.fotoUrl ? (
        <Image source={{ uri: item.fotoUrl }} style={styles.evoFoto} resizeMode="cover" />
      ) : (
        <View style={styles.evoFotoPlaceholder}>
          <Ionicons name="image-outline" size={32} color={colors.textMuted} />
          <Text style={styles.placeholderText}>Sem foto</Text>
        </View>
      )}
      {item.observacao ? (
        <Text style={styles.evoObs}>{item.observacao}</Text>
      ) : null}
    </View>
  );
}

// ─── Tela ─────────────────────────────────────

export default function EvolucaoScreen() {
  const [evolucoes,   setEvolucoes]   = useState([]);
  const [fotoUri,     setFotoUri]     = useState(null);
  const [observacao,  setObservacao]  = useState('');
  const [uploading,   setUploading]   = useState(false);
  const [loading,     setLoading]     = useState(true);

  const userId = auth.currentUser?.uid;
  const gatoId = 'MEU_GATO_ID'; // TODO: contexto/store
  const proximaSemana = evolucoes.length + 1;

  useEffect(() => {
    carregarEvolucoes();
  }, []);

  async function carregarEvolucoes() {
    try {
      const data = await listarEvolucoes(userId, gatoId);
      setEvolucoes(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function escolherFoto() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Permita o acesso à galeria nas configurações.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality:    0.7,
    });
    if (!result.canceled) setFotoUri(result.assets[0].uri);
  }

  async function tirarFoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Permita o acesso à câmera nas configurações.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!result.canceled) setFotoUri(result.assets[0].uri);
  }

  async function handleSalvar() {
    setUploading(true);
    try {
      let fotoUrl = null;

      if (fotoUri) {
        // Upload para Firebase Storage
        const blob     = await (await fetch(fotoUri)).blob();
        const filename = `evolucoes/${userId}/${gatoId}/semana_${proximaSemana}_${Date.now()}.jpg`;
        const storRef  = ref(storage, filename);
        await uploadBytes(storRef, blob);
        fotoUrl = await getDownloadURL(storRef);
      }

      await salvarEvolucao(userId, gatoId, {
        fotoUrl,
        observacao,
        semana: proximaSemana,
      });

      setFotoUri(null);
      setObservacao('');
      await carregarEvolucoes();
      Alert.alert('Registrado!', `Evolução da semana ${proximaSemana} salva com sucesso.`);
    } catch (e) {
      console.error(e);
      Alert.alert('Erro', 'Não foi possível salvar. Verifique sua conexão.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <Text style={styles.pageTitle}>Evolução das Lesões</Text>
        <Text style={styles.pageSubtitle}>
          Fotografe as lesões a cada 7 dias para acompanhar a melhora visual.
        </Text>

        {/* Banner EPI */}
        <View style={styles.epiBanner}>
          <Ionicons name="warning" size={16} color={colors.epiOrange} />
          <Text style={styles.epiText}>
            Use luvas ao fotografar as lesões. Nunca toque sem proteção.
          </Text>
        </View>

        {/* Novo registro */}
        <View style={[styles.novoCard, shadows.strong]}>
          <Text style={styles.novoTitulo}>📸 Semana {proximaSemana}</Text>

          {/* Preview da foto */}
          {fotoUri ? (
            <View>
              <Image source={{ uri: fotoUri }} style={styles.preview} resizeMode="cover" />
              <TouchableOpacity style={styles.removerFoto} onPress={() => setFotoUri(null)}>
                <Ionicons name="close-circle" size={28} color={colors.danger} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.fotoActions}>
              <TouchableOpacity style={styles.fotoBtn} onPress={tirarFoto}>
                <Ionicons name="camera" size={24} color={colors.primary} />
                <Text style={styles.fotoBtnText}>Câmera</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.fotoBtn} onPress={escolherFoto}>
                <Ionicons name="images" size={24} color={colors.primary} />
                <Text style={styles.fotoBtnText}>Galeria</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Observação */}
          <TextInput
            style={styles.obsInput}
            value={observacao}
            onChangeText={setObservacao}
            placeholder="Observações (ex: lesão diminuiu, gato cooperou...)"
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={3}
          />

          {/* Salvar */}
          <TouchableOpacity
            style={[styles.salvarBtn, (!fotoUri && !observacao) && styles.btnDisabled]}
            onPress={handleSalvar}
            disabled={uploading || (!fotoUri && !observacao)}
          >
            {uploading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.salvarBtnText}>Salvar registro</Text>
            }
          </TouchableOpacity>
        </View>

        {/* Histórico */}
        <Text style={styles.sectionTitle}>
          Histórico ({evolucoes.length} registros)
        </Text>

        {loading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.lg }} />
        ) : evolucoes.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="camera-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>
              Nenhum registro ainda. Comece fotografando as lesões da semana 1.
            </Text>
          </View>
        ) : (
          evolucoes.map((item, i) => <EvolucaoItem key={item.id} item={item} index={i} />)
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Estilos ──────────────────────────────────

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: colors.background },
  scroll:        { padding: spacing.md, paddingBottom: spacing.xxl },
  pageTitle:     { fontSize: typography.xl, fontWeight: typography.extraBold, color: colors.textPrimary },
  pageSubtitle:  { fontSize: typography.sm, color: colors.textSecondary, marginTop: 4, marginBottom: spacing.md },
  sectionTitle:  { fontSize: typography.md, fontWeight: typography.bold, color: colors.textPrimary, marginTop: spacing.lg, marginBottom: spacing.sm },

  epiBanner:     { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFF3E0', borderRadius: radius.sm, padding: spacing.sm, marginBottom: spacing.md },
  epiText:       { flex: 1, fontSize: typography.xs, color: colors.epiOrange, fontWeight: typography.semiBold },

  novoCard:      { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md },
  novoTitulo:    { fontSize: typography.md, fontWeight: typography.bold, color: colors.textPrimary },

  fotoActions:   { flexDirection: 'row', gap: spacing.sm },
  fotoBtn:       { flex: 1, backgroundColor: colors.surfaceAlt, borderRadius: radius.md, paddingVertical: spacing.lg, alignItems: 'center', gap: spacing.sm, borderWidth: 1.5, borderColor: colors.border, borderStyle: 'dashed' },
  fotoBtnText:   { fontSize: typography.sm, fontWeight: typography.semiBold, color: colors.primary },

  preview:       { width: '100%', height: 220, borderRadius: radius.md },
  removerFoto:   { position: 'absolute', top: 8, right: 8 },

  obsInput:      { backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, padding: spacing.md, fontSize: typography.sm, color: colors.textPrimary, borderWidth: 1, borderColor: colors.border, textAlignVertical: 'top', minHeight: 80 },

  salvarBtn:     { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center' },
  btnDisabled:   { opacity: 0.4 },
  salvarBtnText: { color: colors.textOnDark, fontSize: typography.base, fontWeight: typography.bold },

  evoCard:       { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.sm, gap: spacing.sm },
  evoHeader:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  semanaTag:     { backgroundColor: colors.primaryLight, borderRadius: radius.full, paddingHorizontal: spacing.sm, paddingVertical: 4 },
  semanaText:    { fontSize: typography.xs, fontWeight: typography.bold, color: colors.textOnDark },
  evoData:       { fontSize: typography.xs, color: colors.textMuted },
  evoFoto:       { width: '100%', height: 180, borderRadius: radius.md },
  evoFotoPlaceholder: { width: '100%', height: 120, borderRadius: radius.md, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', gap: 8 },
  placeholderText:    { fontSize: typography.xs, color: colors.textMuted },
  evoObs:        { fontSize: typography.sm, color: colors.textSecondary, fontStyle: 'italic' },

  emptyBox:      { alignItems: 'center', paddingVertical: spacing.xxl, gap: spacing.md },
  emptyText:     { fontSize: typography.sm, color: colors.textMuted, textAlign: 'center', maxWidth: 260, lineHeight: 20 },
});
