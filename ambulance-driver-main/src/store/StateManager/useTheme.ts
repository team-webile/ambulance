import { colors } from '~/constants';
import {create} from 'zustand';
interface color  {
        [key:string]: string
    }
interface ThemeState {
    color: color,
    setTheme:(key: color) => void

}
export const useTheme = create<ThemeState>(set => ({
  color: colors.light,
  setTheme: (color: color) => set({color}),

}));
