import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addOrderFoods, decreaseOrderFood } from "../redux/orderSlice";
import { formatDate } from "../utils/format";
import { REACT_NATIVE_API } from "@env";
import Toast from "react-native-toast-message";

const SelectFood = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const { selectedSeats, ShowtimeInfoDisplay, orderFoods } = useSelector(
    (state: any) => state.order
  );

  const [foodData, setFoodData] = useState<any[]>([]);

  useEffect(() => {
    if (!ShowtimeInfoDisplay?.BranchID) return;
    const getFoods = async () => {
      try {
        const res = await axios.get(
          `${REACT_NATIVE_API}/food/get-foods-to-order/${ShowtimeInfoDisplay.BranchID}`
        );
        setFoodData(res.data);
      } catch (error) {
        console.error("Error fetching product:", error);
      }
    };
    getFoods();
  }, [ShowtimeInfoDisplay?.BranchID]);

  const calculateTotalTicketPrice = () => {
    return selectedSeats.reduce(
      (total: number, seat: any) => total + seat.TicketPrice,
      0
    );
  };

  const calculateTotalFoodPrice = () => {
    return orderFoods.reduce(
      (total: number, food: any) => total + food.Price * food.quantity,
      0
    );
  };

  const calculateTotalOrderPrice = () => {
    return calculateTotalTicketPrice() + calculateTotalFoodPrice();
  };

  const handleIncrease = (food: any) => {
    dispatch(addOrderFoods(food));
  };

  const handleDecrease = (food: any) => {
    dispatch(decreaseOrderFood(food));
  };

  const handleContinue = () => {
    if (selectedSeats.length === 0) {
      Toast.show({
        type: "info",
        text1: "Thông báo",
        text2: "Bạn cần chọn ghế trước khi tiếp tục!",
      });
      return;
    }

    navigation.navigate("Checkout" as never);
  };

  return (
    <View style={styles.container}>
      <ScrollView style={{ flex: 1 }}>
        {/* Danh sách thức ăn (phía trên) */}
        <View>
          <Text style={styles.title}>-- Chọn thức ăn --</Text>
          {foodData.map((food) => (
            <View key={food.FoodID} style={styles.foodRow}>
              <Image
                source={{ uri: `${food.Image}` }}
                style={styles.foodImage}
                resizeMode="contain"
              />
              <View style={styles.foodInfo}>
                <Text style={styles.foodName}>{food.FoodName}</Text>
                <Text>{food.Description}</Text>
                <Text style={styles.price}>
                  Giá: {food.Price.toLocaleString()} đ
                </Text>
              </View>
              <View style={styles.foodActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDecrease(food)}
                >
                  <Text>-</Text>
                </TouchableOpacity>
                <Text style={{ marginHorizontal: 8 }}>
                  {orderFoods.find((item: any) => item.FoodID === food.FoodID)
                    ?.quantity || 0}
                </Text>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleIncrease(food)}
                >
                  <Text>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Thông tin đơn hàng (phía dưới) */}
        <View style={styles.orderSummary}>
          <View style={styles.movieInfo}>
            <Image
              source={{
                uri: `${ShowtimeInfoDisplay?.Poster}`,
              }}
              style={styles.moviePoster}
            />
            <View style={{ flex: 1, paddingLeft: 10 }}>
              <Text style={styles.movieTitle}>
                {ShowtimeInfoDisplay.MovieName}
              </Text>
              <Text>Thời lượng: {ShowtimeInfoDisplay.Duration} phút</Text>
            </View>
          </View>

          <View style={styles.orderBlock}>
            <Text>
              {ShowtimeInfoDisplay.BranchName} -{" "}
              {ShowtimeInfoDisplay.TheaterName}
            </Text>
            <Text>
              Suất: {ShowtimeInfoDisplay.StartTime} -{" "}
              {formatDate(ShowtimeInfoDisplay.ShowDate)}
            </Text>
            <Text>
              Ghế:{" "}
              <Text style={{ fontWeight: "bold" }}>
                {selectedSeats
                  .map((s: any) => `${s.RowName}${s.SeatNumber}`)
                  .join(", ")}
              </Text>
            </Text>
            <Text>
              Tổng giá vé:{" "}
              <Text style={{ fontWeight: "bold" }}>
                {calculateTotalTicketPrice().toLocaleString()} đ
              </Text>
            </Text>
          </View>

          <View style={styles.orderBlock}>
            {orderFoods.map((food: any) => (
              <View
                key={food.FoodID}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text>{food.FoodName}</Text>
                <Text>
                  {food.Price.toLocaleString()} x{food.quantity}
                </Text>
              </View>
            ))}
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text>Tổng giá thức ăn:</Text>
              <Text style={{ fontWeight: "bold" }}>
                {calculateTotalFoodPrice().toLocaleString()} đ
              </Text>
            </View>
          </View>

          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text style={{ fontWeight: "bold" }}>Tổng đơn hàng:</Text>
            <Text style={{ fontWeight: "bold" }}>
              {calculateTotalOrderPrice().toLocaleString()} đ
            </Text>
          </View>

          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
          >
            <Text style={{ color: "#fff", textAlign: "center" }}>Tiếp tục</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={{ color: "#fff", textAlign: "center" }}>Quay lại</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default SelectFood;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  orderSummary: {
    borderWidth: 1,
    borderColor: "#000",
    padding: 12,
    borderRadius: 6,
    marginTop: 5,
  },
  movieInfo: {
    flexDirection: "row",
    marginBottom: 10,
    borderBottomWidth: 1,
    paddingBottom: 8,
  },
  moviePoster: { width: 70, height: 100, borderRadius: 6 },
  movieTitle: { fontSize: 16, fontWeight: "bold" },
  orderBlock: {
    marginBottom: 10,
    borderBottomWidth: 1,
    paddingBottom: 8,
  },
  continueButton: {
    backgroundColor: "black",
    padding: 12,
    borderRadius: 6,
    marginTop: 10,
  },
  backButton: {
    backgroundColor: "#888",
    padding: 12,
    borderRadius: 6,
    marginTop: 10,
  },
  foodRow: {
    flexDirection: "row",
    marginBottom: 15,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    paddingBottom: 10,
  },
  foodImage: {
    width: 80,
    borderRadius: 6,
    marginRight: 8,
  },
  foodInfo: { flex: 1, paddingHorizontal: 6 },
  foodName: { fontSize: 16, fontWeight: "bold" },
  price: { fontWeight: "bold", marginTop: 4 },
  foodActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionButton: {
    borderWidth: 1,
    borderColor: "#999",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
});
