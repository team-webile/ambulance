import {Dimensions, Platform, StatusBar} from 'react-native';

//Device dimensions
const {width: viewportWidth, height: viewportHeight} = Dimensions.get('window');
const width = viewportWidth;
const height = viewportHeight;

let sampleHeight = 812;
let sampleWidth = 375;

const scale = viewportWidth / 430;

//Device type check
const isIOS = Platform.OS === 'ios';

const isAndroid = Platform.OS === 'android';
const isTablet = viewportHeight / viewportWidth < 1.6;
const statusbarHeight = isIOS ? 60 : StatusBar.currentHeight;
// const statusbarHeight = isIOS ? 60 : 0;

const checkPlatform = () => {
  if (Platform.OS === 'android') {
    return 'android';
  } else {
    return 'ios';
  }
};

//Responsive height and width function
function wp(percentage) {
  const value = (percentage * viewportWidth) / 100;
  return Math.round(value);
}
function hp(percentage) {
  const value = (percentage * viewportHeight) / 100;
  return Math.round(value);
}

//Get Width of Screen
function getWidth(value) {
  return (value / sampleWidth) * deviceWidth;
}

//Get Height of Screen
function getHeight(value) {
  return (value / sampleHeight) * deviceHeight;
}

//Responsive size function
function moderateScale(size = 0) {
  return Math.round(size * scale);
}

// Function to generate the widthRatio object
const scaledWidthPixel = input => {
  return moderateScale(input);
};

const scaledHeightPixel = input => {
  return getHeight(input);
};

export {
  width,
  height,
  isAndroid,
  isIOS,
  isTablet,
  moderateScale,
  checkPlatform,
  statusbarHeight,
};
