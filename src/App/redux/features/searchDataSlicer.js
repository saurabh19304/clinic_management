import { createSlice } from "@reduxjs/toolkit";

const searchData = createSlice({
  name: "search",

  initialState: {
    query: "",
    patientid: "",
    medicieinfo: [],
    loading: false,
    error: null,
  },

  reducers: {
    setQuery(state, action) {
      state.query = action.payload;
    },

    setPatientid(state, action) {
      state.patientid = action.payload;
    },

    setMedcineInfo(state, action) {
      state.medicieinfo = action.payload;
    },

    setLoading(state, action) {
      state.loading = action.payload;
      state.error = null;
    },

    setError(state, action) {
      state.error = action.payload;
      state.loading = false;
    },

    clearResults(state) {
      state.medicieinfo = [];
    },
  },
});

// ✅ IMPORTANT: = searchData.actions
export const {
  setQuery,
  setMedcineInfo,
  setLoading,
  setError,
  clearResults,
  setPatientid,
} = searchData.actions;

export default searchData.reducer;