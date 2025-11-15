import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  Alert,
  StyleSheet,
  Linking,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import Modal from "react-native-modal";
import { RootState } from "../redux/store";
import { formatDate } from "../utils/format";
import { REACT_NATIVE_API } from "@env";
import { resetOrder } from "../redux/orderSlice";
import Toast from "react-native-toast-message";

const Checkout = ({ navigation }: { navigation: any }) => {
  const dispatch = useDispatch();

  const { selectedSeats, ShowtimeInfoOrder, ShowtimeInfoDisplay, orderFoods } =
    useSelector((state: RootState) => state.order);

  const userinfo = useSelector((state: RootState) => state.auth.user);
  const userid = userinfo?.AccountID;

  const [email, setEmail] = useState("");
  const [emailOTPchecked, setEmailOTPchecked] = useState("");
  const [otp, setOTP] = useState("");
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [showAgeWarning, setShowAgeWarning] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState("");

  // ---- Tính toán ----
  const calculateTotalSeatPrice = () =>
    selectedSeats.reduce((total, seat) => total + seat.TicketPrice, 0);

  const calculateTotalFoodPrice = () =>
    orderFoods.reduce((total, food) => total + food.Price * food.quantity, 0);

  const calculateTotalPrice = () =>
    calculateTotalSeatPrice() + calculateTotalFoodPrice();

  const getShowtimeSeatIDData = () => ({
    ShowtimeSeatIDs: selectedSeats.map((seat) => seat.ShowtimeSeatID),
  });

  // ---- OTP ----
  const handleSendCode = async () => {
    try {
      if (!email) {
        Toast.show({
          type: "info",
          text1: "Thông báo",
          text2: "Vui lòng điền email nhận vé!",
        });
        return;
      }

      await axios.post(`${REACT_NATIVE_API}/auth/request-otp/${email}`);
      setShowOTPModal(true);

      Toast.show({
        type: "success",
        text1: "Thành công",
        text2: "Mã OTP đã được gửi đến email của bạn!",
      });
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: error.response?.data?.error || "Lỗi gửi OTP",
      });
    }
  };

  const handleVerifyOTP = async () => {
    try {
      const res = await axios.post(`${REACT_NATIVE_API}/auth/verify-otp`, {
        email,
        code: otp,
      });
      setEmailOTPchecked(res.data.email);
      setShowOTPModal(false);

      Toast.show({
        type: "success",
        text1: "Thành công",
        text2: "Xác thực email thành công!",
      });
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: error.response?.data?.error || "OTP không hợp lệ",
      });
    }
  };

  // ---- Checkout ----
  const handleCheckout = () => {
    setShowAgeWarning(true);
  };

  const proceedCheckout = async () => {
    try {
      const fullOrderData = {
        order: {
          AccountID: userid || null,
          ShowtimeID: ShowtimeInfoOrder.ShowtimeID,
          Email: userid ? null : emailOTPchecked,
          Total: calculateTotalPrice(),
        },
        orderFoods: orderFoods.map((f) => ({
          FoodID: f.FoodID,
          Quantity: f.quantity,
        })),
        showtimeSeatUpdates: getShowtimeSeatIDData(),
      };

      const res = await axios.post(
        `${REACT_NATIVE_API}/order/create-after-payment`,
        fullOrderData
      );

      // Hiển thị toast thành công
      Toast.show({
        type: "success",
        text1: "Thanh toán thành công",
        text2:
          "Kiểm tra email hoặc vào phần 'Lịch sử giao dịch' để xem thông tin vé",
        visibilityTime: 3000, // 3 giây
        onHide: () => {
          dispatch(resetOrder()); // reset store
          navigation.replace("MainTabs", { screen: "Home" }); // về Home
        },
      });
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Không thể tạo đơn hàng!",
      });
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={{ flex: 1 }}>
        <Text style={styles.title}>-- Thanh toán --</Text>
        <View style={[styles.invoiceBox, { marginBottom: 20 }]}>
          <View
            style={{
              flexDirection: "row",
              marginBottom: 12,
              borderBottomWidth: 1,
              borderColor: "#ccc",
              paddingBottom: 8,
            }}
          >
            <Image
              source={{
                uri: `${ShowtimeInfoDisplay?.Poster}`,
              }}
              style={{
                width: 80,
                height: 110,
                borderRadius: 6,
                marginRight: 12,
              }}
            />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 16, fontWeight: "bold" }}>
                {ShowtimeInfoDisplay.MovieName}
              </Text>
              <Text>Thời lượng: {ShowtimeInfoDisplay.Duration} phút</Text>
            </View>
          </View>

          <View
            style={{
              marginBottom: 12,
              borderBottomWidth: 1,
              borderColor: "#ccc",
              paddingBottom: 8,
            }}
          >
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
                  .map((s) => `${s.RowName}${s.SeatNumber}`)
                  .join(", ")}
              </Text>
            </Text>
            <Text>
              Tổng giá vé:{" "}
              <Text style={{ fontWeight: "bold" }}>
                {calculateTotalSeatPrice().toLocaleString()} đ
              </Text>
            </Text>
          </View>

          {/* Đồ ăn */}
          {orderFoods.length > 0 && (
            <View
              style={{
                marginBottom: 12,
                borderBottomWidth: 1,
                borderColor: "#ccc",
                paddingBottom: 8,
              }}
            >
              {orderFoods.map((food) => (
                <View
                  key={food.FoodID}
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    marginBottom: 4,
                  }}
                >
                  <Text>{food.FoodName}</Text>
                  <Text>
                    {food.Price.toLocaleString()} x{food.quantity}
                  </Text>
                </View>
              ))}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text>Tổng giá thức ăn:</Text>
                <Text style={{ fontWeight: "bold" }}>
                  {calculateTotalFoodPrice().toLocaleString()} đ
                </Text>
              </View>
            </View>
          )}

          {/* Tổng cộng */}
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text style={{ fontWeight: "bold" }}>Tổng đơn hàng:</Text>
            <Text style={{ fontWeight: "bold" }}>
              {calculateTotalPrice().toLocaleString()} đ
            </Text>
          </View>
        </View>

        {/* --- Phần xác thực & thanh toán --- */}
        {/* Email + OTP cho khách */}
        {userinfo === null && !emailOTPchecked && (
          <View style={styles.section1}>
            <Text>Email nhận vé:</Text>
            <View style={{ flexDirection: "row", marginTop: 8 }}>
              <TextInput
                style={styles.input}
                placeholder="Nhập email..."
                onChangeText={setEmail}
                value={email}
              />
              <TouchableOpacity style={styles.button} onPress={handleSendCode}>
                <Text style={styles.buttonText}>Gửi OTP</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {userinfo === null && emailOTPchecked !== "" && (
          <View style={styles.section1}>
            <Text>Email nhận vé: {emailOTPchecked}</Text>
          </View>
        )}

        {/* Chọn phương thức thanh toán */}
        {(userinfo !== null || emailOTPchecked) && (
          <View style={styles.section1}>
            <Text style={styles.subtitle}>Phương thức thanh toán</Text>
            {["MOMO", "VNPAY", "ZALOPAY", "SHOPEEPAY"].map((method) => (
              <TouchableOpacity
                key={method}
                style={styles.radio}
                onPress={() => setSelectedMethod(method)}
              >
                <View
                  style={[
                    styles.radioCircle,
                    selectedMethod === method && styles.radioCircleSelected,
                  ]}
                />
                <Text style={{ marginLeft: 8 }}>{method}</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.button, { marginTop: 16 }]}
              onPress={() => {
                if (selectedMethod === "MOMO") {
                  handleCheckout();
                } else {
                  Toast.show({
                    type: "info",
                    text1: "Thông báo",
                    text2: "Phương thức đang được phát triển!",
                  });
                }
              }}
            >
              <Text style={styles.buttonText}>Thanh toán</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Modal OTP */}
        <Modal
          isVisible={showOTPModal}
          onBackdropPress={() => setShowOTPModal(false)}
        >
          <View style={styles.modal}>
            <Text style={styles.subtitle}>Xác thực OTP</Text>
            <TextInput
              style={styles.otpInput}
              placeholder="Nhập mã OTP..."
              onChangeText={setOTP}
              value={otp}
            />
            <TouchableOpacity style={styles.button} onPress={handleVerifyOTP}>
              <Text style={styles.buttonText}>Xác nhận</Text>
            </TouchableOpacity>
          </View>
        </Modal>

        {/* Modal cảnh báo tuổi */}
        <Modal
          isVisible={showAgeWarning}
          onBackdropPress={() => setShowAgeWarning(false)}
        >
          <View style={styles.modal}>
            <Text style={styles.subtitle}>Cảnh báo độ tuổi</Text>
            <Text style={{ marginVertical: 12 }}>
              Hãy chắc chắn bạn đang ở độ tuổi phù hợp để xem phim trước khi
              thanh toán.
            </Text>
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <TouchableOpacity
                style={[
                  styles.button,
                  { backgroundColor: "red", flex: 1, marginRight: 8 },
                ]}
                onPress={() => setShowAgeWarning(false)}
              >
                <Text style={styles.buttonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: "green", flex: 1 }]}
                onPress={() => {
                  setShowAgeWarning(false);
                  proceedCheckout();
                }}
              >
                <Text style={styles.buttonText}>Tôi đồng ý</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        <View style={styles.bottomSheet}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>

      </ScrollView>
    </View>
  );
};

export default Checkout;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  invoiceBox: {
    borderWidth: 1,
    borderColor: "#000",
    borderStyle: "solid",
    borderRadius: 8,
    padding: 16,
    backgroundColor: "#f9f9f9",
  },
  poster: { width: 120, height: 160, borderRadius: 8 },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: { fontSize: 16, fontWeight: "bold", marginBottom: 8 },
  otpInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    textAlign: "center",
    letterSpacing: 6, // khoảng cách giữa các số OTP
    marginBottom: 16,
  },
  description: { fontSize: 12, color: "gray" },
  section1: { marginBottom: 20 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 8,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "black",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginLeft: 8,
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
  radio: { flexDirection: "row", alignItems: "center", marginVertical: 6 },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#444",
  },
  radioCircleSelected: { backgroundColor: "#444" },
  modal: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
  },
  bottomSheet: {
    // position: "absolute",
    // bottom: 0,
    // left: 0,
    // right: 0,
    backgroundColor: "#fff",
    padding: 15,
    borderTopWidth: 1,
    borderColor: "#ccc",
  },
  backButton: {
    backgroundColor: "#888",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
  },
});
