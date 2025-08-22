import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

const ScoreScreen = () => {
  const [scores, setScores] = useState([]);
  const [disciplines, setDisciplines] = useState({});
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged((user) => {
      setUser(user);
      if (user) {
        fetchScores(user.uid);
        fetchDisciplines();
      } else {
        setLoading(false);
        setScores([]);
        setDisciplines({});
      }
    });

    return subscriber; // unsubscribe on unmount
  }, []);

  const fetchScores = async (userId) => {
    try {
      const userScoreSnapshot = await firestore()
        .collection('userScores')
        .doc(userId)
        .collection('disciplinasScore')
        .get();

      const fetchedScores = userScoreSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setScores(fetchedScores);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching scores:', error);
      setLoading(false);
    }
  };

  const fetchDisciplines = async () => {
    try {
      const disciplineSnapshot = await firestore()
        .collection('disciplinas')
        .get();

      const fetchedDisciplines = {};
      disciplineSnapshot.docs.forEach(doc => {
        fetchedDisciplines[doc.id] = doc.data().nome;
      });
      setDisciplines(fetchedDisciplines);
    } catch (error) {
      console.error('Error fetching disciplines:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Carregando pontuações...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <Text>Faça login para ver suas pontuações.</Text>
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <View style={styles.scoreItem}>
      <Text style={styles.disciplineName}>{disciplines[item.id] || 'Disciplina desconhecida'}:</Text>
      <Text style={styles.scoreValue}>{item.pontuacaoTotal || 0}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Minhas Pontuações</Text>
      {scores.length > 0 ? (
        <FlatList
          data={scores}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
        />
      ) : (
        <Text>Nenhuma pontuação encontrada ainda.</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  scoreItem: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 3,
  },
  disciplineName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  scoreValue: {
    fontSize: 18,
    color: '#007bff',
  },
});

export default ScoreScreen;