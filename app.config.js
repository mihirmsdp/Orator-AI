export default {
  expo: {
    name: "OratorAI",
    slug: "OratorAI",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    newArchEnabled: true,
    extra: {
      geminiApiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY,
      admobAndroidAppId: process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID,
      admobIosAppId: process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID,
      admobAndroidInterstitial:
        process.env.EXPO_PUBLIC_ADMOB_ANDROID_INTERSTITIAL,
      admobIosInterstitial: process.env.EXPO_PUBLIC_ADMOB_IOS_INTERSTITIAL,
    },
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },
    ios: {
      supportsTablet: true,
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      edgeToEdgeEnabled: true,
      package: "com.mihirmsdp.OratorAI",
    },
    web: {
      favicon: "./assets/favicon.png",
    },
    plugins: [
      [
        "react-native-google-mobile-ads",
        {
          androidAppId: process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID,
          iosAppId: process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID,
        },
      ],
    ],
  },
};
