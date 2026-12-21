import {useState, useEffect} from 'react';
import Geolocation from 'react-native-geolocation-service';
import {PermissionsAndroid, Platform} from 'react-native';

const useLocation = () => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState('');
  const [hasPermission, setHasPermission] = useState(false); // Add hasPermission state

  const requestLocationPermission = async () => {
    if (Platform.OS === 'ios') {
      const status = await Geolocation.requestAuthorization('whenInUse');
      if (status === 'granted') {
        setHasPermission(true);
        getLocation();
      } else {
        setHasPermission(false);
        setError('Location permission denied');
      }
    } else {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Access Required',
            message: 'This app needs to access your location',
          },
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          setHasPermission(true);
          getLocation();
        } else {
          setHasPermission(false);
          setError('Location permission denied');
        }
      } catch (err) {
        console.warn(err);
        setError(err.message);
      }
    }
  };

  const getLocation = () => {
    Geolocation.getCurrentPosition(
      position => {
        setLocation(position);
      },
      error => {
        setError(error.message);
        if (error.code === 2 || error.code === 1) {
          setHasPermission(false); // Handle case where permission is denied or GPS is off
        }
      },
      {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
    );
  };

  useEffect(() => {
    requestLocationPermission();
  }, []);

  return {location, error, hasPermission};
};

export default useLocation;
