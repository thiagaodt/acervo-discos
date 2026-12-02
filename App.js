import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { inicializarBanco } from './src/database/favoritosDb';
import { CORES } from './src/theme/cores';
import TelaCatalogo from './src/telas/TelaCatalogo';
import TelaDetalhes from './src/telas/TelaDetalhes';
import TelaFavoritos from './src/telas/TelaFavoritos';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AbasPrincipais() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: CORES.primaria,
        tabBarInactiveTintColor: CORES.textoSuave,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
          marginBottom: 2,
        },
        tabBarStyle: {
          backgroundColor: CORES.superficie,
          borderTopColor: CORES.borda,
          borderTopWidth: 1,
          height: 62,
          paddingTop: 6,
          paddingBottom: 6,
        },
        tabBarIcon: ({ focused, color, size }) => {
          const icone =
            route.name === 'Catálogo'
              ? focused
                ? 'disc'
                : 'disc-outline'
              : focused
              ? 'heart'
              : 'heart-outline';
          return <Ionicons name={icone} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Catálogo" component={TelaCatalogo} />
      <Tab.Screen name="Favoritos" component={TelaFavoritos} />
    </Tab.Navigator>
  );
}

export default function App() {
  useEffect(() => {
    inicializarBanco().catch(() => {
      // Inicialização também é garantida sob demanda nas operações do banco
    });
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: CORES.fundo },
            headerTintColor: CORES.textoPrincipal,
            headerShadowVisible: false,
            headerBackTitleVisible: false,
            headerTitleStyle: { fontWeight: '800', fontSize: 17 },
            contentStyle: { backgroundColor: CORES.fundo },
          }}
        >
          <Stack.Screen
            name="Inicio"
            component={AbasPrincipais}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Detalhes"
            component={TelaDetalhes}
            options={{ title: 'Detalhes do Disco' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
