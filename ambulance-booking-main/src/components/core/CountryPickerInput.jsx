import React, {useEffect, useState} from 'react';
import {StyleSheet, Pressable} from 'react-native';
import CountryPicker from 'react-native-country-picker-modal';
import {colors} from '~/themes';
import {SignUpDown} from '~/assets/svgs';

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    justifyContent: 'space-between',
    borderRadius: 8,
    height: 56,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  flag: {
    marginRight: 8,
  },
});

export default function CountryPickerInput({defaultCode, handleSelect}) {
  const [countryCode, setCountryCode] = useState(defaultCode || 'TT');
  const [countryPickerVisible, setCountryPickerVisible] = useState(false);

  const onSelect = selectedCountry => {
    setCountryCode(selectedCountry.cca2);
    setCountryPickerVisible(false);
    handleSelect(selectedCountry);
  };

  useEffect(() => {
    setCountryCode(defaultCode);
  }, [defaultCode]);

  return (
    <Pressable
      style={[
        styles.container,
        {
          borderColor: colors.border,
          borderWidth: 1,
        },
      ]}
      onPress={() => setCountryPickerVisible(true)}>
      <CountryPicker
        {...{
          countryCode,
          onSelect,
        }}
        withFilter
        withCountryNameButton
        onClose={() => setCountryPickerVisible(false)}
        withAlphaFilter
        visible={countryPickerVisible}
      />
      <SignUpDown />
    </Pressable>
  );
}

// import React, {useEffect, useState} from 'react';
// import {StyleSheet, TouchableOpacity} from 'react-native';
// import CountryPicker from 'react-native-country-picker-modal';
// import {colors} from '~/themes';
// import {SignUpDown} from '~/assets/svgs';

// const styles = StyleSheet.create({
//   container: {
//     backgroundColor: colors.white,
//     justifyContent: 'space-between',
//     borderRadius: 8,
//     height: 56,
//     paddingHorizontal: 12,
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   countryPicker: {
//     flex: 1,
//   },
//   flag: {
//     marginRight: 8,
//   },
// });

// export default function CountryPickerInput({defaultCode, handleSelect}) {
//   const [countryCode, setCountryCode] = useState(defaultCode || 'TT');
//   const [countryPickerVisible, setCountryPickerVisible] = useState(false);

//   const onSelect = selectedCountry => {
//     setCountryCode(selectedCountry.cca2);

//     setCountryPickerVisible(false);
//     handleSelect(selectedCountry);
//   };

//   useEffect(() => {
//     setCountryCode(defaultCode);
//   }, [defaultCode]);
//   return (
//     <TouchableOpacity
//       style={styles.container}
//       onPress={() => setCountryPickerVisible(true)}>
//       <CountryPicker
//         {...{
//           countryCode,
//           onSelect,
//         }}
//         visible={countryPickerVisible}
//         withFilter
//         withCountryNameButton
//         withAlphaFilter
//       />

//       <SignUpDown />
//     </TouchableOpacity>
//   );
// }
