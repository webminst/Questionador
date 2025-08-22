import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ScrollView, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { Picker } from '@react-native-picker/picker';
import { useRoute } from '@react-navigation/native'; // Or useLocalSearchParams from 'expo-router'

const QuestaoForm = () => {
  const [disciplinas, setDisciplinas] = useState([]);
  const [loadingDisciplinas, setLoadingDisciplinas] = useState(true);
  const [disciplinaSelecionada, setDisciplinaSelecionada] = useState('');
  const [textoQuestao, setTextoQuestao] = useState('');
  const [opcoesResposta, setOpcoesResposta] = useState(['', '', '', '']);
  const [respostaCorretaIndex, setRespostaCorretaIndex] = useState('');
  const [tempoLimite, setTempoLimite] = useState(null);
  const [explicacao, setExplicacao] = useState('');
  const [saving, setSaving] = useState(false);
  const [questaoId, setQuestaoId] = useState(null);

  useEffect(() => {
    const fetchDisciplinas = async () => {
      try {
 const snapshot = await firestore().collection('disciplinas').orderBy('nome').get(); // Ordenar por nome para o Picker
        const disciplinasData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setDisciplinas(disciplinasData);
        if (disciplinasData.length > 0) {
          setDisciplinaSelecionada(disciplinasData[0].id);
        }
      } catch (error) {
        console.error("Erro ao buscar disciplinas:", error);
      } finally {
        setLoadingDisciplinas(false);
      }
    };

    fetchDisciplinas();
  }, []);

  // Check for question data passed as parameters for editing
  useEffect(() => {
    const { params } = useRoute();
    if (params && params.questionData) {
      const { id, disciplinaId, texto, opcoes, respostaCorretaIndex, tempoLimite, explicacao } = params.questionData;
      setQuestaoId(id);
      setDisciplinaSelecionada(disciplinaId); // Should already be set if coming from QuestionsByDisciplineScreen
      setTextoQuestao(texto);
      setOpcoesResposta(opcoes);
      setRespostaCorretaIndex(respostaCorretaIndex);
      setTempoLimite(tempoLimite);
      setExplicacao(explicacao || ''); // Use empty string if null
    } else if (params && params.disciplinaId) {
      // If only disciplineId is passed (for adding a new question to a specific discipline)
      setDisciplinaSelecionada(params.disciplinaId);
    }
  }, [useRoute().params]);

  const formTitle = questaoId ? 'Editar Questão' : 'Nova Questão';


  const handleSaveQuestao = async () => {
    if (!disciplinaSelecionada || !textoQuestao || opcoesResposta.some(opcao => opcao.trim() === '') || respostaCorretaIndex === null || respostaCorretaIndex === undefined) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios (Disciplina, Texto da Questão, Opções e Resposta Correta).');
      return;
    }

    try {
      setSaving(true);
      const questaoData = {
        disciplinaId: disciplinaSelecionada,
        texto: textoQuestao,
        opcoes: opcoesResposta,
        respostaCorretaIndex: respostaCorretaIndex,
        tempoLimite: tempoLimite,
        explicacao: explicacao || null, // Use null if empty
      };

      if (questaoId) {
        // Update existing question
        await firestore().collection('questoes').doc(questaoId).update(questaoData);
        Alert.alert('Sucesso', 'Questão atualizada com sucesso!');
      } else {
        // Add new question
        await firestore().collection('questoes').add(questaoData);
        Alert.alert('Sucesso', 'Questão salva com sucesso!');
      }

      setTextoQuestao('');
      setOpcoesResposta(['', '', '', '']);
      setRespostaCorretaIndex(null);
      setTempoLimite('');
      setExplicacao('');
      if (disciplinas.length > 0) {
          setDisciplinaSelecionada(disciplinas[0].id);
      } else {
          setDisciplinaSelecionada(''); // Clear if no disciplines exist
      }
    } catch (error) {
      Alert.alert('Erro', `Ocorreu um erro ao salvar a questão: ${error.message}. Tente novamente.`);
    }
  };

  const handleOpcaoChange = (text, index) => {
    const newOpcoes = [...opcoesResposta];
    newOpcoes[index] = text;
    setOpcoesResposta(newOpcoes);
  };

  const handleCorrectAnswerSelect = (index) => {
    if (respostaCorretaIndex === index) {
      setRespostaCorretaIndex(null); // Deselect if already selected
    } else { setRespostaCorretaIndex(index); }
  };

  return (
    <ScrollView style={styles.container}>
 <Text style={styles.title}>{formTitle}</Text>
      <Text style={styles.label}>Disciplina:</Text>
      {loadingDisciplinas ? (
        <ActivityIndicator size="small" color="#0000ff" />
      ) : (
        <Picker
          selectedValue={disciplinaSelecionada}
          style={styles.picker}
 onValueChange={(itemValue, itemIndex) => setDisciplinaSelecionada(itemValue)}
        >
          {disciplinas.map((disciplina) => (
            <Picker.Item key={disciplina.id} label={disciplina.nome} value={disciplina.id} />
          ))}
        </Picker>
      )}

      <Text style={styles.label}>Texto da Questão:</Text>
      <TextInput
        style={styles.input}
        multiline
        value={textoQuestao}
        onChangeText={setTextoQuestao}
      />

      <Text style={styles.label}>Opções de Resposta:</Text>
      {opcoesResposta.map((opcao, index) => (
        <TextInput
          key={index}
          style={styles.input}
          placeholder={`Opção ${index + 1}`}
          value={opcao}
          onChangeText={(text) => handleOpcaoChange(text, index)}
        />
      ))}

      <Text style={styles.label}>Resposta Correta:</Text>
 {opcoesResposta.map((opcao, index) => (
        <TouchableOpacity
 key={index}
 style={styles.radioOption}
 onPress={() => handleCorrectAnswerSelect(index)}
 >
 <View style={[styles.radioCircle, respostaCorretaIndex === index && styles.selectedRadioCircle]} />
 <Text style={styles.radioText}>{`Opção ${index + 1}: ${opcao}`}</Text>
 </TouchableOpacity>
 ))}

      <Text style={styles.label}>Tempo Limite (segundos - opcional):</Text>
      <TextInput
        style={styles.input}
        keyboardType="number-pad"
        value={respostaCorretaIndex}
        onChangeText={setRespostaCorretaIndex}
      />

      <Text style={styles.label}>Tempo Limite (segundos - opcional):</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={tempoLimite ? String(tempoLimite) : ''}
        onChangeText={setTempoLimite}
      />

      <Text style={styles.label}>Explicação (opcional):</Text>
      <TextInput
        style={styles.input}
        multiline
        value={explicacao}
        onChangeText={setExplicacao}
      />

      <Button
        title={saving ? '' : formTitle === 'Editar Questão' ? 'Atualizar Questão' : 'Salvar Questão'}
        onPress={handleSaveQuestao}
        disabled={saving} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  label: {
    fontSize: 16,
 marginBottom: 8,
    marginTop: 10,
 fontWeight: 'bold',
  },
   title: {
    fontSize: 24,
    marginBottom: 20,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
    fontSize: 16,
  },
  picker: {
    borderWidth: 1,
 borderColor: '#ccc', // Adicionado borda ao Picker
 backgroundColor: '#fff', // Adicionado background branco
 height: 50, // Definido altura
    borderRadius: 5,
    marginBottom: 10,
  }
   radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#000',
    marginRight: 10,
  },
  selectedRadioCircle: {
    backgroundColor: '#000',
  },
  radioText: {
    fontSize: 16,
  },
});

export default QuestaoForm;