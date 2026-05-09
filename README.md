# 🐾 EsporoApp — Acompanhamento de Esporotricose Felina

App mobile em React Native (Expo) para conscientização e monitoramento do tratamento de Esporotricose felina.

---

## 🚀 Setup Inicial (Sócio A + B juntos)

### 1. Pré-requisitos

```bash
node -v        # >= 18
npm -v         # >= 9
npx expo --version  # >= 0.18
```

### 2. Instalar dependências

```bash
cd sporotricose-app
npm install
```

### 3. Configurar o Firebase

1. Acesse [console.firebase.google.com](https://console.firebase.google.com)
2. Crie um novo projeto (ex: `esporoapp-prod`)
3. Adicione um **app Web** (Firebase funciona para React Native via SDK JS)
4. Copie as credenciais para `src/firebase/config.js`
5. No Console Firebase, ative:
   - **Authentication** → Sign-in method → E-mail/Senha
   - **Firestore Database** → Criar banco → Modo de teste (depois configure as regras)
   - **Storage** → Ativar

### 4. Rodar o app

```bash
npx expo start
```

Escaneie o QR Code com o **Expo Go** (iOS/Android) ou rode em emulador.

---

## 📁 Estrutura de Pastas

```
sporotricose-app/
├── App.js                          # Ponto de entrada
├── package.json
└── src/
    ├── navigation/
    │   └── index.js                # AuthStack + AppTabs (Bottom Tabs)
    ├── screens/
    │   ├── SplashScreen.js         # Loading inicial (auth check)
    │   ├── OnboardingScreen.js     # 3 slides educativos
    │   ├── LoginScreen.js          # Login + Cadastro (Firebase Auth)
    │   ├── CadastroCatScreen.js    # Perfil do gato + questionário temperamento
    │   ├── DashboardScreen.js      # ⭐ Check-in de medicação + sequência
    │   ├── ProtocoloScreen.js      # ⭐ Protocolo veterinário + educação
    │   ├── EvolucaoScreen.js       # ⭐ Galeria de fotos quinzenal
    │   └── PerfilScreen.js         # Perfil do tutor + gatos cadastrados
    ├── firebase/
    │   ├── config.js               # Inicialização do Firebase
    │   └── services.js             # CRUD Firestore (Sócio A implementa aqui)
    └── theme/
        └── index.js                # Design tokens: cores, tipografia, espaçamento
```

---

## 🗃️ Estrutura do Firestore

```
tutores/{userId}
  ├── nome, email, criadoEm
  └── gatos/{gatoId}
        ├── nome, idade, score, perfilTemperamento, dicas[]
        ├── checkins/{checkinId}
        │     ├── deuRemedio: boolean
        │     ├── dificuldade: 1–5
        │     ├── observacao: string
        │     └── registradoEm: timestamp
        └── evolucoes/{evolucaoId}
              ├── fotoUrl: string (Firebase Storage)
              ├── observacao: string
              ├── semana: number
              └── registradoEm: timestamp
```

---

## 👥 Divisão de Tarefas

### Sócio A — Back-end/Dados
- [ ] Configurar Firebase (auth, firestore, storage)
- [ ] Completar `src/firebase/services.js` com regras de segurança do Firestore
- [ ] Implementar `useEffect` de carregamento de dados nas telas
- [ ] Configurar Expo Notifications (`expo-notifications`) para alertas de medicação
- [ ] Criar Cloud Functions (opcional) para lembretes automáticos

### Sócio B — Front-end/UI
- [ ] Conectar `gatoId` real via Context API ou Zustand (substituir `'MEU_GATO_ID'`)
- [ ] Polir animações e transições entre telas
- [ ] Implementar tela de configuração de horários de medicação
- [ ] Adicionar gráfico de adesão (sequência de check-ins)
- [ ] Testar em iOS e Android

---

## 🔔 Notificações (Próximo passo — Sócio A)

```bash
npx expo install expo-notifications
```

```js
// Exemplo de agendamento de notificação diária
import * as Notifications from 'expo-notifications';

await Notifications.scheduleNotificationAsync({
  content: {
    title: '💊 Hora do remédio!',
    body: 'Não esqueça de dar o Itraconazol para o Mingau.',
  },
  trigger: {
    hour: 8,     // 8h da manhã
    minute: 0,
    repeats: true,
  },
});
```

---

## 🔐 Regras de Segurança do Firestore (copie para o Console)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /tutores/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## ⚠️ Aviso sobre EPIs

Este app sempre reforça o uso de Equipamentos de Proteção Individual (luvas e máscara descartável) durante o manejo do animal e limpeza das lesões, dado o risco zoonótico da Esporotricose.
