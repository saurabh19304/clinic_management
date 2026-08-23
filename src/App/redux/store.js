import { configureStore } from "@reduxjs/toolkit";




import searchDataReducer from "./features/searchDataSlicer";

export const store = 
configureStore({
    reducer:{
        search: searchDataReducer
    }
});


