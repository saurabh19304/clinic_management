import {
  Button,
  Col,
  Divider,
  Form,
  Input,
  Row,
  message,
  notification,
} from "antd";
import React, { useEffect, useState, useRef } from "react";
import { useAuth } from "../../../context/auth-context";
import { Navigate } from "react-router-dom";
import axios from "axios";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import MyDesktop from "../../component/UtilComponents/MyDesktop";
import { YoutubeFilled } from "@ant-design/icons";
import Logo from "../../assest/images/welldone.png"

// Configure axios with proper base URL for iOS compatibility
const api = axios.create({
  baseURL: window.location.origin, // Use current origin as base
  timeout: 30000, // 30 seconds timeout for iOS
  headers: {
    'Content-Type': 'application/json',
  }
});

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url, config.data);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.config.url, response.status, response.data);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.config?.url, error.response?.status, error.message);
    
    // iOS specific error handling
    if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
      message.error('Network connection failed. Please check your internet connection and try again.');
    } else if (error.response?.status === 401) {
      message.error('Invalid credentials. Please check your contact and password.');
    } else if (error.response?.status === 404) {
      message.error('Service not found. Please try again later.');
    } else if (error.response?.status >= 500) {
      message.error('Server error. Please try again later.');
    } else {
      message.error(error.response?.data?.message || 'An error occurred. Please try again.');
    }
    
    return Promise.reject(error);
  }
);

