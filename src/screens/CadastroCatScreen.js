// src/screens/CadastroCatScreen.js
// Perfil do Gato + questionário de temperamento — gera dicas personalizadas

import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth }         from '../firebase/config';
import { salvarGato }   from '../firebase/services';
import { colors, typography, spacing, radius, shadows } from '../theme';

const PERGUNTAS = [
  {
    id:       'reacao_estranhos',
    pergunta: 'Como seu gato reage a estranhos?',
    opcoes:   ['Foge/Esconde', 'Fica tenso', 'Indiferente', 'Se aproxima'],
    pesos:    [3, 2, 1, 0],  // Maior peso = mais arisco
  },
  {
    id:       'tolera_pegar',
    pergunta: 'Ele tolera ser pego no colo?',
    opcoes:   ['Nunca', 'Às vezes', 'Sim, mas por pouco tempo', 'Sim, adora'],
    pesos:    [3, 2, 1, 0],
  },
  {
    id:       'arranha_morde',
    pergunta: 'Arranha ou morde durante manejos?',
    opcoes:   ['Sempre', 'Frequentemente', 'Raramente', 'Nunca'],
    pesos:    [3, 2, 1, 0],
  },
  {
    id:       'stresse_vet',
    pergunta: 'Como se comporta no veterinário?',
    opcoes:   ['Muito agitado', 'Agitado', 'Nervoso', 'Tranquilo'],
    pesos:    [3, 2, 1, 0],
  },
];

function gerarDicas(score) {
  if (score >= 9) {
    return {
      perfil: '🔴 Muito arisco',
      dicas: [
        'Use uma toalha grossa para enrolar o gato ("técnica burrito") durante a medicação.',
        'Considere pedir ao veterinário um sedativo leve para manejos difíceis.',
        'Administre o remédio na comida (líquida ou pasta) sempre que possível.',
        'Use luvas de couro resistentes a arranhões.',
        'Treine com petiscos: associe a presença da seringa a coisas positivas antes do dia D.',
      ],
    };
  } else if (score >= 5) {
    return {
      perfil: '🟡 Moderadamente arisco',
      dicas: [
        'Escolha o momento em que o gato está mais calmo (após brincar ou comer).',
        'Use pasta de petisco no dedo como distração durante a medicação.',
        'Diminua a luz do ambiente — gatos ficam mais calmos em ambientes menos estimulantes.',
        'Tenha sempre um ajudante para segurar enquanto você administra.',
      ],
    };
  } else {
    return {
      perfil: '🟢 Dócil e cooperativo',
      dicas: [
        'Ótimo! A administração deve ser mais tranquila.',
        'Use seringa oral sem agulha diretamente na lateral da boca.',
        'Recompense com petisco logo após a medicação para reforçar o comportamento positivo.',
        'Mantenha a rotina no mesmo horário todo dia.',
      ],
    };
  }
}

