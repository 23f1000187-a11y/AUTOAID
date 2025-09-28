import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE_KEY = 'mechanic_profile';

export default function MechanicProfileScreen() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [skills, setSkills] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const profile = await AsyncStorage.getItem(PROFILE_KEY);
        if (profile) {
          const { name, phone, skills } = JSON.parse(profile);
          setName(name);
          setPhone(phone);
          setSkills(skills.join(', '));
        }
      } catch (e) {
        // Ignore errors for MVP
      }
    })();
  }, []);

  const handleSave = async () => {
    if (!name || !phone || !skills) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    try {
      await AsyncStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({ name, phone, skills: skills.split(',').map(s => s.trim()) })
      );
      Alert.alert('Saved', 'Profile saved locally');
    } catch (e) {
      Alert.alert('Error', 'Failed to save profile');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Enter mechanic name"
      />
      <Text style={styles.label}>Phone</Text>
      <TextInput
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
        placeholder="Enter phone number"
        keyboardType="phone-pad"
      />
      <Text style={styles.label}>Skills (comma separated)</Text>
      <TextInput
        style={styles.input}
        value={skills}
        onChangeText={setSkills}
        placeholder="e.g. Engine, Battery, Tires"
      />
      <Button title="Save Profile" onPress={handleSave} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  label: {
    fontWeight: 'bold',
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    padding: 8,
    marginTop: 8,
    marginBottom: 8,
  },
});
