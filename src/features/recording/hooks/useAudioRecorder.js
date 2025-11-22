import { useEffect, useState, useRef } from "react";
import { Audio } from "expo-av";
import { Alert, Platform } from "react-native";
import useSpeechStore from "../../../store/useSpeechStore";
import { analyzeSpeech } from "../../../services/ai/gemini";

export const useAudioRecorder = () => {
  // --- Global State ---
  const {
    setRecording: setGlobalRecording,
    setAnalyzing,
    setLastResult,
  } = useSpeechStore();

  // --- Local State ---
  const [hasPermission, setHasPermission] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioModeConfigured, setAudioModeConfigured] = useState(false);
  const recordingRef = useRef(null);

  // --- Effects ---

  // 1. Sync Global State
  useEffect(() => {
    setGlobalRecording(isRecording);
  }, [isRecording]);

  // 2. Setup Audio Mode & Permissions
  useEffect(() => {
    (async () => {
      try {
        // A. Request Permissions
        const { status } = await Audio.requestPermissionsAsync();
        console.log("✓ Permission Status:", status === "granted");
        setHasPermission(status === "granted");

        if (status !== "granted") {
          Alert.alert(
            "Permission Required",
            "Microphone access is needed for speech analysis."
          );
          return;
        }

        // B. Configure Audio Mode for Recording
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
        console.log("✓ Audio Mode Configured for Recording");
        setAudioModeConfigured(true);
      } catch (error) {
        console.error("❌ Audio Setup Failed:", error);
        Alert.alert("Setup Error", "Could not configure audio recording.");
      }
    })();

    // Cleanup
    return () => {
      if (recordingRef.current) {
        recordingRef.current.stopAndUnloadAsync().catch(console.error);
      }
    };
  }, []);

  // --- Handlers ---

  const startRecording = async () => {
    try {
      // Verify prerequisites
      if (!audioModeConfigured) {
        console.warn("Audio mode not configured yet");
        Alert.alert("Not Ready", "Audio system is still initializing...");
        return;
      }

      if (!hasPermission) {
        Alert.alert("Permission Denied", "Microphone access is required.");
        return;
      }

      // Stop any existing recording
      if (recordingRef.current) {
        await recordingRef.current.stopAndUnloadAsync();
        recordingRef.current = null;
      }

      // Re-configure audio mode (iOS safeguard)
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      // Create and start new recording
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      recordingRef.current = recording;
      setIsRecording(true);
      console.log("🎤 Recording started");
    } catch (error) {
      console.error("❌ Start Recording Error:", error);
      Alert.alert(
        "Recording Error",
        "Could not start recording. Please try again."
      );
      setIsRecording(false);
    }
  };

  const stopRecording = async () => {
    if (!recordingRef.current) {
      console.warn("No active recording to stop");
      return;
    }

    try {
      console.log("⏹️ Stopping recording...");
      setIsRecording(false);

      // Stop and get URI
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      console.log("💾 Audio saved at:", uri);

      // Reset audio mode for playback
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
      });

      // Clear reference
      recordingRef.current = null;

      // Analyze the recording
      if (uri) {
        setAnalyzing(true);
        try {
          const result = await analyzeSpeech(uri);
          setLastResult(result);
          console.log("✓ Analysis complete");
        } catch (analysisError) {
          console.error("❌ Analysis Error:", analysisError);
          Alert.alert("Analysis Failed", "Could not process the audio.");
        } finally {
          setAnalyzing(false);
        }
      }
    } catch (error) {
      console.error("❌ Stop Recording Error:", error);
      Alert.alert("Error", "Could not stop recording properly.");
      setAnalyzing(false);
    }
  };

  return {
    startRecording,
    stopRecording,
    isRecording,
    hasPermission,
    isReady: audioModeConfigured && hasPermission,
  };
};
