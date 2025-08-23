import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Platform } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { useNavigation, useRoute } from '@react-navigation/native'; // Keep one import

const StudyScreen = () => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const navigation = useNavigation(); // Get navigation object
  const route = useRoute(); // Access route for parameters
  useEffect(() => {
    // Function to fetch IDs of questions answered incorrectly for a specific discipline
    const fetchIncorrectQuestionIdsForDiscipline = async (userId, disciplinaId) => {
      const incorrectQuestionIds = new Set();
      try {
        const userHistoryRef = firestore().collection('userQuestionHistory').doc(userId).collection('disciplinas').doc(disciplinaId).collection('questions');
        const snapshot = await userHistoryRef.where('disciplinaId', '==', disciplinaId).get();
        snapshot.forEach(doc => {
          const data = doc.data();
          if (!data.isCorrect) {
            incorrectQuestionIds.add(doc.id);
          }
        });
      } catch (error) {
        console.error('Error fetching incorrect question IDs:', error);
      }
      return Array.from(incorrectQuestionIds);
    };

    const fetchQuestions = async () => {
      setLoading(true);
      try {
        const user = auth().currentUser;
        const { disciplinaId, mode } = route.params || {};
        const numberOfQuestions = parseInt(route.params?.numberOfQuestions, 10); // Get and parse the number of questions; NaN if not a valid number

        if (disciplinaId) {
          let query = firestore().collection('questoes').where('disciplinaId', '==', disciplinaId);

          if (mode === 'incorrect' && user) {
            // Fetch all incorrect question IDs for this discipline
            const allIncorrectIds = await fetchIncorrectQuestionIdsForDiscipline(user.uid, disciplinaId);

            if (allIncorrectIds.length > 0) {
              // Firestore `in` query is limited to 10 values. For more, you need multiple queries.
              // This is a simplified approach; for more than 10, you'd need a more robust solution.
              // Shuffle the incorrect IDs to select a random subset up to the Firestore limit or requested number
              const selectedIncorrectIds = shuffleArray(allIncorrectIds).slice(0, Math.min(allIncorrectIds.length, 10, numberOfQuestions > 0 ? numberOfQuestions : allIncorrectIds.length));
               query = query.where(firestore.FieldPath.documentId(), 'in', selectedIncorrectIds);
            } else {
              setQuestions([]); // No incorrect questions found
              setLoading(false);
              return;
            }
          }

          const snapshot = await query.get();
          const fetchedQuestions = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
          }));

          // Apply number of questions limit and shuffle the selected subset
          let finalQuestions = fetchedQuestions;

          // Only apply shuffling and limiting if in 'all' mode, or if in 'incorrect' mode and more than 10 incorrect questions were found (handled by Firestore limit already)
          if (mode === 'all') {
              finalQuestions = shuffleArray(fetchedQuestions);
              if (numberOfQuestions > 0 && numberOfQuestions < finalQuestions.length) {
                 finalQuestions = finalQuestions.slice(0, numberOfQuestions);
              }
          } // For 'incorrect' mode, the shuffling and limiting for the IN query is handled above

          setQuestions(finalQuestions);
        } else {
          setQuestions([]); // No disciplineId provided
        }
        setLoading(false);
      } catch (error) { // Add error handling
        console.error('Error fetching questions:', error);
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [route.params]); // Rerun effect if discipline or mode changes

  // State for answer selection and verification
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(null); // null, true, or false
  const [sessionResults, setSessionResults] = useState([]); // To store results of each question
  const [score, setScore] = useState(0); // State for scoring

  // Timer logic
  const [timeLeft, setTimeLeft] = useState(null);
  useEffect(() => {
    if (questions.length > 0) {
      const currentQuestion = questions[currentQuestionIndex];

      if (currentQuestion.tempoLimite !== undefined && currentQuestion.tempoLimite !== null) {
        setTimeLeft(currentQuestion.tempoLimite); // Initialize with tempoLimite
      } else {
        setTimeLeft(null); // No timer if tempoLimite is not set
      }
    }
  }, [currentQuestionIndex, questions]);

  useEffect(() => { // Timer countdown effect
    if (timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prevTime => prevTime - 1);
      }, 1000);
      return () => clearInterval(timer); // Cleanup the interval
    } else if (timeLeft === 0) {
      if (!answered && questions.length > 0 && currentQuestionIndex < questions.length) { // Only call handleTimeUp if the user hasn't answered yet and questions are loaded
        handleTimeUp(); // Call the function when time is up
      }
    } // Rerun effect when timeLeft changes
  }, [timeLeft]);

  // Handle time up
  const handleTimeUp = () => {
    if (!answered) {
      setAnswered(true);
      setIsCorrect(false); // Mark as incorrect if time runs out without answering
      setSelectedAnswerIndex(null); // No answer was selected
    }
    // Store result when time is up, only if not already added by handleAnswerSelect
    if (!sessionResults.find(res => res.questionId === questions[currentQuestionIndex].id)) {
      setSessionResults(prevResults => [
        ...prevResults,
        { questionId: questions[currentQuestionIndex].id, isCorrect: false, selectedAnswerIndex: null, disciplinaId: route.params?.disciplinaId }
      ]); // Store result when time is up
 saveQuestionHistory({ question: questions[currentQuestionIndex], isCorrect: false, selectedAnswerIndex: null, disciplinaId: route.params?.disciplinaId });
    }
  };

  const handleAnswerSelect = (index) => {
    if (!answered) { // Only allow selecting if not already answered
      setSelectedAnswerIndex(index);
      setAnswered(true);

      const currentQuestion = questions[currentQuestionIndex];
      const correct = index === currentQuestion.respostaCorretaIndex;
      setIsCorrect(correct);

      if (correct) {
 setScore(prevScore => prevScore + 1); // Increment score if correct
      }

      setSessionResults(prevResults => [
        ...prevResults,
        { questionId: currentQuestion.id, isCorrect: correct, selectedAnswerIndex: index, disciplinaId: route.params?.disciplinaId }
      ]); // Store result
 saveQuestionHistory({ question: currentQuestion, isCorrect: correct, selectedAnswerIndex: index, disciplinaId: route.params?.disciplinaId });


      setTimeLeft(0); // Stop the timer immediately on answer
    }
  };

  const handleNextQuestion = () => {
    // Reset states for the next question
    setAnswered(false);
    setSelectedAnswerIndex(null);
    setIsCorrect(null); // Reset correctness state
    if (currentQuestionIndex < questions.length - 1) {
 setTimeLeft(null); // Reset timer state to trigger re-initialization in the effect
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else { // End of questions
      saveScoreToFirestore(); // Save final score at the end of the session
      navigation.replace('ResultadoEstudo', { results: sessionResults, totalQuestions: questions.length, correctAnswers: score }); // Navigate to results screen
      setCurrentQuestionIndex(questions.length); // Move to the state that shows final score
    }
  };
  // Function to save history of a single question to Firestore
  const saveQuestionHistory = async (questionResult) => {
    const user = auth().currentUser;
    const { disciplinaId } = route.params || {};

    if (!user || !disciplinaId || !questionResult || !questionResult.question) {
      console.log("Skipping history save: Missing user, discipline ID, or question result.");
      return;
    }

    const userId = user.uid;
    const questionId = questionResult.question.id;

    const userHistoryRef = firestore().collection('userQuestionHistory').doc(userId)
 .collection('disciplinas').doc(disciplinaId) // Use discipline ID as part of the path
 .collection('questions').doc(questionId);

    // Store only relevant info for history, e.g., isCorrect, selectedAnswerIndex, timestamp
    await userHistoryRef.set({ isCorrect: questionResult.isCorrect, selectedAnswerIndex: questionResult.selectedAnswerIndex, timestamp: firestore.FieldValue.serverTimestamp() }, { merge: true }); // Overwrite or merge the last attempt's result
  };
  // Function to save the score to Firestore
  const saveScoreToFirestore = async () => {
    const user = auth().currentUser;
    const { disciplinaId } = route.params || {};

    if (!user || !disciplinaId || score === 0) {
      // Don't save if no user, discipline ID, or score is 0
      console.log("Skipping score save: No user, discipline ID, or score is 0.");
      return;
    }

    const userId = user.uid;
    const userScoreRef = firestore().collection('userScores').doc(userId)
      .collection('disciplinasScore').doc(disciplinaId);

    try {
      // Fetch existing score
      const doc = await userScoreRef.get();
      let existingTotalScore = 0;
      if (doc.exists) {
        existingTotalScore = doc.data().pontuacaoTotal || 0;
      }

      // Calculate new total score and save
      const newTotalScore = existingTotalScore + score;
      await userScoreRef.set({
        pontuacaoTotal: newTotalScore,
        ultimaSessao: score,
        timestampUltimaSessao: firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
      console.log('Score saved successfully!');
    } catch (error) {
      console.error('Error saving score:', error);
    }
  };

  // Helper function to shuffle an array (Fisher-Yates Algorithm)
  const shuffleArray = (array) => {
    const shuffledArray = [...array];
    for (let i = shuffledArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledArray[i], shuffledArray[j]] = [shuffledArray[j], shuffledArray[i]]; // Swap elements
    }
    return shuffledArray;
  };

  const currentQuestion = questions[currentQuestionIndex]; // Access current question after loading check
  useEffect(() => {

  }, [currentQuestion]);

  // Helper function to format time
  const formatTime = (seconds) => (seconds !== null ? `Tempo restante: ${seconds}s` : 'Sem tempo limite');

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text>Loading questions...</Text>
      </View>
    );
  }

  if (questions.length === 0) {
    return (
      <View style={styles.container}>
        <Text>No questions available.</Text>
      </View>
    );
  }

  // Check if it's the end of the questions
  if (currentQuestionIndex === questions.length) {
    return ( // Render null or a loading indicator while navigating
 <View style={styles.container}>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.questionText}>{currentQuestion.texto}</Text>

      <View style={styles.optionsContainer}>
        {currentQuestion.opcoes && shuffleArray([...currentQuestion.opcoes]).map((opcao, index, shuffledArray) => {
          // Calculate correct index based on the currently shuffled array
          const shuffledCorrectIndex = shuffledArray.indexOf(currentQuestion.opcoes[currentQuestion.respostaCorretaIndex]);

          return (
          <TouchableOpacity
            key={index}
            style={[
              styles.optionButton,
              selectedAnswerIndex === index && styles.selectedOption,
              // Highlight the correct answer after answering
              answered && index === shuffledCorrectIndex && styles.correctOption, // Correct answer style
              // Highlight the selected incorrect answer after answering
              answered && selectedAnswerIndex === index && !isCorrect && styles.incorrectOption,
              // If the user selected the correct answer, it will be highlighted by correctOption style
            ]}
            onPress={() => {
              // Allow selection only if not answered
              if (!answered) handleAnswerSelect(index);
            }}
            disabled={answered} // Disable options after answered
          >
            <Text style={styles.optionText}>{`${String.fromCharCode(65 + index)}. ${opcao}`}</Text>
          </TouchableOpacity>)}
        )}
      </View>

      {timeLeft !== null && <Text style={styles.timerText}>{formatTime(timeLeft)}</Text>}

      {answered && (
        <View style={styles.feedbackContainer}>
          {isCorrect ? (
            <Text style={styles.feedbackCorrect}>Resposta Correta!</Text>
          ) : (
            <Text style={styles.feedbackIncorrect}>Resposta Incorreta.</Text>
          )}
          {currentQuestion.explicacao && typeof currentQuestion.explicacao === 'string' && (
            <View style={styles.explanationContainer}>
 <Text style={styles.explanationLabel}>Explicação:</Text><Text style={styles.explanationText}>{currentQuestion.explicacao}</Text></View>

          )}
        </View>
      )}
      <Text style={styles.scoreText}>Pontuação: {score}</Text>
      <Button title="Próxima Questão" onPress={handleNextQuestion} disabled={!answered && timeLeft > 0} />
    </ScrollView>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f0f0f0',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  questionText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  optionsContainer: {
    marginBottom: 20,
  },
  optionText: {
    fontSize: 16,
    color: '#333',
  },
  optionButton: {
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectedOption: {
    borderColor: '#007bff',
    borderWidth: 2,
    backgroundColor: '#e9ecef', // Slightly different background for selected before answering
  },
  correctOption: {
    backgroundColor: '#d4edda', // Light green
    borderColor: '#28a745', // Darker green
  },
  incorrectOption: {
    // Apply this style to the selected answer if it's incorrect
    backgroundColor: '#f8d7da', // Light red
    borderColor: '#dc3545', // Darker red
  },
  timerText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: 'bold', // Make it bold
    marginBottom: 10, // Add some space below the score
    textAlign: 'center',
  },
  feedbackContainer: {
    marginTop: 20,
  },
  feedbackCorrect: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'green',
    textAlign: 'center',
  },
  feedbackIncorrect: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'red',
    textAlign: 'center',
  },
 explanationContainer: {
    backgroundColor: '#e9ecef', // Light gray background
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
  },
  explanationLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  explanationText: {
    fontSize: 16,
    color: '#555',
  },
  finalScoreText: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
});

export default StudyScreen;