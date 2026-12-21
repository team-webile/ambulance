import {PROFILE, SETTINGS, SPLASH} from '~/common/routeName';

let navigationRef;

export const setNavigationRef = ref => {
  navigationRef = ref;
};

export const navigate = (routeName, params) => {
  navigationRef?.reset({
    index: 1,
    routes: [{name: routeName}],
  });
};
export const navigateStack = d => {
  return navigationRef;
};
