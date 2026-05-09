// src/screens/LoginScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { auth }    from '../firebase/config';
import { salvarTutor } from '../firebase/services';
import { colors, typography, spacing, radius, shadows } from '../theme';

export default function LoginScreen({ navigation }) {
  const [email,    setEmail]    = useState('');
  const [senha,    setSenha]    = useState('');
  const [nome,     setNome]     = useState('');
  const [modo,     setModo]     = useState('login');  // 'login' | 'cadastro'
  const [loading,  setLoading]  = useState(false);

  async function handleSubmit() {
    if (!email || !senha) { Alert.alert('Atenção', 'Preencha e-mail e senha.'); return; }
    setLoading(true);
    try {
      if (modo === 'cadastro') {
        const cred = await createUserWithEmailAndPassword(auth, email, senha);
        await salvarTutor(cred.user.uid, { nome, email });
        navigation.navigate('CadastroCat');
      } else {
        await signInWithEmailAndPassword(auth, email, senha);
        // Navegação feita automaticamente pelo RootNavigator via onAuthStateChanged
      }
    } catch (e) {
      const msgs = {
        'auth/email-already-in-use': 'E-mail já cadastrado.',
        'auth/invalid-email':        'E-mail inválido.',
        'auth/weak-password':        'Senha deve ter mínimo 6 caracteres.',
        'auth/wrong-password':       'Senha incorreta.',
        'auth/user-not-found':       'Usuário não encontrado.',
      };
      Alert.alert('Erro', msgs[e.code] || e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.content}>
          <Text style={styles.hero}>🐾</Text>
          <Text style={styles.titulo}>
            {modo === 'login' ? 'Bem-vindo de volta' : 'Criar conta'}
          </Text>

          <View style={[styles.card, shadows.card]}>
            {modo === 'cadastro' && (
              <>
                <Text style={styles.label}>Seu nome</Text>
                <TextInput style={styles.input} value={nome} onChangeText={setNome}
                  placeholder="Ex: Maria" placeholderTextColor={colors.textMuted} />
              </>
            )}
            <Text style={styles.label}>E-mail</Text>
            <TextInput style={styles.input} value={email} onChangeText={setEmail}
              placeholder="seu@email.com" placeholderTextColor={colors.textMuted}
              keyboardType="email-address" autoCapitalize="none" />

            <Text style={styles.label}>Senha</Text>
            <TextInput style={styles.input} value={senha} onChangeText={setSenha}
              placeholder="Mínimo 6 caracteres" placeholderTextColor={colors.textMuted}
              secureTextEntry />

            <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading}>
              {loading
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.btnText}>
                    {modo === 'login' ? 'Entrar' : 'Cadastrar'}
                  </Text>
              }
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => setModo(modo === 'login' ? 'cadastro' : 'login')}>
            <Text style={styles.toggle}>
              {modo === 'login' ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Entrar'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:    { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: spacing.xl, justifyContent: 'center' },
  hero:    { fontSize: 56, textAlign: 'center', marginBottom: spacing.md },
  titulo:  { fontSize: typography.xxl, fontWeight: typography.extraBold, color: colors.textPrimary, textAlign: 'center', marginBottom: spacing.lg },
  card:    { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
  label:   { fontSize: typography.sm, fontWeight: typography.semiBold, color: colors.textSecondary },
  input:   { backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, padding: spacing.md, fontSize: typography.base, color: colors.textPrimary, borderWidth: 1, borderColor: colors.border },
  btn:     { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginTop: spacing.sm },
  btnText: { color: colors.textOnDark, fontSize: typography.base, fontWeight: typography.bold },
  toggle:  { color: colors.primary, textAlign: 'center', marginTop: spacing.lg, fontSize: typography.sm, fontWeight: typography.semiBold },
});
