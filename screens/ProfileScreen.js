import React from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';

export default function ProfileScreen({ darkMode, setDarkMode }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mi Perfil</Text>
      <View style={styles.card}>
        <Text style={styles.name}>👤 Gabriel Vélez</Text>
        <Text style={styles.info}>📧 gabrielvelez1929@gmail.com</Text>
        <View style={styles.row}>
          <Text style={{ fontWeight: '600', marginRight: 8 }}>Modo oscuro</Text>
          <Switch value={darkMode} onValueChange={setDarkMode} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 10 },
  card: { width: 320, backgroundColor: '#fff', padding: 16, borderRadius: 12, alignItems: 'center', elevation: 3 },
  name: { fontSize: 18, fontWeight: '700' },
  info: { marginTop: 6, color: '#666' },
  row: { marginTop: 12, flexDirection: 'row', alignItems: 'center' },
});
