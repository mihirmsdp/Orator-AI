import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { X, Trash2 } from "lucide-react-native"; // Import Trash Icon
import useSpeechStore from "../../store/useSpeechStore";

export const AnalysisResult = () => {
  // Get actions from store
  const { lastResult, closeResult, deleteSpeech } = useSpeechStore();

  if (!lastResult) return null;

  // Format date nicely
  const formattedDate = lastResult.date
    ? new Date(lastResult.date).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Just Now";

  // ✅ Logic to confirm and delete
  const handleDeletePress = () => {
    Alert.alert("Delete Speech?", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteSpeech(lastResult.id), // Call store action
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerTextContainer}>
          <Text style={styles.title}>Analysis Report</Text>
          <Text style={styles.dateSubtitle}>{formattedDate}</Text>
        </View>

        <View style={styles.actionButtons}>
          {/* ✅ DELETE BUTTON */}
          <TouchableOpacity
            onPress={handleDeletePress}
            style={[styles.iconBtn, styles.deleteBtn]}
          >
            <Trash2 size={22} color="#EF4444" />
          </TouchableOpacity>

          {/* CLOSE BUTTON */}
          <TouchableOpacity
            onPress={closeResult}
            style={[styles.iconBtn, styles.closeBtn]}
          >
            <X size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* The 3 Metrics Grid */}
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <Text
              style={[
                styles.metricVal,
                { color: getScoreColor(lastResult.confidenceScore) },
              ]}
            >
              {lastResult.confidenceScore}/10
            </Text>
            <Text style={styles.metricLabel}>Confidence</Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={[styles.metricVal, { color: "#F87171" }]}>
              {lastResult.fillerCount}
            </Text>
            <Text style={styles.metricLabel}>Fillers</Text>
          </View>

          <View style={styles.metricCard}>
            <Text style={[styles.metricVal, { color: "#60A5FA" }]}>
              {lastResult.wpm}
            </Text>
            <Text style={styles.metricLabel}>WPM</Text>
          </View>
        </View>

        {/* Coach's Feedback Section */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>{"Coach's Feedback"}</Text>
          <View style={styles.feedbackList}>
            {lastResult.feedback?.map((tip, index) => (
              <View key={index} style={styles.tipRow}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Transcript Section */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Transcript</Text>
          <View style={styles.transcriptBox}>
            <Text style={styles.transcriptText}>
              &quot;{lastResult.transcription}&quot;
            </Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

// Helper for colors
const getScoreColor = (score) => {
  if (score >= 8) return "#4ADE80";
  if (score >= 5) return "#FACC15";
  return "#EF4444";
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1E1E1E",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    marginTop: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  headerTextContainer: {
    flex: 1,
  },
  title: {
    color: "#FFF",
    fontSize: 22,
    fontWeight: "bold",
  },
  dateSubtitle: {
    color: "#A0A0A0",
    fontSize: 13,
    marginTop: 4,
  },
  // Action Buttons Styling
  actionButtons: {
    flexDirection: "row",
    gap: 10,
  },
  iconBtn: {
    padding: 8,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  closeBtn: {
    backgroundColor: "#333",
  },
  deleteBtn: {
    backgroundColor: "rgba(239, 68, 68, 0.15)", // Subtle red background
  },
  scrollContent: {
    flex: 1,
  },
  // Metrics
  metricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  metricCard: {
    alignItems: "center",
    backgroundColor: "#2A2A2A",
    paddingVertical: 15,
    paddingHorizontal: 5,
    borderRadius: 16,
    width: "31%",
  },
  metricVal: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 5,
  },
  metricLabel: {
    color: "#A0A0A0",
    fontSize: 11,
    fontWeight: "600",
  },
  // Sections
  section: {
    marginBottom: 25,
  },
  sectionHeader: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#2563EB",
    paddingLeft: 10,
  },
  // Feedback
  feedbackList: {
    backgroundColor: "#252525",
    borderRadius: 12,
    padding: 15,
  },
  tipRow: {
    flexDirection: "row",
    marginBottom: 10,
  },
  bullet: {
    color: "#2563EB",
    fontSize: 20,
    marginRight: 10,
    lineHeight: 22,
  },
  tipText: {
    color: "#E0E0E0",
    fontSize: 15,
    lineHeight: 22,
    flex: 1,
  },
  // Transcript
  transcriptBox: {
    backgroundColor: "#121212",
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333",
  },
  transcriptText: {
    color: "#9CA3AF",
    fontStyle: "italic",
    lineHeight: 22,
    fontSize: 15,
  },
});
