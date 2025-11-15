import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Slider from "../components/Slider";
import { banners } from "../constants/banners";
import { ScrollView } from "react-native-gesture-handler";
import FeatureGrid from "../components/FeatureGrid";
import { features } from "../constants/features";
import BranchList from "../components/BranchList";

export default function HomeScreen({ navigation }: { navigation: any }) {
  // const handleMoviePress = (movieID: number) => {
  //   navigation.navigate("SelectShowtime", { movieID });
  // };
  return (
    <View style={styles.container}>
      <ScrollView style={{ flex: 1, backgroundColor: "#fff" }}>
        <Slider data={banners} />

        <Text style={styles.header}>VỀ CHÚNG TÔI</Text>
        <FeatureGrid features={features} />

        <Text style={styles.header}>CÁC CHI NHÁNH</Text>
        <BranchList />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
    marginTop: 17,
    marginBottom: 10,
  },
  viewAllButton: {
    marginBottom: 25,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  viewAllText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  header: {
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
    borderTopWidth: 3,
    borderBottomWidth: 3,
    paddingVertical: 5,
  },
});
