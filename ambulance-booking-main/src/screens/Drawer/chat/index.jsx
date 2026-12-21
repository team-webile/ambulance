import React from 'react';
import {ScrollView} from 'react-native';
import {Mic} from '~/assets/svgs';
import {KeyBoardAvoidWrapper} from '~/components/common/KeyBoardAvoidWrapper';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {Box, HStack, Image, Input, Text} from '~/components/core';
import {colors, styles} from '~/themes';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';

const Chat = () => {
  return (
    <ScreenWrapper title="Customer Support">
      <KeyBoardAvoidWrapper contentContainerStyle={styles.flex}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {messages.map((item, index) => (
            <Chats key={index} {...item} />
          ))}
          <Box height={100} />
        </ScrollView>
        <HStack
          gap={moderateScale(18)}
          justifyContent="space-between"
          marginBottom={moderateScale(40)}
          alignItems="center">
          <Box flex={1} borderRadius={5}>
            <Input
              placeholder="Type Something..."
              borderRadius={16}
              rightIcon={<Mic />}
              fontSize={moderateScale(16)}
              color={colors.darkGray}
              bg={colors.chatReceive}
            />
          </Box>
          {/* <Pressable onPress={() => navigation.navigate(INVITE_FRIENDS)}>
            <RoundedPlus />
          </Pressable> */}
        </HStack>
      </KeyBoardAvoidWrapper>
    </ScreenWrapper>
  );
};

export default Chat;

const Chats = ({receiver, image, time, message}) => {
  return (
    <Box
      marginBottom={moderateScale(24)}
      width={'80%'}
      alignSelf={receiver ? 'flex-start' : 'flex-end'}
      alignItems={receiver ? 'flex-start' : 'flex-end'}>
      <HStack
        justifyContent="flex-start"
        alignItems="flex-start"
        gap={moderateScale(16)}>
        {receiver && (
          <Image
            marginTop={moderateScale(4)}
            width={moderateScale(32)}
            height={moderateScale(32)}
            backgroundColor={colors.border}
            borderRadius={100}
            source={{uri: ''}}
          />
        )}
        <Box>
          <Box marginBottom={moderateScale(8)} marginTop={moderateScale(5)}>
            <Text type="R12" color={colors.darkGray}>
              20:10pm
            </Text>
          </Box>
          <Box
            position="relative"
            paddingVertical={moderateScale(12)}
            paddingHorizontal={moderateScale(12)}
            backgroundColor={receiver ? colors.chatReceive : colors.primary}
            borderRadius={10}>
            <Text type="R14" color={receiver ? colors.black : colors.white}>
              {message}
            </Text>
          </Box>
        </Box>
      </HStack>
    </Box>
  );
};
const messages = [
  {
    receiver: true,
    message:
      'Hey John, I am looking for the some assistance. How do you subscribe? 🤔',
    time: '20:01 pm',
  },
  {
    receiver: false,
    message:
      'Hi. Sure thing. Choose Subscribe from your menu items and follow the sign up process.',
    time: '4:02 PM',
  },
  {
    receiver: true,
    message: 'Thanks! Sounds easy. 😃',
    // image: true,
    time: '20:01 pm',
  },
];
