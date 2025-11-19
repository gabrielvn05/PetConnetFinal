import React, { useState, useEffect, useRef, useContext } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
  Modal,
  TextInput,
  Image,
  PanResponder,
  BackHandler,
  Pressable,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";

// IMPORTANTE: para usar el tema
import { ThemeContext } from "../context/ThemeContext";

export default function PetsScreen() {
  const { colors, isDarkMode } = useContext(ThemeContext);

  const [pets, setPets] = useState([]);
  const fadeAnim = useRef([]).current;

  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [image, setImage] = useState(null);
  const [petType, setPetType] = useState("perro");
  const [otherType, setOtherType] = useState("");

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");

  // Cargar pets
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem("pets");
      let list = saved ? JSON.parse(saved) : [];

      setPets(list);

      fadeAnim.length = 0;
      list.forEach(() => fadeAnim.push(new Animated.Value(0)));

      list.forEach((_, i) => {
        Animated.timing(fadeAnim[i], {
          toValue: 1,
          duration: 400,
          delay: i * 120,
          useNativeDriver: true,
        }).start();
      });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cerrar modal con botón atrás (hardware)
  useEffect(() => {
    const backAction = () => {
      if (modalVisible) {
        closeModal();
        return true;
      }
      if (detailVisible) {
        setDetailVisible(false);
        return true;
      }
      return false;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [modalVisible, detailVisible]);

  const openModal = () => {
    // si abrimos para NUEVA mascota -> limpiar
    if (!selectedPet) clearForm();
    setSelectedPet(null);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    clearForm();
  };

  const clearForm = () => {
    setName("");
    setAge("");
    setImage(null);
    setPetType("perro");
    setOtherType("");
  };

  // GALERÍA
  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permiso denegado", "Activa la galería para continuar.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        setImage(result.assets[0].uri);
      }
    } catch (e) {
      console.log("pickImage error:", e);
    }
  };

  // CÁMARA
  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permiso denegado", "Activa la cámara para continuar.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled) {
        setImage(result.assets[0].uri);
      }
    } catch (e) {
      console.log("takePhoto error:", e);
    }
  };

  const addPet = async () => {
    if (!name.trim()) return Alert.alert("Error", "El nombre es obligatorio");
    if (!age.trim()) return Alert.alert("Error", "La edad es obligatoria");
    if (!image) return Alert.alert("Error", "La imagen es obligatoria");

    const typeFinal = petType === "otro" ? otherType.trim() || "Otro" : petType;
    const newPet = { name, age, image, type: typeFinal };

    const newList = [...pets, newPet];

    setPets(newList);
    await AsyncStorage.setItem("pets", JSON.stringify(newList));

    closeModal();
  };

  const editPet = async (index) => {
    if (!name.trim()) return Alert.alert("Error", "El nombre es obligatorio");
    if (!age.trim()) return Alert.alert("Error", "La edad es obligatoria");
    if (!image) return Alert.alert("Error", "La imagen es obligatoria");

    const typeFinal = petType === "otro" ? otherType.trim() || "Otro" : petType;
    const updatedPet = { name, age, image, type: typeFinal };

    const updatedList = [...pets];
    updatedList[index] = updatedPet;

    setPets(updatedList);
    await AsyncStorage.setItem("pets", JSON.stringify(updatedList));

    closeModal();
  };

  const confirmDelete = (pet) => {
    Alert.alert("¿Eliminar mascota?", `Estás a punto de eliminar a ${pet.name}`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Eliminar", style: "destructive", onPress: () => removePet(pet) },
    ]);
  };

  const removePet = async (pet) => {
    const filtered = pets.filter((p) => p !== pet);
    setPets(filtered);
    await AsyncStorage.setItem("pets", JSON.stringify(filtered));
  };

  const createPanResponder = (pet) => {
    const pan = new Animated.ValueXY();

    return {
      pan,
      responder: PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 10,
        onPanResponderMove: (_, gesture) => {
          pan.setValue({ x: gesture.dx, y: 0 });
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dx < -120) {
            confirmDelete(pet);
          } else if (gesture.dx > 120) {
            setSelectedPet(pet);
            setDetailVisible(true);
          }

          Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
        },
      }),
    };
  };

  const filteredPets = pets.filter((pet) => {
    const matchesSearch = pet.name.toLowerCase().includes(search.toLowerCase());
    const matchesType =
      filterType === "all"
        ? true
        : pet.type === filterType ||
          (filterType === "otro" && pet.type !== "perro" && pet.type !== "gato");
    return matchesSearch && matchesType;
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Tus Mascotas</Text>

      <TextInput
        placeholder="Buscar por nombre..."
        placeholderTextColor={isDarkMode ? "#BBB" : "#555"}
        style={[styles.searchInput, { backgroundColor: colors.card, color: colors.text }]}
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.filterRow}>
        {["all", "perro", "gato", "otro"].map((f) => (
          <TouchableOpacity
            key={f}
            style={[
              styles.filterBtn,
              { backgroundColor: colors.card },
              filterType === f && { backgroundColor: colors.primary },
            ]}
            onPress={() => setFilterType(f)}
            activeOpacity={0.85}
          >
            <Text style={{ color: filterType === f ? "#fff" : colors.text, fontWeight: "700" }}>
              {f === "all" ? "Todos" : f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {filteredPets.map((pet, i) => {
          const { pan, responder } = createPanResponder(pet);

          return (
            <Animated.View
              key={i}
              {...responder.panHandlers}
              style={[
                styles.card,
                {
                  backgroundColor: colors.card,
                  opacity: fadeAnim[i] ?? 1,
                  transform: [
                    {
                      translateX: pan.x.interpolate({
                        inputRange: [-200, 0, 200],
                        outputRange: [-50, 0, 50],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Image source={{ uri: pet.image }} style={styles.petImage} />
              <Text style={[styles.petName, { color: colors.text }]}>{pet.name}</Text>
              <Text style={[styles.petDetail, { color: colors.text }]}>Edad: {pet.age} años</Text>
              <Text style={[styles.petDetail, { color: colors.text }]}>Tipo: {pet.type}</Text>

              <View style={styles.cardButtons}>
                <TouchableOpacity
                  style={[styles.viewBtn, { backgroundColor: colors.primary }]}
                  onPress={() => {
                    setSelectedPet(pet);
                    setDetailVisible(true);
                  }}
                >
                  <Text style={{ color: "#fff" }}>Ver</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.editBtn, { backgroundColor: isDarkMode ? "#F59E0B" : "#FFA726" }]}
                  onPress={() => {
                    setSelectedPet(pet);
                    setName(pet.name);
                    setAge(pet.age);
                    setImage(pet.image);
                    setPetType(pet.type === "perro" || pet.type === "gato" ? pet.type : "otro");
                    if (pet.type !== "perro" && pet.type !== "gato") setOtherType(pet.type);
                    setModalVisible(true);
                  }}
                >
                  <Text style={{ color: "#fff" }}>Editar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.deleteBtn, { backgroundColor: "#e53935" }]}
                  onPress={() => confirmDelete(pet)}
                >
                  <Text style={{ color: "#fff" }}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          );
        })}
      </ScrollView>

      {/* Botón flotante */}
      <TouchableOpacity
        style={[styles.floatingBtn, { backgroundColor: colors.primary }]}
        onPress={() => {
          // asegurar que form esté limpio para nueva mascota
          setSelectedPet(null);
          clearForm();
          setModalVisible(true);
        }}
        activeOpacity={0.9}
      >
        <Text style={styles.floatingBtnText}>+</Text>
      </TouchableOpacity>

      {/* Modal agregar/editar */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <Pressable style={styles.modalContainer} onPress={closeModal}>
          <Pressable style={[styles.modalBox, { backgroundColor: colors.card }]} onPress={(e) => e.stopPropagation()}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {selectedPet ? "Editar Mascota" : "Nueva Mascota"}
            </Text>

            <TextInput
              placeholder="Nombre"
              placeholderTextColor={isDarkMode ? "#AAA" : "#666"}
              style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
              value={name}
              onChangeText={setName}
            />

            <TextInput
              placeholder="Edad"
              placeholderTextColor={isDarkMode ? "#AAA" : "#666"}
              style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
            />

            <Picker
              selectedValue={petType}
              onValueChange={(v) => setPetType(v)}
              style={[styles.picker, { backgroundColor: colors.background }]}
            >
              <Picker.Item label="Perro" value="perro" />
              <Picker.Item label="Gato" value="gato" />
              <Picker.Item label="Otro" value="otro" />
            </Picker>

            {petType === "otro" && (
              <TextInput
                placeholder="Especificar mascota"
                placeholderTextColor={isDarkMode ? "#AAA" : "#666"}
                style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
                value={otherType}
                onChangeText={setOtherType}
              />
            )}

            {/* Imagen seleccionada preview */}
            {image && <Image source={{ uri: image }} style={styles.previewImage} />}

            {/* Botones imagen: Galería + Cámara */}
            <View style={styles.imageBtnRow}>
              <TouchableOpacity
                style={[styles.imagePicker, { backgroundColor: colors.primary }]}
                onPress={pickImage}
              >
                <Text style={{ color: "#fff", fontWeight: "700" }}>Subir foto</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.imagePicker, { backgroundColor: isDarkMode ? "#374151" : "#6B7280" }]}
                onPress={takePhoto}
              >
                <Text style={{ color: "#fff", fontWeight: "700" }}>Tomar foto</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.cancelBtn, { backgroundColor: "#777" }]} onPress={closeModal}>
                <Text style={{ color: "#fff" }}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.saveBtn, { backgroundColor: colors.primary }]}
                onPress={() => {
                  if (selectedPet) {
                    const index = pets.findIndex((p) => p === selectedPet);
                    editPet(index);
                  } else {
                    addPet();
                  }
                }}
              >
                <Text style={{ color: "#fff" }}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Modal detalles */}
      <Modal visible={detailVisible} transparent animationType="fade" onRequestClose={() => setDetailVisible(false)}>
        <Pressable style={styles.modalContainer} onPress={() => setDetailVisible(false)}>
          <Pressable style={[styles.detailBox, { backgroundColor: colors.card }]} onPress={(e) => e.stopPropagation()}>
            {selectedPet && (
              <>
                <Image source={{ uri: selectedPet.image }} style={styles.detailImage} />
                <Text style={[styles.detailName, { color: colors.text }]}>{selectedPet.name}</Text>
                <Text style={[styles.detailAge, { color: colors.text }]}>{selectedPet.age} años</Text>
                <Text style={[styles.detailAge, { color: colors.text }]}>Tipo: {selectedPet.type}</Text>

                <TouchableOpacity style={[styles.closeBtn, { backgroundColor: colors.primary }]} onPress={() => setDetailVisible(false)}>
                  <Text style={{ color: "#fff" }}>Cerrar</Text>
                </TouchableOpacity>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", paddingTop: 24 },

  title: { fontSize: 28, fontWeight: "700", marginBottom: 12, marginTop: 15 },

  searchInput: { width: "90%", padding: 12, borderRadius: 12, marginBottom: 8 },

  filterRow: { flexDirection: "row", marginBottom: 12 },
  filterBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12, marginHorizontal: 4 },

  list: { alignItems: "center", paddingBottom: 80 },

  card: {
    width: 330,
    padding: 16,
    borderRadius: 16,
    marginVertical: 8,
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  petImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "#A3D8FF",
  },

  petName: { fontWeight: "700", fontSize: 20, marginTop: 4 },
  petDetail: { marginTop: 4 },

  cardButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "90%",
    marginTop: 10,
  },

  deleteBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  viewBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  editBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },

  floatingBtn: {
    position: "absolute",
    bottom: 25,
    right: 25,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
  },
  floatingBtnText: { color: "#fff", fontSize: 36, marginTop: -4 },

  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  modalBox: {
    width: "100%",
    padding: 18,
    borderRadius: 14,
  },
  modalTitle: { fontSize: 20, fontWeight: "700", marginBottom: 10 },

  input: {
    padding: 12,
    borderRadius: 12,
    marginVertical: 8,
  },
  picker: {
    borderRadius: 12,
    marginVertical: 8,
  },

  previewImage: {
    width: 120,
    height: 120,
    borderRadius: 10,
    alignSelf: "center",
    marginTop: 8,
    marginBottom: 8,
  },

  imageBtnRow: { flexDirection: "row", justifyContent: "space-between", gap: 8 },

  imagePicker: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    marginHorizontal: 4,
  },

  modalButtons: { flexDirection: "row", justifyContent: "space-between", marginTop: 16 },
  cancelBtn: { padding: 12, borderRadius: 12, width: "48%", alignItems: "center" },
  saveBtn: { padding: 12, borderRadius: 12, width: "48%", alignItems: "center" },

  detailBox: { width: "85%", padding: 18, borderRadius: 14, alignItems: "center" },
  detailImage: { width: 140, height: 140, borderRadius: 70, borderWidth: 3, borderColor: "#90CAF9", marginBottom: 10 },
  detailName: { fontSize: 22, fontWeight: "700", marginTop: 5 },
  detailAge: { fontSize: 16, marginBottom: 12 },

  closeBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12, marginTop: 8 },
});
