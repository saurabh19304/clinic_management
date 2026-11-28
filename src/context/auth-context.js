
import { message, notification } from "antd";
import axios from "axios";
import jwtDecode from "jwt-decode";
import { createContext, useCallback, useContext, useReducer, useState } from "react";
import { useEffect } from "react";
import { getTimestamp } from "../App/utils/timeProvider";
import { store } from "../App/redux/store";
import {
  setAuthToken,
  setCurrUser as setReduxCurrUser,
  setLoginLoading as setReduxLoginLoading,
  setAuthInitialized as setReduxAuthInitialized,
  setChangePassword as setReduxChangePassword,
  logoutAuth,
} from "../App/redux/features/authSlice";

const AuthContext = createContext();

const dataReducer = (state, action) => {
  switch (action.type) {
    case "SET_STATE":
      let { payload } = action;
      localStorage.setItem(payload.key, JSON.stringify(payload.value));
      return { ...state, [payload.key]: payload.value };
    default:
      return state;
  }
};


const isTablet = () => {
  const userAgent = navigator.userAgent.toLowerCase();
  const isTabletDevice = /(tablet|ipad|playbook|silk)|(android(?!.*mobile))/i.test(userAgent);
  const isIpadOS = navigator.maxTouchPoints && navigator.maxTouchPoints > 2 && /MacIntel/.test(navigator.platform);
  return isTabletDevice || isIpadOS;
};


const setCrossPlatformCookie = (name, value, days = 7) => {
  const expires = days ? `; max-age=${days * 24 * 60 * 60}` : '';
  const secureFlag = window.location.protocol === 'https:' ? '; secure' : '';
  const sameSite = isTablet() ? '; SameSite=None' : '; SameSite=Lax';
  document.cookie = `${name}=${value || ''}; path=/${expires}${sameSite}${secureFlag}`;
};

/**
 * Calculates the timestamp for the upcoming 01:00 AM.
 * If the current time is before 01:00 AM, it returns today's 01:00 AM.
 * If the current time is after 01:00 AM, it returns tomorrow's 01:00 AM.
 * @returns {number} The timestamp of the next 01:00 AM.
 */
const getNext1AMTimestamp = () => {
  const now = new Date();
  const oneAM = new Date(now);
  oneAM.setHours(1, 0, 0, 0); // Set time to 01:00:00


  if (now.getTime() > oneAM.getTime()) {
    oneAM.setDate(oneAM.getDate() + 1);
  }

  return oneAM.getTime();
};

