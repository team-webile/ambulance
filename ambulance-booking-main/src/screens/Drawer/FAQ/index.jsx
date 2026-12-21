import React, {useState} from 'react';
import {StyleSheet, TextInput} from 'react-native';
import {ArrowDown} from '~/assets/svgs';
import ScreenWrapper from '~/components/common/ScreenWrapper';
import {
  Box,
  HStack,
  Text,
  Pressable,
  Loader,
  ScrollView,
} from '~/components/core';
import {useGetMethod} from '~/services/api-hooks/useGetMethod';
import {colors} from '~/themes';
import commonStyle from '~/themes/commonStyle';
import {moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
import endpoints from '~/utils/enums/endpoints';

const Faq = () => {
  const [content, setContent] = useState({
    activeIndex: null,
    content: '',
  });
  const {isPending, data} = useGetMethod({
    endpoint: endpoints.faqs,
    key: endpoints.faqs,
  });
  return (
    <ScreenWrapper title="Help / FAQ">
      {isPending ? (
        <Loader />
      ) : (
        <ScrollView>
          <Box marginVertical={moderateScale(14)} gap={moderateScale(16)}>
            <Text type="M15" align="center">
              Do you have questions?
            </Text>
            <Text type="R12" align="center">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit
            </Text>
          </Box>
          <Box
            padding={moderateScale(12)}
            backgroundColor={colors.white}
            style={commonStyle.darkShadow}
            gap={moderateScale(8)}
            borderRadius={10}>
            {data?.data?.map((item, index) => (
              <Box key={index}>
                <Pressable
                  onPress={() =>
                    setContent(prev => ({
                      activeIndex: prev.activeIndex === index ? null : index,
                      content: item.content,
                    }))
                  }>
                  <HStack
                    paddingHorizontal={moderateScale(16)}
                    paddingVertical={moderateScale(16)}
                    borderRadius={8}
                    borderWidth={1}
                    borderColor={colors.border}
                    justifyContent="space-between">
                    <Text>{item.title}</Text>
                    <ArrowDown />
                  </HStack>
                </Pressable>
                {content.activeIndex === index && (
                  <HStack
                    marginTop={moderateScale(8)}
                    paddingHorizontal={moderateScale(16)}
                    paddingVertical={moderateScale(16)}
                    borderRadius={8}
                    borderWidth={1}
                    borderColor={colors.border}
                    backgroundColor={colors.backgroundColor}
                    justifyContent="space-between">
                    <Text type="">{content.content}</Text>
                  </HStack>
                )}
              </Box>
            ))}
          </Box>
          <Box
            borderRadius={10}
            style={commonStyle.darkShadow}
            marginTop={moderateScale(20)}
            backgroundColor={colors.white}>
            <TextInput
              numberOfLines={10}
              placeholder="Ask questions"
              multiline
              style={style.input}
            />
          </Box>
        </ScrollView>
      )}
    </ScreenWrapper>
  );
};

export default Faq;
const style = StyleSheet.create({
  input: {
    backgroundColor: colors.white,
    padding: moderateScale(25),
    height: moderateScale(160),
    borderRadius: 10,
    marginTop: moderateScale(10),
  },
});

