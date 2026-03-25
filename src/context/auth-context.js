
import { message, notification } from "antd";
import axios from "axios";
import jwtDecode from "jwt-decode";
import { createContext, useCallback, useContext, useReducer, useState } from "react";
import { useEffect } from "react";
import { getTimestamp } from "../App/utils/timeProvider";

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

// Utility function to check if the device is a tablet
const isTablet = () => {
  const userAgent = navigator.userAgent.toLowerCase();
  const isTabletDevice = /(tablet|ipad|playbook|silk)|(android(?!.*mobile))/i.test(userAgent);
  const isIpadOS = navigator.maxTouchPoints && navigator.maxTouchPoints > 2 && /MacIntel/.test(navigator.platform);
  return isTabletDevice || isIpadOS;
};

// Utility function to safely set cookies that works across devices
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

  // If it's already past 01:00 AM today, set it to 01:00 AM tomorrow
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
  const [authInitialized, setAuthInitialized] = useState(false);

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
    localStorage.clear();
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax;";
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=None; secure;";
  }, []);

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
      if (currUserResponse === undefined || !currUserResponse) {
        return;
      }
      setToken(loginResponse?.data?.access);
      setCurrUser(currUserResponse?.data);
      if (loginResponse?.data?.access && currUserResponse) {
        setCrossPlatformCookie('token', loginResponse?.data?.access);
        localStorage.setItem('authToken', loginResponse?.data?.access);

        // Set the fixed expiry at 01:00 AM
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

      // Set the fixed expiry at 01:00 AM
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

  // Clear token and redirect to login page
  const clearTokenAndRedirect = useCallback(() => {
    clearAuthState();

    // Clear browser cache for current page
    if (window.caches) {
      caches.keys().then(function (names) {
        for (let name of names) {
          caches.delete(name);
        }
      });
    }

    // Redirect to login page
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

  // Check token expiry on mount and on token change
  useEffect(() => {
    if (token) {
      // First, check for our new fixed expiry time
      const fixedExpiryTime = localStorage.getItem('fixedTokenExpiry');

      if (fixedExpiryTime) {
        // Fixed-time expiry logic
        const currentTime = getTimestamp();
        const expiryTime = parseInt(fixedExpiryTime);

        if (expiryTime < currentTime) {
          // Token expired, clear and redirect
          clearTokenAndRedirect();
        } else {
          // Set timeout for future expiry at 01:00 AM
          const timeUntilExpiry = expiryTime - currentTime;
          const timeoutId = setTimeout(clearTokenAndRedirect, timeUntilExpiry);
          return () => clearTimeout(timeoutId);
        }
      } else {
        // Fallback to JWT's relative expiry if fixed time is not set
        try {
          const decodedToken = jwtDecode(token);
          if (decodedToken.exp * 1000 < getTimestamp()) {
            clearTokenAndRedirect();
          } else {
            const timeUntilExpiry = decodedToken.exp * 1000 - getTimestamp();
            const timeoutId = setTimeout(clearTokenAndRedirect, timeUntilExpiry);
            return () => clearTimeout(timeoutId);
          }
        } catch (error) {
          // If token is invalid, clear and redirect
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
