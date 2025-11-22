import React from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import useSpeechStore from "../../store/useSpeechStore";
import { ChevronRight } from "lucide-react-native"; // Optional: Add an arrow icon

export const HistoryList = () => {
  const { history, previewResult } = useSpeechStore();

  if (history.length === 0) return null;

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => previewResult(item)} // <--- CLICK HANDLER
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.date}>
          {new Date(item.date).toLocaleDateString()} •{" "}
          {new Date(item.date).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
        <View style={styles.scoreBadge}>
          <Text style={styles.scoreText}>{item.confidenceScore}/10</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statGroup}>
          <Text style={styles.stat}>⚡ {item.wpm} WPM</Text>
          <Text style={styles.stat}>🤐 {item.fillerCount} Fillers</Text>
        </View>
        {/* Visual cue that it's clickable */}
        <ChevronRight size={20} color="#555" />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recent Speeches</Text>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 20,
    width: "100%",
  },
  title: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    marginLeft: 5,
  },
  listContent: {
    paddingBottom: 40, // Extra padding at bottom
  },
  card: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: "#2563EB",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  date: {
    color: "#A0A0A0",
    fontSize: 12,
  },
  scoreBadge: {
    backgroundColor: "#333",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  scoreText: {
    color: "#4ADE80",
    fontWeight: "bold",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statGroup: {
    flexDirection: "row",
    gap: 15,
  },
  stat: {
    color: "#FFF",
    fontSize: 14,
  },
});
