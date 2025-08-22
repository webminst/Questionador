import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Button, TouchableOpacity, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore'; // Keep this import
import { useRoute } from '@react-navigation/native'; // Or useLocalSearchParams if using Expo Router
import { useNavigation } from '@react-navigation/native';

const QuestionsByDisciplineScreen = () => {
  const route = useRoute(); // Or useLocalSearchParams if using Expo Router
  const { disciplinaId, disciplinaName } = route.params; // Get discipline ID and name from route params

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  useEffect(() => {
    // Stop listening for updates when no longer required
    return () => subscriber();
  }, [disciplinaId]);

  const handleDeleteQuestao = useCallback(async (questionId) => {
    Alert.alert(
      "Confirmar Exclusão",
      "Tem certeza que deseja excluir esta questão?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Excluir", onPress: async () => {
            try {
              await firestore().collection('questoes').doc(questionId).delete();
              console.log("Questão excluída com sucesso!");
            } catch (error) {
              console.error("Erro ao excluir questão: ", error);
              Alert.alert("Erro", "Ocorreu um erro ao excluir a questão.");
            }
        }}
      ]
    );
  }, []);

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.questionItem}
        onPress={() => navigation.navigate('QuestaoForm', { question: item, disciplineId: disciplinaId })} // Pass full item data and disciplineId
      >
        <View style={styles.questionContent}>
          <Text style={styles.questionText}>{item.texto}</Text>
          {/* Display options or correct answer here */}
          {item.opcoes && item.opcoes.length > 0 && (
            <View style={styles.optionsContainer}>
              {item.opcoes.map((option, index) => (
                <Text
                  key={index}
                  style={[
                    styles.optionText,
                    index === item.respostaCorretaIndex && styles.correctOption,
                  ]}
                >
                  {String.fromCharCode(65 + index)}. {option}
                  {index === item.respostaCorretaIndex && ' (Correta)'}
                </Text>
              ))}
            </View>
          )}
        </View>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteQuestao(item.id)}
        >
          <Text style={styles.deleteButtonText}>Excluir</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  useEffect(() => {
    const subscriber = firestore()
      .collection('questoes')
      .where('disciplinaId', '==', disciplinaId)
      .onSnapshot(querySnapshot => {
        const fetchedQuestions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setQuestions(fetchedQuestions);
        setLoading(false);
      }, error => {
        console.error("Error fetching questions: ", error);
        setLoading(false);
        // Handle error (e.g., show an alert)
      });
  
    // Stop listening for updates when no longer required
    return () => subscriber();
  }, [disciplinaId]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{disciplinaName || 'Questões'}</Text>
      <Button
        title="Adicionar Questão"
        onPress={() => navigation.navigate('QuestaoForm', { disciplinaId: disciplinaId })}
      />
      {questions.length === 0 ? (
        <Text style={styles.noQuestionsText}>Nenhuma questão encontrada para esta disciplina.</Text>
      ) : (
        <FlatList
          data={questions}
          keyExtractor={item => item.id}
          renderItem={renderItem} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center'
  },
  questionItem: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    flexDirection: 'row', // Arrange content and delete button horizontally
    justifyContent: 'space-between', // Space between content and delete button
    marginBottom: 12, // Add margin to separate items
  },
  questionText: {
    fontSize: 18,
  },
  optionsContainer: { // Added styles for options container
  },
  questionContent: {
    flex: 1, // Take remaining space
    marginRight: 10, // Add some space between content and delete button
  },
  deleteButton: {
    justifyContent: 'center', // Center the delete button text vertically
    backgroundColor: '#ff4d4d', // Red background for delete
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  deleteButtonText: {
    color: '#fff', // White text for delete button
    fontSize: 14, // Adjust font size
  },
  noQuestionsText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 20,
  },
  optionText: { // Added styles for option text
    fontSize: 16,
    marginBottom: 4,
  },
  correctOption: { // Added styles for correct option text
    fontWeight: 'bold',
    color: 'green',
  },
  addButtonContainer: {
    // Add styling for the button container if needed
  },
});

export default QuestionsByDisciplineScreen;