import isIOS from '~/utils/DimensionsUtils/dimensionsUtils';

export const screenOptions = {
  headerShown: false,
  gestureEnabled: true, // Enable gestures for the entire stack
  animation: isIOS ? 'default' : 'none',
  // animation: 'slide_from_right',
  // freezeOnBlur: true,
  // presentation: 'card',
};
