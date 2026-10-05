import { configureStore } from "@reduxjs/toolkit";




import searchDataReducer from "./features/searchDataSlicer";
import patientListReducer from "./features/patientListSlice";
import patientProfileReducer from "./features/patientProfileSlice";

export const store = 
configureStore({
    reducer:{
        search: searchDataReducer,
        patientList: patientListReducer,
        patientProfile: patientProfileReducer,
    }
});


