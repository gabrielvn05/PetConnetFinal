import React, { useState, useEffect, useRef } from "react";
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
  BackHandler
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from '@react-native-picker/picker';

export default function PetsScreen() {
  const [pets, setPets] = useState([]);
  const fadeAnim = useRef([]).current;

  const [modalVisible, setModalVisible] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);

  // Formulario
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [image, setImage] = useState(null);
  const [petType, setPetType] = useState("perro");
  const [otherType, setOtherType] = useState("");

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");

  // Cargar datos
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
  }, []);

  // Cerrar modal con botón atrás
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
    clearForm();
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

  // Elegir imagen
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // Guardar nueva mascota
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
    Alert.alert(
      "¿Eliminar mascota?",
      `Estás a punto de eliminar a ${pet.name}`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Eliminar", style: "destructive", onPress: () => removePet(pet) },
      ]
    );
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
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 10,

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

  const filteredPets = pets.filter(pet => {
    const matchesSearch = pet.name.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === "all" ? true : pet.type === filterType || (filterType==="otro" && pet.type !== "perro" && pet.type !== "gato");
    return matchesSearch && matchesType;
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tus Mascotas</Text>

      {/* Búsqueda */}
      <TextInput
        placeholder="Buscar por nombre..."
        style={styles.searchInput}
        value={search}
        onChangeText={setSearch}
      />

      {/* Filtros */}
      <View style={styles.filterRow}>
        {["all","perro","gato","otro"].map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filterType===f && styles.filterBtnActive]}
            onPress={() => setFilterType(f)}
          >
            <Text style={filterType===f ? styles.filterTextActive : styles.filterText}>
              {f==="all" ? "Todos" : f.charAt(0).toUpperCase()+f.slice(1)}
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
                  opacity: fadeAnim[i],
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
              <Text style={styles.petName}>{pet.name}</Text>
              <Text style={styles.petDetail}>Edad: {pet.age} años</Text>
              <Text style={styles.petDetail}>Tipo: {pet.type}</Text>

              <View style={styles.cardButtons}>
                <TouchableOpacity
                  onPress={() => {
                    setSelectedPet(pet);
                    setDetailVisible(true);
                  }}
                  style={styles.viewBtn}
                >
                  <Text style={{ color: "#fff" }}>Ver</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setName(pet.name);
                    setAge(pet.age);
                    setImage(pet.image);
                    setPetType(pet.type==="perro"||pet.type==="gato"?pet.type:"otro");
                    setOtherType(pet.type!=="perro" && pet.type!=="gato"?pet.type:"" );
                    setModalVisible(true);
                  }}
                  style={styles.editBtn}
                >
                  <Text style={{ color: "#fff" }}>Editar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => confirmDelete(pet)}
                  style={styles.deleteBtn}
                >
                  <Text style={{ color: "#fff" }}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          );
        })}
      </ScrollView>

      {/* Botón flotante agregar */}
      <TouchableOpacity onPress={openModal} style={styles.floatingBtn}>
        <Text style={styles.floatingBtnText}>+</Text>
      </TouchableOpacity>

      {/* MODAL AGREGAR/EDITAR */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={closeModal} presentationStyle="pageSheet" >
        <View style={styles.modalContainer}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>{selectedPet ? "Editar Mascota" : "Nueva Mascota"}</Text>

            <TextInput
              placeholder="Nombre"
              style={styles.input}
              value={name}
              onChangeText={setName}
            />

            <TextInput
              placeholder="Edad"
              keyboardType="numeric"
              style={styles.input}
              value={age}
              onChangeText={setAge}
            />

            {/* Picker de tipo */}
            <Picker
              selectedValue={petType}
              onValueChange={(v) => setPetType(v)}
              style={styles.picker}
            >
              <Picker.Item label="Perro" value="perro" />
              <Picker.Item label="Gato" value="gato" />
              <Picker.Item label="Otro" value="otro" />
            </Picker>

            {petType==="otro" && (
              <TextInput
                placeholder="Especificar mascota"
                style={styles.input}
                value={otherType}
                onChangeText={setOtherType}
              />
            )}

            <TouchableOpacity onPress={pickImage} style={styles.imagePicker}>
              <Text style={{ color: "#555" }}>
                {image ? "Imagen seleccionada ✔" : "Seleccionar imagen"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={takePhoto} style={styles.imagePicker}>
              <Text style={{ color: "#555" }}>Tomar foto</Text>
            </TouchableOpacity>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={closeModal}>
                <Text style={{ color: "#fff" }}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={() => selectedPet ? editPet(pets.indexOf(selectedPet)) : addPet()}
              >
                <Text style={{ color: "#fff" }}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL DETALLES */}
      <Modal visible={detailVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.detailBox}>
            {selectedPet && (
              <>
                <Image source={{ uri: selectedPet.image }} style={styles.detailImage} />
                <Text style={styles.detailName}>{selectedPet.name}</Text>
                <Text style={styles.detailAge}>{selectedPet.age} años</Text>
                <Text style={styles.detailAge}>Tipo: {selectedPet.type}</Text>

                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setDetailVisible(false)}
                >
                  <Text style={{ color: "#fff" }}>Cerrar</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

//////////////////////////////////////////////////////////////////
// ESTILOS
//////////////////////////////////////////////////////////////////
const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", paddingTop: 24, backgroundColor: "#F4F7FE" },
  title: { fontSize: 28, fontWeight: "700", color: "#333", marginBottom: 12 },
  list: { alignItems: "center", paddingBottom: 80 },

  searchInput: { width: "90%", padding: 12, borderRadius: 12, backgroundColor: "#E8EAFF", marginBottom: 8 },

  filterRow: { flexDirection: "row", marginBottom: 12 },
  filterBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12, backgroundColor: "#DDD", marginHorizontal: 4 },
  filterBtnActive: { backgroundColor: "#4CAF50" },
  filterText: { color: "#333", fontWeight: "600" },
  filterTextActive: { color: "#fff", fontWeight: "700" },

  card: {
    width: 330,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#fff",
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
  petDetail: { marginTop: 4, color: "#666" },

  cardButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "90%",
    marginTop: 10,
  },

  deleteBtn: { backgroundColor: "#e53935", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  viewBtn: { backgroundColor: "#1E88E5", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  editBtn: { backgroundColor: "#FFA726", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },

  floatingBtn: {
    position: "absolute",
    bottom: 25,
    right: 25,
    backgroundColor: "#4CAF50",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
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
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
  },
  modalTitle: { fontSize: 22, fontWeight: "700", marginBottom: 10 },
  input: {
    backgroundColor: "#F1F1F1",
    padding: 12,
    borderRadius: 12,
    marginVertical: 8,
  },
  picker: { backgroundColor: "#F1F1F1", borderRadius: 12, marginVertical: 8 },
  imagePicker: {
    padding: 14,
    backgroundColor: "#E3F2FD",
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  modalButtons: { flexDirection: "row", justifyContent: "space-between", marginTop: 20 },
  cancelBtn: { backgroundColor: "#888", padding: 12, borderRadius: 12, width: "48%", alignItems: "center" },
  saveBtn: { backgroundColor: "#4CAF50", padding: 12, borderRadius: 12, width: "48%", alignItems: "center" },

  detailBox: { width: "85%", backgroundColor: "#fff", padding: 20, borderRadius: 20, alignItems: "center" },
  detailImage: { width: 140, height: 140, borderRadius: 70, borderWidth: 3, borderColor: "#90CAF9", marginBottom: 10 },
  detailName: { fontSize: 26, fontWeight: "700", marginTop: 5 },
  detailAge: { fontSize: 18, color: "#555", marginBottom: 20 },
  closeBtn: { backgroundColor: "#1E88E5", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
});
