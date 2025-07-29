import { message, notification } from "antd";
import axios from "axios";
import jwtDecode from "jwt-decode";
import { createContext, useContext, useReducer, useState } from "react";
import { useEffect } from "react";
import { getTimestamp }  from "../App/utils/timeProvider"
const AuthContext = createContext();

const dataReducer = (state, action) => {
  switch (action.type) {
    case "SET_STATE":
      let { payload } = action;
      localStorage.setItem(payload.key, JSON.stringify(payload.value));
      return { ...state, [payload.key]: payload.value };
    default:
      return state; // <-- Fix: return current state, not {}
  }
};

// Utility function to check if the device is a tablet
const isTablet = () => {
  const userAgent = navigator.userAgent.toLowerCase();

  // Simple tablet detection
  const isTabletDevice = /(tablet|ipad|playbook|silk)|(android(?!.*mobile))/i.test(userAgent);

  // Additional check for iPads with newer iOS that identify as Macintosh
  const isIpadOS = navigator.maxTouchPoints &&
    navigator.maxTouchPoints > 2 &&
    /MacIntel/.test(navigator.platform);

  return isTabletDevice || isIpadOS;
};

// Utility function to safely set cookies that works across devices
const setCrossPlatformCookie = (name, value, days = 7) => {
  const expires = days ? `; max-age=${days * 24 * 60 * 60}` : '';
  const secureFlag = window.location.protocol === 'https:' ? '; secure' : '';
  const sameSite = isTablet() ? '; SameSite=None' : '; SameSite=Lax';

  document.cookie = `${name}=${value || ''}; path=/${expires}${sameSite}${secureFlag}`;
};

const AuthProvider = ({ children }) => {
  // Get token from either cookie or localStorage (fallback)
  const cookieToken = document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  );
  const localStorageToken = localStorage.getItem('authToken');

  // Use cookie by default, but fall back to localStorage on tablets where cookies might be restricted
  const localAuthToken = cookieToken || localStorageToken;
  const localCurrentUser = JSON.parse(localStorage.getItem("user"));

  const [token, setToken] = useState(localAuthToken);
  const [currUser, setCurrUser] = useState(localCurrentUser);
  const [changePassword, setChangePassword] = useState(false);

  const [loginLoading, setLoginLoading] = useState(false);

  const getCurrentUser = async (authToken) => {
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
      });
      return currentUserRes;
    } catch (error) {
      console.log("getCurrentUser error", error?.response?.data?.message);
      notification.error({
        message:
          error?.response?.data?.message?.toString() ?? "Something went wrong!",
      });
      return;
    }
  };

  const loginHandler = async (values) => {
    const formData = new FormData();
    formData.append("contact", values?.contact);
    formData.append("password", values?.password);
    setLoginLoading(true);
    try {
      const loginResponse = await axios.post(`/token/`, formData);
      const currUserResponse = await getCurrentUser(
        loginResponse?.data?.access
      );
      if (currUserResponse == undefined || !currUserResponse) {
        return;
      }
      setToken(loginResponse?.data?.access);
      setCurrUser(currUserResponse?.data);
      if (loginResponse?.data?.access && currUserResponse) {
        setCrossPlatformCookie('token', loginResponse?.data?.access);

        // Fallback to localStorage as well to ensure authentication works on tablets
        localStorage.setItem('authToken', loginResponse?.data?.access);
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
          //ADDING SERVICES CHARGES
          if (currUserResponse?.data?.service_charges) {
            branchDetails.service_charges =
              currUserResponse?.data?.service_charges;
          }
          //ADDING DEFAULT SELECTED  BRANCH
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
        if (currUserResponse?.data?.roles?.id == 6) {
          window.location.replace("/pause-equeue");
        } else window.location.reload();
      }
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

  // Function to handle token expiry
  const handleTokenExpiry = () => {
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        const expiryTime = decodedToken.exp * 1000; // Convert expiry to milliseconds
        const currentTime = getTimestamp(); // Get current time in milliseconds

        if (expiryTime < currentTime) {
          // Token already expired, log out immediately and redirect to login
          logoutHandler();
        } else {
          // Set a timeout to log out when the token expires
          const timeUntilExpiry = expiryTime - currentTime;
          const timeInMinutes = Math.floor(timeUntilExpiry / 60000);
          console.log("Token will expire in:", timeInMinutes, "minutes");
          setTimeout(() => {
            // Token expired, log out and redirect to login
            logoutHandler();
          }, timeUntilExpiry);
        }
      } catch (error) {
        // If token is invalid and can't be decoded, clear and redirect
        console.error("Invalid token:", error);
        clearTokenAndRedirect();
      }
    }
  };

  // Use useEffect to monitor token changes and handle expiry
  useEffect(() => {
    handleTokenExpiry();
  }, [token]); // Re-run when the token changes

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
        // Fallback to localStorage as well
        localStorage.setItem('authToken', accessToken);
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
          //ADDING SERVICES CHARGES
          if (currUserResponse?.data?.service_charges) {
            branchDetails.service_charges =
              currUserResponse?.data?.service_charges;
          }
          //ADDING DEFAULT SELECTED  BRANCH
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
      // const loginResponse = await axios.post(`/token/`, value);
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
          //ADDING SERVICES CHARGES
          if (currUserResponse?.data?.service_charges) {
            branchDetails.service_charges =
              currUserResponse?.data?.service_charges;
          }
          //ADDING DEFAULT SELECTED  BRANCH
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
      // Fallback to localStorage as well
      localStorage.setItem('authToken', value);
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

  // Clear token and redirect to login page
  const clearTokenAndRedirect = () => {
    setToken("");
    setCurrUser(null);

    // Clear all localStorage
    localStorage.clear();

    // Clear cookie with all attributes that might be set
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax;";
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=None; secure;";

    // Also remove the localStorage backup
    localStorage.removeItem('authToken');

    // Clear browser cache for current page (doesn't clear all cache)
    if (window.caches) {
      caches.keys().then(function (names) {
        for (let name of names) {
          caches.delete(name);
        }
      });
    }

    // Redirect to login page (current implementation was missing this)
    window.location.href = '/login';
  };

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
          // Still redirect to login in case of error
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

  // Check for expired token on component mount and during render
  useEffect(() => {
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        if (decodedToken.exp * 1000 < getTimestamp()) {
          // Token is expired, clear and redirect
          clearTokenAndRedirect();
        }
      } catch (error) {
        // If token is invalid, clear and redirect
        console.error("Invalid token:", error);
        clearTokenAndRedirect();
      }
    }
  }, []);

  // Check token expiry on mount and on token change
  useEffect(() => {
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        if (decodedToken.exp * 1000 < getTimestamp()) {
          clearTokenAndRedirect();
        } else {
          // Set timeout for future expiry
          const timeUntilExpiry = decodedToken.exp * 1000 - getTimestamp();
          const timeoutId = setTimeout(clearTokenAndRedirect, timeUntilExpiry);
          return () => clearTimeout(timeoutId);
        }
      } catch (error) {
        clearTokenAndRedirect();
      }
    }
  }, [token]);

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