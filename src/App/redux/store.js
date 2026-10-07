import { configureStore } from "@reduxjs/toolkit";

import appDataReducer from "./features/appDataSlice";
import authReducer from "./features/authSlice";
import searchDataReducer from "./features/searchDataSlicer";
import patientListReducer from "./features/patientListSlice";
import patientProfileReducer from "./features/patientProfileSlice";
import emrReducer from "./features/emrSlice";
import equeueReducer from "./features/equeueSlice";

export const store = configureStore({
  reducer: {
    appData: appDataReducer,
    auth: authReducer,
    search: searchDataReducer,
    patientList: patientListReducer,
    patientProfile: patientProfileReducer,
    emr: emrReducer,
    equeue: equeueReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;
