import React from 'react';

import HTML from 'react-native-htmlview';
// import HTML from 'react-native-render-html';
// import {deviceWidth, moderateScale} from '~/utils/DimensionsUtils/dimensionsUtils';
// import {colors} from '~/themes';

export const HtmlView = props => {
  return (
    <HTML
      value={props.htmlContent}
      // imagesMaxWidth={deviceWidth - props.imagesMaxWidthOffset}
      // contentWidth={deviceWidth}
      // stylesheet={{
      //   body: {
      //     whiteSpace: 'normal',
      //     color: colors.darkGray,
      //     fontSize: moderateScale(14),
      //     fontFamily: 'proximanova-regular',
      //   },
      // }}
    />
  );
};
// export const HtmlView = props => {
//   return (
//     <HTML
//       source={{html: props.htmlContent}}
//       imagesMaxWidth={deviceWidth - props.imagesMaxWidthOffset}
//       contentWidth={deviceWidth}
//       tagsStyles={{
//         body: {
//           whiteSpace: 'normal',
//           color: colors.darkGray,
//           fontSize: moderateScale(14),
//           fontFamily: 'proximanova-regular',
//         },
//       }}
//     />
//   );
// };
