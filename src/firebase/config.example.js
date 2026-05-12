// src/firebase/config.example.js
// Copie este arquivo para config.js e preencha com suas credenciais do Firebase
// console.firebase.google.com → Projeto → Configurações → Seus apps → SDK do Firebase

import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore }   from 'firebase/firestore';
import { getStorage }     from 'firebase/storage';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey:            'SUA_API_KEY',
  authDomain:        'seu-projeto.firebaseapp.com',
  projectId:         'seu-projeto',
  storageBucket:     'seu-projeto.appspot.com',
  messagingSenderId: '000000000000',
  appId:             '1:000000000000:web:xxxxxxxxxxxx',
};

const app = initializeApp(firebaseConfig);

export const auth    = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});
export const db      = getFirestore(app);
export const storage = getStorage(app);

export default app;
