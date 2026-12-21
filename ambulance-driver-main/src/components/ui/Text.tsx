import {colors, typography} from '~/constants';

import {LayoutTypes, TextTypes} from '~/types/stylesheetTypes';

import React from 'react';
import {StyleProp, Text as Txt, TextProps} from 'react-native';

type TextPropsType = {
  type: string;
  color?: string;
  align?: string;
  lineHeight?: number;
  textDecorationLine?: string;
  style?: StyleProp<TextTypes>;
  children?: React.ReactNode;
} & TextProps &
  LayoutTypes;
//Text Component
const Text: React.FC<TextPropsType> = ({
  type,
  style,
  align,
  color,
  children,
  textDecorationLine,
  lineHeight,
  ...props
}) => {
  const getFont = () => {
    const ff = type.charAt(1).toUpperCase();
    switch (ff) {
      case 'P':
        return 'PublicSans';
      case 'D':
        return 'DMSans';
      case 'C':
        return 'CircularStd';
      default:
        return 'Poppins';
    }
  };
  const fontWeights = () => {
    switch (type.charAt(0).toUpperCase()) {
      case 'R':
        return typography.fontWeights(getFont()).Regular;
      case 'M':
        return typography.fontWeights(getFont()).Medium;
      case 'S':
        return typography.fontWeights(getFont()).SemiBold;
      case 'B':
        return typography.fontWeights(getFont()).Bold;
      case 'E':
        return typography.fontWeights(getFont()).ExtraBold;
      default:
        return typography.fontWeights(getFont()).Regular;
    }
  };

  const fontSize = () => {
    switch (type.slice(1)) {
      case '6':
        return typography.fontSizes.f6;
      case '8':
        return typography.fontSizes.f8;
      case '10':
        return typography.fontSizes.f10;
      case '11':
        return typography.fontSizes.f11;
      case '12':
        return typography.fontSizes.f12;
      case '13':
        return typography.fontSizes.f13;
      case '14':
        return typography.fontSizes.f14;
      case '15':
        return typography.fontSizes.f15;
      case '16':
        return typography.fontSizes.f16;
      case '18':
        return typography.fontSizes.f18;
      case '20':
        return typography.fontSizes.f20;
      case '22':
        return typography.fontSizes.f22;
      case '24':
        return typography.fontSizes.f24;
      case '26':
        return typography.fontSizes.f26;
      case '28':
        return typography.fontSizes.f28;
      case '30':
        return typography.fontSizes.f30;
      case '32':
        return typography.fontSizes.f32;
      case '34':
        return typography.fontSizes.f34;
      case '35':
        return typography.fontSizes.f35;
      case '36':
        return typography.fontSizes.f36;
      case '40':
        return typography.fontSizes.f40;
      case '46':
        return typography.fontSizes.f46;
      case '48':
        return typography.fontSizes.f48;
      case '66':
        return typography.fontSizes.f66;
      default:
        return typography.fontSizes.f14;
    }
  };

  return (
    <Txt
      style={[
        type && {...fontWeights(), ...fontSize()},
        {color: color ? color : colors.black},
        align && {textAlign: align},
        lineHeight && {lineHeight: lineHeight},
        textDecorationLine && {textDecorationLine: textDecorationLine},
        {style},
      ]}
      {...props}>
      {children}
    </Txt>
  );
};

export default React.memo(Text);
