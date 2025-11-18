import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import PetsScreen from '../screens/PetsScreen';
import CalendarScreen from '../screens/CalendarScreen';
import MapScreen from '../screens/MapScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { Ionicons } from '@expo/vector-icons';

const Tab = createBottomTabNavigator();

export default function TabNavigator({ darkMode, setDarkMode }) {
  const activeColor = '#4CAF50';
  const inactiveColor = darkMode ? '#aaa' : '#666';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName = 'home-outline';
          if (route.name === 'Inicio') iconName = 'home-outline';
          if (route.name === 'MisMascotas') iconName = 'paw-outline';
          if (route.name === 'Calendario') iconName = 'calendar-outline';
          if (route.name === 'Mapa') iconName = 'map-outline';
          if (route.name === 'Perfil') iconName = 'person-outline';
          return <Ionicons name={iconName} size={24} color={color} />;
        },
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: inactiveColor,
        tabBarStyle: { paddingBottom: 6, height: 60 },
      })}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} />
      <Tab.Screen name="MisMascotas" component={PetsScreen} options={{ title: 'Mis Mascotas' }} />
      <Tab.Screen name="Calendario" component={CalendarScreen} />
      <Tab.Screen name="Mapa" component={MapScreen} />
      <Tab.Screen name="Perfil">
        {() => <ProfileScreen darkMode={darkMode} setDarkMode={setDarkMode} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
