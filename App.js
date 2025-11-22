import React, { useEffect } from "react";
import { StyleSheet, Text, View, ActivityIndicator } from "react-native";
import useSpeechStore from "./src/store/useSpeechStore";
import { useAudioRecorder } from "./src/features/recording/hooks/useAudioRecorder";
import { useAdManager } from "./src/hooks/useAdsManager";
import mobileAds from "react-native-google-mobile-ads";

// Imports
import { PulseButton } from "./src/components/PulseButton";
import { HistoryList } from "./src/features/history/HistoryList";
import { AnalysisResult } from "./src/features/analysis/AnalysisResult";

// Initialize Google Mobile Ads
mobileAds()
  .initialize()
  .then((adapterStatuses) => {
    console.log("AdMob initialized:", adapterStatuses);
  });

export default function App() {
  const { isRecording, isAnalyzing, lastResult } = useSpeechStore();
  const { startRecording, stopRecording, isReady } = useAudioRecorder();
  const { showAd, isAdLoaded, isAdShowing } = useAdManager();

  // Local state to control when to show the result
  const [showResult, setShowResult] = React.useState(false);

  // Watch for when AI finishes (lastResult changes from null to object)
  useEffect(() => {
    const handleResultReady = async () => {
      if (lastResult && !showResult && !isAdShowing) {
        // Try to show the ad
        const adShown = await showAd();

        if (adShown) {
          // Ad is showing, result will be shown after ad closes
          // The ad's CLOSED event will trigger, and we check again
          console.log("Ad shown successfully");
        } else {
          // No ad available or failed to show, show result directly
          setShowResult(true);
        }
      } else if (!lastResult) {
        // If user closed the result manually
        setShowResult(false);
      }
    };

    handleResultReady();
  }, [lastResult, isAdLoaded, isAdShowing]);

  // When ad finishes showing, display the result
  useEffect(() => {
    if (lastResult && !isAdShowing && !showResult) {
      setShowResult(true);
    }
  }, [isAdShowing]);

  const handlePress = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <View style={styles.container}>
      {/* Show AnalysisResult only when we have data AND decided to show it */}
      {lastResult && showResult ? (
        <AnalysisResult />
      ) : (
        <>
          <View style={styles.header}>
            <Text style={styles.title}>Orator AI</Text>
            <Text style={styles.subtitle}>
              {isAnalyzing ? "Analyzing your speech..." : "Your AI Coach"}
            </Text>
          </View>

          <View style={styles.centerStage}>
            {isAnalyzing ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2563EB" />
                <Text style={styles.loadingText}>Listening & Thinking...</Text>
              </View>
            ) : (
              <PulseButton
                isRecording={isRecording}
                onPress={handlePress}
                disabled={!isReady}
              />
            )}
          </View>

          <HistoryList />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
    padding: 20,
    paddingTop: 50,
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFF",
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: "#A0A0A0",
    marginTop: 5,
  },
  centerStage: {
    alignItems: "center",
    marginBottom: 20,
    height: 150,
    justifyContent: "center",
  },
  loadingContainer: {
    alignItems: "center",
    gap: 10,
  },
  loadingText: {
    color: "#A0A0A0",
    fontSize: 14,
  },
});
