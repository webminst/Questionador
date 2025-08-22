import React from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import { useRoute } from '@react-navigation/native';

// Assuming React Navigation is used. If using Expo Router, you might use useLocalSearchParams instead of useRoute.
const ResultadoEstudoScreen = () => {
  // Choose the appropriate hook based on your navigation setup (React Navigation or Expo Router)
  const route = useRoute();
  const params = useLocalSearchParams();

  // Assume the study results are passed in a parameter named 'results'
  const studyResults = route.params?.results || params?.results || [];

  const totalQuestions = studyResults.length;
  const correctAnswers = studyResults.filter(result => result.isCorrect).length;
  const incorrectAnswers = totalQuestions - correctAnswers;
  const incorrectQuestions = studyResults.filter(result => !result.isCorrect);

  const renderIncorrectQuestion = ({ item }) => (
    <View style={styles.questionItemContainer}>
      <Text style={styles.questionText}>{item.question.texto}</Text>
      {item.selectedAnswerIndex !== null && (
 <Text style={[styles.answerText, styles.yourAnswer]}>Sua Resposta: {item.question.opcoes[item.selectedAnswerIndex]}</Text>
      )}
     
      <Text style={styles.yourAnswer}>Sua resposta: {item.question.opcoes[item.selectedAnswerIndex]}</Text>
      <Text style={styles.correctAnswer}>Resposta correta: {item.question.opcoes[item.question.respostaCorretaIndex]}</Text>
      {item.question.explicacao && (
        <Text style={styles.explanation}>Explicação: {item.question.explicacao}</Text>
      )}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Resumo do Estudo</Text>

      <View style={styles.summaryContainer}>
        <Text style={styles.summaryText}>Total de Questões: {totalQuestions}</Text>
        <Text style={[styles.summaryText, styles.correctText]}>Acertos: {correctAnswers}</Text>
        <Text style={[styles.summaryText, styles.incorrectText]}>Erros: {incorrectAnswers}</Text>
      </View>

      {incorrectQuestions.length > 0 && (
        <>
          <Text style={styles.incorrectQuestionsTitle}>Questões Erradas:</Text>
          <FlatList
            data={incorrectQuestions}
            renderItem={renderIncorrectQuestion}
            keyExtractor={(item, index) => index.toString()}
            scrollEnabled={false} // Disable FlatList scrolling as it's inside a ScrollView
          />
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f0f0f0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  summaryContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    elevation: 2,
  },
  summaryText: {
    fontSize: 18,
    marginBottom: 5,
  },
  correctText: {
    color: 'green',
    fontWeight: 'bold',
  },
  incorrectText: {
    color: 'red',
    fontWeight: 'bold',
  },
  incorrectQuestionsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 10,
  },
  questionItemContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    elevation: 1,
    borderLeftWidth: 4,
    borderLeftColor: 'red', // Indicate incorrect answer
  },
  answerText: {
    fontSize: 14,
    marginBottom: 3,
  },
 
  questionText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  yourAnswer: {
    fontSize: 14,
    color: '#555',
    marginBottom: 3,
  },
  correctAnswer: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'green',
    marginBottom: 5,
  },
  explanation: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#333',
    marginTop: 5,
  },
});

export default ResultadoEstudoScreen;