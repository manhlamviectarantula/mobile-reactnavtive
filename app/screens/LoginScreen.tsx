import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useDispatch } from "react-redux";
import { login } from "../redux/authSlice";
import { REACT_NATIVE_API } from "@env";
import axios from "axios";
import Toast from "react-native-toast-message";

export default function LoginScreen({ navigation }: { navigation: any }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();

  const handleLogin = async () => {
    if (!email || !password) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Vui lòng nhập đầy đủ email và mật khẩu",
      });
      return;
    }

    try {
      const response = await axios.post(`${REACT_NATIVE_API}/auth/login`, {
        email,
        password,
      });

      const data = response.data;
      dispatch(login({ token: data.token, user: data.user }));

      Toast.show({
        type: "success",
        text1: "Đăng nhập thành công",
      });

      navigation.replace("MainTabs", { screen: "Home" });
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Đăng nhập thất bại",
        text2: error.response?.data?.error || "Sai email hoặc mật khẩu",
      });
      console.log("Login error:", error.message || error);
    }
  };

  const handleRegister = () => {
    navigation.navigate("Register");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.title}>Đăng nhập</Text>

      <TextInput
        style={styles.input}
        placeholder="Nhập email"
        placeholderTextColor="#999"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Nhập mật khẩu"
        placeholderTextColor="#999"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Đăng nhập</Text>
      </TouchableOpacity>

      {/* <TouchableOpacity
        style={styles.buttonfb}
        onPress={() =>
          Toast.show({
            type: "info",
            text1: "Thông báo",
            text2: "Đang được phát triển",
          })
        }
      >
        <Text style={styles.buttonText}>Đăng nhập bằng Facebook</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.buttongg}
        onPress={() =>
          Toast.show({
            type: "info",
            text1: "Thông báo",
            text2: "Đang được phát triển",
          })
        }
      >
        <Text style={styles.buttonText}>Đăng nhập bằng Google</Text>
      </TouchableOpacity> */}

      <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
        <Text style={styles.registerText}>
          Chưa có tài khoản? Đăng ký ngay.
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 30,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#212529",
    paddingVertical: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  buttonfb: {
    backgroundColor: "#0d6efd",
    paddingVertical: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  buttongg: {
    backgroundColor: "#dc3545",
    paddingVertical: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
  },
  registerButton: {
    marginTop: 20,
  },
  registerText: {
    color: "#007bff",
    textAlign: "center",
    fontSize: 16,
  },
});
