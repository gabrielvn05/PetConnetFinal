import React, { useRef, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Animated } from 'react-native';

export default function CalendarScreen() {
  const events = [
    { date: '30 Oct 2025', event: 'Vacuna antirrábica' },
    { date: '05 Nov 2025', event: 'Consulta veterinaria' },
    { date: '15 Nov 2025', event: 'Baño y peluquería' },
  ];

  const fadeAnim = useRef(events.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    fadeAnim.forEach((anim, i) => {
      Animated.timing(anim, {
        toValue: 1,
        duration: 400,
        delay: i * 120,
        useNativeDriver: true,
      }).start();
    });
  }, []);

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Próximas Citas</Text>

      <ScrollView contentContainerStyle={styles.list}>
        {events.map((e, i) => (
          <Animated.View
            key={i}
            style={[
              styles.card,
              { opacity: fadeAnim[i], transform: [{ translateY: fadeAnim[i].interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0],
              }) }] }
            ]}
          >
            <Text style={styles.event}>{e.event}</Text>
            <Text style={styles.date}>{e.date}</Text>
          </Animated.View>
        ))}
      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', paddingTop: 20 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 10 },
  list: { paddingBottom: 20, alignItems: 'center' },
  card: { 
    width: 320,
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginVertical: 8,
    elevation: 2 
  },
  event: { fontWeight: '700' },
  date: { marginTop: 6, color: '#666' },
});
