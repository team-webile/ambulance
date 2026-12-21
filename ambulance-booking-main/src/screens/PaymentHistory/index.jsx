import moment from 'moment';
import React from 'react';
import {FlatList, RefreshControl, TouchableOpacity} from 'react-native';
import {
  Clock,
  ClockOutline,
  TransactionIn,
  TransactionOut,
} from '~/assets/svgs';
import EmptyScreen from '~/components/ScreenComp/EmptyScreen';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {Box, HStack, Loader, Text} from '~/components/core';
import {useGetMethod} from '~/services/api-hooks/useGetMethod';
import {useOnScrollMethod} from '~/services/api-hooks/useOnScrollMethod';
import {colors} from '~/themes';
import commonStyle from '~/themes/commonStyle';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import endpoints from '~/utils/enums/endpoints';

const PaymentHistory = () => {
  const {
    data,
    isPending,
    fetchNextPage,
    isRefetching,
    refetch,
    hasNextPage,
    isFetchingNextPage,
  } = useGetMethod({
    endpoint: endpoints.myPayments,
    key: endpoints.myPayments,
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
  //   endpoint: endpoints.myPayments,
  //   key: endpoints.myPayments,
  // });
  // const listArray = data?.pages?.flatMap(item => item?.data?.data);

  return (
    <ScreenWrapper title="Payment History">
      {isPending ? (
        <Loader />
      ) : (
        <Box gap={moderateScale(15)}>
          <FlatList
            data={data?.data}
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
                  <Item {...item} />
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
        </Box>
      )}
    </ScreenWrapper>
  );
};

export default PaymentHistory;
// const TransactionItem = () => {
//   return (
//     <Box gap={moderateScale(15)}>
//       <Text type="S12" color={colors.darkGray} align="center">
//         Today
//       </Text>
//       <Item />
//       <Item />
//       <Text type="S12" color={colors.darkGray} align="center">
//         06.05.2024
//       </Text>
//       <Item trnxIn={true} />
//       <Item />
//       <Item />
//     </Box>
//   );
// };
const Item = ({trnxIn, total_amount, created_at, rider_name}) => {
  return (
    <HStack
      justifyContent="space-between"
      padding={moderateScale(20)}
      backgroundColor={colors.white}
      style={commonStyle.shadow}
      borderRadius={10}>
      <HStack gap={moderateScale(16)}>
        {trnxIn ? <TransactionIn /> : <TransactionOut />}
        <Box gap={moderateScale(12)}>
          <Text type="M15">{rider_name}</Text>
          <HStack gap={4} justifyContent="flex-start">
            <ClockOutline />
            <Text type="R12" color={colors.darkGray}>
              {moment(created_at).format('DD MMM')}
            </Text>
          </HStack>
        </Box>
      </HStack>
      <Box alignItems="flex-end" gap={moderateScale(12)}>
        <Text type="M15" color={trnxIn ? colors.green : colors.black}>
          ${total_amount.toFixed(2)}
        </Text>
        <Text type="R12" color={colors.darkGray}>
          {moment(created_at).format('HH:MM A')}
        </Text>
      </Box>
    </HStack>
  );
};
