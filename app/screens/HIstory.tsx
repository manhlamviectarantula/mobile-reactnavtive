import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useSelector } from "react-redux";
import axios from "axios";
import { formatDate } from "../utils/format";
import { REACT_NATIVE_API } from "@env";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

interface Seat {
  RowName: string;
  SeatNumber: number;
  TicketPrice: number;
}

interface Food {
  FoodName: string;
  Quantity: number;
  Price: number;
}

interface Order {
  OrderID: string | number;
  MovieName: string;
  BranchName: string;
  TheaterName: string;
  StartTime: string;
  ShowDate: string;
  Seats: Seat[];
  Foods: Food[];
  CreatedAt: string;
  Total: number;
}

const History = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  const AccountID = useSelector((state: any) => state.auth.user.AccountID);
  const token = useSelector((state: any) => state.auth.token);

  useEffect(() => {
    if (!AccountID) return;
    const getOrders = async () => {
      try {
        const response = await axios.get(
          `${REACT_NATIVE_API}/order/get-orders-of-account/${AccountID}`,
          {
            headers: {
              Authorization: `Bearer ${token}`, // gửi token
            },
            timeout: 10000, // tránh timeout quá lâu
          }
        );
        setOrders(response.data.orders || []);
      } catch (error) {
        console.error("Lỗi khi lấy danh sách đơn hàng:", error);
      } finally {
        setLoading(false);
      }
    };
    getOrders();
  }, [AccountID]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <MaterialIcons name="arrow-back" size={24} color="#212529" />
        <Text style={styles.backText}>Quay lại</Text>
      </TouchableOpacity>

      <Text style={styles.title}>-- Lịch sử giao dịch --</Text>

      {orders.length === 0 ? (
        <Text style={styles.center}>Chưa có giao dịch nào.</Text>
      ) : (
        orders.map((order) => (
          <View key={order.OrderID} style={styles.card}>
            <Text style={styles.movie}>{order.MovieName}</Text>
            <Text>
              <Text style={styles.bold}>Chi nhánh: </Text>
              {order.BranchName} - {order.TheaterName}
            </Text>
            <Text>
              <Text style={styles.bold}>Suất: </Text>
              {order.StartTime} - {formatDate(order.ShowDate)}
            </Text>

            {/* Ghế */}
            <View style={{ marginTop: 5 }}>
              <Text style={styles.bold}>Ghế: </Text>
              {order.Seats.map((seat: Seat, i: number) => (
                <Text key={i}>
                  {seat.RowName}
                  {seat.SeatNumber} - {seat.TicketPrice.toLocaleString()} đ
                </Text>
              ))}
            </View>

            {/* Thức ăn */}
            {order.Foods.length > 0 && (
              <View style={{ marginTop: 5 }}>
                <Text style={styles.bold}>Thức ăn: </Text>
                {order.Foods.map((food: Food, i: number) => (
                  <Text key={i}>
                    {food.FoodName} (x{food.Quantity}) -{" "}
                    {food.Price.toLocaleString()} đ
                  </Text>
                ))}
              </View>
            )}

            {/* Thời gian đặt */}
            <Text style={{ marginTop: 5, color: "#555" }}>
              <Text style={styles.bold}>Thời gian đặt: </Text>
              {new Date(order.CreatedAt).toLocaleString("vi-VN")}
            </Text>
            {/* Tổng tiền */}
            <View style={{ flexDirection: "row", marginTop: 10 }}>
              <Text style={[styles.bold, { fontSize: 16 }]}>
                Đã thanh toán:{" "}
              </Text>
              <Text style={[styles.bold, { fontSize: 16 }]}>
                {order.Total.toLocaleString()} đ
              </Text>
            </View>
            {/* QR nằm dưới hóa đơn */}
            <View style={styles.qrWrap}>
              <Image
                source={{
                  uri: "https://res.cloudinary.com/dnpo0jukc/image/upload/v1758733102/sampleQR_history_uco7wy.png",
                }}
                style={styles.qr}
                resizeMode="contain"
              />
              <Text style={{ textAlign: "center", marginTop: 5 }}>
                Vui lòng đưa mã QR cho nhân viên
              </Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
};

export default History;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fdfdfd",
    paddingTop: 50,
    paddingHorizontal: 20,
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
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginVertical: 15,
    textAlign: "center",
  },
  headerText: {
    fontSize: 18,
    fontWeight: "bold",
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: "#000",
    paddingVertical: 5,
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    elevation: 2, // Android shadow
    shadowColor: "#000", // iOS shadow
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  movie: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5,
  },
  bold: {
    fontWeight: "bold",
  },
  qrWrap: {
    marginTop: 15,
    alignItems: "center",
  },
  qr: {
    width: 150,
    height: 150,
  },
  center: {
    textAlign: "center",
    marginVertical: 20,
  },
});
