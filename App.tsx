import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import MapScreen from './src/screens/MapScreen';
import MechanicProfileScreen from './src/screens/MechanicProfileScreen';

export type RootStackParamList = {
  Map: undefined;
  MechanicProfile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator initialRouteName="Map">
        <Stack.Screen 
          name="Map" 
          component={MapScreen} 
          options={{ title: 'Find Mechanics' }}
        />
        <Stack.Screen 
          name="MechanicProfile" 
          component={MechanicProfileScreen} 
          options={{ title: 'Mechanic Profile' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}