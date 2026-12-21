import React from 'react';
import {FlatList as FList} from 'react-native';
import {FlatListProps} from '~/types/stylesheetTypes/FlatlistTypes';

type FlatlistTypeProps = FlatListProps;

const Flatlist: React.FC<FlatlistTypeProps> = ({refName, ...props}) => {
  return <FList ref={refName} {...props} />;
};

export default React.memo(Flatlist);