const LoginPage = () => {
  const authValue = useAuth();
  const { loginHandler, loginLoading, otpHandler } = authValue;
  const [loading, setLoading] = useState(false);
  
  // Login OTP states
  const [loginOTP, setLoginOTP] = useState(false);
  const [loginOTPReceived, setLoginOTPReceived] = useState(false);
  const [loginContact, setLoginContact] = useState("");
  const [loginForm] = Form.useForm();

  // Registration states
  const [register, setRegister] = useState(false);
  const [registrationStep, setRegistrationStep] = useState(1); // 1: Initial form, 2: OTP verification, 3: Password creation
  const [registerForm] = Form.useForm();

  // User existence validation states for registration
  const [userExistsCheckLoading, setUserExistsCheckLoading] = useState(false);
  const [userExists, setUserExists] = useState(false);
  const [contactChecked, setContactChecked] = useState("");
  const [contactToCheck, setContactToCheck] = useState("");
  const checkUserTimeoutRef = useRef(null);

  // User existence validation states for login
  const [loginUserCheckLoading, setLoginUserCheckLoading] = useState(false);
  const [loginContactToCheck, setLoginContactToCheck] = useState("");
  const checkLoginUserTimeoutRef = useRef(null);

  // Timer states
  const [seconds, setSeconds] = useState(300);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef(null);

  // iOS detection
  const isIOS = () => {
    return [
      'iPad Simulator',
      'iPhone Simulator',
      'iPod Simulator',
      'iPad',
      'iPhone',
      'iPod'
    ].includes(navigator.platform)
    // iPad on iOS 13 detection
    || (navigator.userAgent.includes("Mac") && "ontouchend" in document);
  };

  // Slider settings
  const settings = {
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    dots: true,
    infinite: true,
    arrows: false,
    // iOS specific fixes for slider
    swipe: isIOS() ? true : undefined,
    touchMove: isIOS() ? true : undefined,
    useCSS: isIOS() ? true : undefined,
  };

  // Check if we're in an iframe from welldonehealth.in - iOS compatible version
  const isFromWellDoneSite = () => {
    try {
      // Check if we're in an iframe and the parent is welldonehealth.in
      // iOS specific handling for iframe detection
      if (window.self !== window.top) {
        return document.referrer.includes('welldonehealth.in');
      }
      
      // Additional check for iOS where referrer might be empty
      if (isIOS() && window.parent !== window) {
        try {
          const parentLocation = window.parent.location.href;
          return parentLocation.includes('welldonehealth.in');
        } catch (e) {
          // If we can't access parent.location due to security, fall back to referrer
          return document.referrer.includes('welldonehealth.in');
        }
      }
      
      return false;
    } catch (e) {
      // If we can't access window.top, we're probably in an iframe
      return document.referrer.includes('welldonehealth.in');
    }
  };

  // Enhanced login success message to parent window - iOS compatible
  const sendLoginSuccessMessage = (userData = null, token = null) => {
    try {
      const fromWellDoneSite = isFromWellDoneSite();
      
      if (fromWellDoneSite) {
        const messageData = {
          type: "LOGIN_SUCCESS",
          user: userData || authValue?.currUser,
          token: token || localStorage.getItem("token"),
          source: 'clinic.welldonehealth.in',
          timestamp: new Date().toISOString(),
          redirectUrl: '/dashboard',
          isIOS: isIOS() // Include iOS flag for parent window handling
        };
        
        // iOS specific postMessage handling
        if (isIOS()) {
          // For iOS, try multiple methods to ensure message delivery
          try {
            window.parent.postMessage(messageData, "*");
            
            // Fallback to specific origin
            setTimeout(() => {
              try {
                window.parent.postMessage(
                  messageData,
                  "https://welldonehealth.in"
                );
              } catch (e) {
                console.warn('Secondary postMessage attempt failed:', e);
              }
            }, 100);
          } catch (e) {
            console.warn('Primary postMessage attempt failed:', e);
          }
        } else {
          // Standard postMessage for non-iOS devices
          window.parent.postMessage(
            messageData,
            "https://welldonehealth.in"
          );
        }
        
        console.log('Login success message sent to parent window');
        
        // Set flags for cross-tab communication with iOS specific handling
        try {
          localStorage.setItem('welldone_login_success', 'true');
          localStorage.setItem('welldone_user_data', JSON.stringify(messageData));
          
          // iOS specific fallback: use sessionStorage as backup
          if (isIOS()) {
            sessionStorage.setItem('welldone_login_success', 'true');
            sessionStorage.setItem('welldone_user_data', JSON.stringify(messageData));
          }
        } catch (e) {
          console.warn('Storage operation failed:', e);
        }
        
        return true; // Message sent successfully
      }
    } catch (error) {
      console.warn('Could not send message to parent window:', error);
    }
    return false; // Message not sent
  };

  // Handle navigation to external URLs - iOS compatible
  const handleExternalNavigation = (url, openInNewTab = false) => {
    if (isFromWellDoneSite()) {
      // Notify parent to handle the navigation
      try {
        window.parent.postMessage({
          type: "NAVIGATION_REQUEST",
          url: url,
          openInNewTab: openInNewTab,
          isIOS: isIOS()
        }, "*");
        
        // iOS specific fallback
        if (isIOS()) {
          setTimeout(() => {
            try {
              window.parent.postMessage({
                type: "NAVIGATION_REQUEST",
                url: url,
                openInNewTab: openInNewTab,
                isIOS: isIOS()
              }, "https://welldonehealth.in");
            } catch (e) {
              console.warn('Fallback navigation message failed:', e);
            }
          }, 100);
        }
      } catch (e) {
        console.warn('Navigation message failed:', e);
      }
    } else {
      // Direct navigation
      if (openInNewTab) {
        window.open(url, '_blank');
      } else {
        window.location.href = url;
      }
    }
  };

  // Timer effect - iOS compatible
  useEffect(() => {
    if (isActive) {
      if (seconds > 0) {
        timerRef.current = setInterval(() => {
          setSeconds((seconds) => seconds - 1);
        }, 1000);
      } else {
        setSeconds(0);
        setIsActive(false);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isActive, seconds]);

  // iOS specific visibility change handler
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (isIOS() && document.hidden && isActive) {
        // When app goes to background on iOS, pause timer
        setIsActive(false);
        
        // Store current time to calculate elapsed time when returning
        localStorage.setItem('timer_pause_time', new Date().toISOString());
      } else if (isIOS() && !document.hidden && !isActive && seconds > 0) {
        // When app returns from background on iOS, calculate elapsed time
        const pauseTime = localStorage.getItem('timer_pause_time');
        if (pauseTime) {
          const elapsed = Math.floor((new Date() - new Date(pauseTime)) / 1000);
          const newSeconds = Math.max(0, seconds - elapsed);
          
          if (newSeconds > 0) {
            setSeconds(newSeconds);
            setIsActive(true);
          } else {
            setSeconds(0);
          }
          
          localStorage.removeItem('timer_pause_time');
        }
      }
    };

    if (isIOS()) {
      document.addEventListener('visibilitychange', handleVisibilityChange);
      
      return () => {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }
  }, [isActive, seconds, isIOS()]);

  // Listen for storage events (cross-tab communication) - iOS compatible
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'welldone_login_success' && e.newValue === 'true') {
        // Login was successful in another tab
        const userData = localStorage.getItem('welldone_user_data');
        if (userData) {
          sendLoginSuccessMessage(JSON.parse(userData));
        }
      }
    };

    // iOS specific handling
    if (isIOS()) {
      // For iOS, also check sessionStorage as fallback
      const checkSessionStorage = () => {
        try {
          const loginSuccess = sessionStorage.getItem('welldone_login_success');
          if (loginSuccess === 'true') {
            const userData = sessionStorage.getItem('welldone_user_data');
            if (userData) {
              sendLoginSuccessMessage(JSON.parse(userData));
            }
          }
        } catch (e) {
          console.warn('SessionStorage access failed:', e);
        }
      };
      
      // Check immediately
      checkSessionStorage();
      
      // Set up interval to check sessionStorage as fallback for iOS
      const intervalId = setInterval(checkSessionStorage, 1000);
      
      return () => {
        window.removeEventListener('storage', handleStorageChange);
        clearInterval(intervalId);
      };
    } else {
      window.addEventListener('storage', handleStorageChange);
      
      return () => {
        window.removeEventListener('storage', handleStorageChange);
      };
    }
  }, [isIOS()]);

  // Listen for messages from parent window - iOS compatible
  useEffect(() => {
    const handleMessage = (event) => {
      // iOS specific handling for message origin
      const isWellDoneOrigin = event.origin === "https://welldonehealth.in" || 
                              (isIOS() && event.origin.includes('welldonehealth'));
      
      if (!isWellDoneOrigin) return;
      
      if (event.data.type === "LOGIN_SUCCESS_ACK") {
        console.log('Parent acknowledged login success');
      }
      
      if (event.data.type === "REDIRECT_REQUEST") {
        // Parent is requesting redirect
        window.location.href = event.data.url;
      }
    };

    window.addEventListener('message', handleMessage);
    
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [isIOS()]);

  // Handle all internal links to work with parent window - iOS compatible
  useEffect(() => {
    const handleInternalLinks = (e) => {
      const link = e.target.closest('a');
      if (link && link.href) {
        // Check if it's an external navigation
        const isExternalNav = link.href.includes('practice.welldonehealth.in') || 
                              link.href.includes('welldonehealth.in') ||
                              link.getAttribute('data-external') === 'true';
        
        if (isExternalNav && isFromWellDoneSite()) {
          e.preventDefault();
          const openInNewTab = e.ctrlKey || e.metaKey || link.target === '_blank';
          handleExternalNavigation(link.href, openInNewTab);
        }
      }
    };

    // iOS specific handling for both click and touch events
    if (isIOS()) {
      const handleTouchStart = (e) => {
        const link = e.target.closest('a');
        if (link) {
          // Store touch start time for iOS
          link.dataset.touchStartTime = new Date().getTime();
        }
      };
      
      const handleTouchEnd = (e) => {
        const link = e.target.closest('a');
        if (link) {
          const touchStartTime = parseInt(link.dataset.touchStartTime || '0');
          const touchEndTime = new Date().getTime();
          
          // If it was a quick tap (less than 200ms), treat as click
          if (touchEndTime - touchStartTime < 200) {
            handleInternalLinks(e);
          }
        }
      };
      
      document.addEventListener('click', handleInternalLinks);
      document.addEventListener('touchstart', handleTouchStart);
      document.addEventListener('touchend', handleTouchEnd);
      
      return () => {
        document.removeEventListener('click', handleInternalLinks);
        document.removeEventListener('touchstart', handleTouchStart);
        document.removeEventListener('touchend', handleTouchEnd);
      };
    } else {
      document.addEventListener('click', handleInternalLinks);
      
      return () => {
        document.removeEventListener('click', handleInternalLinks);
      };
    }
  }, [isIOS()]);

  // Send login success message when already logged in and component mounts
  useEffect(() => {
    if (authValue?.token && isFromWellDoneSite()) {
      const messageSent = sendLoginSuccessMessage();
      if (messageSent) {
        // If message was sent to parent, we'll wait for parent to handle redirect
        console.log('User already logged in, notified parent window');
      }
    }
  }, [authValue?.token, isIOS()]);

  // Debounced user existence check effect for registration
  useEffect(() => {
    if (contactToCheck && register && registrationStep === 1) {
      // Clear previous timeout
      if (checkUserTimeoutRef.current) {
        clearTimeout(checkUserTimeoutRef.current);
      }
      
      // Set new timeout for debounced check
      checkUserTimeoutRef.current = setTimeout(() => {
        checkUserExists(contactToCheck);
      }, 500); // 500ms delay
    }

    return () => {
      if (checkUserTimeoutRef.current) {
        clearTimeout(checkUserTimeoutRef.current);
      }
    };
  }, [contactToCheck, register, registrationStep]);

  // Debounced user existence check effect for login
  useEffect(() => {
    if (loginContactToCheck && !register && !loginOTP) {
      // Clear previous timeout
      if (checkLoginUserTimeoutRef.current) {
        clearTimeout(checkLoginUserTimeoutRef.current);
      }
      
      // Set new timeout for debounced check
      checkLoginUserTimeoutRef.current = setTimeout(() => {
        checkLoginUserExists(loginContactToCheck);
      }, 500); // 500ms delay
    }

    return () => {
      if (checkLoginUserTimeoutRef.current) {
        clearTimeout(checkLoginUserTimeoutRef.current);
      }
    };
  }, [loginContactToCheck, register, loginOTP]);

  // Format time
  const formatTime = () => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs < 10 ? "0" + secs : secs}`;
  };

  // Reset timer - iOS compatible
  const resetTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    // iOS specific handling
    if (isIOS()) {
      try {
        localStorage.removeItem('timer_pause_time');
      } catch (e) {
        console.warn('Failed to clear timer pause time:', e);
      }
    }
    
    setSeconds(30);
    setIsActive(true);
  };

  const checkPhoneNumber = (contact) => {
    if(contact && contact.length === 10 && /^\d{10}$/.test(contact)){
      console.log("Contact is: ", contact)
      return true;
    }
    message.error("Please enter a valid 10-digit contact number.");
    return false;
  }

  // Check if user exists with given contact number for registration
  const checkUserExists = (contact) => {
    if (checkPhoneNumber(contact)) {
      setUserExistsCheckLoading(true);
      setContactChecked(contact);
      
      // Use the configured api instance instead of direct axios
      api.get(`/apiV1/user/?contact=${contact}`)
        .then((res) => {
          // If we get a successful response with data, user exists
          if (res.data && res.data.length > 0) {
            setUserExists(true);
            message.error("User already exists with this contact number. Please login instead.");
          } else {
            setUserExists(false);
          }
        })
        .catch((err) => {
          // If we get 404 or error, user doesn't exist
          if (err.response?.status === 404) {
            setUserExists(false);
          } else {
            setUserExists(false);
          }
        })
        .finally(() => {
          setUserExistsCheckLoading(false);
        });
    } else {
      setUserExists(false);
      setContactChecked("");
    }
  };

  // Check if user exists with given contact number for login
  const checkLoginUserExists = (contact) => {
    if (contact.length === 10 && /^\d{10}$/.test(contact)) {
      setLoginUserCheckLoading(true);
      
      // Use the configured api instance instead of direct axios
      api.get(`/apiV1/user/?contact=${contact}`)
        .then((res) => {
          // If we get a successful response with data, user exists - stay on login
          console.log(res.status === 200);
          if (res.status === 200) {
            console.log("User exists, staying on login form");
          } else {
            // User doesn't exist, switch to registration
            switchToRegisterWithContact(contact);
          }
        })
        .catch((err) => {
          // If we get 404 or error, user doesn't exist - switch to registration
          if (err.response?.status === 404 || err.response?.status === 400) {
            switchToRegisterWithContact(contact);
          } else {
            console.log("API error, staying on login form");
          }
        })
        .finally(() => {
          setLoginUserCheckLoading(false);
        });
    }
  };

  // Switch to registration with pre-filled contact
  const switchToRegisterWithContact = (contact) => {
    setRegister(true);
    setLoginOTP(false);
    setLoginOTPReceived(false);
    setUserExists(false);
    setContactChecked("");
    setContactToCheck("");
    setUserExistsCheckLoading(false);
    
    // Pre-fill the contact in registration form
    registerForm.setFieldsValue({ contact: contact });
    
    // Clear timers
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (checkUserTimeoutRef.current) {
      clearTimeout(checkUserTimeoutRef.current);
    }
    if (checkLoginUserTimeoutRef.current) {
      clearTimeout(checkLoginUserTimeoutRef.current);
    }
    
    // iOS specific handling
    if (isIOS()) {
      try {
        localStorage.removeItem('timer_pause_time');
      } catch (e) {
        console.warn('Failed to clear timer pause time:', e);
      }
    }
    
    setSeconds(300);
    setIsActive(false);
    
    message.info("Contact number not registered. Please complete your registration.");
  };

  // Handle contact field change during registration
  const handleContactChange = (e) => {
    const contact = e.target.value;
    if (register && registrationStep === 1) {
      // Reset states when contact changes
      setUserExists(false);
      setContactChecked("");
      
      // Set contact to check (this will trigger the debounced useEffect)
      setContactToCheck(contact);
    }
  };

  // Handle contact field change during login
  const handleLoginContactChange = (e) => {
    const contact = e.target.value;
    if (!register && !loginOTP) {
      // Set contact to check (this will trigger the debounced useEffect)
      setLoginContactToCheck(contact);
    }
  };

  // Login OTP handling
  const sendLoginOTP = (contact) => {
    setLoading(true);
    if (!checkPhoneNumber(contact)) {
      setLoading(false);
      return;
    }
    
    // Use the configured api instance instead of direct axios
    api.post(`/apiV1/generate-otp/`, { contact: contact, method: "login" })
      .then((res) => {
        setLoginOTPReceived(true);
        setLoginContact(contact);
        resetTimer();
        message.success("OTP sent to your contact number");
      })
      .catch((err) => {
        notification.error({
          message: err.response?.data?.message ?? "Something went wrong!",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Registration OTP handling
  const sendRegistrationOTP = (contact) => {
    setLoading(true);
    if (!checkPhoneNumber(contact)) {
      setLoading(false);
      return;
    }
    
    // Use the configured api instance instead of direct axios
    api.post(`/apiV1/generate-signup-otp/`, { contact: contact, method: "signup" })
      .then((res) => {
        resetTimer();
        message.success("OTP sent to your contact number");
        setRegistrationStep(2); // Move to OTP verification step
      })
      .catch((err) => {
        notification.error({
          message: err.response?.data?.message ?? "Something went wrong!",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Handle login success
  const handleLoginSuccess = (userData = null, token = null) => {
    // Send login success message to parent window
    const messageSent = sendLoginSuccessMessage(userData, token);
    
    if (messageSent) {
      // If message was sent to parent, show waiting message
      console.log('Login successful, parent notified - waiting for redirect');
      message.success('Login successful! Redirecting...');
      
      // iOS fallback: if no response in 2 seconds, navigate directly
      if (isIOS()) {
        setTimeout(() => {
          console.log('iOS fallback navigation triggered');
          window.location.href = '/dashboard';
        }, 2000);
      }
    } else {
      // Normal internal flow
      console.log('Login successful, continuing with internal flow');
      window.location.href = '/dashboard';
    }
  };

  // Handle login submission
  const handleLoginSubmit = (values) => {
    if (loginOTP) {
      if (!loginOTPReceived) {
        // Send OTP for login
        sendLoginOTP(values.contact);
      } else {
        // Verify OTP for login
        setLoading(true);
        
        // Use the configured api instance instead of direct axios
        api.post(`/apiV1/verify-otp/`, {
          contact: values.contact,
          otp: values.otp,
          method: "login",
        })
          .then((response) => {
            const token = response?.data?.token?.toString();
            const userData = response?.data?.user;
            localStorage.setItem("token", token);
            otpHandler(token);
            
            // Handle login success and notify parent
            handleLoginSuccess(userData, token);
          })
          .catch((error) => {
            message.error(
              `${error.response?.data?.message ?? "Invalid OTP. Please try again."}`
            );
          })
          .finally(() => {
            setLoading(false);
          });
      }
    } else {
      // Regular username/password login
      loginHandler(values);
      
      // Handle login success after a short delay to ensure auth state is updated
      setTimeout(() => {
        if (authValue?.token) {
          handleLoginSuccess();
        }
      }, 1000);
    }
  };

  // Handle registration form submission
  const handleRegistrationSubmit = (values) => {
    if (registrationStep === 1) {
      // Check if user exists before generating OTP
      if (userExists) {
        message.error("User already exists with this contact number. Please login instead.");
        return;
      }
      // Generate OTP
      sendRegistrationOTP(values.contact);
    } else if (registrationStep === 2) {
      // Verify OTP
      setLoading(true);
      
      // Use the configured api instance instead of direct axios
      api.post(`/apiV1/verify-signup-otp/`, {
        name: values.name,
        contact: values.contact,
        otp: values.otp,
        email: values.email
      })
        .then((response) => {
          setRegistrationStep(3);
          message.success("OTP verified successfully!");
        })
        .catch((error) => {
          message.error(
            `${error.response?.data?.message ?? "Invalid OTP. Please try again."}`
          );
        })
        .finally(() => {
          setLoading(false);
        });
    } else if (registrationStep === 3) {
      // Complete registration
      if (values.password !== values.confirm_password) {
        message.error("Confirm Password is not same as Password");
        return;
      }

      setLoading(true);
      const registrationData = {
        name: values.name,
        contact: values.contact,
        email: values.email,
        password: values.password,
        roles: 8
      };

      // Use the configured api instance instead of direct axios
      api.post("apiV1/user/", registrationData)
        .then((res) => {
          message.success("User successfully Created");
          // Login with the new credentials
          loginHandler({
            contact: values.contact,
            password: values.password
          });
          
          // Handle login success after registration
          setTimeout(() => {
            if (authValue?.token) {
              handleLoginSuccess();
            }
          }, 1000);
        })
        .catch((err) => {
          message.error("User already exists with this email or contact");
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  // Toggle login methods
  const toggleLoginMethod = () => {
    setLoginOTP((prev) => !prev);
    setLoginOTPReceived(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    // iOS specific handling
    if (isIOS()) {
      try {
        localStorage.removeItem('timer_pause_time');
      } catch (e) {
        console.warn('Failed to clear timer pause time:', e);
      }
    }
    
    setSeconds(300);
    setIsActive(false);
  };

  // Reset registration process
  const resetRegistration = () => {
    setRegister(false);
    setRegistrationStep(1);
    registerForm.resetFields();
    setUserExists(false);
    setContactChecked("");
    setContactToCheck("");
    setUserExistsCheckLoading(false);
    setLoginContactToCheck("");
    setLoginUserCheckLoading(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (checkUserTimeoutRef.current) {
      clearTimeout(checkUserTimeoutRef.current);
    }
    if (checkLoginUserTimeoutRef.current) {
      clearTimeout(checkLoginUserTimeoutRef.current);
    }
    
    // iOS specific handling
    if (isIOS()) {
      try {
        localStorage.removeItem('timer_pause_time');
      } catch (e) {
        console.warn('Failed to clear timer pause time:', e);
      }
    }
    
    setSeconds(300);
    setIsActive(false);
  };

  // Handle login to register switch
  const switchToRegister = () => {
    setRegister(true);
    setLoginOTP(false);
    setLoginOTPReceived(false);
    setUserExists(false);
    setContactChecked("");
    setContactToCheck("");
    setUserExistsCheckLoading(false);
    setLoginContactToCheck("");
    setLoginUserCheckLoading(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (checkUserTimeoutRef.current) {
      clearTimeout(checkUserTimeoutRef.current);
    }
    if (checkLoginUserTimeoutRef.current) {
      clearTimeout(checkLoginUserTimeoutRef.current);
    }
    
    // iOS specific handling
    if (isIOS()) {
      try {
        localStorage.removeItem('timer_pause_time');
      } catch (e) {
        console.warn('Failed to clear timer pause time:', e);
      }
    }
    
    setSeconds(300);
    setIsActive(false);
  };

  // Handle OTP resend for registration
  const handleResendOTP = () => {
    const contact = registerForm.getFieldValue('contact');
    if (contact) {
      sendRegistrationOTP(contact);
    } else {
      message.error("Contact number is required to resend OTP");
    }
  };

  // Redirect if already logged in
  if (authValue?.token) {
    // If user is already logged in and came from welldone site
    if (isFromWellDoneSite()) {
      const messageSent = sendLoginSuccessMessage();
      
      if (messageSent) {
        // Show waiting screen instead of internal redirect
        return (
          <div className="th-flex-center" style={{ height: "100vh", background: "white" }}>
            <div className="text-center">
              <img
                src={Logo}
                style={{ marginBottom: "20px" }}
                alt="welldone"
                height={50}
              />
              <h3>Login Successful!</h3>
              <p>You are being redirected to the dashboard...</p>
              <Button 
                type="primary" 
                onClick={() => {
                  // Provide manual redirect option
                  handleExternalNavigation('/dashboard', false);
                }}
              >
                Click here if not redirected automatically
              </Button>
            </div>
          </div>
        );
      }
    }
    
    // Normal internal redirect for direct access
    if (authValue?.currUser?.default_branch) {
      return <Navigate to={"/"} />;
    }
    return <Navigate to={"/select-office"} />;
  }

  const slider_images = [
    "https://d10xay0j85xemm.cloudfront.net/utils/login_image_1.png",
    "https://d10xay0j85xemm.cloudfront.net/utils/login_image_2.png",
    "https://d10xay0j85xemm.cloudfront.net/utils/login_image_3.png",
    "https://d10xay0j85xemm.cloudfront.net/utils/login_image_4.png",
  ];

  return (
    <Row
      className="bg-white"
      style={{ minHeight: "100vh", overflowY: "hidden" }}
    >
      <Col md={12} xs={24}>
        <div 
          style={{ cursor: "pointer", margin: "10px 0 0 10px" }}
          onClick={() => handleExternalNavigation("https://practice.welldonehealth.in/", false)}
          // iOS specific touch event handling
          onTouchEnd={(e) => {
            if (isIOS()) {
              e.preventDefault();
              handleExternalNavigation("https://practice.welldonehealth.in/", false);
            }
          }}
        >
          <img
            src={Logo}
            alt="welldone"
            height={50}
          />
        </div>
        <div className="th-flex-center" style={{ height: "100vh" }}>
          {!register ? (
            // Login Form
            <div
              style={{ maxWidth: "420px" }}
              className="w-100 p-3 p-sm-4"
            >
              <div className="d-flex justify-content-between">
                <h3>Sign In</h3>
                <a
                  href="https://www.youtube.com/watch?v=PDLNsprFQRg"
                  target="__blank"
                  data-external="true"
                  // iOS specific touch event handling
                  onTouchEnd={(e) => {
                    if (isIOS()) {
                      e.preventDefault();
                      window.open("https://www.youtube.com/watch?v=PDLNsprFQRg", "_blank");
                    }
                  }}
                >
                  <YoutubeFilled
                    className="th-16"
                    style={{ color: "#FE0000" }}
                  />{" "}
                  Need Help?
                </a>
              </div>
              <p className="text-secondary pt-1">
                {!loginOTP ? "Login with password" : "Login with OTP"}
              </p>
              <Form
                form={loginForm}
                name="loginForm"
                initialValues={{ remember: true }}
                onFinish={handleLoginSubmit}
                autoComplete="off"
                layout="vertical"
              >
                <Form.Item
                  label="Contact"
                  name="contact"
                  rules={[
                    { required: true, message: "Please input your contact!" },
                    {
                      pattern: /^\d{10}$/,
                      message: "Please enter a valid 10-digit number",
                    },
                  ]}
                >
                  <Input 
                    disabled={loginOTPReceived} 
                    onChange={handleLoginContactChange}
                    suffix={loginUserCheckLoading ? <span>Checking...</span> : null}
                    // iOS specific input mode
                    inputMode="numeric"
                    pattern="[0-9]*"
                  />
                </Form.Item>

                {!loginOTP ? (
                  <Form.Item
                    label="Password"
                    name="password"
                    rules={[
                      {
                        required: true,
                        message: "Please input your password!",
                      },
                    ]}
                  >
                    <Input.Password />
                  </Form.Item>
                ) : loginOTPReceived ? (
                  <Form.Item
                    label="OTP"
                    name="otp"
                    rules={[
                      { required: true, message: "Please enter the OTP" },
                    ]}
                  >
                    <Input 
                      maxLength={6} 
                      // iOS specific input mode
                      inputMode="numeric"
                      pattern="[0-9]*"
                    />
                  </Form.Item>
                ) : null}

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    className="w-100"
                    loading={loading || loginLoading}
                  >
                    {loginOTP
                      ? loginOTPReceived
                        ? "Verify & Login"
                        : "Get OTP"
                      : "Login"}
                  </Button>
                </Form.Item>
              </Form>

              {/* Switch between login methods */}
              <div
                className="th-pointer"
                onClick={toggleLoginMethod}
                // iOS specific touch event handling
                onTouchEnd={(e) => {
                  if (isIOS()) {
                    e.preventDefault();
                    toggleLoginMethod();
                  }
                }}
              >
                Want to sign in with{" "}
                <span>{!loginOTP ? "OTP" : "password"}</span> ?
              </div>

              {/* Resend OTP option */}
              {loginOTPReceived && loginOTP && (
                <div className="col-md-12">
                  <div className="d-flex justify-content-between align-items-center pl-0 mt-3">
                    <Button
                      type="primary"
                      disabled={seconds > 0}
                      onClick={() => sendLoginOTP(loginContact)}
                      htmlType="button"
                      className="w-50"
                      loading={loading}
                    >
                      Resend OTP
                    </Button>
                    {seconds > 0 && (
                      <div className="font-size-16">
                        {formatTime()}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Register option */}
              <div className="d-flex flex-column justify-content-center align-items-center">
                <Divider />
                <p>Don't have an account?</p>
                <Button 
                  className="w-100" 
                  onClick={switchToRegister}
                  // iOS specific touch event handling
                  onTouchEnd={(e) => {
                    if (isIOS()) {
                      e.preventDefault();
                      switchToRegister();
                    }
                  }}
                >
                  Register for new account
                </Button>
              </div>
            </div>
          ) : (
            // Registration Form - Single form with dynamic fields based on step
            <div
              style={{ maxWidth: "420px" }}
              className="w-100 p-3 p-sm-4"
            >
              <div className="d-flex justify-content-between">
                <h3 className="mb-1 mt-lg-5">Register</h3>
                <a
                  href="https://www.youtube.com/watch?v=PDLNsprFQRg"
                  target="__blank"
                  data-external="true"
                  // iOS specific touch event handling
                  onTouchEnd={(e) => {
                    if (isIOS()) {
                      e.preventDefault();
                      window.open("https://www.youtube.com/watch?v=PDLNsprFQRg", "_blank");
                    }
                  }}
                >
                  <YoutubeFilled
                    className="th-16"
                    style={{ color: "#FE0000" }}
                  />{" "}
                  Need Help?
                </a>
              </div>

              {/* Status indicator based on registration step */}
              {registrationStep === 2 && (
                <div className="mb-3">
                  <p>OTP has been sent to your contact number. Please enter the OTP to verify.</p>
                  {seconds > 0 && (
                    <p className="text-primary">
                      Time remaining: {formatTime()}
                    </p>
                  )}
                </div>
              )}

              {registrationStep === 3 && (
                <div className="mb-3">
                  <p className="text-success">Contact verified successfully! Please set your password.</p>
                </div>
              )}

              <Form
                name="registerForm"
                form={registerForm}
                onFinish={handleRegistrationSubmit}
                layout="vertical"
                initialValues={{ remember: true }}
                preserve={true}
              >
                {/* Always show these fields regardless of step */}
                <Form.Item
                  label="Name"
                  name="name"
                  style={{ marginBottom: '8px' }}
                  rules={[
                    { required: true, message: "Please input your name!" },
                  ]}
                >
                  <Input 
                    // iOS specific input mode
                    autoCapitalize="words"
                    autoComplete="name"
                  />
                </Form.Item>

                <Form.Item
                  label="Email"
                  name="email"
                  style={{ marginBottom: '8px' }}
                  rules={[
                    { required: true, message: "Please input your email!" },
                    {
                      type: "email",
                      message: "Please enter a valid email address!",
                    },
                  ]}
                >
                  <Input 
                    // iOS specific input mode
                    inputMode="email"
                    autoComplete="email"
                  />
                </Form.Item>

                <Form.Item
                  label="Contact"
                  name="contact"
                  style={{ marginBottom: '8px' }}
                  validateStatus={userExists ? 'error' : contactChecked && !userExists ? 'success' : ''}
                  help={userExists ? 'User already exists with this contact number. Please login instead.' : ''}
                  rules={[
                    { required: true, message: "Please input your contact!" },
                    {
                      pattern: /^\d{10}$/,
                      message: "Please enter a valid 10-digit number",
                    },
                  ]}
                >
                  <Input 
                    maxLength={10} 
                    onChange={handleContactChange}
                    suffix={userExistsCheckLoading ? <span>Checking...</span> : null}
                    // iOS specific input mode
                    inputMode="numeric"
                    pattern="[0-9]*"
                  />
                </Form.Item>

                {/* OTP field - only visible in step 2 */}
                {registrationStep === 2 && (
                  <Form.Item
                    label="Enter OTP"
                    name="otp"
                    rules={[
                      { required: true, message: "Please enter the OTP!" },
                    ]}
                  >
                    <Input 
                      maxLength={6} 
                      // iOS specific input mode
                      inputMode="numeric"
                      pattern="[0-9]*"
                    />
                  </Form.Item>
                )}

                {/* Password fields - only visible in step 3 */}
                {registrationStep === 3 && (
                  <>
                    <Form.Item
                      label="Password"
                      name="password"
                      style={{ marginBottom: '8px' }}
                      extra="Password Requirements: At least 8 characters, One uppercase letter (A-Z), One lowercase letter (a-z), One number (0-9), One special character (@, $, !, %, *, ?, &)"
                      rules={[
                        {
                          required: true,
                          message: "Please input your password!",
                        },
                        {
                          pattern:
                            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                          message:
                            "Password must be at least 8 characters long, include one uppercase letter, one lowercase letter, one number, and one special character.",
                        },
                      ]}
                    >
                      <Input.Password 
                        placeholder="Enter your password (e.g., Password@123)"
                        // iOS specific attributes
                        autoComplete="new-password"
                      />
                    </Form.Item>

                    <Form.Item
                      label="Confirm Password"
                      name="confirm_password"
                      style={{ marginBottom: '8px' }}
                      rules={[
                        {
                          required: true,
                          message: "Please confirm your password!",
                        },
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (!value || getFieldValue('password') === value) {
                              return Promise.resolve();
                            }
                            return Promise.reject(new Error('The two passwords do not match!'));
                          },
                        }),
                      ]}
                    >
                      <Input.Password 
                        // iOS specific attributes
                        autoComplete="new-password"
                      />
                    </Form.Item>
                  </>
                )}

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    className="w-100"
                    style={{ marginBottom: '8px' }}
                    loading={loading || userExistsCheckLoading}
                    disabled={registrationStep === 1 && userExists}
                  >
                    {registrationStep === 1
                      ? userExists 
                        ? 'User Already Exists'
                        : 'Generate OTP'
                      : registrationStep === 2
                        ? 'Verify OTP'
                        : 'Submit'}
                  </Button>
                </Form.Item>
              </Form>

              {/* OTP Resend option - only visible in step 2 */}
              {registrationStep === 2 && (
                <Button
                  className="w-100 mb-3"
                  disabled={seconds > 0}
                  onClick={handleResendOTP}
                >
                  Resend OTP {seconds > 0 && `(${formatTime()})`}
                </Button>
              )}

              {/* Back to login button */}
              <Button 
                className="w-100" 
                onClick={resetRegistration}
                // iOS specific touch event handling
                onTouchEnd={(e) => {
                  if (isIOS()) {
                    e.preventDefault();
                    resetRegistration();
                  }
                }}
              >
                Back to Login
              </Button>
            </div>
          )}
        </div>
      </Col>

      <MyDesktop>
        <Col md={12} xs={24} className="">
          <Slider {...settings} className="d-flex justify-content-center">
            {slider_images.map((url, index) => (
              <div className="p-2" key={index}>
                <img src={url} alt={`Slide ${index + 1}`} style={{ width: "100%" }} />
              </div>
            ))}
          </Slider>
        </Col>
      </MyDesktop>
    </Row>
  );
};

export default LoginPage;




































// import {
//   Button,
//   Col,
//   Divider,
//   Form,
//   Input,
//   Row,
//   message,
//   notification,
// } from "antd";
// import React, { useEffect, useState, useRef } from "react";
// import { useAuth } from "../../../context/auth-context";
// import { Navigate } from "react-router-dom";
// import axios from "axios";
// import Slider from "react-slick";
// import "slick-carousel/slick/slick.css";
// import "slick-carousel/slick/slick-theme.css";
// import MyDesktop from "../../component/UtilComponents/MyDesktop";
// import { YoutubeFilled } from "@ant-design/icons";
// import Logo from "../../assest/images/welldone.png"

// const LoginPage = () => {
//   const authValue = useAuth();
//   const { loginHandler, loginLoading, otpHandler } = authValue;
//   const [loading, setLoading] = useState(false);
  
//   // Login OTP states
//   const [loginOTP, setLoginOTP] = useState(false);
//   const [loginOTPReceived, setLoginOTPReceived] = useState(false);
//   const [loginContact, setLoginContact] = useState("");
//   const [loginForm] = Form.useForm();

//   // Registration states
//   const [register, setRegister] = useState(false);
//   const [registrationStep, setRegistrationStep] = useState(1); // 1: Initial form, 2: OTP verification, 3: Password creation
//   const [registerForm] = Form.useForm();

//   // User existence validation states for registration
//   const [userExistsCheckLoading, setUserExistsCheckLoading] = useState(false);
//   const [userExists, setUserExists] = useState(false);
//   const [contactChecked, setContactChecked] = useState("");
//   const [contactToCheck, setContactToCheck] = useState("");
//   const checkUserTimeoutRef = useRef(null);

//   // User existence validation states for login
//   const [loginUserCheckLoading, setLoginUserCheckLoading] = useState(false);
//   const [loginContactToCheck, setLoginContactToCheck] = useState("");
//   const checkLoginUserTimeoutRef = useRef(null);

//   // Timer states
//   const [seconds, setSeconds] = useState(300);
//   const [isActive, setIsActive] = useState(false);
//   const timerRef = useRef(null);

//   // iOS detection
//   const isIOS = () => {
//     return [
//       'iPad Simulator',
//       'iPhone Simulator',
//       'iPod Simulator',
//       'iPad',
//       'iPhone',
//       'iPod'
//     ].includes(navigator.platform)
//     // iPad on iOS 13 detection
//     || (navigator.userAgent.includes("Mac") && "ontouchend" in document);
//   };

//   // Slider settings
//   const settings = {
//     slidesToShow: 1,
//     slidesToScroll: 1,
//     autoplay: true,
//     autoplaySpeed: 3000,
//     dots: true,
//     infinite: true,
//     arrows: false,
//     // iOS specific fixes for slider
//     swipe: isIOS() ? true : undefined,
//     touchMove: isIOS() ? true : undefined,
//     useCSS: isIOS() ? true : undefined,
//   };

//   // Check if we're in an iframe from welldonehealth.in - iOS compatible version
//   const isFromWellDoneSite = () => {
//     try {
//       // Check if we're in an iframe and the parent is welldonehealth.in
//       // iOS specific handling for iframe detection
//       if (window.self !== window.top) {
//         return document.referrer.includes('welldonehealth.in');
//       }
      
//       // Additional check for iOS where referrer might be empty
//       if (isIOS() && window.parent !== window) {
//         try {
//           const parentLocation = window.parent.location.href;
//           return parentLocation.includes('welldonehealth.in');
//         } catch (e) {
//           // If we can't access parent.location due to security, fall back to referrer
//           return document.referrer.includes('welldonehealth.in');
//         }
//       }
      
//       return false;
//     } catch (e) {
//       // If we can't access window.top, we're probably in an iframe
//       return document.referrer.includes('welldonehealth.in');
//     }
//   };

//   // Enhanced login success message to parent window - iOS compatible
//   const sendLoginSuccessMessage = (userData = null, token = null) => {
//     try {
//       const fromWellDoneSite = isFromWellDoneSite();
      
//       if (fromWellDoneSite) {
//         const messageData = {
//           type: "LOGIN_SUCCESS",
//           user: userData || authValue?.currUser,
//           token: token || localStorage.getItem("token"),
//           source: 'clinic.welldonehealth.in',
//           timestamp: new Date().toISOString(),
//           redirectUrl: '/dashboard',
//           isIOS: isIOS() // Include iOS flag for parent window handling
//         };
        
//         // iOS specific postMessage handling
//         if (isIOS()) {
//           // For iOS, try multiple methods to ensure message delivery
//           try {
//             window.parent.postMessage(messageData, "*");
            
//             // Fallback to specific origin
//             setTimeout(() => {
//               try {
//                 window.parent.postMessage(
//                   messageData,
//                   "https://welldonehealth.in"
//                 );
//               } catch (e) {
//                 console.warn('Secondary postMessage attempt failed:', e);
//               }
//             }, 100);
//           } catch (e) {
//             console.warn('Primary postMessage attempt failed:', e);
//           }
//         } else {
//           // Standard postMessage for non-iOS devices
//           window.parent.postMessage(
//             messageData,
//             "https://welldonehealth.in"
//           );
//         }
        
//         console.log('Login success message sent to parent window');
        
//         // Set flags for cross-tab communication with iOS specific handling
//         try {
//           localStorage.setItem('welldone_login_success', 'true');
//           localStorage.setItem('welldone_user_data', JSON.stringify(messageData));
          
//           // iOS specific fallback: use sessionStorage as backup
//           if (isIOS()) {
//             sessionStorage.setItem('welldone_login_success', 'true');
//             sessionStorage.setItem('welldone_user_data', JSON.stringify(messageData));
//           }
//         } catch (e) {
//           console.warn('Storage operation failed:', e);
//         }
        
//         return true; // Message sent successfully
//       }
//     } catch (error) {
//       console.warn('Could not send message to parent window:', error);
//     }
//     return false; // Message not sent
//   };

//   // Handle navigation to external URLs - iOS compatible
//   const handleExternalNavigation = (url, openInNewTab = false) => {
//     if (isFromWellDoneSite()) {
//       // Notify parent to handle the navigation
//       try {
//         window.parent.postMessage({
//           type: "NAVIGATION_REQUEST",
//           url: url,
//           openInNewTab: openInNewTab,
//           isIOS: isIOS()
//         }, "*");
        
//         // iOS specific fallback
//         if (isIOS()) {
//           setTimeout(() => {
//             try {
//               window.parent.postMessage({
//                 type: "NAVIGATION_REQUEST",
//                 url: url,
//                 openInNewTab: openInNewTab,
//                 isIOS: isIOS()
//               }, "https://welldonehealth.in");
//             } catch (e) {
//               console.warn('Fallback navigation message failed:', e);
//             }
//           }, 100);
//         }
//       } catch (e) {
//         console.warn('Navigation message failed:', e);
//       }
//     } else {
//       // Direct navigation
//       if (openInNewTab) {
//         window.open(url, '_blank');
//       } else {
//         window.location.href = url;
//       }
//     }
//   };

//   // Timer effect - iOS compatible
//   useEffect(() => {
//     if (isActive) {
//       if (seconds > 0) {
//         timerRef.current = setInterval(() => {
//           setSeconds((seconds) => seconds - 1);
//         }, 1000);
//       } else {
//         setSeconds(0);
//         setIsActive(false);
//       }
//     }

//     return () => {
//       if (timerRef.current) {
//         clearInterval(timerRef.current);
//       }
//     };
//   }, [isActive, seconds]);

//   // iOS specific visibility change handler
//   useEffect(() => {
//     const handleVisibilityChange = () => {
//       if (isIOS() && document.hidden && isActive) {
//         // When app goes to background on iOS, pause timer
//         setIsActive(false);
        
//         // Store current time to calculate elapsed time when returning
//         localStorage.setItem('timer_pause_time', new Date().toISOString());
//       } else if (isIOS() && !document.hidden && !isActive && seconds > 0) {
//         // When app returns from background on iOS, calculate elapsed time
//         const pauseTime = localStorage.getItem('timer_pause_time');
//         if (pauseTime) {
//           const elapsed = Math.floor((new Date() - new Date(pauseTime)) / 1000);
//           const newSeconds = Math.max(0, seconds - elapsed);
          
//           if (newSeconds > 0) {
//             setSeconds(newSeconds);
//             setIsActive(true);
//           } else {
//             setSeconds(0);
//           }
          
//           localStorage.removeItem('timer_pause_time');
//         }
//       }
//     };

//     if (isIOS()) {
//       document.addEventListener('visibilitychange', handleVisibilityChange);
      
//       return () => {
//         document.removeEventListener('visibilitychange', handleVisibilityChange);
//       };
//     }
//   }, [isActive, seconds, isIOS()]);

//   // Listen for storage events (cross-tab communication) - iOS compatible
//   useEffect(() => {
//     const handleStorageChange = (e) => {
//       if (e.key === 'welldone_login_success' && e.newValue === 'true') {
//         // Login was successful in another tab
//         const userData = localStorage.getItem('welldone_user_data');
//         if (userData) {
//           sendLoginSuccessMessage(JSON.parse(userData));
//         }
//       }
//     };

//     // iOS specific handling
//     if (isIOS()) {
//       // For iOS, also check sessionStorage as fallback
//       const checkSessionStorage = () => {
//         try {
//           const loginSuccess = sessionStorage.getItem('welldone_login_success');
//           if (loginSuccess === 'true') {
//             const userData = sessionStorage.getItem('welldone_user_data');
//             if (userData) {
//               sendLoginSuccessMessage(JSON.parse(userData));
//             }
//           }
//         } catch (e) {
//           console.warn('SessionStorage access failed:', e);
//         }
//       };
      
//       // Check immediately
//       checkSessionStorage();
      
//       // Set up interval to check sessionStorage as fallback for iOS
//       const intervalId = setInterval(checkSessionStorage, 1000);
      
//       return () => {
//         window.removeEventListener('storage', handleStorageChange);
//         clearInterval(intervalId);
//       };
//     } else {
//       window.addEventListener('storage', handleStorageChange);
      
//       return () => {
//         window.removeEventListener('storage', handleStorageChange);
//       };
//     }
//   }, [isIOS()]);

//   // Listen for messages from parent window - iOS compatible
//   useEffect(() => {
//     const handleMessage = (event) => {
//       // iOS specific handling for message origin
//       const isWellDoneOrigin = event.origin === "https://welldonehealth.in" || 
//                               (isIOS() && event.origin.includes('welldonehealth'));
      
//       if (!isWellDoneOrigin) return;
      
//       if (event.data.type === "LOGIN_SUCCESS_ACK") {
//         console.log('Parent acknowledged login success');
//       }
      
//       if (event.data.type === "REDIRECT_REQUEST") {
//         // Parent is requesting redirect
//         window.location.href = event.data.url;
//       }
//     };

//     window.addEventListener('message', handleMessage);
    
//     return () => {
//       window.removeEventListener('message', handleMessage);
//     };
//   }, [isIOS()]);

//   // Handle all internal links to work with parent window - iOS compatible
//   useEffect(() => {
//     const handleInternalLinks = (e) => {
//       const link = e.target.closest('a');
//       if (link && link.href) {
//         // Check if it's an external navigation
//         const isExternalNav = link.href.includes('practice.welldonehealth.in') || 
//                               link.href.includes('welldonehealth.in') ||
//                               link.getAttribute('data-external') === 'true';
        
//         if (isExternalNav && isFromWellDoneSite()) {
//           e.preventDefault();
//           const openInNewTab = e.ctrlKey || e.metaKey || link.target === '_blank';
//           handleExternalNavigation(link.href, openInNewTab);
//         }
//       }
//     };

//     // iOS specific handling for both click and touch events
//     if (isIOS()) {
//       const handleTouchStart = (e) => {
//         const link = e.target.closest('a');
//         if (link) {
//           // Store touch start time for iOS
//           link.dataset.touchStartTime = new Date().getTime();
//         }
//       };
      
//       const handleTouchEnd = (e) => {
//         const link = e.target.closest('a');
//         if (link) {
//           const touchStartTime = parseInt(link.dataset.touchStartTime || '0');
//           const touchEndTime = new Date().getTime();
          
//           // If it was a quick tap (less than 200ms), treat as click
//           if (touchEndTime - touchStartTime < 200) {
//             handleInternalLinks(e);
//           }
//         }
//       };
      
//       document.addEventListener('click', handleInternalLinks);
//       document.addEventListener('touchstart', handleTouchStart);
//       document.addEventListener('touchend', handleTouchEnd);
      
//       return () => {
//         document.removeEventListener('click', handleInternalLinks);
//         document.removeEventListener('touchstart', handleTouchStart);
//         document.removeEventListener('touchend', handleTouchEnd);
//       };
//     } else {
//       document.addEventListener('click', handleInternalLinks);
      
//       return () => {
//         document.removeEventListener('click', handleInternalLinks);
//       };
//     }
//   }, [isIOS()]);

//   // Send login success message when already logged in and component mounts
//   useEffect(() => {
//     if (authValue?.token && isFromWellDoneSite()) {
//       const messageSent = sendLoginSuccessMessage();
//       if (messageSent) {
//         // If message was sent to parent, we'll wait for parent to handle redirect
//         console.log('User already logged in, notified parent window');
//       }
//     }
//   }, [authValue?.token, isIOS()]);

//   // Debounced user existence check effect for registration
//   useEffect(() => {
//     if (contactToCheck && register && registrationStep === 1) {
//       // Clear previous timeout
//       if (checkUserTimeoutRef.current) {
//         clearTimeout(checkUserTimeoutRef.current);
//       }
      
//       // Set new timeout for debounced check
//       checkUserTimeoutRef.current = setTimeout(() => {
//         checkUserExists(contactToCheck);
//       }, 500); // 500ms delay
//     }

//     return () => {
//       if (checkUserTimeoutRef.current) {
//         clearTimeout(checkUserTimeoutRef.current);
//       }
//     };
//   }, [contactToCheck, register, registrationStep]);

//   // Debounced user existence check effect for login
//   useEffect(() => {
//     if (loginContactToCheck && !register && !loginOTP) {
//       // Clear previous timeout
//       if (checkLoginUserTimeoutRef.current) {
//         clearTimeout(checkLoginUserTimeoutRef.current);
//       }
      
//       // Set new timeout for debounced check
//       checkLoginUserTimeoutRef.current = setTimeout(() => {
//         checkLoginUserExists(loginContactToCheck);
//       }, 500); // 500ms delay
//     }

//     return () => {
//       if (checkLoginUserTimeoutRef.current) {
//         clearTimeout(checkLoginUserTimeoutRef.current);
//       }
//     };
//   }, [loginContactToCheck, register, loginOTP]);

//   // Format time
//   const formatTime = () => {
//     const minutes = Math.floor(seconds / 60);
//     const secs = seconds % 60;
//     return `${minutes}:${secs < 10 ? "0" + secs : secs}`;
//   };

//   // Reset timer - iOS compatible
//   const resetTimer = () => {
//     if (timerRef.current) {
//       clearInterval(timerRef.current);
//     }
    
//     // iOS specific handling
//     if (isIOS()) {
//       try {
//         localStorage.removeItem('timer_pause_time');
//       } catch (e) {
//         console.warn('Failed to clear timer pause time:', e);
//       }
//     }
    
//     setSeconds(30);
//     setIsActive(true);
//   };

//   const checkPhoneNumber = (contact) => {
//     if(contact && contact.length === 10 && /^\d{10}$/.test(contact)){
//       console.log("Contact is: ", contact)
//       return true;
//     }
//     message.error("Please enter a valid 10-digit contact number.");
//     return false;
//   }

//   // Check if user exists with given contact number for registration
//   const checkUserExists = (contact) => {
//     if (checkPhoneNumber(contact)) {
//       setUserExistsCheckLoading(true);
//       setContactChecked(contact);
      
//       axios
//         .get(`/apiV1/user/?contact=${contact}`)
//         .then((res) => {
//           // If we get a successful response with data, user exists
//           if (res.data && res.data.length > 0) {
//             setUserExists(true);
//             message.error("User already exists with this contact number. Please login instead.");
//           } else {
//             setUserExists(false);
//           }
//         })
//         .catch((err) => {
//           // If we get 404 or error, user doesn't exist
//           if (err.response?.status === 404) {
//             setUserExists(false);
//           } else {
//             setUserExists(false);
//           }
//         })
//         .finally(() => {
//           setUserExistsCheckLoading(false);
//         });
//     } else {
//       setUserExists(false);
//       setContactChecked("");
//     }
//   };

//   // Check if user exists with given contact number for login
//   const checkLoginUserExists = (contact) => {
//     if (contact.length === 10 && /^\d{10}$/.test(contact)) {
//       setLoginUserCheckLoading(true);
      
//       axios
//         .get(`/apiV1/user/?contact=${contact}`)
//         .then((res) => {
//           // If we get a successful response with data, user exists - stay on login
//           console.log(res.status === 200);
//           if (res.status === 200) {
//             console.log("User exists, staying on login form");
//           } else {
//             // User doesn't exist, switch to registration
//             switchToRegisterWithContact(contact);
//           }
//         })
//         .catch((err) => {
//           // If we get 404 or error, user doesn't exist - switch to registration
//           if (err.response?.status === 404 || err.response?.status === 400) {
//             switchToRegisterWithContact(contact);
//           } else {
//             console.log("API error, staying on login form");
//           }
//         })
//         .finally(() => {
//           setLoginUserCheckLoading(false);
//         });
//     }
//   };

//   // Switch to registration with pre-filled contact
//   const switchToRegisterWithContact = (contact) => {
//     setRegister(true);
//     setLoginOTP(false);
//     setLoginOTPReceived(false);
//     setUserExists(false);
//     setContactChecked("");
//     setContactToCheck("");
//     setUserExistsCheckLoading(false);
    
//     // Pre-fill the contact in registration form
//     registerForm.setFieldsValue({ contact: contact });
    
//     // Clear timers
//     if (timerRef.current) {
//       clearInterval(timerRef.current);
//     }
//     if (checkUserTimeoutRef.current) {
//       clearTimeout(checkUserTimeoutRef.current);
//     }
//     if (checkLoginUserTimeoutRef.current) {
//       clearTimeout(checkLoginUserTimeoutRef.current);
//     }
    
//     // iOS specific handling
//     if (isIOS()) {
//       try {
//         localStorage.removeItem('timer_pause_time');
//       } catch (e) {
//         console.warn('Failed to clear timer pause time:', e);
//       }
//     }
    
//     setSeconds(300);
//     setIsActive(false);
    
//     message.info("Contact number not registered. Please complete your registration.");
//   };

//   // Handle contact field change during registration
//   const handleContactChange = (e) => {
//     const contact = e.target.value;
//     if (register && registrationStep === 1) {
//       // Reset states when contact changes
//       setUserExists(false);
//       setContactChecked("");
      
//       // Set contact to check (this will trigger the debounced useEffect)
//       setContactToCheck(contact);
//     }
//   };

//   // Handle contact field change during login
//   const handleLoginContactChange = (e) => {
//     const contact = e.target.value;
//     if (!register && !loginOTP) {
//       // Set contact to check (this will trigger the debounced useEffect)
//       setLoginContactToCheck(contact);
//     }
//   };

//   // Login OTP handling
//   const sendLoginOTP = (contact) => {
//     setLoading(true);
//     if (!checkPhoneNumber(contact)) {
//       setLoading(false);
//       return;
//     }
//     axios
//       .post(`/apiV1/generate-otp/`, { contact: contact, method: "login" })
//       .then((res) => {
//         setLoginOTPReceived(true);
//         setLoginContact(contact);
//         resetTimer();
//         message.success("OTP sent to your contact number");
//       })
//       .catch((err) => {
//         notification.error({
//           message: err.response?.data?.message ?? "Something went wrong!",
//         });
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   // Registration OTP handling
//   const sendRegistrationOTP = (contact) => {
//     setLoading(true);
//     if (!checkPhoneNumber(contact)) {
//       setLoading(false);
//       return;
//     }
//     axios
//       .post(`/apiV1/generate-signup-otp/`, { contact: contact, method: "signup" })
//       .then((res) => {
//         resetTimer();
//         message.success("OTP sent to your contact number");
//         setRegistrationStep(2); // Move to OTP verification step
//       })
//       .catch((err) => {
//         notification.error({
//           message: err.response?.data?.message ?? "Something went wrong!",
//         });
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   // Handle login success
//   const handleLoginSuccess = (userData = null, token = null) => {
//     // Send login success message to parent window
//     const messageSent = sendLoginSuccessMessage(userData, token);
    
//     if (messageSent) {
//       // If message was sent to parent, show waiting message
//       console.log('Login successful, parent notified - waiting for redirect');
//       message.success('Login successful! Redirecting...');
//     } else {
//       // Normal internal flow
//       console.log('Login successful, continuing with internal flow');
//     }
//   };

//   // Handle login submission
//   const handleLoginSubmit = (values) => {
//     if (loginOTP) {
//       if (!loginOTPReceived) {
//         // Send OTP for login
//         sendLoginOTP(values.contact);
//       } else {
//         // Verify OTP for login
//         setLoading(true);
//         axios
//           .post(`apiV1/verify-otp/`, {
//             contact: values.contact,
//             otp: values.otp,
//             method: "login",
//           })
//           .then((response) => {
//             const token = response?.data?.token?.toString();
//             const userData = response?.data?.user;
//             localStorage.setItem("token", token);
//             otpHandler(token);
            
//             // Handle login success and notify parent
//             handleLoginSuccess(userData, token);
//           })
//           .catch((error) => {
//             message.error(
//               `${error.response?.data?.message ?? "Invalid OTP. Please try again."}`
//             );
//           })
//           .finally(() => {
//             setLoading(false);
//           });
//       }
//     } else {
//       // Regular username/password login
//       loginHandler(values);
      
//       // Handle login success after a short delay to ensure auth state is updated
//       setTimeout(() => {
//         if (authValue?.token) {
//           handleLoginSuccess();
//         }
//       }, 1000);
//     }
//   };

//   // Handle registration form submission
//   const handleRegistrationSubmit = (values) => {
//     if (registrationStep === 1) {
//       // Check if user exists before generating OTP
//       if (userExists) {
//         message.error("User already exists with this contact number. Please login instead.");
//         return;
//       }
//       // Generate OTP
//       sendRegistrationOTP(values.contact);
//     } else if (registrationStep === 2) {
//       // Verify OTP
//       setLoading(true);
//       axios
//         .post(`apiV1/verify-signup-otp/`, {
//           name: values.name,
//           contact: values.contact,
//           otp: values.otp,
//           email: values.email
//         })
//         .then((response) => {
//           setRegistrationStep(3);
//           message.success("OTP verified successfully!");
//         })
//         .catch((error) => {
//           message.error(
//             `${error.response?.data?.message ?? "Invalid OTP. Please try again."}`
//           );
//         })
//         .finally(() => {
//           setLoading(false);
//         });
//     } else if (registrationStep === 3) {
//       // Complete registration
//       if (values.password !== values.confirm_password) {
//         message.error("Confirm Password is not same as Password");
//         return;
//       }

//       setLoading(true);
//       const registrationData = {
//         name: values.name,
//         contact: values.contact,
//         email: values.email,
//         password: values.password,
//         roles: 8
//       };

//       axios
//         .post("apiV1/user/", registrationData)
//         .then((res) => {
//           message.success("User successfully Created");
//           // Login with the new credentials
//           loginHandler({
//             contact: values.contact,
//             password: values.password
//           });
          
//           // Handle login success after registration
//           setTimeout(() => {
//             if (authValue?.token) {
//               handleLoginSuccess();
//             }
//           }, 1000);
//         })
//         .catch((err) => {
//           message.error("User already exists with this email or contact");
//         })
//         .finally(() => {
//           setLoading(false);
//         });
//     }
//   };

//   // Toggle login methods
//   const toggleLoginMethod = () => {
//     setLoginOTP((prev) => !prev);
//     setLoginOTPReceived(false);
//     if (timerRef.current) {
//       clearInterval(timerRef.current);
//     }
    
//     // iOS specific handling
//     if (isIOS()) {
//       try {
//         localStorage.removeItem('timer_pause_time');
//       } catch (e) {
//         console.warn('Failed to clear timer pause time:', e);
//       }
//     }
    
//     setSeconds(300);
//     setIsActive(false);
//   };

//   // Reset registration process
//   const resetRegistration = () => {
//     setRegister(false);
//     setRegistrationStep(1);
//     registerForm.resetFields();
//     setUserExists(false);
//     setContactChecked("");
//     setContactToCheck("");
//     setUserExistsCheckLoading(false);
//     setLoginContactToCheck("");
//     setLoginUserCheckLoading(false);
//     if (timerRef.current) {
//       clearInterval(timerRef.current);
//     }
//     if (checkUserTimeoutRef.current) {
//       clearTimeout(checkUserTimeoutRef.current);
//     }
//     if (checkLoginUserTimeoutRef.current) {
//       clearTimeout(checkLoginUserTimeoutRef.current);
//     }
    
//     // iOS specific handling
//     if (isIOS()) {
//       try {
//         localStorage.removeItem('timer_pause_time');
//       } catch (e) {
//         console.warn('Failed to clear timer pause time:', e);
//       }
//     }
    
//     setSeconds(300);
//     setIsActive(false);
//   };

//   // Handle login to register switch
//   const switchToRegister = () => {
//     setRegister(true);
//     setLoginOTP(false);
//     setLoginOTPReceived(false);
//     setUserExists(false);
//     setContactChecked("");
//     setContactToCheck("");
//     setUserExistsCheckLoading(false);
//     setLoginContactToCheck("");
//     setLoginUserCheckLoading(false);
//     if (timerRef.current) {
//       clearInterval(timerRef.current);
//     }
//     if (checkUserTimeoutRef.current) {
//       clearTimeout(checkUserTimeoutRef.current);
//     }
//     if (checkLoginUserTimeoutRef.current) {
//       clearTimeout(checkLoginUserTimeoutRef.current);
//     }
    
//     // iOS specific handling
//     if (isIOS()) {
//       try {
//         localStorage.removeItem('timer_pause_time');
//       } catch (e) {
//         console.warn('Failed to clear timer pause time:', e);
//       }
//     }
    
//     setSeconds(300);
//     setIsActive(false);
//   };

//   // Handle OTP resend for registration
//   const handleResendOTP = () => {
//     const contact = registerForm.getFieldValue('contact');
//     if (contact) {
//       sendRegistrationOTP(contact);
//     } else {
//       message.error("Contact number is required to resend OTP");
//     }
//   };

//   // Redirect if already logged in
//   if (authValue?.token) {
//     // If user is already logged in and came from welldone site
//     if (isFromWellDoneSite()) {
//       const messageSent = sendLoginSuccessMessage();
      
//       if (messageSent) {
//         // Show waiting screen instead of internal redirect
//         return (
//           <div className="th-flex-center" style={{ height: "100vh", background: "white" }}>
//             <div className="text-center">
//               <img
//                 src={Logo}
//                 style={{ marginBottom: "20px" }}
//                 alt="welldone"
//                 height={50}
//               />
//               <h3>Login Successful!</h3>
//               <p>You are being redirected to the dashboard...</p>
//               <Button 
//                 type="primary" 
//                 onClick={() => {
//                   // Provide manual redirect option
//                   handleExternalNavigation('/dashboard', false);
//                 }}
//               >
//                 Click here if not redirected automatically
//               </Button>
//             </div>
//           </div>
//         );
//       }
//     }
    
//     // Normal internal redirect for direct access
//     if (authValue?.currUser?.default_branch) {
//       return <Navigate to={"/"} />;
//     }
//     return <Navigate to={"/select-office"} />;
//   }

//   const slider_images = [
//     "https://d10xay0j85xemm.cloudfront.net/utils/login_image_1.png",
//     "https://d10xay0j85xemm.cloudfront.net/utils/login_image_2.png",
//     "https://d10xay0j85xemm.cloudfront.net/utils/login_image_3.png",
//     "https://d10xay0j85xemm.cloudfront.net/utils/login_image_4.png",
//   ];

//   return (
//     <Row
//       className="bg-white"
//       style={{ minHeight: "100vh", overflowY: "hidden" }}
//     >
//       <Col md={12} xs={24}>
//         <div 
//           style={{ cursor: "pointer", margin: "10px 0 0 10px" }}
//           onClick={() => handleExternalNavigation("https://practice.welldonehealth.in/", false)}
//           // iOS specific touch event handling
//           onTouchEnd={(e) => {
//             if (isIOS()) {
//               e.preventDefault();
//               handleExternalNavigation("https://practice.welldonehealth.in/", false);
//             }
//           }}
//         >
//           <img
//             src={Logo}
//             alt="welldone"
//             height={50}
//           />
//         </div>
//         <div className="th-flex-center" style={{ height: "100vh" }}>
//           {!register ? (
//             // Login Form
//             <div
//               style={{ maxWidth: "420px" }}
//               className="w-100 p-3 p-sm-4"
//             >
//               <div className="d-flex justify-content-between">
//                 <h3>Sign In</h3>
//                 <a
//                   href="https://www.youtube.com/watch?v=PDLNsprFQRg"
//                   target="__blank"
//                   data-external="true"
//                   // iOS specific touch event handling
//                   onTouchEnd={(e) => {
//                     if (isIOS()) {
//                       e.preventDefault();
//                       window.open("https://www.youtube.com/watch?v=PDLNsprFQRg", "_blank");
//                     }
//                   }}
//                 >
//                   <YoutubeFilled
//                     className="th-16"
//                     style={{ color: "#FE0000" }}
//                   />{" "}
//                   Need Help?
//                 </a>
//               </div>
//               <p className="text-secondary pt-1">
//                 {!loginOTP ? "Login with password" : "Login with OTP"}
//               </p>
//               <Form
//                 form={loginForm}
//                 name="loginForm"
//                 initialValues={{ remember: true }}
//                 onFinish={handleLoginSubmit}
//                 autoComplete="off"
//                 layout="vertical"
//               >
//                 <Form.Item
//                   label="Contact"
//                   name="contact"
//                   rules={[
//                     { required: true, message: "Please input your contact!" },
//                     {
//                       pattern: /^\d{10}$/,
//                       message: "Please enter a valid 10-digit number",
//                     },
//                   ]}
//                 >
//                   <Input 
//                     disabled={loginOTPReceived} 
//                     onChange={handleLoginContactChange}
//                     suffix={loginUserCheckLoading ? <span>Checking...</span> : null}
//                     // iOS specific input mode
//                     inputMode="numeric"
//                     pattern="[0-9]*"
//                   />
//                 </Form.Item>

//                 {!loginOTP ? (
//                   <Form.Item
//                     label="Password"
//                     name="password"
//                     rules={[
//                       {
//                         required: true,
//                         message: "Please input your password!",
//                       },
//                     ]}
//                   >
//                     <Input.Password />
//                   </Form.Item>
//                 ) : loginOTPReceived ? (
//                   <Form.Item
//                     label="OTP"
//                     name="otp"
//                     rules={[
//                       { required: true, message: "Please enter the OTP" },
//                     ]}
//                   >
//                     <Input 
//                       maxLength={6} 
//                       // iOS specific input mode
//                       inputMode="numeric"
//                       pattern="[0-9]*"
//                     />
//                   </Form.Item>
//                 ) : null}

//                 <Form.Item>
//                   <Button
//                     type="primary"
//                     htmlType="submit"
//                     className="w-100"
//                     loading={loading || loginLoading}
//                   >
//                     {loginOTP
//                       ? loginOTPReceived
//                         ? "Verify & Login"
//                         : "Get OTP"
//                       : "Login"}
//                   </Button>
//                 </Form.Item>
//               </Form>

//               {/* Switch between login methods */}
//               <div
//                 className="th-pointer"
//                 onClick={toggleLoginMethod}
//                 // iOS specific touch event handling
//                 onTouchEnd={(e) => {
//                   if (isIOS()) {
//                     e.preventDefault();
//                     toggleLoginMethod();
//                   }
//                 }}
//               >
//                 Want to sign in with{" "}
//                 <span>{!loginOTP ? "OTP" : "password"}</span> ?
//               </div>

//               {/* Resend OTP option */}
//               {loginOTPReceived && loginOTP && (
//                 <div className="col-md-12">
//                   <div className="d-flex justify-content-between align-items-center pl-0 mt-3">
//                     <Button
//                       type="primary"
//                       disabled={seconds > 0}
//                       onClick={() => sendLoginOTP(loginContact)}
//                       htmlType="button"
//                       className="w-50"
//                       loading={loading}
//                     >
//                       Resend OTP
//                     </Button>
//                     {seconds > 0 && (
//                       <div className="font-size-16">
//                         {formatTime()}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               )}

//               {/* Register option */}
//               <div className="d-flex flex-column justify-content-center align-items-center">
//                 <Divider />
//                 <p>Don't have an account?</p>
//                 <Button 
//                   className="w-100" 
//                   onClick={switchToRegister}
//                   // iOS specific touch event handling
//                   onTouchEnd={(e) => {
//                     if (isIOS()) {
//                       e.preventDefault();
//                       switchToRegister();
//                     }
//                   }}
//                 >
//                   Register for new account
//                 </Button>
//               </div>
//             </div>
//           ) : (
//             // Registration Form - Single form with dynamic fields based on step
//             <div
//               style={{ maxWidth: "420px" }}
//               className="w-100 p-3 p-sm-4"
//             >
//               <div className="d-flex justify-content-between">
//                 <h3 className="mb-1 mt-lg-5">Register</h3>
//                 <a
//                   href="https://www.youtube.com/watch?v=PDLNsprFQRg"
//                   target="__blank"
//                   data-external="true"
//                   // iOS specific touch event handling
//                   onTouchEnd={(e) => {
//                     if (isIOS()) {
//                       e.preventDefault();
//                       window.open("https://www.youtube.com/watch?v=PDLNsprFQRg", "_blank");
//                     }
//                   }}
//                 >
//                   <YoutubeFilled
//                     className="th-16"
//                     style={{ color: "#FE0000" }}
//                   />{" "}
//                   Need Help?
//                 </a>
//               </div>

//               {/* Status indicator based on registration step */}
//               {registrationStep === 2 && (
//                 <div className="mb-3">
//                   <p>OTP has been sent to your contact number. Please enter the OTP to verify.</p>
//                   {seconds > 0 && (
//                     <p className="text-primary">
//                       Time remaining: {formatTime()}
//                     </p>
//                   )}
//                 </div>
//               )}

//               {registrationStep === 3 && (
//                 <div className="mb-3">
//                   <p className="text-success">Contact verified successfully! Please set your password.</p>
//                 </div>
//               )}

//               <Form
//                 name="registerForm"
//                 form={registerForm}
//                 onFinish={handleRegistrationSubmit}
//                 layout="vertical"
//                 initialValues={{ remember: true }}
//                 preserve={true}
//               >
//                 {/* Always show these fields regardless of step */}
//                 <Form.Item
//                   label="Name"
//                   name="name"
//                   style={{ marginBottom: '8px' }}
//                   rules={[
//                     { required: true, message: "Please input your name!" },
//                   ]}
//                 >
//                   <Input 
//                     // iOS specific input mode
//                     autoCapitalize="words"
//                     autoComplete="name"
//                   />
//                 </Form.Item>

//                 <Form.Item
//                   label="Email"
//                   name="email"
//                   style={{ marginBottom: '8px' }}
//                   rules={[
//                     { required: true, message: "Please input your email!" },
//                     {
//                       type: "email",
//                       message: "Please enter a valid email address!",
//                     },
//                   ]}
//                 >
//                   <Input 
//                     // iOS specific input mode
//                     inputMode="email"
//                     autoComplete="email"
//                   />
//                 </Form.Item>

//                 <Form.Item
//                   label="Contact"
//                   name="contact"
//                   style={{ marginBottom: '8px' }}
//                   validateStatus={userExists ? 'error' : contactChecked && !userExists ? 'success' : ''}
//                   help={userExists ? 'User already exists with this contact number. Please login instead.' : ''}
//                   rules={[
//                     { required: true, message: "Please input your contact!" },
//                     {
//                       pattern: /^\d{10}$/,
//                       message: "Please enter a valid 10-digit number",
//                     },
//                   ]}
//                 >
//                   <Input 
//                     maxLength={10} 
//                     onChange={handleContactChange}
//                     suffix={userExistsCheckLoading ? <span>Checking...</span> : null}
//                     // iOS specific input mode
//                     inputMode="numeric"
//                     pattern="[0-9]*"
//                   />
//                 </Form.Item>

//                 {/* OTP field - only visible in step 2 */}
//                 {registrationStep === 2 && (
//                   <Form.Item
//                     label="Enter OTP"
//                     name="otp"
//                     rules={[
//                       { required: true, message: "Please enter the OTP!" },
//                     ]}
//                   >
//                     <Input 
//                       maxLength={6} 
//                       // iOS specific input mode
//                       inputMode="numeric"
//                       pattern="[0-9]*"
//                     />
//                   </Form.Item>
//                 )}

//                 {/* Password fields - only visible in step 3 */}
//                 {registrationStep === 3 && (
//                   <>
//                     <Form.Item
//                       label="Password"
//                       name="password"
//                       style={{ marginBottom: '8px' }}
//                       extra="Password Requirements: At least 8 characters, One uppercase letter (A-Z), One lowercase letter (a-z), One number (0-9), One special character (@, $, !, %, *, ?, &)"
//                       rules={[
//                         {
//                           required: true,
//                           message: "Please input your password!",
//                         },
//                         {
//                           pattern:
//                             /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
//                           message:
//                             "Password must be at least 8 characters long, include one uppercase letter, one lowercase letter, one number, and one special character.",
//                         },
//                       ]}
//                     >
//                       <Input.Password 
//                         placeholder="Enter your password (e.g., Password@123)"
//                         // iOS specific attributes
//                         autoComplete="new-password"
//                       />
//                     </Form.Item>

//                     <Form.Item
//                       label="Confirm Password"
//                       name="confirm_password"
//                       style={{ marginBottom: '8px' }}
//                       rules={[
//                         {
//                           required: true,
//                           message: "Please confirm your password!",
//                         },
//                         ({ getFieldValue }) => ({
//                           validator(_, value) {
//                             if (!value || getFieldValue('password') === value) {
//                               return Promise.resolve();
//                             }
//                             return Promise.reject(new Error('The two passwords do not match!'));
//                           },
//                         }),
//                       ]}
//                     >
//                       <Input.Password 
//                         // iOS specific attributes
//                         autoComplete="new-password"
//                       />
//                     </Form.Item>
//                   </>
//                 )}

//                 <Form.Item>
//                   <Button
//                     type="primary"
//                     htmlType="submit"
//                     className="w-100"
//                     style={{ marginBottom: '8px' }}
//                     loading={loading || userExistsCheckLoading}
//                     disabled={registrationStep === 1 && userExists}
//                   >
//                     {registrationStep === 1
//                       ? userExists 
//                         ? 'User Already Exists'
//                         : 'Generate OTP'
//                       : registrationStep === 2
//                         ? 'Verify OTP'
//                         : 'Submit'}
//                   </Button>
//                 </Form.Item>
//               </Form>

//               {/* OTP Resend option - only visible in step 2 */}
//               {registrationStep === 2 && (
//                 <Button
//                   className="w-100 mb-3"
//                   disabled={seconds > 0}
//                   onClick={handleResendOTP}
//                 >
//                   Resend OTP {seconds > 0 && `(${formatTime()})`}
//                 </Button>
//               )}

//               {/* Back to login button */}
//               <Button 
//                 className="w-100" 
//                 onClick={resetRegistration}
//                 // iOS specific touch event handling
//                 onTouchEnd={(e) => {
//                   if (isIOS()) {
//                     e.preventDefault();
//                     resetRegistration();
//                   }
//                 }}
//               >
//                 Back to Login
//               </Button>
//             </div>
//           )}
//         </div>
//       </Col>

//       <MyDesktop>
//         <Col md={12} xs={24} className="">
//           <Slider {...settings} className="d-flex justify-content-center">
//             {slider_images.map((url, index) => (
//               <div className="p-2" key={index}>
//                 <img src={url} alt={`Slide ${index + 1}`} style={{ width: "100%" }} />
//               </div>
//             ))}
//           </Slider>
//         </Col>
//       </MyDesktop>
//     </Row>
//   );
// };

// export default LoginPage;
