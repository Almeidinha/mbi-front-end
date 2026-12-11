import { configureStore } from "@reduxjs/toolkit";
import userSlice from "./features/user/user-slice";

export const store = configureStore({
  reducer: {
    currentUser: userSlice,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware(),
})


export type AppDispatch = typeof store.dispatch
export type RootState = ReturnType<typeof store.getState>
