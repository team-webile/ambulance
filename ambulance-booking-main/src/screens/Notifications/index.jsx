import React, {useState} from 'react';
import {FlatList, RefreshControl, TouchableOpacity} from 'react-native';
import EmptyScreen from '~/components/ScreenComp/EmptyScreen';

import ScreenWrapper from '~/components/common/ScreenWrapper';
import {
  Box,
  HStack,
  Text,
  Pressable,
  ScrollView,
  Image,
  Loader,
} from '~/components/core';
import {useGetMethod} from '~/services/api-hooks/useGetMethod';
import {useOnScrollMethod} from '~/services/api-hooks/useOnScrollMethod';
import {colors} from '~/themes';
import commonStyle from '~/themes/commonStyle';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import endpoints from '~/utils/enums/endpoints';

const Notifications = () => {
  const [activeTab, setActiveTab] = useState(0);

  const {
    data,
    isPending,
    // fetchNextPage,
    // isRefetching,
    // refetch,
    // hasNextPage,
    // isFetchingNextPage,
  } = useGetMethod({
    endpoint: endpoints.notificationList,
    key: endpoints.notificationList,
  });
  // const {
  //   data,
  //   isPending,
  //   fetchNextPage,
  //   isRefetching,
  //   refetch,
  //   hasNextPage,
  //   isFetchingNextPage,
  // } = useOnScrollMethod({
  //   endpoint: endpoints.notificationList,
  //   key: endpoints.notificationList,
  // });
  // const listArray = data?.pages?.flatMap(item => item?.data?.data);
  const handlePress = d => {
    setActiveTab(d);
  };

  return (
    <ScreenWrapper title="Notifications">
      <TabSection activeTab={activeTab} onPress={handlePress} />
      <Box
        marginTop={moderateScale(10)}
        paddingVertical={moderateScale(10)}
        paddingHorizontal={moderateScale(14)}
        backgroundColor={colors.white}
        style={commonStyle.shadow}
        showsVerticalScrollIndicator={false}
        marginBottom={moderateScale(25)}
        flexGrow={1}>
        {/* <Box borderBottomWidth={1} borderBottomColor={colors.border}>
          <HStack
            alignItems="flex-start"
            paddingVertical={moderateScale(12)}
            justifyContent="flex-start"
            gap={moderateScale(12)}>
            <Image
              width={moderateScale(25)}
              height={moderateScale(25)}
              backgroundColor={colors.border}
              borderRadius={100}
            />
            <Box flex={1} gap={moderateScale(6)}>
              <Text type="M14">
                Hi, your prescription is ready for pick-up.
              </Text>
              <HStack justifyContent="flex-start" gap={moderateScale(12)}>
                <Pressable
                  borderRadius={5}
                  paddingVertical={moderateScale(8)}
                  paddingHorizontal={moderateScale(12)}
                  backgroundColor={colors.primary}>
                  <Text type="M10" color={colors.white}>
                    Approve
                  </Text>
                </Pressable>
                <Pressable
                  borderWidth={1}
                  borderColor={colors.border}
                  borderRadius={5}
                  paddingVertical={moderateScale(8)}
                  paddingHorizontal={moderateScale(12)}
                  backgroundColor={colors.white}>
                  <Text type="M10">Decline</Text>
                </Pressable>
              </HStack>
              <Text type="R10" color={colors.darkGray}>
                Today at 9:42 AM
              </Text>
            </Box>
          </HStack>
        </Box> */}
        <FlatList
          data={data?.notification_data}
          showsVerticalScrollIndicator={false}
          // refreshControl={
          //   <RefreshControl
          //     refreshing={isRefetching}
          //     onRefresh={refetch}
          //     colors={[colors.primary]}
          //   />
          // }
          // onEndReachedThreshold={0.5}
          // onEndReached={() => {
          //   if (hasNextPage) {
          //     fetchNextPage();
          //   }
          // }}
          renderItem={({item}) => (
            <>
              {/* <NotiHeaderSection title={'NEW'} /> */}
              <TouchableOpacity onPress={() => null}>
                <ListItem {...item} />
              </TouchableOpacity>
            </>
          )}
          // ListFooterComponent={
          //   <Box marginTop={moderateScale(20)} paddingBottom={40}>
          //     {isFetchingNextPage && <Loader />}
          //   </Box>
          // }
          ListEmptyComponent={
            <Box marginTop={'50%'}>
              <EmptyScreen />
            </Box>
          }
        />

        <Box height={100} />
      </Box>
    </ScreenWrapper>
  );
};

export default Notifications;

const TabSection = ({activeTab, onPress}) => {
  return (
    <HStack justifyContent="space-between" flexWrap="wrap">
      <Pressable
        onPress={() => onPress(0)}
        paddingBottom={moderateScale(10)}
        borderBottomWidth={2}
        borderBottomColor={
          activeTab === 0 ? colors.primary : colors.backgroundColor
        }
        flex={1}
        justifyContent="center"
        alignItems="center">
        <Text
          type="B14"
          color={activeTab === 0 ? colors.primary : colors.black}>
          All
        </Text>
      </Pressable>
      <Pressable
        onPress={() => onPress(1)}
        flex={1}
        justifyContent="center"
        alignItems="center"
        paddingBottom={moderateScale(10)}
        borderBottomWidth={2}
        borderBottomColor={
          activeTab === 1 ? colors.primary : colors.backgroundColor
        }>
        <Text
          type="B14"
          color={activeTab === 1 ? colors.primary : colors.black}>
          Unread
        </Text>
      </Pressable>
      <Pressable
        onPress={() => onPress(2)}
        flex={1}
        justifyContent="center"
        alignItems="center"
        paddingBottom={moderateScale(10)}
        borderBottomWidth={2}
        borderBottomColor={
          activeTab === 2 ? colors.primary : colors.backgroundColor
        }>
        <Text
          type="B14"
          color={activeTab === 2 ? colors.primary : colors.black}>
          Read
        </Text>
      </Pressable>
    </HStack>
  );
};
const ListItem = () => {
  return (
    <Box borderBottomWidth={1} borderBottomColor={colors.border}>
      <HStack
        alignItems="flex-start"
        paddingVertical={moderateScale(12)}
        justifyContent="flex-start"
        gap={moderateScale(12)}>
        <Image
          width={moderateScale(25)}
          height={moderateScale(25)}
          backgroundColor={colors.border}
          borderRadius={100}
        />
        <Box flex={1} gap={moderateScale(6)}>
          <Text type="M14">New Account created</Text>

          <Text type="R10" color={colors.darkGray}>
            Today at 9:42 AM
          </Text>
        </Box>
      </HStack>
    </Box>
  );
};
