import { MaterialIcons } from "@expo/vector-icons";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { RootStackParamList } from "../types/navigation";
import { REACT_NATIVE_API } from "@env";
import { getShowDates, ShowDate } from "../utils/selectDate";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { formatDate } from "../utils/format";
import axios from "axios";

type ShowtimeRouteProp = RouteProp<RootStackParamList, "SelectShowtime">;

interface DetailsMovie {
  MovieID: number;
  MovieName: string;
  Poster: string;
  AgeTag: string;
  Description: string;
  Duration: string;
  ReleaseDate: string;
}

interface Showtime {
  BranchName: string;
  Showtimes: {
    ShowtimeID: number;
    StartTime: string;
  }[];
}

type SelectSeatsNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "SelectSeats"
>;

export default function ShowtimesScreen() {
  const [detailsMovie, setDetailsMovie] = useState<DetailsMovie | null>(null);

  const [showDates, setShowDates] = useState<ShowDate[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const [showtimes, setShowtimes] = useState<Showtime[] | Showtime | null>(
    null
  );
  const [selectedShowtime, setSelectedShowtime] = useState<string | null>(null);

  const route = useRoute<ShowtimeRouteProp>();
  const { MovieID } = route.params;

  const navigation = useNavigation<SelectSeatsNavigationProp>();

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        const res = await axios.get(
          `${REACT_NATIVE_API}/movie/details-movie/${MovieID}`
        );
        setDetailsMovie(res.data.data);
      } catch (err) {
        console.error("Lấy phim thất bại:", err);
      }
    };

    fetchMovieDetails();
    setShowDates(getShowDates(8));
  }, [MovieID]);

  useEffect(() => {
    if (!selectedDate) return;

    const fetchShowtimes = async () => {
      try {
        const res = await axios.get(
          `${REACT_NATIVE_API}/showtime/get-showtimes-of-date/${MovieID}`,
          {
            params: { showdate: selectedDate }, // axios hỗ trợ query param
          }
        );
        setShowtimes(res.data.data);
      } catch (err) {
        // console.error("Lấy suất chiếu thất bại:", err);
      }
    };

    fetchShowtimes();
  }, [selectedDate, MovieID]);

  return (
    <ScrollView style={styles.container}>
      {/* Nút quay lại */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <MaterialIcons name="arrow-back" size={24} color="#212529" />
        <Text style={styles.backText}>Quay lại</Text>
      </TouchableOpacity>

      {/* Thông tin phim */}
      <View style={styles.movieInfo}>
        <Image source={{ uri: detailsMovie?.Poster }} style={styles.poster} />
        <View style={styles.ageTag}>
          <Text style={styles.ageText}>{detailsMovie?.AgeTag}</Text>
        </View>
        <View style={styles.movieText}>
          <Text style={styles.movieTitle}>{detailsMovie?.MovieName}</Text>

          <Text>
            <Text style={{ fontWeight: "bold" }}>Thời lượng: </Text>
            <Text style={styles.movieDesc}>{detailsMovie?.Duration} phút</Text>
          </Text>

          <Text>
            <Text style={{ fontWeight: "bold" }}>Ngày khởi chiếu: </Text>
            <Text style={styles.movieDesc}>
              {formatDate(detailsMovie?.ReleaseDate)}
            </Text>
          </Text>

          <Text style={styles.movieDesc}>{detailsMovie?.Description}</Text>
        </View>
      </View>

      {/* Chọn ngày chiếu */}
      <Text style={styles.title}>-- Chọn ngày chiếu --</Text>
      <View style={styles.datesContainer}>
        {showDates.map((date) => (
          <TouchableOpacity
            key={date.value}
            style={[
              styles.dateBox,
              selectedDate === date.value && styles.dateBoxSelected,
            ]}
            onPress={() => setSelectedDate(date.value)}
          >
            <Text
              style={[
                styles.dateText,
                selectedDate === date.value && styles.dateTextSelected,
              ]}
            >
              {date.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Chọn giờ chiếu */}
      {selectedDate && (
        <>
          <Text style={styles.title}>-- Chọn giờ chiếu --</Text>
          <View style={styles.datesContainer}>
            {Array.isArray(showtimes) && showtimes.length > 0 ? (
              showtimes.map((branch) => (
                <View
                  key={branch.BranchName}
                  style={{
                    marginBottom: 5,
                    borderBottomWidth: 1,
                    borderBottomColor: "#ccc",
                    paddingBottom: 5,
                    width: "100%",
                  }}
                >
                  {/* Tên chi nhánh */}
                  <Text
                    style={{
                      fontWeight: "bold",
                      fontSize: 16,
                      marginBottom: 8,
                    }}
                  >
                    | {branch.BranchName}
                  </Text>

                  {/* Danh sách giờ chiếu */}
                  <View style={[styles.datesContainer, { width: "100%" }]}>
                    {branch.Showtimes.map((st) => (
                      <TouchableOpacity
                        key={st.ShowtimeID}
                        style={[
                          styles.dateBox,
                          selectedShowtime ===
                            `${branch.BranchName}_${st.StartTime}` &&
                            styles.dateBoxSelected,
                        ]}
                        onPress={() => {
                          setSelectedShowtime(
                            `${branch.BranchName}_${st.StartTime}`
                          );
                          navigation.navigate("SelectSeats", {
                            ShowtimeID: st.ShowtimeID,
                          });
                        }}
                      >
                        <Text
                          style={[
                            styles.dateText,
                            selectedShowtime ===
                              `${branch.BranchName}_${st.StartTime}` &&
                              styles.dateTextSelected,
                          ]}
                        >
                          {st.StartTime}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              ))
            ) : (
              <Text>Chưa có suất chiếu nào</Text>
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  ageTag: {
    position: "absolute",
    top: -2,
    right: 6,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  ageText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  backText: {
    marginLeft: 5,
    fontSize: 16,
    color: "#212529",
  },
  movieInfo: {
    flexDirection: "row",
    marginBottom: 5,
    paddingVertical: 20,
    alignItems: "flex-start",
  },
  poster: {
    width: 100,
    height: 150,
    borderRadius: 8,
    marginRight: 15,
  },
  movieText: {
    flex: 1,
  },
  movieTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  movieDesc: {
    fontSize: 14,
    marginTop: 10,
    color: "#555",
  },
  datesContainer: {
    flexDirection: "row",
    flexWrap: "wrap", // cho phép xuống dòng khi không đủ chỗ
    justifyContent: "flex-start",
    gap: 10, // khoảng cách giữa các ô (RN >= 0.71), nếu RN cũ dùng margin
    marginBottom: 15,
  },
  dateBox: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 10,
  },
  dateBoxSelected: {
    backgroundColor: "#21242b",
  },
  dateText: {
    fontSize: 16,
    color: "#333",
  },
  dateTextSelected: {
    color: "#fff",
  },
});
