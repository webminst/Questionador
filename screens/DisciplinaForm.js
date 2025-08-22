import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker'; // Use @react-native-picker/picker
import { useRoute, useNavigation } from '@react-navigation/native';
// Or use useLocalSearchParams from 'expo-router' if you are using Expo Router
// import { useLocalSearchParams, useRouter } from 'expo-router';

const DisciplinaForm = () => {
  const route = useRoute();
  const navigation = useNavigation();
  // If using Expo Router:
import firestore from '@react-native-firebase/firestore';

  // const params = useLocalSearchParams();
  // const router = useRouter();

  const disciplineToEdit = route.params?.discipline; // Or params?.discipline if using Expo Router

  const [nome, setNome] = useState('');
  const [nivel, setNivel] = useState('Médio'); // Default value
  const [professor, setProfessor] = useState('');
  const [codigo, setCodigo] = useState('');
  const [disciplinaId, setDisciplinaId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (disciplineToEdit) {
      setDisciplinaId(disciplineToEdit.id);
      setNome(disciplineToEdit.nome);
      setNivel(disciplineToEdit.nivel);
      setProfessor(disciplineToEdit.professor);
      setCodigo(disciplineToEdit.codigo);
    }
  }, [disciplineToEdit]);

  const handleSave = async () => {
 setSaving(true);
    try {
      const disciplineData = {
        nome,
        nivel,
        professor,
        codigo,
      };

      if (disciplinaId) {
        // Update existing discipline
        await firestore().collection('disciplinas').doc(disciplinaId).update(disciplineData);
        Alert.alert('Sucesso', 'Disciplina atualizada com sucesso!');
      } else {
        // Add new discipline
        await firestore().collection('disciplinas').add(disciplineData);
        Alert.alert('Sucesso', 'Disciplina salva com sucesso!');
      }

      // Clear form fields after saving (only if adding a new one)
      if (!disciplinaId) {
        setNome('');
        setNivel('Médio');
        setCodigo('');
        setProfessor('');
      }

      // Navigate back after saving
 navigation.goBack();
      // Or if using Expo Router:
      // router.back();
    } catch (error) {
 console.error('Erro ao salvar/atualizar disciplina:', error);
 Alert.alert('Erro', 'Ocorreu um erro ao salvar a disciplina: ' + error.message);
    } finally {
 setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
 <Text style={styles.title}>{disciplinaId ? 'Editar Disciplina' : 'Nova Disciplina'}</Text>
      <Text style={styles.label}>Nome da Disciplina:</Text>
      <TextInput
        style={styles.input}
        value={nome}
        onChangeText={setNome}
        placeholder="Digite o nome da disciplina"
 autoCapitalize="words"
      />

      <Text style={styles.label}>Nível:</Text>
      <Picker
        selectedValue={nivel}
        style={styles.input}
        onValueChange={(itemValue, itemIndex) => setNivel(itemValue)}
      >
        <Picker.Item label="Médio" value="Médio" />
        <Picker.Item label="Técnico" value="Técnico" />
        <Picker.Item label="Superior" value="Superior" />
      </Picker>

      <Text style={styles.label}>Professor:</Text>
      <TextInput
        style={styles.input}
        value={professor}
        onChangeText={setProfessor}
 autoCapitalize="words"
        placeholder="Digite o nome do professor"
      />

      <Text style={styles.label}>Código:</Text>
      <TextInput
        style={styles.input}
        value={codigo}
        onChangeText={setCodigo}
        placeholder="Digite o código da disciplina (opcional)"
 autoCapitalize="characters"
      />

      <Button
 title={saving ? '' : 'Salvar Disciplina'}
 onPress={handleSave}
 disabled={saving}
      />
      {saving && <ActivityIndicator size="small" color="#0000ff" style={{ position: 'absolute', left: '50%', top: '50%', transform: [{ translateX: -12 }, { translateY: -6 }] }} />}
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
  padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
 textAlign: 'center',
    backgroundColor: '#fff',
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
 marginTop: 5,
    fontSize: 16,
  },
});

export default DisciplinaForm;