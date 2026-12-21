import AsyncStorage from '@react-native-async-storage/async-storage';

const storage = {
  getData: async key => {
    const data = await AsyncStorage.getItem(key);
    return JSON.parse(data);
  },
  setData: async (key, value) => {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },
  clearData: async key => {
    await AsyncStorage.removeItem(key);
  },
  setObjectData: async (key, newObject) => {
    try {
      // Get existing data from storage
      const existingData = await AsyncStorage.getItem(key);
      let dataToUpdate = {};

      if (existingData) {
        // If data exists, parse it
        dataToUpdate = JSON.parse(existingData);
      }

      // Merge the new object into the existing data
      const updatedData = {
        ...dataToUpdate,
        ...newObject,
      };

      // Store the updated data back to storage
      await AsyncStorage.setItem(key, JSON.stringify(updatedData));
    } catch (error) {
      // Handle error
      console.error('Error setting data:', error);
    }
  },
};

export default storage;
