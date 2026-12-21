import React from 'react';
import {Empty} from '~/assets/svgs';
import {Box, Text} from '../ui';
import {moderateScale} from '~/utils/helpers';

const EmptyComponent = ({title, subTitle, marginTop = 0}) => {
  return (
    <Box
      marginTop={marginTop}
      justifyContent="center"
      alignItems="center"
      gap={moderateScale(24)}>
      <Empty />
      <Text align="center" type="B24">
        {title ?? 'Ingen oppgaver'}
      </Text>
      <Text align="center" type="R18">
        {subTitle ?? 'Opprett en oppgave'}
      </Text>
    </Box>
  );
};

export default React.memo(EmptyComponent);
