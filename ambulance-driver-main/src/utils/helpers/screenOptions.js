import {isIOS} from './pixelDimension';

export const screenOptions = {
  headerShown: false,
  gestureEnabled: true, // Enable gestures for the entire stack
  animation: isIOS ? 'default' : 'default',
  // animation: 'slide_from_right',
  // freezeOnBlur: true,
  // presentation: 'card',
};
