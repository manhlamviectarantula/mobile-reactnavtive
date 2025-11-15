import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import axios from "axios";
import { useRoute, useNavigation } from "@react-navigation/native";
import { useDispatch } from "react-redux";
import { formatDate } from "../utils/format";
import { REACT_NATIVE_API } from "@env";
import { ReactNativeZoomableView } from "@openspacelabs/react-native-zoomable-view";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types/navigation";
import {
  addSeat,
  addShowtimeInfoDisplay,
  addShowtimeInfoOrder,
  resetOrderFoods,
} from "../redux/orderSlice";
import Toast from "react-native-toast-message";

type SelectFoodsNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "SelectFoods"
>;

const SelectSeatScreen = () => {
  const [seatingData, setSeatingData] = useState<any>(null);
  const [showtimeInfo, setShowtimeInfo] = useState<any>(null);
  const [selectedSeats, setSelectedSeats] = useState<any[]>([]);
  const [contentSize, setContentSize] = useState({ width: 0, height: 0 });

  const route = useRoute();
  const { ShowtimeID }: any = route.params;
  // const navigation = useNavigation();
  const dispatch = useDispatch();

  const navigation = useNavigation<SelectFoodsNavigationProp>();

  useEffect(() => {
    const getSeatingData = async () => {
      try {
        const res = await axios.get(
          `${REACT_NATIVE_API}/showtime-seat/get-seat-of-showtime?ShowtimeID=${ShowtimeID}`
        );
        setSeatingData(res.data);
      } catch (err) {
        console.error("Lỗi khi lấy dữ liệu ghế:", err);
      }
    };

    const getShowtimeInfo = async () => {
      try {
        const res = await axios.get(
          `${REACT_NATIVE_API}/showtime/get-showtimes-info-in-selectSeat/${ShowtimeID}`
        );
        // console.log(res.data.data)
        setShowtimeInfo(res.data.data[0]);
      } catch (err) {
        console.error("Lỗi khi lấy dữ liệu suất chiếu:", err);
      }
    };

    getSeatingData();
    getShowtimeInfo();
  }, [ShowtimeID]);

  const toggleSeatSelection = (seat: any) => {
    const isSelected = selectedSeats.some(
      (s) => s.ShowtimeSeatID === seat.ShowtimeSeatID
    );

    if (isSelected) {
      setSelectedSeats(
        selectedSeats.filter((s) => s.ShowtimeSeatID !== seat.ShowtimeSeatID)
      );
    } else {
      if (selectedSeats.length >= 8) {
        Toast.show({
          type: "info",
          text1: "Thông báo",
          text2: "Chỉ được chọn tối đa 8 ghế!",
        });
        return;
      }

      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const renderSeats = (row: any) => {
    const seatColumnMap = Array(seatingData.maxColumn).fill(null);
    row.seats.forEach((seat: any) => {
      seatColumnMap[seat.Column] = seat;
    });

    return (
      <View style={styles.seatRow}>
        <Text style={styles.rowLabel}>{row.name}</Text>

        <View style={styles.seatsWrapper}>
          {seatColumnMap.map((seat: any, index: number) => {
            const isSelected = seat
              ? selectedSeats.some(
                  (s) => s.ShowtimeSeatID === seat.ShowtimeSeatID
                )
              : false;

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.seat,
                  !seat && styles.seatEmpty,
                  (seat?.Status === 1 || seat?.Status === 2) && styles.seatSold, // ghế đã bán
                  isSelected && styles.seatSelected,
                ]}
                disabled={!seat || seat.Status === 1 || seat.Status === 2} // không thể chọn ghế đã bán
                onPress={() => {
                  if (seat && seat.Status === 0) {
                    // chỉ chọn ghế trống
                    toggleSeatSelection(seat);
                  }
                }}
              >
                <Text style={styles.seatText}>
                  {seat ? seat.SeatNumber : ""}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const calculateTotalPrice = () => {
    return selectedSeats.reduce((total, s) => total + s.TicketPrice, 0);
  };

  const handleNext = () => {
    if (selectedSeats.length === 0) {
      Toast.show({
        type: "info",
        text1: "Thông báo",
        text2: "Vui lòng chọn ít nhất 1 ghế!",
      });
      return;
    }

    const seatsByRow: any = {};
    selectedSeats.forEach((s) => {
      if (!seatsByRow[s.RowName]) seatsByRow[s.RowName] = [];
      seatsByRow[s.RowName].push(s.SeatNumber);
    });

    for (const row in seatsByRow) {
      const numbers = seatsByRow[row].sort((a: number, b: number) => a - b);
      for (let i = 1; i < numbers.length; i++) {
        if (numbers[i] !== numbers[i - 1] + 1) {
          Toast.show({
            type: "info",
            text1: "Thông báo",
            text2: `Các ghế trong hàng ${row} phải nằm liền nhau!`,
          });
          return;
        }
      }
    }

    dispatch(addSeat(selectedSeats));
    dispatch(
      addShowtimeInfoDisplay({
        MovieName: showtimeInfo.MovieName,
        Poster: showtimeInfo.Poster,
        Duration: showtimeInfo.Duration,
        AgeTag: showtimeInfo.AgeTag,
        BranchID: showtimeInfo.BranchID,
        BranchName: showtimeInfo.BranchName,
        TheaterName: showtimeInfo.TheaterName,
        StartTime: showtimeInfo.StartTime,
        ShowDate: showtimeInfo.ShowDate,
      })
    );
    dispatch(addShowtimeInfoOrder({ ShowtimeID: showtimeInfo.ShowtimeID }));
    dispatch(resetOrderFoods())
    navigation.navigate("SelectFoods", {
      BranchID: showtimeInfo.BranchID,
    });
  };

  // if (!seatingData) {
  //   return (
  //     <View style={styles.center}>
  //       <ActivityIndicator size="large" color="black" />
  //       <Text>Đang tải dữ liệu ghế...</Text>
  //     </View>
  //   );
  // }

  if (!seatingData || !seatingData.rows) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="black" />
        <Text>Đang tải dữ liệu ghế...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={{ flex: 1 }}>
        <Text style={styles.title}>-- Chọn ghế --</Text>

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            {showtimeInfo?.BranchName} - {showtimeInfo?.TheaterName}
          </Text>
          <Text style={styles.infoText}>
            Suất: {showtimeInfo?.StartTime} -{" "}
            {formatDate(showtimeInfo?.ShowDate)}
          </Text>
        </View>

        <View style={styles.movieBox}>
          <Text style={styles.movieTitle}>{showtimeInfo?.MovieName}</Text>
        </View>

        <View style={styles.seatingRow}>
          <ReactNativeZoomableView
            maxZoom={1.5}
            minZoom={0.7}
            zoomStep={0.5}
            initialZoom={0.6}
            bindToBorders={true}
            contentWidth={contentSize.width}
            contentHeight={contentSize.height}
            style={{ flex: 1 }}
          >
            <View
              onLayout={(e) => {
                const { width, height } = e.nativeEvent.layout;
                setContentSize({ width, height });
              }}
            >
              <View style={{ paddingHorizontal: 15 }}>
                {seatingData.rows.map((row: any, idx: number) => (
                  <View key={idx}>{renderSeats(row)}</View>
                ))}
              </View>

              <Text style={styles.screenText}>Màn hình </Text>
              <View style={styles.screenLine} />
            </View>
          </ReactNativeZoomableView>
        </View>
        <View style={styles.container1}>
          {/* Ghế đang chọn */}
          <View style={styles.legendItem}>
            <View style={[styles.seatBox, { backgroundColor: "red" }]} />
            <Text style={styles.legendText}>Ghế đang chọn</Text>
          </View>

          {/* Ghế đã bán */}
          <View style={styles.legendItem}>
            <View style={[styles.seatBox, { backgroundColor: "#696b6e" }]} />
            <Text style={styles.legendText}>Ghế đã bán</Text>
          </View>

          {/* Ghế trống */}
          <View style={styles.legendItem}>
            <View
              style={[
                styles.seatBox,
                {
                  backgroundColor: "white",
                  borderWidth: 1,
                  borderColor: "#d00",
                },
              ]}
            />
            <Text style={styles.legendText}>Ghế trống</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View>
          <View
            style={{ flexDirection: "row", flexWrap: "wrap", maxWidth: 200 }}
          >
            <Text style={styles.bottomText}>Ghế đã chọn: </Text>
            {selectedSeats.length > 0 ? (
              selectedSeats.map((s, idx) => (
                <Text key={idx} style={styles.bottomText}>
                  {s.RowName + s.SeatNumber}
                  {idx < selectedSeats.length - 1 ? ", " : ""}
                </Text>
              ))
            ) : (
              <Text style={styles.bottomText}>Chưa có</Text>
            )}
          </View>
          <Text style={styles.bottomText}>
            Tổng: {calculateTotalPrice().toLocaleString()} đ
          </Text>
        </View>

        <View style={{ flexDirection: "row", gap: 10 }}>
          <TouchableOpacity
            style={[styles.nextBtn, { backgroundColor: "#888" }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.nextText}>Quay lại</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
            <Text style={styles.nextText}>Tiếp tục</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default SelectSeatScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 50 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  infoBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#000",
    padding: 10,
    marginHorizontal: 15,
    marginBottom: 10,
    alignItems: "center",
  },
  infoText: { fontWeight: "600" },
  movieBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#000",
    padding: 10,
    marginHorizontal: 15,
    marginBottom: 15,
  },
  movieTitle: { fontWeight: "bold", fontSize: 16, marginBottom: 5 },
  seatingRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#000",
    // paddingHorizontal: 15
  },
  seatRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
    position: "relative",
  },
  rowLabel: {
    position: "absolute",
    left: 0,
    fontWeight: "bold",
    textAlign: "center",
    width: 20,
  },
  seatsWrapper: {
    flexDirection: "row",
    marginLeft: 25,
  },
  seat: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderColor: "#d00",
    marginHorizontal: 2,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
  },
  seatText: { fontSize: 12 },
  seatEmpty: { backgroundColor: "transparent", borderColor: "transparent" },
  seatSold: { backgroundColor: "#696b6e", borderColor: "#696b6e" },
  seatSelected: { backgroundColor: "#d00", borderColor: "#d00" },
  screenText: {
    textAlign: "center",
    marginTop: 15,
    color: "#666",
    fontSize: 12,
  },
  screenLine: {
    borderBottomWidth: 2,
    borderColor: "#666",
    marginVertical: 5,
  },
  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 25,
    borderTopWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
  },
  bottomText: {
    fontSize: 14,
    fontWeight: "600",
  },
  nextBtn: {
    backgroundColor: "#000",
    paddingVertical: 10,
    paddingHorizontal: 10,
    marginHorizontal: 5,
    borderRadius: 6,
    alignItems: "center",
  },
  nextText: { color: "#fff" },
  container1: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 15,
    flexWrap: "wrap",
    gap: 15,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 5,
  },
  seatBox: {
    width: 22,
    height: 22,
    marginRight: 6,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    fontWeight: "500",
  },
});
