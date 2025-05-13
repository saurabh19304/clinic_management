import { message, notification } from "antd";
import axios from "axios";
import jwtDecode from "jwt-decode";
import { createContext, useContext, useReducer, useState } from "react";
import { useEffect } from "react";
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

const AuthProvider = ({ children }) => {
  const localAuthToken = document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  );
  const localCurrentUser = JSON.parse(localStorage.getItem("user"));

  const [token, setToken] = useState(localAuthToken);
  const [currUser, setCurrUser] = useState(localCurrentUser);
  const [changePassword, setChangePassword] = useState(false);

  const [loginLoading, setLoginLoading] = useState(false);

  const getCurrentUser = async (authToken) => {
    try {
      const localToken = document.cookie.replace(
        /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
        "$1"
      );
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
        document.cookie = `token=${loginResponse?.data?.access}; path=/`;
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
        const currentTime = Date.now();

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
      const accessToken = document.cookie.replace(
        /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
        "$1"
      );
      const currUserResponse = await getCurrentUser(accessToken);
      setToken(accessToken);
      setCurrUser(currUserResponse?.data);

      if (accessToken) {
        document.cookie = `token=${accessToken}; path=/`;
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
      document.cookie = `token=${value}; path=/`;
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
    
    // Clear cookie
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    
    // Clear browser cache for current page (doesn't clear all cache)
    if (window.caches) {
      caches.keys().then(function(names) {
        for (let name of names) {
          caches.delete(name);
        }
      });
    }
    
    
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
        if (decodedToken.exp * 1000 < Date.now()) {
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
        if (decodedToken.exp * 1000 < Date.now()) {
          clearTokenAndRedirect();
        } else {
          // Set timeout for future expiry
          const timeUntilExpiry = decodedToken.exp * 1000 - Date.now();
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