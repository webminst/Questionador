import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, TouchableOpacity, Alert, TextInput } from 'react-native';
import firestore from '@react-native-firebase/firestore'; // Assuming firestore is correctly initialized elsewhere
import { useNavigation } from '@react-navigation/native';

const DisciplinasListScreen = () => {
  const [disciplinas, setDisciplinas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [numberOfQuestionsInput, setNumberOfQuestionsInput] = useState({}); // State to hold TextInput values per discipline
  useEffect(() => {
    const subscriber = firestore()
      .collection('disciplinas')
      .onSnapshot(querySnapshot => {
        const disciplinas = [];

        querySnapshot.forEach(documentSnapshot => {
          disciplinas.push({
            ...documentSnapshot.data(),
            id: documentSnapshot.id,
          });
        });

        setDisciplinas(disciplinas);
        setLoading(false);
      });

    // Unsubscribe from events when no longer in use
    return () => subscriber();
  }, []);


  const navigation = useNavigation();

  // Removed direct navigation to QuestionsByDiscipline from the main item press
  // const handleDisciplinePress = (disciplineId, disciplineName) => {
  //   navigation.navigate('QuestionsByDiscipline', { disciplineId, disciplineName });
  // };

  const handleStartStudy = (disciplineId, disciplineName, mode) => {
    const numberOfQuestions = parseInt(numberOfQuestionsInput[disciplineId] || '0', 10); // Get value from state, default to 0 if not set

    if (numberOfQuestions <= 0) {
      Alert.alert('Aviso', 'Por favor, insira um número válido de questões para estudar.');
      return;
    }

    navigation.navigate('Estudo', { 
      disciplinaId: disciplineId, 
      mode: mode, 
      disciplinaName: disciplineName, 
      numberOfQuestions: numberOfQuestions });
  };
  const handleEditDiscipline = (discipline) => {
    // Navigate to the DisciplinaForm screen, passing the discipline data for pre-filling
    navigation.navigate('DisciplinaForm', { discipline });
  };

  const handleDeleteDiscipline = (disciplineId) => {
    Alert.alert(
      'Confirmar Exclusão',
      'Tem certeza que deseja excluir esta disciplina? Esta ação não pode ser desfeita.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            // TODO: Add actual Firestore delete logic for the discipline and its questions
            try {
              // Find and delete all questions associated with the discipline
              const questionsSnapshot = await firestore()
                .collection('questoes')
                .where('disciplinaId', '==', disciplineId)
                .get();

              const deleteQuestionsPromises = questionsSnapshot.docs.map(doc => doc.ref.delete());
              await Promise.all(deleteQuestionsPromises);
              console.log(`Excluídas ${deleteQuestionsPromises.length} questões associadas.`);

              // Then delete the discipline itself
              await firestore().collection('disciplinas').doc(disciplineId).delete();

              // The onSnapshot listener will automatically update the list
              console.log('Disciplina excluída com sucesso!');
            } catch (error) {
              console.error('Erro ao excluir disciplina e questões associadas:', error);
              Alert.alert('Erro', 'Não foi possível excluir a disciplina. Tente novamente.');
            }
          },
        },
      ],
      { cancelable: false }
    );
    // TODO: Add actual Firestore delete logic for the discipline and its questions
  };

  if (loading) {
    return <ActivityIndicator />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Disciplinas Cadastradas</Text>
      <FlatList
        data={disciplinas}
        keyExtractor={item => item.id}
        renderItem={({ item }) => {
          const { id, nome, nivel, professor } = item; // Destructure item here
          return ( // Wrap the item content in a touchable opacity if the whole item is tappable
          <TouchableOpacity
            style={styles.itemContainer} // Apply item container styles to the touchable wrapper
            onPress={() => { /* Optional: add main item press logic if needed */ }}
          >
              <View>
                <Text style={styles.itemText}>Nome: {nome}</Text>
                <Text style={styles.itemText}>Nível: {nivel}</Text>
                <Text style={styles.itemText}>Professor: {professor}</Text>
              </View>
              <View style={styles.actionsContainer}>
                  {/* Add an Edit icon/button */}
                  <TouchableOpacity onPress={() => handleEditDiscipline(item)}><Text style={styles.actionButton}>Editar</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDeleteDiscipline(id)}><Text style={styles.actionButton}>Excluir</Text></TouchableOpacity>
              </View>
              {/* Add the two study mode buttons */}
              <View style={styles.studyButtonsContainer}>
                <TouchableOpacity onPress={() => handleStartStudy(id, nome, 'all')}><Text style={styles.studyButton}>Estudar Todas</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => handleStartStudy(id, nome, 'incorrect')}><Text style={styles.studyButton}>Estudar Erros</Text></TouchableOpacity>
                 <TextInput
                  style={styles.numberOfQuestionsInput}
                  keyboardType="number-pad" // Use number-pad keyboard
                  placeholder="Nº Questões"
                  value={numberOfQuestionsInput[id] || ''} // Bind value to state
                  onChangeText={(text) => setNumberOfQuestionsInput({ ...numberOfQuestionsInput, [id]: text.replace(/[^0-9]/g, '') })} // Update state, allow only numbers
                />
              </View>
            </View>
          </TouchableOpacity>)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f8f8',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  itemContainer: {
    backgroundColor: '#fff',
    padding: 20,
    marginVertical: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
    elevation: 3,
    marginBottom: 10, // Added margin to separate items
  },
  studyButtonsContainer: {
    flexDirection: 'row',
    marginTop: 10,
  },
  studyButton: {
    marginRight: 15,
    color: '#007bff', // Example color for study buttons
  },
  actionsContainer: {
    flexDirection: 'row',
    marginTop: 10,
    justifyContent: 'flex-end',
  },
  numberOfQuestionsInput: {
    width: 80, // Fixed width for the input
    marginLeft: 15,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 10,
    justifyContent: 'flex-end',
  },
  itemText: {
    fontSize: 16,
    marginBottom: 5,
  },
  actionButton: {
    marginLeft: 15,
    color: '#007bff', // Example color for action buttons
    fontWeight: 'bold',
  },
});