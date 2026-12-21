import Axios from 'axios';

import storage from '~/store/LocalStorage/storage';
import {useAuthStore} from '~/store/StateManager/useAuthStore';
import {routeName, storagekey} from '~/utils/enums';
import {navigate} from '~/utils/helpers';

// import {navigate} from '~/utils/helpers/navigate';

export const axios = Axios.create({
  // baseURL: 'https://api.komplettrenhold.no/api',
  baseURL: 'https://komplett-mock-api.staging.netmark.no/api',
  timeout: 30000,
});

axios.interceptors.request.use(async config => {
  const token = await storage.getData(storagekey.TOKEN);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.headers.Accept = 'application/json';
  // config.headers['Content-Type'] = 'application/json';
  return config;
});

axios.interceptors.response.use(
  response => {
    return response;
  },
  async error => {
    if (
      error.response?.status === 401 ||
      error.response?.data?.message === 'Unauthenticated' ||
      error.response?.data?.message === 'Unauthorized'
    ) {
      await handleLogout();
    }
    // if (
    //   error.response?.data?.message === 'Unauthorized'
    //   // ||
    //   // error.response?.data?.message === 'Unauthorized'
    // ) {
    //   await storage.clearData(storagekey.TOKEN);
    //   // navigate(routeName.MAIN_STACK);
    //   return Promise.reject(error);
    // }

    return Promise.reject(error);
  },
);
const handleLogout = async () => {
  try {
    const {setLoggedIn} = useAuthStore.getState();
    await storage.clearData(storagekey.TOKEN);
    setLoggedIn(false);
  } catch (error) {
    console.error('Error during logout:', error);
  }
};
