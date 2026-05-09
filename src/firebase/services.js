// src/firebase/services.js
// Camada de acesso ao Firestore — Sócio A (Back-end)

import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  addDoc,
  query,
  where,
  orderBy,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './config';

// ─────────────────────────────────────────────
// COLEÇÕES
// tutores/{userId}
//   └─ gatos/{gatoId}
//       ├─ checkins/{checkinId}
//       └─ evolucoes/{evolucaoId}
// ─────────────────────────────────────────────

/** Cria ou atualiza perfil do tutor */
export async function salvarTutor(userId, dados) {
  const ref = doc(db, 'tutores', userId);
  await setDoc(ref, { ...dados, atualizadoEm: serverTimestamp() }, { merge: true });
}

/** Busca perfil do tutor */
export async function buscarTutor(userId) {
  const snap = await getDoc(doc(db, 'tutores', userId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

/** Cria perfil do gato */
export async function salvarGato(userId, dadosGato) {
  const ref = collection(db, 'tutores', userId, 'gatos');
  const docRef = await addDoc(ref, {
    ...dadosGato,
    criadoEm:     serverTimestamp(),
    atualizadoEm: serverTimestamp(),
  });
  return docRef.id;
}

/** Lista gatos do tutor */
export async function listarGatos(userId) {
  const q = query(
    collection(db, 'tutores', userId, 'gatos'),
    orderBy('criadoEm', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/** Registra check-in de medicação */
export async function registrarCheckin(userId, gatoId, dados) {
  // dados: { deuRemedio: bool, dificuldade: 1–5, observacao: string }
  const ref = collection(db, 'tutores', userId, 'gatos', gatoId, 'checkins');
  await addDoc(ref, {
    ...dados,
    registradoEm: serverTimestamp(),
  });
}

/** Lista check-ins dos últimos 30 dias */
export async function listarCheckins(userId, gatoId) {
  const limite = new Date();
  limite.setDate(limite.getDate() - 30);

  const q = query(
    collection(db, 'tutores', userId, 'gatos', gatoId, 'checkins'),
    where('registradoEm', '>=', limite),
    orderBy('registradoEm', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/** Salva registro de evolução (foto + observação) */
export async function salvarEvolucao(userId, gatoId, dados) {
  // dados: { fotoUrl: string, observacao: string, semana: number }
  const ref = collection(db, 'tutores', userId, 'gatos', gatoId, 'evolucoes');
  await addDoc(ref, {
    ...dados,
    registradoEm: serverTimestamp(),
  });
}

/** Lista todas as evoluções de um gato */
export async function listarEvolucoes(userId, gatoId) {
  const q = query(
    collection(db, 'tutores', userId, 'gatos', gatoId, 'evolucoes'),
    orderBy('registradoEm', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
