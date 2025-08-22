import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import SignInScreen from '../screens/SignInScreen';
import SignUpScreen from '../screens/SignUpScreen';

const Stack = createStackNavigator();

function AuthNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="SignIn" component={SignInScreen} options={{ title: 'Entrar' }} />
      <Stack.Screen name="SignUp" component={SignUpScreen} options={{ title: 'Cadastrar' }} />
    </Stack.Navigator>
  );
}

export default AuthNavigator;
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import SignInScreen from '../screens/SignInScreen';
import SignUpScreen from '../screens/SignUpScreen';

const Stack = createStackNavigator();

function AuthNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="SignIn" component={SignInScreen} options={{ title: 'Entrar' }} />
      <Stack.Screen name="SignUp" component={SignUpScreen} options={{ title: 'Cadastrar' }} />
    </Stack.Navigator>
  );
}

export default AuthNavigator;