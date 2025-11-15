import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface User {
  AccountID: number;
  AccountTypeID: number;
  BranchID: number | null;
  Email: string;
  PhoneNumber: string;
  FullName: string;
  BirthDate: string;
  Status: boolean;
  FromFacebook: boolean;
  CreatedAt: string;
  LastUpdatedAt: string;
}

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: User | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  token: null,
  user: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    login: (
      state,
      action: PayloadAction<{ token: string; user: User }>
    ) => {
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.token = null;
      state.user = null;
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
