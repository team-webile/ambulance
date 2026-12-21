import React, {memo} from 'react';
import {Cross, Search} from '~/assets/svgs';

import {Pressable} from 'react-native';
import {Box, Input} from '../ui';
import Loader from '../ui/Loader';

const SearchField = ({
  backgroundColor,
  value,
  onChangeText,
  clear,
  isPending,
}) => {
  return (
    <Box>
      <Input
        value={value}
        leftIcon={<Search />}
        placeholder="Search"
        bg={backgroundColor}
        rightIcon={
          isPending ? (
            <Box width={40} height={40}>
              <Loader backgroundColor={'transparent'} />
            </Box>
          ) : value?.length > 0 ? (
            <Pressable onPress={clear}>
              <Cross />
            </Pressable>
          ) : null
        }
        onChangeText={onChangeText}
        noLabel
      />
    </Box>
  );
};

export default memo(SearchField);
