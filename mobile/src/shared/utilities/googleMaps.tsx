import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Platform,
  Alert,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import ShowModal from '../../shared/components/ShowModal';
import { getCurrentLocation, requestLocationPermission } from './locatoinPermission';

interface Location {
  latitude: number;
  longitude: number;
}

interface OLMSMapPickerProps {
  visible: boolean;
  onClose: () => void;
  onLocationSelect: (location: Location) => void;
  previousLocation?: { latitude: number; longitude: number } | null;
}

const OLMSMapPicker: React.FC<OLMSMapPickerProps> = ({
  visible,
  onClose,
  onLocationSelect,
  previousLocation,
}) => {
  const [loading, setLoading] = useState(false);
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const mapRef = useRef<MapView | null>(null);
  const [region, setRegion] = useState<Region | null>(null);

  useEffect(() => {
    if (visible) {
      setLoading(true);
      if (!previousLocation) {
        requestPermission();
      } else {
        setRegion({
          ...previousLocation,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
        setLoading(false);
      }
    }
  }, [visible, previousLocation]);

  useEffect(() => {
    if (region && mapRef.current) {
      mapRef.current.animateToRegion(region, 1000);
      console.log('Animating to region:', region);
      setShowBottomSheet(true); // Show bottom sheet after region update
    }
  }, [region]);

  const requestPermission = async () => {
    console.log('Calling Getcurrent location');
    const hasPermission = await requestLocationPermission();
    if (hasPermission) {
      try {
        const locationData = await getCurrentLocation();
        if (locationData) {
          console.log('Calling Getcurrent location success', locationData);
          setRegion({
            latitude: locationData.latitude,
            longitude: locationData.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          });
        }
      } catch (error) {
        console.error('Error fetching location:', error);
      }
    }
    setLoading(false);
  };

  const onMapPress = (e: {
    nativeEvent: { coordinate: { latitude: number; longitude: number } };
  }) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    const newRegion = {
      latitude,
      longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
    console.log('Map pressed, setting region:', newRegion); // Debugging
    setRegion(newRegion);
    setShowBottomSheet(true);
  };

  const handleConfirmLocation = () => {
    if (region) {
      onLocationSelect(region);
      onClose();
    }
    setRegion(null);
    setShowBottomSheet(false);
  };

  const handleClose = () => {
    if (region) {
      onLocationSelect(region);
    }
    onClose();
    setShowBottomSheet(false);
    setRegion(null);
  };

  return (
    <ShowModal visible={visible} onClose={onClose} customStle={styles.mapContainer}>
      <MapView
        ref={(ref) => (mapRef.current = ref)}
        style={{ width: '100%', height: '100%' }}
        region={
          region ?? {
            latitude: 37.421998333333335,
            longitude: -122.084,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }
        }
        provider={PROVIDER_GOOGLE}
        showsUserLocation={true}
        zoomControlEnabled={true}
        zoomEnabled={true}
        onPress={onMapPress}
        showsMyLocationButton={true}
        followsUserLocation={true}
        onUserLocationChange={(e) =>
          console.log('User location:', e.nativeEvent.coordinate)
        }
      >
        {region && (
          <Marker
            coordinate={{ latitude: region.latitude, longitude: region.longitude }}
            title="Selected Location"
            description={`Lat: ${region.latitude.toFixed(6)}, Lon: ${region.longitude.toFixed(6)}`}
            draggable
            onDragEnd={(e) => Alert.alert(JSON.stringify(e.nativeEvent.coordinate))}
          />
        )}
      </MapView>
      {loading && (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Fetching current location...</Text>
        </View>
      )}

      {region && showBottomSheet && (
        <View style={styles.bottomSheet}>
          <Text style={styles.text}>📍 Latitude: {region.latitude.toFixed(6)}</Text>
          <Text style={styles.text}>📍 Longitude: {region.longitude.toFixed(6)}</Text>
          <TouchableOpacity onPress={() => handleConfirmLocation()} style={styles.button}>
            <Text style={styles.buttonText}>Use this coordinates</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity style={styles.closeButton} onPress={() => handleClose()}>
        <Text style={styles.closeText}>Close map</Text>
      </TouchableOpacity>
    </ShowModal>
  );
};

const styles = StyleSheet.create({
  mapContainer: {
    width: '100%',
    padding: 0,
  },
  loaderContainer: {
    position: 'absolute',
    top: '45%',
    left: '25%',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 8,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 10,
  },
  text: { fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
  closeButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 10,
    left: 20,
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 5,
  },
  closeText: { color: '#fff', fontWeight: 'bold' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  button: {
    backgroundColor: 'green',
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    alignItems: 'center',
  },
});

export default OLMSMapPicker;