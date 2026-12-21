// import AsyncStorage from '@react-native-async-storage/async-storage';

// const storage = {
//   getToken: async () => {
//     const token = await AsyncStorage.getItem('token');
//     return JSON.parse(token);
//   },
//   setToken: async ({accessToken}) => {
//     await AsyncStorage.setItem('token', JSON.stringify(accessToken));
//   },
//   clearToken: async () => {
//     await AsyncStorage.removeItem('token');
//   },
// };
// export const fcm_token = {
//   getToken: async () => {
//     const token = await AsyncStorage.getItem('fcm_token');
//     return JSON.parse(token);
//   },
//   setToken: async ({fcm_token}) => {
//     await AsyncStorage.setItem('fcm_token', JSON.stringify(fcm_token));
//   },
//   clearToken: async () => {
//     await AsyncStorage.removeItem('fcm_token');
//   },
// };
// export default storage;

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
  setUserBookingData: async (key, newData) => {
    try {
      // Get existing data from storage
      const existingData = (await storage.getData(key)) || {};

      // Extract userId and eventId from newData
      const userId = Object.keys(newData)[0];
      const eventId = Object.keys(newData[userId])[0];

      // Check if userId exists in existing data
      if (existingData[userId]) {
        // Check if eventId exists for the userId
        if (existingData[userId][eventId]) {
          // Update existing event data with new data

          existingData[userId][eventId] = {
            ...existingData[userId][eventId],
            ...newData[userId][eventId],
          };
        } else {
          // Add new event data under existing userId
          existingData[userId][eventId] = newData[userId][eventId];
        }
      } else {
        // Add new userId with event data
        existingData[userId] = newData[userId];
      }

      // Store the updated data back to storage
      await storage.setData(key, existingData);
    } catch (error) {
      // Handle error
      console.error('Error setting object data:', error);
    }
  },
  removeUserBookingData: async (key, userIdToRemove) => {
    try {
      // Get existing data from storage
      let existingData = await storage.getData(key);

      // If no existing data or userId to remove is not found, return
      if (!existingData || !existingData[userIdToRemove]) {
        return;
      }

      // Remove the user's data from the existing data
      delete existingData[userIdToRemove];

      // Store the updated data back to storage
      await storage.setData(key, existingData);
    } catch (error) {}
  },
  removeUserBookingEventsData: async (key, userIdToRemove, eventIdToRemove) => {
    try {
      // Get existing data from storage
      let existingData = await storage.getData(key);

      // If no existing data or userId to remove is not found, or eventIdToRemove is not provided, return
      if (
        !existingData ||
        !existingData[userIdToRemove] ||
        !eventIdToRemove ||
        !existingData[userIdToRemove][eventIdToRemove]
      ) {
        return;
      }

      // Check if the specified eventId exists for the given userId
      if (existingData[userIdToRemove][eventIdToRemove]) {
        // Remove the event data under the specified userId
        delete existingData[userIdToRemove][eventIdToRemove];

        // If there are no more events under the userId, remove the userId entry as well
        if (Object.keys(existingData[userIdToRemove]).length === 0) {
          delete existingData[userIdToRemove];
        }

        // Store the updated data back to storage
        await storage.setData(key, existingData);
      }
    } catch (error) {
      // Handle error
      console.error('Error removing user booking data:', error);
    }
  },
};

export default storage;
