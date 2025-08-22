import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import auth from '@react-native-firebase/auth';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AuthNavigator from './navigation/AuthNavigator';

// Import your authentication screens
import SignInScreen from './screens/SignInScreen';
import SignUpScreen from './screens/SignUpScreen';

// Assume you have a main app navigator component
// import AppNavigator from './navigation/AppNavigator'; // You'll need to create this
const AppStack = createStackNavigator(); // Assuming your main app uses a Stack Navigator


// Placeholder for your main application screens
// Replace this with your actual main app navigator component
function AppNavigator() {
  return (
    <AppStack.Navigator>
      {/* Example main screens */}
      {/* <AppStack.Screen name="Home" component={HomeScreen} /> */}
      {/* <AppStack.Screen name="Estudo" component={EstudoScreen} /> */}
      {/* <AppStack.Screen name="DisciplinaForm" component={DisciplinaForm} /> */}
      {/* <AppStack.Screen name="QuestaoForm" component={QuestaoForm} /> */}
       <AppStack.Screen name="Placeholder" component={() => <View><Text>Main App Screens Go Here</Text></View>} />
    </AppStack.Navigator>
  );
}


function App() {
  // Set an initializing state whilst Firebase Auth loads
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  // Handle user state changes
  function onAuthStateChanged(user) {
    setUser(user);
    if (loading) setLoading(false);
  }

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged(onAuthStateChanged);
    return subscriber; // unsubscribe on unmount
  }, []);

  if (initializing) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
 </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App;