const AuthProvider = ({ children }) => {
  const cookieToken = document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  );
  const localStorageToken = localStorage.getItem('authToken');
  const localAuthToken = cookieToken || localStorageToken;
  const localCurrentUser = JSON.parse(localStorage.getItem("user"));

  const [token, setToken] = useState(localAuthToken);
  const [currUser, setCurrUser] = useState(localCurrentUser);
  const [changePassword, setChangePassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  // Stale-while-revalidate: If we have a cached user and token, allow instant render without blocking on Slow 4G
  const [authInitialized, setAuthInitialized] = useState(Boolean(localAuthToken && localCurrentUser));

  useEffect(() => {
    try {
      store.dispatch(setAuthToken(token));
      store.dispatch(setReduxCurrUser(currUser));
      store.dispatch(setReduxLoginLoading(loginLoading));
      store.dispatch(setReduxAuthInitialized(authInitialized));
      store.dispatch(setReduxChangePassword(changePassword));
    } catch (_) { }
  }, [token, currUser, loginLoading, authInitialized, changePassword]);

  const getCurrentUser = useCallback(async (authToken, options = {}) => {
    const { silent = false } = options;
    try {
      const cookieToken = document.cookie.replace(
        /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
        "$1"
      );
      const localStorageToken = localStorage.getItem('authToken');
      const localToken = cookieToken || localStorageToken;
      const currentUserRes = await axios.get(`apiV1/current-user/`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `JWT ${authToken ?? localToken}`,
        },
        timeout: 15000,
      });
      return currentUserRes;
    } catch (error) {
      console.log("getCurrentUser error", error?.response?.data?.message);
      if (!silent) {
        notification.error({
          message:
            error?.response?.data?.message?.toString() ?? "Something went wrong!",
        });
      }
      return;
    }
  }, []);

  const clearAuthState = useCallback(() => {
    setToken("");
    setCurrUser(null);
    try {
      store.dispatch(logoutAuth());
    } catch (_) { }
    try {
      // Preserve doctor prescription configuration across logout/login cycles
      const preservedSettings = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (
          k &&
          (k.startsWith("rx_settings_") ||
            k.startsWith("doctor_rx_settings_") ||
            k.startsWith("has_seen_vac_tour_") ||
            k.startsWith("has_seen_growth_chart_tour_") ||
            k === "rx_settings_default" ||
            k === "settings")
        ) {
          preservedSettings.push({ key: k, value: localStorage.getItem(k) });
        }
      }
      localStorage.clear();
      preservedSettings.forEach(({ key, value }) => {
        if (value) localStorage.setItem(key, value);
      });
    } catch (e) {
      localStorage.clear();
    }
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax;";
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=None; secure;";
  }, []);

  const loginHandler = async (values) => {
    const formData = new FormData();
    formData.append("contact", values?.contact);
    formData.append("password", values?.password);
    setLoginLoading(true);
    try {
      const loginResponse = await axios.post(`/token/`, formData, { timeout: 15000 });
      const currUserResponse = await getCurrentUser(
        loginResponse?.data?.access
      );
      if (currUserResponse === undefined || !currUserResponse) {
        throw new Error("Authentication succeeded but failed to load user profile. Please try logging in again.");
      }
      setToken(loginResponse?.data?.access);
      setCurrUser(currUserResponse?.data);
      if (loginResponse?.data?.access && currUserResponse) {
        setCrossPlatformCookie('token', loginResponse?.data?.access);
        localStorage.setItem('authToken', loginResponse?.data?.access);
        localStorage.setItem('jwt_token', loginResponse?.data?.access);

        if (loginResponse?.data?.refresh) {
          localStorage.setItem('refreshToken', loginResponse?.data?.refresh);
        }


        const expiryTime = getNext1AMTimestamp();
        localStorage.setItem('fixedTokenExpiry', expiryTime.toString());
      }
      if (currUserResponse?.data) {
        localStorage.setItem("user", JSON.stringify(currUserResponse?.data));
        if (currUserResponse?.data?.master_data) {
          localStorage.setItem(
            "selectedDoctor",
            JSON.stringify(currUserResponse?.data?.master_data?.id ?? "")
          );
          localStorage.setItem(
            "selectedDoctorDetails",
            JSON.stringify(currUserResponse?.data?.master_data)
          );
        }
        if (currUserResponse?.data?.default_branch) {
          let branchDetails = currUserResponse?.data?.default_branch;
          if (currUserResponse?.data?.service_charges) {
            branchDetails.service_charges =
              currUserResponse?.data?.service_charges;
          }
          localStorage.setItem(
            "selectedBranch",
            JSON.stringify(branchDetails?.id ?? "")
          );
          localStorage.setItem(
            "selectedBranchDetails",
            JSON.stringify(branchDetails)
          );
        }
      }
      if (currUserResponse) {
        if (currUserResponse?.data?.roles?.id === 6) {
          window.location.replace("/pause-equeue");
        } else window.location.reload();
      }
    } catch (error) {
      const isTimeout = error.code === 'ECONNABORTED' || error.message?.includes('timeout');
      const isNetworkError = !error.response && (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error'));
      notification.error({
        message: isTimeout
          ? "Connection timed out. Please check your internet connection."
          : isNetworkError
            ? "Network connection failed. Please check your internet connection."
            : error?.message && error.message.includes("failed to load user profile")
              ? error.message
              : error?.response?.data?.message ??
              error?.response?.data?.detail ??
              "Invalid credentials. Please check your contact and password.",
      });
    } finally {
      setLoginLoading(false);
    }
  };

  const refetchCurrentUser = async () => {
    try {
      const cookieToken = document.cookie.replace(
        /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
        "$1"
      );
      const localStorageToken = localStorage.getItem('authToken');
      const accessToken = cookieToken || localStorageToken;
      const currUserResponse = await getCurrentUser(accessToken);
      setToken(accessToken);
      setCurrUser(currUserResponse?.data);

      if (accessToken) {
        setCrossPlatformCookie('token', accessToken);
        localStorage.setItem('authToken', accessToken);
        localStorage.setItem('jwt_token', accessToken);
      }
      if (currUserResponse?.data) {
        localStorage.setItem("user", JSON.stringify(currUserResponse?.data));
        if (currUserResponse?.data?.master_data) {
          localStorage.setItem(
            "selectedDoctor",
            JSON.stringify(currUserResponse?.data?.master_data?.id ?? "")
          );
          localStorage.setItem(
            "selectedDoctorDetails",
            JSON.stringify(currUserResponse?.data?.master_data)
          );
        }
        if (currUserResponse?.data?.default_branch) {
          let branchDetails = currUserResponse?.data?.default_branch;
          if (currUserResponse?.data?.service_charges) {
            branchDetails.service_charges =
              currUserResponse?.data?.service_charges;
          }
          localStorage.setItem(
            "selectedBranch",
            JSON.stringify(branchDetails?.id ?? "")
          );
          localStorage.setItem(
            "selectedBranchDetails",
            JSON.stringify(branchDetails)
          );
        }
      }
      window.location.reload();
    } catch (error) {
      notification.error({
        message:
          error?.response?.data?.message ??
          error?.response?.data?.detail ??
          "Something went wrong!",
      });
    } finally {
      setLoginLoading(false);
    }
  };

  const otpHandler = async (value) => {
    setLoginLoading(true);
    try {
      const currUserResponse = await getCurrentUser(value);
      setToken(value);
      setCurrUser(currUserResponse?.data);
      message.success("Successfully logged in!");

      if (currUserResponse?.data) {
        localStorage.setItem("user", JSON.stringify(currUserResponse?.data));
        if (currUserResponse?.data?.master_data) {
          localStorage.setItem(
            "selectedDoctor",
            JSON.stringify(currUserResponse?.data?.master_data?.id ?? "")
          );
          localStorage.setItem(
            "selectedDoctorDetails",
            JSON.stringify(currUserResponse?.data?.master_data)
          );
        }
        if (currUserResponse?.data?.default_branch) {
          let branchDetails = currUserResponse?.data?.default_branch;
          if (currUserResponse?.data?.service_charges) {
            branchDetails.service_charges =
              currUserResponse?.data?.service_charges;
          }
          localStorage.setItem(
            "selectedBranch",
            JSON.stringify(branchDetails?.id ?? "")
          );
          localStorage.setItem(
            "selectedBranchDetails",
            JSON.stringify(branchDetails)
          );
        }
      }
      setCrossPlatformCookie('token', value);
      localStorage.setItem('authToken', value);
      localStorage.setItem('jwt_token', value);


      const expiryTime = getNext1AMTimestamp();
      localStorage.setItem('fixedTokenExpiry', expiryTime.toString());

      window.location.reload();
    } catch (error) {
      notification.error({
        message:
          error?.response?.data?.message ??
          error?.response?.data?.detail ??
          "Something went wrong!",
      });
    } finally {
      setLoginLoading(false);
    }
  };


  const clearTokenAndRedirect = useCallback(() => {
    clearAuthState();


    if (window.caches) {
      caches.keys().then(function (names) {
        for (let name of names) {
          caches.delete(name);
        }
      });
    }


    window.location.href = '/login';
  }, [clearAuthState]);

  const logoutHandler = () => {
    const defaultBranch = currUser?.default_branch?.id;
    if (defaultBranch) {
      setLoginLoading(true);
      axios
        .post(`/apiV1/change-branch/`, {
          current_branch: defaultBranch,
        })
        .then(() => {
          clearTokenAndRedirect();
        })
        .catch((err) => {
          console.log("Something went wrong!", err);
          clearTokenAndRedirect();
        })
        .finally(() => {
          setLoginLoading(false);
        });
    } else {
      clearTokenAndRedirect();
    }
  };

  const changePasswordHandler = () => {
    setChangePassword(!changePassword);
  };


  useEffect(() => {
    if (token) {

      const fixedExpiryTime = localStorage.getItem('fixedTokenExpiry');

      if (fixedExpiryTime) {

        const currentTime = getTimestamp();
        const expiryTime = parseInt(fixedExpiryTime);

        if (expiryTime < currentTime) {

          clearTokenAndRedirect();
        } else {

          const timeUntilExpiry = expiryTime - currentTime;
          const timeoutId = setTimeout(clearTokenAndRedirect, timeUntilExpiry);
          return () => clearTimeout(timeoutId);
        }
      } else {

        try {
          const decodedToken = jwtDecode(token);
          if (decodedToken.exp * 1000 < getTimestamp()) {
            // Token is expired. The interceptor will handle refreshing it when an API is called.
            // We no longer automatically clear and redirect here, to allow background refreshes.
          } else {
            // Let the interceptor handle it upon next request instead of eagerly logging out
          }
        } catch (error) {

          console.error("Invalid token:", error);
          clearTokenAndRedirect();
        }
      }
    }
  }, [clearTokenAndRedirect, token]); // Dependency array ensures this runs when token changes

  useEffect(() => {
    let isMounted = true;

    const bootstrapAuth = async () => {
      if (!localAuthToken) {
        if (isMounted) {
          setAuthInitialized(true);
        }
        return;
      }

      try {
        const currUserResponse = await getCurrentUser(localAuthToken, {
          silent: true,
        });

        if (!isMounted) {
          return;
        }

        if (currUserResponse?.data) {
          setToken(localAuthToken);
          setCurrUser(currUserResponse.data);
          localStorage.setItem("user", JSON.stringify(currUserResponse.data));
        } else {
          clearAuthState();
        }
      } catch (error) {
        if (isMounted) {
          clearAuthState();
        }
      } finally {
        if (isMounted) {
          setAuthInitialized(true);
        }
      }
    };

    bootstrapAuth();

    return () => {
      isMounted = false;
    };
  }, [clearAuthState, getCurrentUser, localAuthToken]);

  const [dataState, dispatch] = useReducer(dataReducer, currUser);

  return (
    <AuthContext.Provider
      value={{
        token,
        currUser,
        loginHandler,
        logoutHandler,
        otpHandler,
        refetchCurrentUser,
        loginLoading,
        authInitialized,
        changePassword,
        changePasswordHandler,
        dispatch,
        dataState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => useContext(AuthContext);

export { useAuth, AuthProvider };
