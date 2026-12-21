import {create} from 'zustand';

export const useWallet = create(set => ({
  wallet: {},
  setWallet: wallet => set({wallet}),
}));
