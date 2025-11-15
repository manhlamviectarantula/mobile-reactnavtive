import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
  ScrollView,
  Platform,
  ActivityIndicator,
} from "react-native";
import Modal from "react-native-modal";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";
import { logout } from "../redux/authSlice";
import { RootState } from "../redux/store";
import { REACT_NATIVE_API } from "@env";
import DateTimePicker from "@react-native-community/datetimepicker";
import { formatDate } from "../utils/format";
import { useNavigation } from "@react-navigation/native";
import Toast from "react-native-toast-message";

export default function AccountScreen() {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const user = useSelector((state: RootState) => state.auth.user);
  const token = useSelector((state: RootState) => state.auth.token);

  // State form
  const [fullName, setFullName] = useState(user?.FullName || "");
  const [email, setEmail] = useState(user?.Email || "");
  const [phone, setPhone] = useState(user?.PhoneNumber || "");
  const [birthDate, setBirthDate] = useState(user?.BirthDate || "");
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Modal đổi mật khẩu
  const [isPwModalVisible, setPwModalVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loadingPw, setLoadingPw] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.FullName);
      setEmail(user.Email);
      setPhone(user.PhoneNumber);
      setBirthDate(user.BirthDate);
    }
  }, [user]);

  const handleUpdate = async () => {
    try {
      const payload = {
        FullName: fullName,
        Email: email,
        PhoneNumber: phone,
        BirthDate: birthDate,
      };

      const res = await axios.put(
        `${REACT_NATIVE_API}/account/update-account/${user?.AccountID}`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      Toast.show({
        type: "success",
        text1: "Thông báo",
        text2: "Cập nhật thành công",
      });
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Không thể cập nhật tài khoản";

      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: message,
      });
    }
  };

  const handleLogout = () => {
    dispatch(logout());

    Toast.show({
      type: "info",
      text1: "Thông báo",
      text2: "Đăng xuất thành công",
    });
  };

  const handleHistory = () => navigation.navigate("History" as never);

  const onChangeDate = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const isoDate = selectedDate.toISOString().split("T")[0];
      setBirthDate(isoDate);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Vui lòng nhập đầy đủ thông tin",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Nhập lại mật khẩu chưa chính xác",
      });
      return;
    }

    setLoadingPw(true);
    try {
      await axios.put(
        `${REACT_NATIVE_API}/account/update-pw/${user?.AccountID}`,
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setLoadingPw(false);
      setPwModalVisible(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      Toast.show({
        type: "success",
        text1: "Thành công",
        text2: "Đổi mật khẩu thành công",
      });
    } catch (error: any) {
      setLoadingPw(false);
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Đổi mật khẩu thất bại";

      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: message,
      });
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Bạn chưa đăng nhập</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>-- Thông tin tài khoản --</Text>

      <View style={styles.infoBox}>
        <Text style={styles.label}>Họ và tên</Text>
        <TextInput
          style={styles.input}
          value={fullName}
          onChangeText={setFullName}
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <Text style={styles.label}>Số điện thoại</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />

        <Text style={styles.label}>Ngày sinh </Text>
        <TouchableOpacity onPress={() => setShowDatePicker(true)}>
          <View pointerEvents="none">
            <TextInput
              style={styles.input}
              value={formatDate(birthDate)}
              editable={false}
              placeholder="yyyy-MM-dd"
            />
          </View>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={birthDate ? new Date(birthDate) : new Date()}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={onChangeDate}
            maximumDate={new Date()}
          />
        )}
      </View>

      <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
        <Text style={styles.buttonText}>Lưu thay đổi</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.buttonText}>Đăng xuất</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.historyButton}
        onPress={() => setPwModalVisible(true)}
      >
        <Text style={styles.buttonText}>Đổi mật khẩu</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.historyButton} onPress={handleHistory}>
        <Text style={styles.buttonText}>Lịch sử giao dịch</Text>
      </TouchableOpacity>

      {/* Modal đổi mật khẩu */}
      <Modal
        isVisible={isPwModalVisible}
        onBackdropPress={() => setPwModalVisible(false)}
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Đổi mật khẩu</Text>

          <TextInput
            style={styles.input}
            placeholder="Nhập mật khẩu hiện tại"
            placeholderTextColor="#999"
            secureTextEntry
            value={currentPassword}
            onChangeText={setCurrentPassword}
          />

          <TextInput
            style={styles.input}
            placeholder="Nhập mật khẩu mới"
            placeholderTextColor="#999"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />

          <TextInput
            style={styles.input}
            placeholder="Xác nhận mật khẩu mới"
            placeholderTextColor="#999"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          <TouchableOpacity
            style={styles.modalButton}
            onPress={handleChangePassword}
            disabled={loadingPw}
          >
            {loadingPw ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Xác nhận</Text>
            )}
          </TouchableOpacity>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  infoBox: {
    backgroundColor: "#222",
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
  },
  label: { fontSize: 14, color: "#fff", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  updateButton: {
    backgroundColor: "#212529",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 40,
  },
  logoutButton: {
    backgroundColor: "#ff4444",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 15,
  },
  historyButton: {
    backgroundColor: "#6c757d",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 15,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  modalContent: { backgroundColor: "#fff", borderRadius: 10, padding: 20 },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  modalButton: {
    backgroundColor: "#212529",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
});