export default function CadastroCatScreen({ navigation }) {
  const [nome,      setNome]      = useState('');
  const [idade,     setIdade]     = useState('');
  const [respostas, setRespostas] = useState({});
  const [loading,   setLoading]   = useState(false);
  const [resultado, setResultado] = useState(null);

  const userId = auth.currentUser?.uid;
  const totalRespondido = Object.keys(respostas).length;
  const pronto = nome && totalRespondido === PERGUNTAS.length;

  function responder(id, peso) {
    setRespostas(r => ({ ...r, [id]: peso }));
  }

  async function handleSalvar() {
    const score = Object.values(respostas).reduce((a, b) => a + b, 0);
    const dicas = gerarDicas(score);
    setLoading(true);
    try {
      await salvarGato(userId, { nome, idade, score, perfilTemperamento: dicas.perfil, dicas: dicas.dicas });
      setResultado(dicas);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar o perfil do gato.');
    } finally {
      setLoading(false);
    }
  }

  if (resultado) {
    return (
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.pageTitle}>Perfil de {nome}</Text>
          <View style={[styles.resultCard, shadows.strong]}>
            <Text style={styles.perfilLabel}>{resultado.perfil}</Text>
            <Text style={styles.dicasTitulo}>💡 Dicas personalizadas para você:</Text>
            {resultado.dicas.map((d, i) => (
              <View key={i} style={styles.dicaRow}>
                <Text style={styles.dicaBullet}>•</Text>
                <Text style={styles.dicaText}>{d}</Text>
              </View>
            ))}
          </View>
          <TouchableOpacity style={styles.btn} onPress={() => navigation.replace('Tabs')}>
            <Text style={styles.btnText}>Ir para o Dashboard →</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.pageTitle}>Perfil do Gato</Text>
        <Text style={styles.subtitle}>Essas informações geram dicas personalizadas de administração do remédio.</Text>

        <View style={[styles.card, shadows.card]}>
          <Text style={styles.inputLabel}>Nome do gato</Text>
          <TextInput style={styles.input} value={nome} onChangeText={setNome}
            placeholder="Ex: Mingau" placeholderTextColor={colors.textMuted} />

          <Text style={styles.inputLabel}>Idade aproximada</Text>
          <TextInput style={styles.input} value={idade} onChangeText={setIdade}
            placeholder="Ex: 3 anos" placeholderTextColor={colors.textMuted} />
        </View>

        {PERGUNTAS.map((q, qi) => (
          <View key={q.id} style={[styles.card, shadows.card]}>
            <Text style={styles.pergunta}>{qi + 1}. {q.pergunta}</Text>
            <View style={styles.opcoes}>
              {q.opcoes.map((op, oi) => (
                <TouchableOpacity
                  key={oi}
                  style={[styles.opcaoBtn, respostas[q.id] === q.pesos[oi] && styles.opcaoBtnAtiva]}
                  onPress={() => responder(q.id, q.pesos[oi])}
                >
                  <Text style={[styles.opcaoText, respostas[q.id] === q.pesos[oi] && styles.opcaoTextAtiva]}>
                    {op}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.btn, !pronto && styles.btnDisabled]}
          onPress={handleSalvar}
          disabled={!pronto || loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.btnText}>Gerar perfil e dicas</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: colors.background },
  scroll:        { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.md },
  pageTitle:     { fontSize: typography.xl, fontWeight: typography.extraBold, color: colors.textPrimary },
  subtitle:      { fontSize: typography.sm, color: colors.textSecondary, lineHeight: 20 },
  card:          { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  inputLabel:    { fontSize: typography.sm, fontWeight: typography.semiBold, color: colors.textSecondary },
  input:         { backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, padding: spacing.md, fontSize: typography.base, color: colors.textPrimary, borderWidth: 1, borderColor: colors.border },
  pergunta:      { fontSize: typography.base, fontWeight: typography.semiBold, color: colors.textPrimary, marginBottom: spacing.sm },
  opcoes:        { gap: 8 },
  opcaoBtn:      { backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, padding: 12, borderWidth: 1.5, borderColor: 'transparent' },
  opcaoBtnAtiva: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  opcaoText:     { fontSize: typography.sm, color: colors.textSecondary, fontWeight: typography.medium },
  opcaoTextAtiva:{ color: colors.textOnDark, fontWeight: typography.bold },
  btn:           { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 16, alignItems: 'center' },
  btnDisabled:   { opacity: 0.4 },
  btnText:       { color: colors.textOnDark, fontSize: typography.base, fontWeight: typography.bold },
  resultCard:    { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md },
  perfilLabel:   { fontSize: typography.lg, fontWeight: typography.extraBold, color: colors.textPrimary, textAlign: 'center' },
  dicasTitulo:   { fontSize: typography.base, fontWeight: typography.bold, color: colors.primary },
  dicaRow:       { flexDirection: 'row', gap: 8 },
  dicaBullet:    { color: colors.primary, fontSize: typography.md, fontWeight: typography.bold },
  dicaText:      { flex: 1, fontSize: typography.sm, color: colors.textSecondary, lineHeight: 22 },
});
