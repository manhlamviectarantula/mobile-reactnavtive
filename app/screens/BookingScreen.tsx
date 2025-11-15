import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import MovieGrid from "../components/MovieGrid";
import { REACT_NATIVE_API } from "@env";
import { useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "../types/navigation";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import axios from "axios";

interface Movie {
  MovieID: number;
  MovieName: string;
  Poster: string;
  AgeTag: string;
}

type BookingScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Booking"
>;

export default function BookingScreen() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const navigation = useNavigation<BookingScreenNavigationProp>();

  useEffect(() => {
    axios
      .get(`${REACT_NATIVE_API}/movie/get-showing-movie`)
      .then((res) => {
        setMovies(res.data.data);
      })
      .catch((err) => {
        console.error("Lấy phim thất bại:", err);
      });
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView style={{ flex: 1, backgroundColor: "#fff" }}>
        <Text style={styles.title}>-- Chọn phim --</Text>
        <MovieGrid
          movies={movies.map((movie) => ({
            MovieID: movie.MovieID,
            MovieName: movie.MovieName,
            AgeTag: movie.AgeTag,
            Poster: `${movie.Poster}`,
          }))}
          onMoviePress={(id) => {
            navigation.navigate("SelectShowtime", { MovieID: id });
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 50,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
});
