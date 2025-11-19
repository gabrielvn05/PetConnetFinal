import React, { useContext } from 'react';
import { View, ScrollView, StyleSheet, Image } from 'react-native';
import CardItem from '../components/CardItem';
import logo from '../assets/logo.png';
import { ThemeContext } from "../context/ThemeContext";

export default function HomeScreen({ navigation }) {

  const { colors } = useContext(ThemeContext);

  const cards = [
    { title: 'Mis Mascotas', text: 'Administra vacunas, fotos y datos.', uri: 'https://cdn-icons-png.flaticon.com/512/616/616408.png', target: 'MisMascotas' },
    { title: 'Calendario', text: 'Recordatorios automáticos.', uri: 'https://cdn-icons-png.flaticon.com/512/854/854878.png', target: 'Calendario' },
    { title: 'Mapa', text: 'Encuentra servicios cercanos.', uri: 'https://cdn-icons-png.flaticon.com/512/854/854894.png', target: 'Mapa' },
    { title: 'Perfil', text: 'Edita tu información.', uri: 'https://cdn-icons-png.flaticon.com/512/1077/1077063.png', target: 'Perfil' },
  ];

  return (
    <ScrollView 
      contentContainerStyle={[
        styles.container, 
        { backgroundColor: colors.background }
      ]}
    >
      <Image source={logo} style={styles.logo} />

      {cards.map((c) => (
        <CardItem
          key={c.title}
          title={c.title}
          text={c.text}
          uri={c.uri}
          onPress={() => navigation.navigate(c.target)}
          cardStyle={{ backgroundColor: colors.card }}
          textStyle={{ color: colors.text }}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    alignItems: 'center',
    paddingVertical: 24,
    flexGrow: 1
  },
  logo: { 
    width: 180, 
    height: 50, 
    resizeMode: 'contain', 
    marginBottom: 12,
    marginTop: 15  
  },
});
