import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ShowtimeInfoDisplay {
  MovieName: string;
  Poster: string;
  Duration: number; // nên để number vì Duration = 115
  AgeTag: string;
  BranchID: number | null;
  BranchName: string;
  TheaterName: string;
  StartTime: string;
  ShowDate: string;
}

interface ShowtimeInfoOrder {
  ShowtimeID: number | null;
}

interface Seat {
  ShowtimeSeatID: number;
  SeatNumber: number;
  Area: number;
  Column: number;
  Row: number;
  RowName: string;
  Status: boolean;
  TicketPrice: number;
  Description: string;
}

interface FoodItem {
  FoodID: number;
  FoodName: string;
  Price: number;
  quantity: number;       // bắt buộc, không optional để đỡ lỗi undefined
  Description?: string;   // optional, vì đôi lúc không có
}

interface OrderState {
  ShowtimeInfoDisplay: ShowtimeInfoDisplay;
  ShowtimeInfoOrder: ShowtimeInfoOrder;
  selectedSeats: Seat[];
  orderFoods: FoodItem[];
}

const initialState: OrderState = {
  ShowtimeInfoDisplay: {
    MovieName: "",
    Poster: "",
    Duration: 0,
    AgeTag: "",
    BranchID: null,
    BranchName: "",
    TheaterName: "",
    StartTime: "",
    ShowDate: "",
  },
  ShowtimeInfoOrder: {
    ShowtimeID: null,
  },
  selectedSeats: [],
  orderFoods: [],
};

const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {
    addSeat: (state, action: PayloadAction<Seat[]>) => {
      state.selectedSeats = action.payload;
    },
    addShowtimeInfoDisplay: (state, action: PayloadAction<ShowtimeInfoDisplay>) => {
      state.ShowtimeInfoDisplay = { ...action.payload };
    },
    addShowtimeInfoOrder: (state, action: PayloadAction<ShowtimeInfoOrder>) => {
      state.ShowtimeInfoOrder = { ...action.payload };
    },
    addOrderFoods: (state, action: PayloadAction<FoodItem>) => {
      const food = action.payload;
      const existingFoodIndex = state.orderFoods.findIndex(
        (item) => item.FoodID === food.FoodID
      );

      if (existingFoodIndex !== -1) {
        state.orderFoods[existingFoodIndex].quantity += 1;
      } else {
        state.orderFoods.push({ ...food, quantity: 1 });
      }
    },
    decreaseOrderFood: (state, action: PayloadAction<FoodItem>) => {
      const food = action.payload;
      const existingFoodIndex = state.orderFoods.findIndex(
        (item) => item.FoodID === food.FoodID
      );

      if (existingFoodIndex !== -1) {
        if (state.orderFoods[existingFoodIndex].quantity > 1) {
          state.orderFoods[existingFoodIndex].quantity -= 1;
        } else {
          state.orderFoods.splice(existingFoodIndex, 1);
        }
      }
    },
    resetOrderFoods: (state) => {
      state.orderFoods = [];
    },
    resetOrder: () => initialState,
  },
});

export const {
  addSeat,
  addShowtimeInfoDisplay,
  addShowtimeInfoOrder,
  addOrderFoods,
  decreaseOrderFood,
  resetOrderFoods,
  resetOrder,
} = orderSlice.actions;

export default orderSlice.reducer;
