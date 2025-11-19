import React, { useRef, useEffect, useState, useContext } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Animated,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
  Pressable,
  PanResponder,
  Platform
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeContext } from '../context/ThemeContext';

export default function CalendarScreen() {

  const { colors } = useContext(ThemeContext);

  const [events, setEvents] = useState([]);
  const fadeAnim = useRef([]).current;

  const [modalVisible, setModalVisible] = useState(false);
  const modalY = useRef(new Animated.Value(0)).current;

  const [editIndex, setEditIndex] = useState(null);
  const [eventType, setEventType] = useState('cita');
  const [eventName, setEventName] = useState('');
  const [eventPlace, setEventPlace] = useState('');
  const [eventDate, setEventDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  //     GESTOS PARA CERRAR MODAL
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => gesture.dy > 10,
      onPanResponderMove: (_, gesture) => {
        if (gesture.dy > 0) modalY.setValue(gesture.dy);
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy > 120) {
          closeModal();
        } else {
          Animated.spring(modalY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  const openModal = (index = null) => {
    modalY.setValue(0);
    if (index !== null) {
      const e = events[index];
      setEventName(e.event);
      setEventPlace(e.place);
      setEventDate(new Date(e.datetime));
      setEventType(e.type);
      setEditIndex(index);
    } else {
      setEventName('');
      setEventPlace('');
      setEventDate(new Date());
      setEventType('cita');
      setEditIndex(null);
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    Animated.timing(modalY, {
      toValue: 500,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setModalVisible(false));
  };



  //   Cargar Eventos Guardados
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem('events');
      let list = saved ? JSON.parse(saved) : [];
      setEvents(list);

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

  const saveEvents = async (list) => {
    setEvents(list);
    await AsyncStorage.setItem('events', JSON.stringify(list));
  };


  const addOrEditEvent = async () => {
    if (!eventName.trim() || !eventPlace.trim()) {
      Alert.alert('Error', 'Nombre y lugar son obligatorios');
      return;
    }

    const newEvent = {
      event: eventName,
      place: eventPlace,
      datetime: eventDate,
      type: eventType
    };

    let newList = [...events];
    if (editIndex !== null) {
      newList[editIndex] = newEvent;
    } else {
      newList.push(newEvent);
    }

    await saveEvents(newList);
    closeModal();
  };


  const confirmDelete = (index) => {
    Alert.alert(
      'Eliminar evento',
      `¿Seguro que deseas eliminar "${events[index].event}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar', style: 'destructive',
          onPress: async () => {
            const newList = events.filter((_, i) => i !== index);
            await saveEvents(newList);
          }
        }
      ]
    );
  };

  const getIcon = (type) => {
    switch (type) {
      case 'cita': return <FontAwesome5 name="user-md" size={24} color={colors.primary} />;
      case 'baño': return <FontAwesome5 name="bath" size={24} color={colors.primary} />;
      case 'vacuna': return <FontAwesome5 name="syringe" size={24} color={colors.primary} />;
      default: return <FontAwesome5 name="paw" size={24} color={colors.primary} />;
    }
  };


  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>

      <Text style={[styles.title, { color: colors.text }]}>Próximas Citas</Text>

      <ScrollView contentContainerStyle={styles.list}>
        {events.map((e, i) => (
          <Animated.View
            key={i}
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                opacity: fadeAnim[i] || 1,
                transform: [{
                  translateY: (fadeAnim[i] || new Animated.Value(1)).interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  })
                }]
              }
            ]}
          >
            <View style={styles.cardRow}>
              {getIcon(e.type)}
              <View style={{ marginLeft: 10 }}>
                <Text style={[styles.event, { color: colors.text }]}>
                  {e.event}
                </Text>
                <Text style={[styles.date, { color: colors.text }]}>
                  {new Date(e.datetime).toLocaleDateString()} {new Date(e.datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
                <Text style={[styles.place, { color: colors.text }]}>{e.place}</Text>
              </View>
            </View>

            <View style={styles.cardButtons}>
              <TouchableOpacity style={styles.editBtn} onPress={() => openModal(i)}>
                <Text style={{ color: '#fff' }}>Editar</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.deleteBtn} onPress={() => confirmDelete(i)}>
                <Text style={{ color: '#fff' }}>Eliminar</Text>
              </TouchableOpacity>
            </View>

          </Animated.View>
        ))}
      </ScrollView>


      {/* AGREGAR */}
      <TouchableOpacity
        style={[styles.addBtn, { backgroundColor: colors.primary }]}
        onPress={() => openModal()}
      >
        <Text style={styles.addBtnText}>+</Text>
      </TouchableOpacity>


      {/*MODAL*/}
      <Modal visible={modalVisible} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={closeModal}>
          <Animated.View
            style={[
              styles.modalBox,
              { backgroundColor: colors.card, transform: [{ translateY: modalY }] }
            ]}
            {...panResponder.panHandlers}
          >

            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {editIndex !== null ? "Editar Evento" : "Nuevo Evento"}
            </Text>

            <TextInput
              placeholder="Nombre del evento"
              placeholderTextColor={colors.text}
              style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
              value={eventName}
              onChangeText={setEventName}
            />

            <TextInput
              placeholder="Lugar"
              placeholderTextColor={colors.text}
              style={[styles.input, { backgroundColor: colors.background, color: colors.text }]}
              value={eventPlace}
              onChangeText={setEventPlace}
            />

            <TouchableOpacity style={styles.dateBtn} onPress={() => setShowDatePicker(true)}>
              <Text style={{ color: colors.text }}>
                Fecha: {eventDate.toLocaleDateString()}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.dateBtn} onPress={() => setShowTimePicker(true)}>
              <Text style={{ color: colors.text }}>
                Hora: {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={eventDate}
                mode="date"
                display="default"
                onChange={(e, date) => {
                  setShowDatePicker(false);
                  if (date) setEventDate(date);
                }}
              />
            )}

            {showTimePicker && (
              <DateTimePicker
                value={eventDate}
                mode="time"
                display="default"
                onChange={(e, time) => {
                  setShowTimePicker(false);
                  if (time) setEventDate(time);
                }}
              />
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity style={[styles.cancelBtn]} onPress={closeModal}>
                <Text style={{ color: '#fff' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={addOrEditEvent}>
                <Text style={{ color: '#fff' }}>
                  {editIndex !== null ? "Guardar" : "Agregar"}
                </Text>
              </TouchableOpacity>
            </View>

          </Animated.View>
        </Pressable>
      </Modal>


    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 20, alignItems: 'center' },
  title: { fontSize: 28, fontWeight: '700', marginVertical: 15 },
  list: { paddingBottom: 80, alignItems: 'center' },

  card: { width: 330, padding: 14, borderRadius: 12, marginVertical: 8, elevation: 3 },
  cardRow: { flexDirection: 'row', alignItems: 'center' },

  event: { fontSize: 18, fontWeight: '700' },
  date: { marginTop: 2 },
  place: { marginTop: 2 },

  cardButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  editBtn: { backgroundColor: '#1E88E5', padding: 8, borderRadius: 8 },
  deleteBtn: { backgroundColor: '#e53935', padding: 8, borderRadius: 8 },

  addBtn: {
    position: 'absolute', bottom: 25, right: 25,
    width: 60, height: 60, borderRadius: 30,
    justifyContent: 'center', alignItems: 'center',
    elevation: 6
  },
  addBtnText: { color: '#fff', fontSize: 36, marginTop: -4 },


  // MODAL
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end'
  },
  modalBox: {
    width: '100%',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20
  },
  modalTitle: { fontSize: 22, fontWeight: '700', marginBottom: 15 },

  input: {
    padding: 12,
    borderRadius: 12,
    marginVertical: 8,
  },

  dateBtn: {
    padding: 12,
    borderRadius: 12,
    marginVertical: 6,
    backgroundColor: 'rgba(0,0,0,0.1)',
    alignItems: 'center'
  },

  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 25
  },
  cancelBtn: {
    width: '48%',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#777',
    alignItems: 'center'
  },
  saveBtn: {
    width: '48%',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center'
  }
});
