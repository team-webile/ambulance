// import {useState, useMemo, useCallback, useEffect} from 'react';
// import {useGetMethod} from '../api-hooks/useGetMethod';
// import useCartStore from '~/store/StateManager/useCartStore';
// import storage from '~/store/LocalStorage/storage';

// const useFilteredCartItem = () => {
//   const {data: user} = useGetMethod({
//     endpoint: '/user/profile',
//     key: '/user/profile',
//   });

//   const {cart} = useCartStore();
//   const [countryId, setCountryId] = useState(null);

//   useEffect(() => {
//     const fc = async () => {
//       const selectedCountry = await storage.getData('selectedCountry');
//       setCountryId(selectedCountry);
//     };
//     fc();
//   }, []);
//   const filterCartItems = useCallback(() => {
//     if (user?.data?.id) {
//       if (countryId?.[0] === 0 || countryId === null) {
//         return Object.values(cart).filter(
//           item => item.attributes?.user_id === user?.data?.id,
//         );
//       } else {
//         return Object.values(cart).filter(
//           item =>
//             item.attributes?.user_id === user?.data?.id &&
//             countryId.includes(item.attributes?.countryId),
//         );
//       }
//     }
//   }, [cart, countryId, user]);

//   const cartData = useMemo(() => filterCartItems(), [filterCartItems]);
//   const cartObj = filterCartItems()?.reduce((acc, item) => {
//     acc[item.id] = item;
//     return acc;
//   }, {});
//   const filterUnselectCountryCartItems = useCallback(() => {
//     if (user?.data?.id) {
//       const filteredItems = Object.values(cart).filter(
//         item =>
//           item.attributes?.user_id === user?.data?.id &&
//           countryId?.includes(item.attributes?.countryId),
//       );

//       // Convert the filtered array into an object with IDs
//       const filteredObject = filteredItems.reduce((acc, item) => {
//         acc[item.id] = item;
//         return acc;
//       }, {});

//       return filteredObject;
//     }
//   }, [cart, countryId, user]);
//   const unSelectCartData = useMemo(
//     () => filterUnselectCountryCartItems(),
//     [filterUnselectCountryCartItems],
//   );
//   const cartLength = cartData?.length || 0;
//   return {
//     cartData,
//     unSelectCartData,
//     userId: user?.data?.id,
//     cartLength,
//     countryId,
//     cart: cartObj,
//   };
// };

// export default useFilteredCartItem;

import {useCallback, useEffect, useMemo} from 'react';
import {create} from 'zustand';
import useCartStore from '~/store/StateManager/useCartStore';
import {useGetMethod} from '../api-hooks/useGetMethod';
import storage from '~/store/LocalStorage/storage';

// Create a Zustand store for managing selectedCountry state
const useSelectedCountryStore = create(set => ({
  countryId: null,
  setCountryId: data => set(state => ({countryId: data})),
}));

const useFilteredCartItem = () => {
  const {data: user} = useGetMethod({
    endpoint: '/user/profile',
    key: '/user/profile',
  });
  const {cart} = useCartStore();
  const {countryId, setCountryId} = useSelectedCountryStore();

  useEffect(() => {
    const fetchSelectedCountry = async () => {
      const selectedCountry = await storage.getData('selectedCountry');

      setCountryId(selectedCountry);
    };
    fetchSelectedCountry();
  }, [setCountryId]);

  const filterCartItems = useCallback(() => {
    if (user?.data?.id) {
      if (countryId?.[0] === 0 || countryId === null) {
        return Object.values(cart).filter(
          item => item.attributes?.user_id === user?.data?.id,
        );
      } else {
        return Object.values(cart).filter(
          item =>
            item.attributes?.user_id === user?.data?.id &&
            countryId?.includes(item?.attributes?.countryId),
        );
      }
    }
  }, [cart, countryId, user]);

  const cartData = useMemo(() => filterCartItems(), [filterCartItems]);

  const cartObj = filterCartItems()?.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {});

  const filterUnselectCountryCartItems = useCallback(() => {
    if (!user?.data?.id || !cart || !countryId) {
      return {}; // Return empty object if user data is missing or dependencies are not available
    }

    const filteredItems = Object.values(cart).filter(item => {
      const {attributes} = item;
      return (
        attributes?.user_id === user.data.id &&
        !countryId.includes(attributes?.countryId)
      );
    });

    const filteredObject = filteredItems.reduce((acc, item) => {
      acc[item.id] = item;
      return acc;
    }, {});

    return filteredObject;
  }, [cart, countryId, user]);

  const unSelectCartData = useMemo(
    () => filterUnselectCountryCartItems(),
    [filterUnselectCountryCartItems],
  );

  const cartLength = cartData?.length || 0;

  return {
    cartData,
    unSelectCartData,
    userId: user?.data?.id,
    cartLength,
    countryId,
    cart: cartObj,
    setCountryId,
  };
};

export default useFilteredCartItem;
