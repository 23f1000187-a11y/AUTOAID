import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Alert } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { getCurrentLocation } from '../services/location';
import { initiateUPIPayment } from '../services/payments/upi';

interface Mechanic {
  id: string;
  name: string;
  phone: string;
  skills: string[];
  location: {
    latitude: number;
    longitude: number;
  };
  verified: boolean;
}

// Mock mechanics data
const mockMechanics: Mechanic[] = [
  {
    id: '1',
    name: 'Rajesh Kumar',
    phone: '+91-9876543210',
    skills: ['Engine Repair', 'Battery Jump', 'Tire Change'],
    location: { latitude: 28.6139, longitude: 77.2090 },
    verified: true
  },
  {
    id: '2',
    name: 'Amit Singh',
    phone: '+91-9876543211',
    skills: ['Brake Repair', 'Oil Change', 'AC Repair'],
    location: { latitude: 28.6129, longitude: 77.2080 },
    verified: true
  }
];

export default function MapScreen() {
  const [userLocation, setUserLocation] = useState<Region | null>(null);
  const [mechanics] = useState<Mechanic[]>(mockMechanics);
  const [selectedMechanic, setSelectedMechanic] = useState<Mechanic | null>(null);

  useEffect(() => {
    getUserLocation();
  }, []);

  const getUserLocation = async () => {
    try {
      const location = await getCurrentLocation();
      if (location) {
        setUserLocation({
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
      }
    } catch (error) {
      Alert.alert('Location Error', 'Unable to get your location');
    }
  };

  const handleRequestService = async () => {
    if (!selectedMechanic) {
      Alert.alert('Select Mechanic', 'Please select a mechanic first');
      return;
    }

    const paymentDetails = {
      pa: 'merchant@upi', // Replace with actual UPI ID
      pn: selectedMechanic.name,
      tn: `AutoAid Service - ${selectedMechanic.skills[0]}`,
      am: '500', // Fixed amount for demo
      cu: 'INR'
    };

    try {
      await initiateUPIPayment(paymentDetails);
    } catch (error) {
      Alert.alert('Payment Error', 'Unable to initiate payment');
    }
  };

  if (!userLocation) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Getting your location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={userLocation}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {/* User location marker */}
        <Marker
          coordinate={{
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
          }}
          title="Your Location"
          pinColor="blue"
        />
        
        {/* Mechanic markers */}
        {mechanics.map((mechanic) => (
          <Marker
            key={mechanic.id}
            coordinate={mechanic.location}
            title={mechanic.name}
            description={mechanic.skills.join(', ')}
            pinColor={mechanic.verified ? 'green' : 'red'}
            onPress={() => setSelectedMechanic(mechanic)}
          />
        ))}
      </MapView>

      {selectedMechanic && (
        <View style={styles.mechanicInfo}>
          <Text style={styles.mechanicName}>{selectedMechanic.name}</Text>
          <Text style={styles.mechanicPhone}>{selectedMechanic.phone}</Text>
          <Text style={styles.mechanicSkills}>
            Skills: {selectedMechanic.skills.join(', ')}
          </Text>
          <TouchableOpacity
            style={styles.requestButton}
            onPress={handleRequestService}
          >
            <Text style={styles.requestButtonText}>Request Service - ₹500</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    flex: 1,
  },
  mechanicInfo: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  mechanicName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  mechanicPhone: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  mechanicSkills: {
    fontSize: 14,
    marginBottom: 10,
  },
  requestButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  requestButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});