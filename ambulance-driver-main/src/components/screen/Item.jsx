import React from 'react';
import {HStack, Text} from '../ui';
import {moderateScale} from '~/utils/helpers';
import {colors} from '~/constants';

const Item = ({title, value, valueComponent}) => {
  return (
    <HStack
      alignItems="flex-start"
      gap={moderateScale(16)}
      justifyContent="space-between">
      <Text color={colors.subText} type="M16">
        {title}
      </Text>
      {value && (
        <Text align="right" flex={1} type="S16">
          {value}
        </Text>
      )}
      {valueComponent && valueComponent}
    </HStack>
  );
};

export default Item;
