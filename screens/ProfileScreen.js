import React, { useContext, useState, useEffect } from "react";
import { 
  View, Text, StyleSheet, Switch, TouchableOpacity, 
  Modal, Pressable, Image, Alert 
} from "react-native";
import { ThemeContext } from "../context/ThemeContext";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { FontAwesome5 } from "@expo/vector-icons";

export default function ProfileScreen() {
  const { colors, isDarkMode, toggleDarkMode } = useContext(ThemeContext);
  const [modalVisible, setModalVisible] = useState(false);
  const [profileImage, setProfileImage] = useState(null);

  const userName = "Gabriel";
  const avatarLetter = userName.charAt(0).toUpperCase();

  // Cargar imagen guardada
  useEffect(() => {
    const loadImage = async () => {
      const savedImage = await AsyncStorage.getItem("profileImage");
      if (savedImage) setProfileImage(savedImage);
    };
    loadImage();
  }, []);

  // Guardar imagen
  const saveImage = async (uri) => {
    await AsyncStorage.setItem("profileImage", uri);
    setProfileImage(uri);
  };

  // Abrir cámara
  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permiso denegado", "Activa la cámara para continuar.");
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1
    });

    if (!result.canceled) {
      saveImage(result.assets[0].uri);
      setModalVisible(false);
    }
  };

  // Abrir galería
  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permiso denegado", "Activa la galería para continuar.");
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1
    });

    if (!result.canceled) {
      saveImage(result.assets[0].uri);
      setModalVisible(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      
      {/* AVATAR */}
      <TouchableOpacity onPress={() => setModalVisible(true)}>
        {profileImage ? (
          <Image source={{ uri: profileImage }} style={styles.avatarImage} />
        ) : (
          <View style={[styles.avatar, { backgroundColor: colors.card }]}>
            <Text style={[styles.avatarText, { color: colors.text }]}>
              {avatarLetter}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      <Text style={[styles.username, { color: colors.text }]}>
        {userName}
      </Text>

      {/* SWITCH MODO OSCURO */}
      <View style={styles.switchContainer}>
        <Text style={[styles.switchText, { color: colors.text }]}>Modo oscuro</Text>
        <Switch value={isDarkMode} onValueChange={toggleDarkMode} />
      </View>

      {/* MODAL OPCIONES */}
      <Modal transparent visible={modalVisible} animationType="fade">
        <Pressable 
          style={styles.modalBackground} 
          onPress={() => setModalVisible(false)}
        >
          <View style={[styles.modalBox, { backgroundColor: colors.card }]}>
            
            <Pressable style={styles.option} onPress={pickImage}>
              <FontAwesome5 name="images" size={18} color={colors.text} />
              <Text style={[styles.optionText, { color: colors.text }]}>Subir foto</Text>
            </Pressable>

            <Pressable style={styles.option} onPress={takePhoto}>
              <FontAwesome5 name="camera" size={18} color={colors.text} />
              <Text style={[styles.optionText, { color: colors.text }]}>Tomar foto</Text>
            </Pressable>

          </View>
        </Pressable>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    alignItems: "center", 
    paddingTop: 40 
  },

  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5
  },

  avatarText: { 
    fontSize: 44, 
    fontWeight: "bold" 
  },

  avatarImage: { 
    width: 110, 
    height: 110, 
    borderRadius: 55 
  },

  username: { 
    fontSize: 22, 
    marginTop: 12,
    fontWeight: "600"
  },

  switchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 25,
    gap: 15
  },

  switchText: { 
    fontSize: 18
  },

  modalBackground: {
    flex: 1, 
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center", 
    alignItems: "center"
  },

  modalBox: {
    width: 260,
    padding: 20,
    borderRadius: 14,
    gap: 15,
    elevation: 8
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    backgroundColor: "rgba(0,0,0,0.08)",
    borderRadius: 8
  },

  optionText: { 
    fontSize: 16 
  }
});
