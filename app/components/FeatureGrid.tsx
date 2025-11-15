import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

export default function FeatureGrid({ features }: { features: { id: string; icon: any; title: string; desc: string }[] }) {
  return (
    <View style={styles.grid}>
      {features.map((item) => (
        <View key={item.id} style={styles.box}>
          <MaterialIcons name={item.icon} size={40} color="black" />
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.desc}>{item.desc}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    padding: 20,
  },
  box: {
    width: "48%",
    backgroundColor: "#f8f8f8",
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  title: {
    fontWeight: "600",
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },
  desc: {
    fontSize: 12,
    color: "#555",
    textAlign: "center",
    marginTop: 4,
  },
});
