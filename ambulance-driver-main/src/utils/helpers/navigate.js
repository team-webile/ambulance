let navigationRef;

const setNavigationRef = (ref) => {
  navigationRef = ref;
};

const navigate = (routeName, params) => {
  navigationRef?.reset({
    index: 1,
    routes: [{ name: routeName }],
  });
};
const navigateRoute = async (routeName, params) => {
  await navigationRef?.navigate(routeName, { ...params });
};
const navigateStack = (d) => {
  return navigationRef;
};

export default { setNavigationRef, navigateRoute, navigate, navigateStack };
