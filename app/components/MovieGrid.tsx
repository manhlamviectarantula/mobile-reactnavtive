import React from "react";
import {
  Dimensions,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

const { width } = Dimensions.get("window");
const posterWidth = (width - 40) / 2;
const posterHeight = (posterWidth / 500) * 750;

interface Movie {
  MovieID: number;
  MovieName: string;
  Poster: string;
  AgeTag: string;
}

interface MovieGridProps {
  movies: Movie[];
  onMoviePress?: (MovieID: number) => void; // khai báo prop mới
}

export default function MovieGrid({ movies, onMoviePress }: MovieGridProps) {
  return (
    <View style={styles.movieGrid}>
      {movies.map((item) => (
        <TouchableOpacity
          key={item.MovieID}
          style={{ width: posterWidth, marginBottom: 16 }}
          onPress={() => onMoviePress?.(item.MovieID)} 
        >
          <View>
            <Image
              source={{ uri: item.Poster }}
              style={{ width: "100%", height: posterHeight, borderRadius: 8 }}
            />
            <View style={styles.ageTag}>
              <Text style={styles.ageText}>{item.AgeTag}</Text>
            </View>
          </View>
          <Text style={styles.movieTitle} numberOfLines={2}>
            {item.MovieName}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  movieGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  movieTitle: { marginTop: 6, fontSize: 14, fontWeight: "500" },
  ageTag: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  ageText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
});
