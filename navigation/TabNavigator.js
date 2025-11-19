import React, { useContext } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import PetsScreen from '../screens/PetsScreen';
import CalendarScreen from '../screens/CalendarScreen';
import MapScreen from '../screens/MapScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from "../context/ThemeContext";

const Tab = createBottomTabNavigator();

export default function TabNavigator() {

  const { colors, isDarkMode } = useContext(ThemeContext);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          paddingBottom: 6,
          height: 60,
          backgroundColor: colors.card,
        },
        tabBarActiveTintColor: "#4CAF50",
        tabBarInactiveTintColor: isDarkMode ? "#bbb" : "#555",
        tabBarIcon: ({ color }) => {
          let icon = "home-outline";

          if (route.name === "Inicio") icon = "home-outline";
          if (route.name === "MisMascotas") icon = "paw-outline";
          if (route.name === "Calendario") icon = "calendar-outline";
          if (route.name === "Mapa") icon = "map-outline";
          if (route.name === "Perfil") icon = "person-outline";

          return <Ionicons name={icon} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} />
      <Tab.Screen name="MisMascotas" component={PetsScreen} options={{ title: "Mis Mascotas" }} />
      <Tab.Screen name="Calendario" component={CalendarScreen} />
      <Tab.Screen name="Mapa" component={MapScreen} />
      <Tab.Screen name="Perfil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
