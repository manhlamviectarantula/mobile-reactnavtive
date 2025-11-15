import React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MaterialIcons } from "@expo/vector-icons";
import { Provider, useSelector } from "react-redux";
import Toast from 'react-native-toast-message';

import HomeScreen from "./app/screens/HomeScreen";
import BookingScreen from "./app/screens/BookingScreen";
import AccountScreen from "./app/screens/AccountScreen";
import LoginScreen from "./app/screens/LoginScreen";
import RegisterScreen from "./app/screens/RegisterScreen";
import ShowtimesScreen from "./app/screens/SelectShowtime";
import { store } from "./app/redux/store";
import SelectSeats from "./app/screens/SelectSeats";
import SelectFoods from "./app/screens/SelectFoods";
import Checkout from "./app/screens/Checkout";
import History from "./app/screens/HIstory";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  const user = useSelector((state: any) => state.auth.user);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#f8f8f8",
          borderTopWidth: 2,
          borderTopColor: "#ddd",
          paddingBottom: 5,
          height: 70,
        },
        tabBarIcon: ({ color }) => {
          let iconName: keyof typeof MaterialIcons.glyphMap = "home";
          if (route.name === "Home") iconName = "home";
          else if (route.name === "Booking") iconName = "book-online";
          else if (route.name === "Account") iconName = "person";
          else if (route.name === "Login") iconName = "login";
          return <MaterialIcons name={iconName} size={25} color={color} />;
        },
        tabBarActiveTintColor: "#000",
        tabBarInactiveTintColor: "#b1b1b1",
        tabBarLabelStyle: { fontSize: 10, marginBottom: 2 },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: "Trang chủ" }}
      />
      <Tab.Screen
        name="Booking"
        component={BookingScreen}
        options={{ tabBarLabel: "Đặt vé" }}
      />
      <Tab.Screen
        name={user ? "Account" : "Login"}
        component={user ? AccountScreen : LoginScreen}
        options={{ tabBarLabel: user ? "Tài khoản" : "Đăng nhập" }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              gestureEnabled: false, 
            }}
          >
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="SelectShowtime" component={ShowtimesScreen} />
            <Stack.Screen name="SelectSeats" component={SelectSeats} />
            <Stack.Screen name="SelectFoods" component={SelectFoods} />
            <Stack.Screen name="Checkout" component={Checkout} />
            <Stack.Screen name="History" component={History} />
          </Stack.Navigator>
          <Toast />
        </NavigationContainer>
      </GestureHandlerRootView>
    </Provider>
  );
}
