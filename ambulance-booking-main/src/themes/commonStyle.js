import {StyleSheet} from 'react-native';

import {colors} from './colors';
import flex from './flex';
import margin from './margin';
import {
  getHeight,
  moderateScale,
} from '~/utils/DimensionsUtils/dimensionsUtils';

export default StyleSheet.create({
  mainContainer: {
    backgroundColor: colors.backgroundColor,
    ...flex.flex,
  },
  innerContainer: {
    paddingHorizontal: moderateScale(20),
    ...margin.mt20,
  },
  generalTitleText: {
    fontSize: moderateScale(24),
  },
  underLineText: {
    textDecorationLine: 'underline',
  },
  horizontalLine: {
    height: getHeight(10),
    width: '100%',
  },
  shadowStyle: {
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 5,
  },
  btnShadowStyle: {
    shadowColor: colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowRadius: 10,
    shadowOpacity: 0.4,
  },
  capitalizeTextStyle: {
    textTransform: 'capitalize',
  },
  actionSheetIndicator: {
    width: moderateScale(60),
    ...margin.mt10,
  },
  shadowBox: {
    // For iOS
    shadowColor: 'rgba(145, 158, 171, 0.12)',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,

    // For Android
    elevation: 4,
  },
  darkShadow: {
    shadowColor: 'rgba(96, 100, 112, 0.50)',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,

    elevation: 8,
  },
  shadow: {
    // Android
    elevation: 3,

    // iOS
    shadowColor: 'rgba(145, 158, 171, 0.12)',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 1,
    shadowRadius: 24,

    // Additional shadow for both platforms
    borderWidth: 0, // To avoid unwanted border
  },

  // Optional: Additional shadow for both platforms
  extraShadow: {
    // Android
    elevation: 1,

    // iOS
    shadowColor: 'rgba(145, 158, 171, 0.20)',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 2,

    // Additional shadow for both platforms
    borderWidth: 0, // To avoid unwanted border
  },
  gradientStyle: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    paddingLeft: moderateScale(12),
  },
  textShadow: {
    textShadowOffset: {width: 0, height: 4},
    textShadowRadius: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.25)',
  },
  homeText: {
    fontFamily: 'Rift-Bold',
    fontSize: moderateScale(18),
    textShadowOffset: {width: 0, height: 4},
    textShadowRadius: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.25)',
    color: colors.white,
  },
  categoryText: {
    fontFamily: 'Rift-Bold',
    fontSize: moderateScale(28),
    textShadowOffset: {width: 0, height: 4},
    textShadowRadius: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.25)',
    color: colors.white,
  },
  countryShadow: {
    borderRadius: 3, // Border radius in pixels
    shadowColor: 'rgba(145, 158, 171, 0.24)',
    shadowOffset: {
      width: -20,
      height: 20,
    },
    shadowOpacity: 0.24,
    shadowRadius: 40, // Shadow blur radius
    elevation: 2,
  },
});
