import {
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  TouchableWithoutFeedback,
} from 'react-native';
import React, {useEffect} from 'react';

import {isIOS} from '~/utils/helpers';
import {colors, flex as styles} from '~/constants';
export const scrollToInput = (nodeHandle, scrollRef) => {
  if (nodeHandle) {
    const scrollResponder = scrollRef?.current?.getScrollResponder();
    if (scrollResponder) {
      setTimeout(() => {
        scrollResponder.scrollResponderScrollNativeHandleToKeyboard(
          nodeHandle,
          270,
          true,
        );
      }, 100);
    }
  }
};

const KeyboardAvoidWrapper = ({
  scrollRef,
  Header,
  Footer,
  children,
  refreshControl,
  backgroundColor,
}) => {
  //   const scrollRef = useRef();

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        // Optionally handle keyboard show event
      },
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        // Optionally handle keyboard hide event
      },
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);
  return (
    <KeyboardAvoidingView
      style={[styles.flex, {backgroundColor: backgroundColor ?? colors.white}]}
      behavior={isIOS ? 'padding' : 'height'}>
      {Header}
      <TouchableWithoutFeedback style={styles.flex} onPress={Keyboard.dismiss}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={styles.flexGrow1}
          refreshControl={refreshControl}
          ref={scrollRef}>
          {children}
        </ScrollView>
      </TouchableWithoutFeedback>
      {Footer}
    </KeyboardAvoidingView>
  );
};

export default KeyboardAvoidWrapper;
