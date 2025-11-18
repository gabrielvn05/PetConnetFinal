import React, { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import TabNavigator from './navigation/TabNavigator';
import { Appearance } from 'react-native';

export default function App() {
  // modo por defecto (puedes conectar con un switch en Profile)
  const colorScheme = Appearance.getColorScheme();
  const [darkMode, setDarkMode] = useState(colorScheme === 'dark');

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={darkMode ? DarkTheme : DefaultTheme}>
        <TabNavigator darkMode={darkMode} setDarkMode={setDarkMode} />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
