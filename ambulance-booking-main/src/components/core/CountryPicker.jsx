import React, {useCallback, useState} from 'react';
import {FlatList, Modal, Pressable} from 'react-native';

import {Box, HStack, Text} from './';
import {countryCodes} from '~/utils/constants/country-picker-data/countryCodes';
import isIOS, {
  moderateScale,
  statusbarHeight,
} from '~/utils/DimensionsUtils/dimensionsUtils';

import SearchField from '../ScreenComp/SearchField';
import {colors} from '~/themes';
import filter from 'lodash/filter';
const CountryPicker = ({isVisible, closeModal, onSelect}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const renderItem = useCallback(
    ({item}) => {
      const pressedItem = () => {
        onSelect(item);
        closeModal();
      };
      return (
        <Pressable onPress={pressedItem}>
          <HStack
            justifyContent="flex-start"
            gap={moderateScale(8)}
            paddingVertical={moderateScale(12)}>
            <Text>{item.flag}</Text>
            <Text flex={1}>{item.name.en}</Text>
            <Text>({item.dial_code})</Text>
          </HStack>
        </Pressable>
      );
    },
    [closeModal, onSelect],
  );
  function filterData() {
    return filter(countryCodes, country => {
      // Check if the person's name contains the search term (case-insensitive)
      return country.name.en
        .toLowerCase()
        .trim()
        .includes(searchTerm.toLowerCase().trim());
    });
  }

  const clear = () => setSearchTerm('');
  return (
    <Modal visible={isVisible} onRequestClose={closeModal}>
      <Box
        paddingHorizontal={moderateScale(25)}
        paddingTop={isIOS ? statusbarHeight : 10}
        flex={1}
        justifyContent="flex-end">
        <Pressable onPress={closeModal}>
          <Text align="right" type="B18" color={colors.blue}>
            Close
          </Text>
        </Pressable>
        <Box marginVertical={moderateScale(20)}>
          <SearchField
            backgroundColor={colors.white}
            onChangeText={setSearchTerm}
            value={searchTerm}
            clear={clear}
          />
        </Box>
        <FlatList
          data={filterData()}
          keyExtractor={(item, index) => item.code.toString()}
          renderItem={renderItem}
        />
      </Box>
    </Modal>
  );
};
export default CountryPicker;
