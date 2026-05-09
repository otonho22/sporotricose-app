// src/navigation/index.js
// Estrutura de navegação principal do app

import React, { useEffect, useState } from 'react';
import { NavigationContainer }         from '@react-navigation/native';
import { createNativeStackNavigator }  from '@react-navigation/native-stack';
import { createBottomTabNavigator }    from '@react-navigation/bottom-tabs';
import { Ionicons }                    from '@expo/vector-icons';
import { onAuthStateChanged }          from 'firebase/auth';
import { auth }                        from '../firebase/config';
import { colors }                      from '../theme';

// ─── Telas ────────────────────────────────────
import SplashScreen     from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import LoginScreen      from '../screens/LoginScreen';
import CadastroCatScreen from '../screens/CadastroCatScreen';

import DashboardScreen  from '../screens/DashboardScreen';
import ProtocoloScreen  from '../screens/ProtocoloScreen';
import EvolucaoScreen   from '../screens/EvolucaoScreen';
import PerfilScreen     from '../screens/PerfilScreen';

// ─── Stacks ───────────────────────────────────
const AuthStack = createNativeStackNavigator();
const AppStack  = createNativeStackNavigator();
const Tab       = createBottomTabNavigator();

/** Tab bar exibida após login */
function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor:   colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor:  colors.border,
          height: 64,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Dashboard: focused ? 'home'        : 'home-outline',
            Protocolo: focused ? 'medkit'      : 'medkit-outline',
            Evolucao:  focused ? 'camera'      : 'camera-outline',
            Perfil:    focused ? 'paw'         : 'paw-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Início'    }} />
      <Tab.Screen name="Protocolo" component={ProtocoloScreen} options={{ title: 'Protocolo' }} />
      <Tab.Screen name="Evolucao"  component={EvolucaoScreen}  options={{ title: 'Evolução'  }} />
      <Tab.Screen name="Perfil"    component={PerfilScreen}    options={{ title: 'Perfil'    }} />
    </Tab.Navigator>
  );
}

/** Stack de autenticação/onboarding */
function AuthFlow() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Onboarding"   component={OnboardingScreen}  />
      <AuthStack.Screen name="Login"        component={LoginScreen}       />
      <AuthStack.Screen name="CadastroCat"  component={CadastroCatScreen} />
    </AuthStack.Navigator>
  );
}

/** Stack principal do app (tabs + modais) */
function AppFlow() {
  return (
    <AppStack.Navigator screenOptions={{ headerShown: false }}>
      <AppStack.Screen name="Tabs" component={AppTabs} />
      {/* Modais acessíveis de qualquer tab */}
      <AppStack.Screen
        name="CadastroCat"
        component={CadastroCatScreen}
        options={{ presentation: 'modal' }}
      />
    </AppStack.Navigator>
  );
}

/** Root Navigator — escolhe fluxo pelo estado de auth */
export default function RootNavigator() {
  const [user,    setUser]    = useState(undefined);  // undefined = carregando
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) return <SplashScreen />;

  return (
    <NavigationContainer>
      {user ? <AppFlow /> : <AuthFlow />}
    </NavigationContainer>
  );
}
