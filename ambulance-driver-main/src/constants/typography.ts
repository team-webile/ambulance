import { moderateScale } from "../utils/helpers";

// App Font-Family:
const fontWeights = (ff: string) => {
  return {
    Regular: {
      fontFamily: ff + "-Regular",
      fontWeight: 400,
    },
    Medium: {
      fontFamily: ff + "-Medium",
      fontWeight: 500,
    },
    SemiBold: {
      fontFamily: ff + "-SemiBold",
      fontWeight: 600,
    },
    Bold: {
      fontFamily: ff + "-Bold",
      fontWeight: 700,
    },
    ExtraBold: {
      fontFamily: ff + "-ExtraBold",
      fontWeight: 800,
    },
  };
};

// App font sizes:
const fontSizes = {
  f6: {
    fontSize: moderateScale(6),
  },
  f7: {
    fontSize: moderateScale(6),
  },
  f8: {
    fontSize: moderateScale(8),
  },
  f9: {
    fontSize: moderateScale(8),
  },
  f10: {
    fontSize: moderateScale(10),
  },
  f11: {
    fontSize: moderateScale(11),
  },
  f12: {
    fontSize: moderateScale(12),
  },
  f13: {
    fontSize: moderateScale(13),
  },
  f14: {
    fontSize: moderateScale(14),
  },
  f15: {
    fontSize: moderateScale(15),
  },
  f16: {
    fontSize: moderateScale(16),
  },
  f18: {
    fontSize: moderateScale(18),
  },
  f20: {
    fontSize: moderateScale(20),
  },
  f22: {
    fontSize: moderateScale(22),
  },
  f24: {
    fontSize: moderateScale(24),
  },
  f26: {
    fontSize: moderateScale(26),
  },
  f28: {
    fontSize: moderateScale(28),
  },
  f30: {
    fontSize: moderateScale(30),
  },
  f32: {
    fontSize: moderateScale(32),
  },
  f34: {
    fontSize: moderateScale(34),
  },
  f35: {
    fontSize: moderateScale(35),
  },
  f36: {
    fontSize: moderateScale(36),
  },
  f40: {
    fontSize: moderateScale(40),
  },
  f46: {
    fontSize: moderateScale(46),
  },
  f48: {
    fontSize: moderateScale(48),
  },
  f66: {
    fontSize: moderateScale(66),
  },
};

const typography = { fontWeights, fontSizes };

export default typography;
