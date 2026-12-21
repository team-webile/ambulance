import {useRef} from 'react';
import {Keyboard, findNodeHandle} from 'react-native';
import {scrollToInput} from '~/components/common/KeyboardAvoidWrapper';
import {validateProperty} from '~/utils/helpers';

export const useFormHandler = () => {
  const scrollRef = useRef();
  const inputRefs = useRef([]);
  const handleFocus = index => {
    const nodeHandle = findNodeHandle(inputRefs.current[index]);
    scrollToInput(nodeHandle, scrollRef);
  };
  const handleDone = index => {
    if (validateProperty.isNull(index)) {
      return Keyboard.dismiss();
    }
    return inputRefs.current[index + 1]?.focus();
  };
  return {handleDone, handleFocus, scrollRef, inputRefs};
};
