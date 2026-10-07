import { createSlice } from "@reduxjs/toolkit";

const getCookieToken = () => {
  try {
    return document.cookie.replace(
      /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
      "$1"
    );
  } catch (_) {
    return "";
  }
};

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
};

const cookieToken = getCookieToken();
const localStorageToken = localStorage.getItem("authToken") || "";
const initialToken = cookieToken || localStorageToken || "";
const initialUser = getStoredUser();

const initialState = {
  token: initialToken,
  currUser: initialUser,
  loginLoading: false,
  authInitialized: Boolean(initialToken && initialUser),
  changePassword: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthToken(state, action) {
      state.token = action.payload || "";
    },
    setCurrUser(state, action) {
      state.currUser = action.payload || null;
    },
    setLoginLoading(state, action) {
      state.loginLoading = Boolean(action.payload);
    },
    setAuthInitialized(state, action) {
      state.authInitialized = Boolean(action.payload);
    },
    setChangePassword(state, action) {
      state.changePassword = Boolean(action.payload);
    },
    logoutAuth(state) {
      state.token = "";
      state.currUser = null;
      state.authInitialized = false;
      state.changePassword = false;
      state.loginLoading = false;
    },
  },
});

export const {
  setAuthToken,
  setCurrUser,
  setLoginLoading,
  setAuthInitialized,
  setChangePassword,
  logoutAuth,
} = authSlice.actions;

export default authSlice.reducer;
