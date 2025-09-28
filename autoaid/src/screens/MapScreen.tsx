import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Button, Alert, ActivityIndicator } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import mechanicsData from '../../assets/mechanics.json';
import { buildUPILink, openUPIApp } from '../services/upiService';

interface Mechanic {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  skills: string[];
  phone: string;
}

export default function MapScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied');
        setLoading(false);
        return;
      }
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
      setLoading(false);
      setMechanics(mechanicsData as Mechanic[]);
    })();
  }, []);

  const handleRequestService = () => {
    if (!location) return;
    // UPI deep link params (replace with real VPA for production)
    const upiLink = buildUPILink({
      pa: 'testvpa@upi', // UPI VPA placeholder
      pn: 'AutoAid Mechanic',
      tn: 'Roadside Mechanic Service',
      am: '100',
      cu: 'INR',
    });
    openUPIApp(upiLink);
  };

  if (loading) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  }

  if (errorMsg) {
    return <View style={styles.center}><Button title="Retry" onPress={() => { setLoading(true); setErrorMsg(null); }} /><Alert title="Error" message={errorMsg} /></View>;
  }

  return (
    <View style={styles.container}>
      {location && (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          region={{
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
        >
          <Marker
            coordinate={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            title="You"
            pinColor="blue"
          />
          {mechanics.map((m) => (
            <Marker
              key={m.id}
              coordinate={{ latitude: m.latitude, longitude: m.longitude }}
              title={m.name}
              description={m.skills.join(', ')}
              pinColor="red"
            />
          ))}
        </MapView>
      )}
      <View style={styles.buttonContainer}>
        <Button title="Request Service" onPress={handleRequestService} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
