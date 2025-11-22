import { useEffect, useState } from "react";
import { Platform } from "react-native";
import {
  InterstitialAd,
  AdEventType,
  TestIds,
} from "react-native-google-mobile-ads";
import Constants from 'expo-constants';

// Get Ad Unit IDs from expo constants
const ANDROID_AD_UNIT_ID = Constants.expoConfig?.extra?.admobAndroidInterstitial;
const IOS_AD_UNIT_ID = Constants.expoConfig?.extra?.admobIosInterstitial;


const adUnitId = __DEV__
  ? TestIds.INTERSTITIAL
  : Platform.OS === "android"
  ? ANDROID_AD_UNIT_ID
  : IOS_AD_UNIT_ID;

const interstitial = InterstitialAd.createForAdRequest(adUnitId, {
  requestNonPersonalizedAdsOnly: false,
});

export const useAdManager = () => {
  const [isAdLoaded, setIsAdLoaded] = useState(false);
  const [isAdShowing, setIsAdShowing] = useState(false);

  useEffect(() => {
    // Load the ad when component mounts
    const loadAd = () => {
      const unsubscribeLoaded = interstitial.addAdEventListener(
        AdEventType.LOADED,
        () => {
          setIsAdLoaded(true);
          console.log("Interstitial ad loaded");
        }
      );

      const unsubscribeClosed = interstitial.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          setIsAdShowing(false);
          setIsAdLoaded(false);
          // Preload the next ad
          interstitial.load();
          console.log("Interstitial ad closed");
        }
      );

      const unsubscribeError = interstitial.addAdEventListener(
        AdEventType.ERROR,
        (error) => {
          setIsAdLoaded(false);
          setIsAdShowing(false);
          console.error("Interstitial ad error:", error);
        }
      );

      // Start loading the ad
      interstitial.load();

      return () => {
        unsubscribeLoaded();
        unsubscribeClosed();
        unsubscribeError();
      };
    };

    const unsubscribe = loadAd();
    return unsubscribe;
  }, []);

  const showAd = async () => {
    if (isAdLoaded && !isAdShowing) {
      setIsAdShowing(true);
      try {
        await interstitial.show();
        return true;
      } catch (error) {
        console.error("Failed to show ad:", error);
        setIsAdShowing(false);
        return false;
      }
    }
    return false;
  };

  return {
    showAd,
    isAdLoaded,
    isAdShowing,
  };
};
