import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Animated } from 'react-native';

export default function CardItem({ title, text, uri, onPress, cardStyle, textStyle }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // animación de entrada: opacity 0 -> 1 y translateY 15 -> 0
    Animated.timing(anim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [anim]);

  const animatedStyle = {
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [15, 0],
        }),
      },
    ],
  };

  return (
    <TouchableOpacity onPress={onPress} style={{ marginBottom: 16 }}>
      <Animated.View style={[styles.card, animatedStyle, cardStyle]}>
        <Image source={{ uri }} style={styles.image} />
        <Text style={[styles.title, textStyle]}>{title}</Text>
        <Text style={[styles.text, { color: textStyle?.color ? textStyle.color : '#777' }]}>
          {text}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 300,
    padding: 18,
    borderRadius: 18,
    alignItems: 'center',
    elevation: 3,
    backgroundColor: '#fff',
  },
  image: { width: 72, height: 72, marginBottom: 10 },
  title: { fontSize: 20, fontWeight: '700' },
  text: { fontSize: 15, marginTop: 6, textAlign: 'center' },
});
