import React, {useState} from 'react';
import {ScrollView, View, TouchableOpacity, Text} from 'react-native';
import CountryPicker from 'react-native-country-picker-modal';
import BottomSheetModal from '../modal/BottomSheetModal';

const CountryPickerModal = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [countryCode, setCountryCode] = useState('FR');
  const [country, setCountry] = useState(null);
  const [withCountryNameButton, setWithCountryNameButton] = useState(false);
  const [withFlag, setWithFlag] = useState(true);
  const [withEmoji, setWithEmoji] = useState(true);
  const [withFilter, setWithFilter] = useState(true);
  const [withAlphaFilter, setWithAlphaFilter] = useState(false);
  const [withCallingCode, setWithCallingCode] = useState(false);
  const onSelect = country => {
    setCountryCode(country.cca2);
    setCountry(country);
  };
  const openModal = () => setModalVisible(true);
  const closeModal = () => setModalVisible(false);

  const onCountrySelect = country => {
    setSelectedCountry(country);
    closeModal();
  };

  return (
    <View>
      <TouchableOpacity onPress={openModal}>
        <Text>{selectedCountry ? selectedCountry.name : 'Select Country'}</Text>
      </TouchableOpacity>

      <BottomSheetModal
        isVisible={modalVisible}
        onClose={closeModal}
        height={300}>
        <View style={{flex: 1, justifyContent: 'flex-end'}}>
          <ScrollView
            style={{flex: 1}}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}>
            {/* <CountryPicker
              {...{
                onSelect: onCountrySelect,
                countryCode: selectedCountry ? selectedCountry.cca2 : 'US',
                withFilter: true,
                withAlphaFilter: true,
              }}
            /> */}
            <CountryPicker
              {...{
                countryCode,
                withFilter,
                withFlag,
                withCountryNameButton,
                withAlphaFilter,
                withCallingCode,
                withEmoji,
                onSelect,
              }}
              visible
            />
          </ScrollView>
        </View>
      </BottomSheetModal>
    </View>
  );
};

export default CountryPickerModal;
