import { REACT_NATIVE_API } from "@env";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";

interface Branch {
  BranchID: number;
  BranchName: string;
  ImageURL: string;
  Address: string;
}

export default function BranchList() {
  const [branches, setBranches] = useState<Branch[]>([]);

  useEffect(() => {
  const fetchBranches = async () => {
    try {
      const res = await axios.get(`${REACT_NATIVE_API}/branch/get-all-branch`);
      setBranches(res.data.data);
    } catch (err) {
      console.error("Error fetching branches:", err);
    }
  };
  fetchBranches();
}, []);

  return (
    <View style={styles.container}>
      {branches.map((branch) => (
        <TouchableOpacity key={branch.BranchID} style={styles.card}>
          <Image source={{ uri: `${branch.ImageURL}` }} style={styles.image} />
          <View style={styles.info}>
            <Text style={styles.name}>{branch.BranchName}</Text>
            <Text style={styles.address}>{branch.Address}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#f8f8f8",
    marginBottom: 12,
    borderRadius: 8,
    overflow: "hidden",
    elevation: 2,
  },
  image: {
    width: 100,
    height: 80,
  },
  info: {
    flex: 1,
    padding: 10,
    justifyContent: "center",
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    color: "#555",
  },
});
