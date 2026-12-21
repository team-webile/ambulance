import Axios from 'axios';

import storage from '~/store/LocalStorage/storage';
// import {navigate} from '~/utils/helpers/navigate';

export const axios = Axios.create({
  // baseURL: 'https://tikkets.com/api',
  //baseURL: 'http://manage.kurierapp.com/api/',
  baseURL: 'https://panel.aamlgroup.com/api/',
  timeout: 30000,
});

axios.interceptors.request.use(async config => {
  const token = await storage.getData('token');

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
      error.response?.data?.message === 'Unauthenticated.'
      // ||
      // error.response?.data?.message === 'Unauthorized'
    ) {
      await storage.clearData('token');
      // navigate(MAIN_STACK);
      return Promise.reject(error);
    }

    return Promise.reject(error);
  },
);
