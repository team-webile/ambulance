import {create} from 'zustand';

export const useAuthStore = create(set => ({
  loggedIn: false,
  setLoggedIn: loggedIn => set({loggedIn}),
  user: {},
  setUser: userInfo => set({user: userInfo}),
}));
