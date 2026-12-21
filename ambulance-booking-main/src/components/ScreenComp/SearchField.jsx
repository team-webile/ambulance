import React, {memo} from 'react';
import {Box, Input, Loader} from '../core';
import {CrossBlack, Search} from '~/assets/svgs';
import {colors} from '~/themes';
import {Pressable} from 'react-native';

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
        rightIcon={
          isPending ? (
            <Box width={40} height={40}>
              <Loader backgroundColor={'transparent'} />
            </Box>
          ) : (
            <Pressable onPress={clear}>
              <CrossBlack />
            </Pressable>
          )
        }
        bg={backgroundColor || colors.border}
        paddingVertical={6}
        onChangeText={onChangeText}
        borderColor="white"
      />
    </Box>
  );
};

export default memo(SearchField);
