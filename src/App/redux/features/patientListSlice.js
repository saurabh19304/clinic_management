import { createSlice } from "@reduxjs/toolkit";

const patientListSlice = createSlice({
  name: "patientList",
  initialState: {
    patients: [],
    pageData: {
      page: 1,
      page_size: 10,
      total: 0,
    },
    searchText: "",
    lastFetched: null,
    cacheKey: "",
    loading: false,
    error: null,
  },
  reducers: {
    setPatientListCache(state, action) {
      const { patients, total, page, page_size, searchText, cacheKey } = action.payload;
      state.patients = patients || [];
      state.pageData = {
        page: page ?? state.pageData.page,
        page_size: page_size ?? state.pageData.page_size,
        total: total ?? state.pageData.total,
      };
      state.searchText = searchText ?? state.searchText;
      state.cacheKey = cacheKey ?? state.cacheKey;
      state.lastFetched = Date.now();
      state.loading = false;
      state.error = null;
    },
    setPatientListLoading(state, action) {
      state.loading = action.payload;
    },
    setPatientListError(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
    invalidatePatientListCache(state) {
      state.lastFetched = null;
      state.cacheKey = "";
    },
  },
});

export const {
  setPatientListCache,
  setPatientListLoading,
  setPatientListError,
  invalidatePatientListCache,
} = patientListSlice.actions;

export default patientListSlice.reducer;
