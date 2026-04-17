import {
  Button,
  Col,
  Divider,
  Form,
  Input,
  Row,
  message,
  notification,
} from 'antd';
import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
} from 'react';
import { useAuth } from '../../../context/auth-context';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import MyDesktop from '../../component/UtilComponents/MyDesktop';
import { YoutubeFilled } from '@ant-design/icons';
import Logo from '../../assest/images/welldone.png';
import { BASE_URL } from '../../utils/apiConfig';

const MOBILE_LOGIN_VERIFIED_CONTACT_KEY = 'mobileLoginVerifiedContact';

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

// Configure axios with proper base URL for iOS compatibility
const api = axios.create({
  baseURL: BASE_URL.replace(/\/$/, ''),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const sanitizeOTP = (otp) => {
  return (otp ?? '').toString().replace(/\D/g, '').slice(0, 6);
};

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log(
      'API Request:',
      config.method?.toUpperCase(),
      config.url,
      config.data,
    );
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  },
);

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => {
    console.log(
      'API Response:',
      response.config.url,
      response.status,
      response.data,
    );
    return response;
  },
  (error) => {
    console.error(
      'API Response Error:',
      error.config?.url,
      error.response?.status,
      error.message,
    );

    if (
      error.code === 'NETWORK_ERROR' ||
      error.message.includes('Network Error')
    ) {
      message.error(
        'Network connection failed. Please check your internet connection and try again.',
      );
    } else if (error.response?.status === 401) {
      message.error(
        'Invalid credentials. Please check your contact and password.',
      );
    } else if (error.response?.status === 404) {
      message.error('Service not found. Please try again later.');
    } else if (error.response?.status >= 500) {
      message.error('Server error. Please try again later.');
    } else {
      message.destroy();
      message.error({
        content:
          error.response?.data?.message ||
          'An error occurred. Please try again.',
        key: 'globalError',
      });
    }

    return Promise.reject(error);
  },
);

const LoginPage = () => {
  const authValue = useAuth();
  const { loginHandler, loginLoading, otpHandler, authInitialized } = authValue;
  const [loading, setLoading] = useState(false);

  // Login OTP states
  const [loginOTP, setLoginOTP] = useState(false);
  const [loginOTPReceived, setLoginOTPReceived] = useState(false);
  const [loginContact, setLoginContact] = useState('');
  const [loginForm] = Form.useForm();

  // Registration states
  const [register, setRegister] = useState(false);
  const [registrationStep, setRegistrationStep] = useState(1);
  const [registerForm] = Form.useForm();
  const [registrationContact, setRegistrationContact] = useState('');

  // User existence validation states for login
  const [loginUserCheckLoading, setLoginUserCheckLoading] = useState(false);
  const [loginContactToCheck, setLoginContactToCheck] = useState('');
  const checkLoginUserTimeoutRef = useRef(null);

  // Timer states
  const [seconds, setSeconds] = useState(300);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef(null);
  const pageVisibilityRef = useRef(null);

  // Form data states for better control
  const [loginData, setLoginData] = useState({
    contact: '',
    password: '',
    otp: '',
  });

  // iOS-specific states
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [orientation, setOrientation] = useState('portrait');
  const [isStandalone, setIsStandalone] = useState(false);
  const [visualViewport, setVisualViewport] = useState({ width: 0, height: 0 });

  // Enhanced iOS detection with more checks - memoized to prevent re-renders
  const isIOS = useMemo(() => {
    const isIOSDevice =
      [
        'iPad Simulator',
        'iPhone Simulator',
        'iPod Simulator',
        'iPad',
        'iPhone',
        'iPod',
      ].includes(navigator.platform) ||
      (navigator.userAgent.includes('Mac') && 'ontouchend' in document);

    return isIOSDevice;
  }, []);

  // Set standalone mode separately to avoid state updates during render
  useEffect(() => {
    const isInStandaloneMode =
      'standalone' in window.navigator && window.navigator.standalone;
    setIsStandalone(isInStandaloneMode);
  }, []);

  // Handle keyboard visibility - fixed dependencies
  useEffect(() => {
    if (isIOS) {
      const handleVisualViewportChange = () => {
        if (window.visualViewport) {
          const newViewport = {
            width: window.visualViewport.width,
            height: window.visualViewport.height,
          };
          setVisualViewport(newViewport);

          const viewportHeight = window.visualViewport.height;
          const windowHeight = window.innerHeight;
          const keyboardSize = windowHeight - viewportHeight;
          setKeyboardHeight(keyboardSize > 150 ? keyboardSize : 0);
        }
      };

      if (window.visualViewport) {
        window.visualViewport.addEventListener(
          'resize',
          handleVisualViewportChange,
        );
        return () => {
          window.visualViewport.removeEventListener(
            'resize',
            handleVisualViewportChange,
          );
        };
      }
    }
  }, [isIOS]); // Only depend on isIOS boolean

  // Handle orientation changes - fixed dependencies
  useEffect(() => {
    if (isIOS) {
      const handleOrientationChange = () => {
        setOrientation(
          window.innerWidth > window.innerHeight ? 'landscape' : 'portrait',
        );
      };

      window.addEventListener('orientationchange', handleOrientationChange);
      handleOrientationChange(); // Initial check

      return () => {
        window.removeEventListener(
          'orientationchange',
          handleOrientationChange,
        );
      };
    }
  }, [isIOS]); // Only depend on isIOS boolean

  // Prevent elastic scrolling - fixed dependencies
  useEffect(() => {
    if (isIOS) {
      const preventElasticScroll = (e) => {
        if (e.touches.length > 1) {
          e.preventDefault();
        }
      };

      document.body.addEventListener('touchmove', preventElasticScroll, {
        passive: false,
      });

      return () => {
        document.body.removeEventListener('touchmove', preventElasticScroll);
      };
    }
  }, [isIOS]); // Only depend on isIOS boolean

  // Enhanced touch handling with gesture support - memoized
  const handleTouchStart = useCallback(
    (e) => {
      if (isIOS) {
        const target = e.target;
        if (target) {
          target.style.opacity = '0.7';
          target.dataset.touchStartTime = new Date().getTime();
          target.dataset.touchStartY = e.touches[0].clientY;
          target.dataset.touchStartX = e.touches[0].clientX;
        }
      }
    },
    [isIOS],
  );

  const handleTouchEnd = useCallback(
    (e) => {
      if (isIOS) {
        const target = e.target;
        if (target) {
          target.style.opacity = '1';
          const touchStartTime = parseInt(target.dataset.touchStartTime || '0');
          const touchEndTime = new Date().getTime();

          // Only trigger click if it's a quick tap (less than 200ms)
          if (touchEndTime - touchStartTime < 200) {
            // Create a synthetic click event
            const clickEvent = new MouseEvent('click', {
              bubbles: true,
              cancelable: true,
              view: window,
            });
            target.dispatchEvent(clickEvent);
          }
        }
      }
    },
    [isIOS],
  );

  // Add haptic feedback - memoized
  const triggerHapticFeedback = useCallback(() => {
    if (isIOS && 'vibrate' in navigator) {
      navigator.vibrate(10); // Light vibration for feedback
    }
  }, [isIOS]);

  // Apply touch event listeners to interactive elements - fixed dependencies
  useEffect(() => {
    if (isIOS) {
      const interactiveElements = document.querySelectorAll(
        'button, a, .th-pointer, [data-touchable="true"]',
      );

      interactiveElements.forEach((element) => {
        element.addEventListener('touchstart', handleTouchStart, {
          passive: true,
        });
        element.addEventListener('touchend', handleTouchEnd, { passive: true });
      });

      return () => {
        interactiveElements.forEach((element) => {
          element.removeEventListener('touchstart', handleTouchStart);
          element.removeEventListener('touchend', handleTouchEnd);
        });
      };
    }
    return () => {};
  }, [isIOS, handleTouchStart, handleTouchEnd]);

  // Slider settings - memoized
  const settings = useMemo(
    () => ({
      slidesToShow: 1,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 3000,
      dots: true,
      infinite: true,
      arrows: false,
      swipe: isIOS ? true : undefined,
      touchMove: isIOS ? true : undefined,
      useCSS: isIOS ? true : undefined,
    }),
    [isIOS],
  );

  // Check if we're in an iframe from welldonehealth.in - memoized
  const isFromWellDoneSite = useMemo(() => {
    try {
      if (window.self !== window.top) {
        return document.referrer.includes('welldonehealth.in');
      }

      if (isIOS && window.parent !== window) {
        try {
          const parentLocation = window.parent.location.href;
          return parentLocation.includes('welldonehealth.in');
        } catch (e) {
          return document.referrer.includes('welldonehealth.in');
        }
      }

      return false;
    } catch (e) {
      return document.referrer.includes('welldonehealth.in');
    }
  }, [isIOS]);

  // Enhanced login success message to parent window - memoized
  const sendLoginSuccessMessage = useCallback(
    (userData = null, token = null) => {
      try {
        const fromWellDoneSite = isFromWellDoneSite;

        if (fromWellDoneSite) {
          const messageData = {
            type: 'LOGIN_SUCCESS',
            user: userData || authValue?.currUser,
            token: token || localStorage.getItem('token'),
            source: 'clinic.welldonehealth.in',
            timestamp: new Date().toISOString(),
            redirectUrl: '/dashboard',
            isIOS: isIOS,
          };

          if (isIOS) {
            try {
              window.parent.postMessage(messageData, '*');
              setTimeout(() => {
                try {
                  window.parent.postMessage(
                    messageData,
                    'https://welldonehealth.in',
                  );
                } catch (e) {
                  console.warn('Secondary postMessage attempt failed:', e);
                }
              }, 100);
            } catch (e) {
              console.warn('Primary postMessage attempt failed:', e);
            }
          } else {
            window.parent.postMessage(messageData, 'https://welldonehealth.in');
          }

          console.log('Login success message sent to parent window');

          try {
            localStorage.setItem('welldone_login_success', 'true');
            localStorage.setItem(
              'welldone_user_data',
              JSON.stringify(messageData),
            );

            if (isIOS) {
              sessionStorage.setItem('welldone_login_success', 'true');
              sessionStorage.setItem(
                'welldone_user_data',
                JSON.stringify(messageData),
              );
            }
          } catch (e) {
            console.warn('Storage operation failed:', e);
          }

          return true;
        }
      } catch (error) {
        console.warn('Could not send message to parent window:', error);
      }
      return false;
    },
    [isFromWellDoneSite, isIOS, authValue?.currUser],
  );

  // Handle navigation to external URLs - memoized
  const handleExternalNavigation = useCallback(
    (url, openInNewTab = false, forceLocalFallback = false) => {
      const doLocalNavigation = () => {
        if (openInNewTab) {
          window.open(url, '_blank');
        } else {
          window.location.href = url;
        }
      };

      if (isFromWellDoneSite) {
        try {
          window.parent.postMessage(
            {
              type: 'NAVIGATION_REQUEST',
              url: url,
              openInNewTab: openInNewTab,
              isIOS: isIOS,
            },
            '*',
          );

          if (isIOS) {
            setTimeout(() => {
              try {
                window.parent.postMessage(
                  {
                    type: 'NAVIGATION_REQUEST',
                    url: url,
                    openInNewTab: openInNewTab,
                    isIOS: isIOS,
                  },
                  'https://welldonehealth.in',
                );
              } catch (e) {
                console.warn('Fallback navigation message failed:', e);
              }
            }, 100);
          }

          if (forceLocalFallback) {
            setTimeout(() => {
              try {
                doLocalNavigation();
              } catch (fallbackError) {
                console.warn(
                  'Local fallback navigation failed:',
                  fallbackError,
                );
              }
            }, 600);
          }
        } catch (e) {
          console.warn('Navigation message failed:', e);
          if (forceLocalFallback) {
            doLocalNavigation();
          }
        }
      } else {
        doLocalNavigation();
      }
    },
    [isFromWellDoneSite, isIOS],
  );

  // Timer effect with enhanced iOS support - fixed dependencies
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

  // Enhanced iOS specific visibility change handler - fixed dependencies
  useEffect(() => {
    if (isIOS) {
      const handleVisibilityChange = () => {
        if (document.hidden && isActive) {
          setIsActive(false);
          try {
            localStorage.setItem('timer_pause_time', new Date().toISOString());
            localStorage.setItem('timer_seconds', seconds.toString());
          } catch (e) {
            console.warn('Failed to save timer state:', e);
          }
        } else if (!document.hidden && !isActive && seconds > 0) {
          try {
            const pauseTime = localStorage.getItem('timer_pause_time');
            const savedSeconds = localStorage.getItem('timer_seconds');

            if (pauseTime && savedSeconds) {
              const elapsed = Math.floor(
                (new Date() - new Date(pauseTime)) / 1000,
              );
              const newSeconds = Math.max(0, parseInt(savedSeconds) - elapsed);

              if (newSeconds > 0) {
                setSeconds(newSeconds);
                setIsActive(true);
              } else {
                setSeconds(0);
              }

              localStorage.removeItem('timer_pause_time');
              localStorage.removeItem('timer_seconds');
            }
          } catch (e) {
            console.warn('Failed to restore timer state:', e);
          }
        }
      };

      pageVisibilityRef.current = handleVisibilityChange;
      document.addEventListener('visibilitychange', handleVisibilityChange);

      return () => {
        if (pageVisibilityRef.current) {
          document.removeEventListener(
            'visibilitychange',
            pageVisibilityRef.current,
          );
        }
      };
    }
  }, [isIOS, isActive, seconds]); // Added all dependencies

  // Listen for storage events (cross-tab communication) - fixed dependencies
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'welldone_login_success' && e.newValue === 'true') {
        const userData = localStorage.getItem('welldone_user_data');
        if (userData) {
          sendLoginSuccessMessage(JSON.parse(userData));
        }
      }
    };

    if (isIOS) {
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

      checkSessionStorage();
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
  }, [isIOS, sendLoginSuccessMessage]);

  // Listen for messages from parent window - fixed dependencies
  useEffect(() => {
    const handleMessage = (event) => {
      const isWellDoneOrigin =
        event.origin === 'https://welldonehealth.in' ||
        (isIOS && event.origin.includes('welldonehealth'));

      if (!isWellDoneOrigin) return;

      if (event.data.type === 'LOGIN_SUCCESS_ACK') {
        console.log('Parent acknowledged login success');
      }

      if (event.data.type === 'REDIRECT_REQUEST') {
        window.location.href = event.data.url;
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [isIOS]);

  // Handle all internal links to work with parent window - fixed dependencies
  useEffect(() => {
    const handleInternalLinks = (e) => {
      const link = e.target.closest('a');
      if (link && link.href) {
        const isExternalNav =
          link.href.includes('practice.welldonehealth.in') ||
          link.href.includes('welldonehealth.in') ||
          link.getAttribute('data-external') === 'true';

        if (isExternalNav && isFromWellDoneSite) {
          e.preventDefault();
          const openInNewTab =
            e.ctrlKey || e.metaKey || link.target === '_blank';
          handleExternalNavigation(link.href, openInNewTab);
        }
      }
    };

    if (isIOS) {
      document.addEventListener('click', handleInternalLinks);

      return () => {
        document.removeEventListener('click', handleInternalLinks);
      };
    } else {
      document.addEventListener('click', handleInternalLinks);

      return () => {
        document.removeEventListener('click', handleInternalLinks);
      };
    }
  }, [isIOS, isFromWellDoneSite, handleExternalNavigation]);

  // Send login success message when already logged in and component mounts - fixed dependencies
  useEffect(() => {
    if (authValue?.token && isFromWellDoneSite) {
      const messageSent = sendLoginSuccessMessage();
      if (messageSent) {
        console.log('User already logged in, notified parent window');
      }
    }
  }, [authValue?.token, isFromWellDoneSite, sendLoginSuccessMessage]);

  // Debounced user existence check effect for login - fixed dependencies
  useEffect(() => {
    if (loginContactToCheck && !register && !loginOTP) {
      if (checkLoginUserTimeoutRef.current) {
        clearTimeout(checkLoginUserTimeoutRef.current);
      }

      checkLoginUserTimeoutRef.current = setTimeout(() => {
        checkLoginUserExists(loginContactToCheck);
      }, 500);
    }

    return () => {
      if (checkLoginUserTimeoutRef.current) {
        clearTimeout(checkLoginUserTimeoutRef.current);
      }
    };
  }, [loginContactToCheck, register, loginOTP]);

  const formatTime = () => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs < 10 ? '0' + secs : secs}`;
  };

  const resetTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    if (isIOS) {
      try {
        localStorage.removeItem('timer_pause_time');
        localStorage.removeItem('timer_seconds');
      } catch (e) {
        console.warn('Failed to clear timer state:', e);
      }
    }

    setSeconds(30);
    setIsActive(true);
  };

  // Form field change handler for better validation - memoized
  const handleFormFieldChange = useCallback(
    (fieldName, value) => {
      // Update local state
      setLoginData((prev) => ({
        ...prev,
        [fieldName]: value,
      }));

      // Update form value
      loginForm.setFieldsValue({ [fieldName]: value });

      // Clear any existing errors for this field when user types
      if (value && value.trim() !== '') {
        loginForm.setFields([
          {
            name: fieldName,
            errors: [],
          },
        ]);
        triggerHapticFeedback();
      }
    },
    [loginForm, triggerHapticFeedback],
  );

  const checkPhoneNumber = (contact) => {
    if (contact && contact.length === 10 && /^\d{10}$/.test(contact)) {
      console.log('Contact is: ', contact);
      return true;
    }
    message.error('Please enter a valid 10-digit contact number.');
    return false;
  };

  const checkLoginUserExists = (contact) => {
    if (contact.length === 10 && /^\d{10}$/.test(contact)) {
      setLoginUserCheckLoading(true);

      api
        .get(`/apiV1/user/?contact=${contact}`)
        .then((res) => {
          if (res.status === 200) {
            console.log('User exists, staying on login form');
          } else {
            switchToRegisterWithContact(contact);
          }
        })
        .catch((err) => {
          if (err.response?.status === 404 || err.response?.status === 400) {
            switchToRegisterWithContact(contact);
          } else {
            console.log('API error, staying on login form');
          }
        })
        .finally(() => {
          setLoginUserCheckLoading(false);
        });
    }
  };

  const switchToRegisterWithContact = (contact) => {
    setRegister(true);
    setLoginOTP(false);
    setLoginOTPReceived(false);
    setRegistrationContact('');

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (checkLoginUserTimeoutRef.current) {
      clearTimeout(checkLoginUserTimeoutRef.current);
    }

    if (isIOS) {
      try {
        localStorage.removeItem('timer_pause_time');
        localStorage.removeItem('timer_seconds');
      } catch (e) {
        console.warn('Failed to clear timer state:', e);
      }
    }

    setSeconds(300);
    setIsActive(false);

    message.info(
      'Contact number not registered. Complete registration using Aadhaar-linked mobile OTP.',
    );
  };

  const handleLoginContactChange = (e) => {
    const contact = e.target.value;
    handleFormFieldChange('contact', contact);
    if (!register && !loginOTP) {
      setLoginContactToCheck(contact);
    }
  };

  const sendLoginOTP = (contact) => {
    setLoading(true);
    if (!checkPhoneNumber(contact)) {
      setLoading(false);
      return;
    }

    api
      .post(`/apiV1/generate-otp/`, { contact: contact, method: 'login' })
      .then((res) => {
        setLoginOTPReceived(true);
        setLoginContact(contact);
        resetTimer();
        message.success('OTP sent to your contact number');
      })
      .catch((err) => {
        notification.error({
          message: err.response?.data?.message ?? 'Something went wrong!',
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const sendRegistrationOTP = () => {
    setLoading(true);
    api
      .post(`/apiV1/generate-signup-otp/`, {
        method: 'signup',
        use_aadhaar_linked_mobile: true,
      })
      .then((res) => {
        const linkedContact =
          res?.data?.contact || res?.data?.aadhaar_linked_mobile || '';
        if (linkedContact) {
          setRegistrationContact(linkedContact);
          if (!registerForm.getFieldValue('contact')) {
            registerForm.setFieldsValue({ contact: linkedContact });
          }
        }
        resetTimer();
        message.success('OTP sent to your Aadhaar-linked mobile number');
        setRegistrationStep(2);
      })
      .catch((err) => {
        notification.error({
          message: err.response?.data?.message ?? 'Something went wrong!',
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Handle login success
  const handleLoginSuccess = (userData = null, token = null) => {
    // Set the fixed expiry at 01:00 AM
    const expiryTime = getNext1AMTimestamp();
    localStorage.setItem('fixedTokenExpiry', expiryTime.toString());

    const messageSent = sendLoginSuccessMessage(userData, token);

    if (messageSent) {
      console.log('Login successful, parent notified - waiting for redirect');
      message.success('Login successful! Redirecting...');

      if (isIOS) {
        setTimeout(() => {
          console.log('iOS fallback navigation triggered');
          window.location.href = '/dashboard';
        }, 2000);
      }
    } else {
      console.log('Login successful, continuing with internal flow');
      window.location.href = '/dashboard';
    }
  };

  // Handle iOS-specific form submission - memoized
  const handleLoginSubmit = useCallback(
    (values) => {
      triggerHapticFeedback();

      if (loginOTP) {
        if (!loginOTPReceived) {
          sendLoginOTP(values.contact);
        } else {
          const sanitizedOtp = sanitizeOTP(values.otp);
          if (sanitizedOtp.length !== 6) {
            message.error('Please enter a valid 6-digit OTP.');
            return;
          }

          setLoading(true);

          api
            .post(`/apiV1/verify-otp/`, {
              contact: values.contact,
              otp: sanitizedOtp,
              method: 'login',
            })
            .then((response) => {
              const token = response?.data?.token?.toString();
              const userData = response?.data?.user;
              localStorage.setItem(
                MOBILE_LOGIN_VERIFIED_CONTACT_KEY,
                values.contact?.toString()?.replace(/\D/g, '').slice(0, 10),
              );
              localStorage.setItem('token', token);
              otpHandler(token);

              handleLoginSuccess(userData, token);
            })
            .catch((error) => {
              message.error(
                `${error.response?.data?.message ?? 'Invalid OTP. Please try again.'}`,
              );
            })
            .finally(() => {
              setLoading(false);
            });
        }
      } else {
        loginHandler(values);

        setTimeout(() => {
          if (authValue?.token) {
            handleLoginSuccess();
          }
        }, 1000);
      }
    },
    [
      loginOTP,
      loginOTPReceived,
      loginHandler,
      authValue?.token,
      otpHandler,
      triggerHapticFeedback,
    ],
  );

  const handleRegistrationSubmit = (values) => {
    if (registrationStep === 1) {
      sendRegistrationOTP();
    } else if (registrationStep === 2) {
      const sanitizedOtp = sanitizeOTP(values.otp);
      if (sanitizedOtp.length !== 6) {
        message.error('Please enter a valid 6-digit OTP.');
        return;
      }

      setLoading(true);

      const verifyPayload = {
        name: values.name,
        otp: sanitizedOtp,
        email: values.email,
        method: 'signup',
      };
      if (registrationContact) {
        verifyPayload.contact = registrationContact;
      }

      api
        .post(`/apiV1/verify-signup-otp/`, verifyPayload)
        .then((response) => {
          const linkedContact =
            response?.data?.contact ||
            response?.data?.aadhaar_linked_mobile ||
            registrationContact;
          if (linkedContact) {
            setRegistrationContact(linkedContact);
            if (!values.contact) {
              registerForm.setFieldsValue({ contact: linkedContact });
            }
          }
          setRegistrationStep(3);
          message.success('OTP verified successfully!');
        })
        .catch((error) => {
          message.error(
            `${error.response?.data?.message ?? 'Invalid OTP. Please try again.'}`,
          );
        })
        .finally(() => {
          setLoading(false);
        });
    } else if (registrationStep === 3) {
      if (values.password !== values.confirm_password) {
        message.error('Confirm Password is not same as Password');
        return;
      }

      const resolvedContact = values.contact || registrationContact;
      if (!resolvedContact) {
        message.error(
          'Unable to resolve Aadhaar-linked mobile number. Please retry OTP verification.',
        );
        return;
      }

      setLoading(true);
      const registrationData = {
        name: values.name,
        contact: resolvedContact,
        email: values.email,
        password: values.password,
        roles: 8,
      };

      api
        .post('apiV1/user/', registrationData)
        .then((res) => {
          message.success('User successfully Created');
          loginHandler({
            contact: resolvedContact,
            password: values.password,
          });

          setTimeout(() => {
            if (authValue?.token) {
              handleLoginSuccess();
            }
          }, 1000);
        })
        .catch((err) => {
          message.error('User already exists with this email or contact');
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  // Reset form function
  const resetLoginForm = () => {
    loginForm.resetFields();
    setLoginData({
      contact: '',
      password: '',
      otp: '',
    });
    // Clear any existing errors
    loginForm.setFields([
      { name: 'contact', errors: [] },
      { name: 'password', errors: [] },
      { name: 'otp', errors: [] },
    ]);
  };

  const toggleLoginMethod = () => {
    resetLoginForm();
    setLoginOTP((prev) => !prev);
    setLoginOTPReceived(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    if (isIOS) {
      try {
        localStorage.removeItem('timer_pause_time');
        localStorage.removeItem('timer_seconds');
      } catch (e) {
        console.warn('Failed to clear timer state:', e);
      }
    }

    setSeconds(300);
    setIsActive(false);
  };

  const resetRegistration = () => {
    setRegister(false);
    setRegistrationStep(1);
    setRegistrationContact('');
    registerForm.resetFields();
    setLoginContactToCheck('');
    setLoginUserCheckLoading(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (checkLoginUserTimeoutRef.current) {
      clearTimeout(checkLoginUserTimeoutRef.current);
    }

    if (isIOS) {
      try {
        localStorage.removeItem('timer_pause_time');
        localStorage.removeItem('timer_seconds');
      } catch (e) {
        console.warn('Failed to clear timer state:', e);
      }
    }

    setSeconds(300);
    setIsActive(false);
    resetLoginForm();
  };

  const switchToRegister = () => {
    setRegister(true);
    setLoginOTP(false);
    setLoginOTPReceived(false);
    setRegistrationContact('');
    setLoginContactToCheck('');
    setLoginUserCheckLoading(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (checkLoginUserTimeoutRef.current) {
      clearTimeout(checkLoginUserTimeoutRef.current);
    }

    if (isIOS) {
      try {
        localStorage.removeItem('timer_pause_time');
        localStorage.removeItem('timer_seconds');
      } catch (e) {
        console.warn('Failed to clear timer state:', e);
      }
    }

    setSeconds(300);
    setIsActive(false);
    resetLoginForm();
  };

  const handleResendOTP = () => {
    sendRegistrationOTP();
  };

  // Enhanced button component for iOS - memoized
  const IOSButton = React.memo(({ children, ...props }) => (
    <Button
      {...props}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{
        ...props.style,
        minHeight: isIOS ? '44px' : props.style?.minHeight, // iOS minimum touch target
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {children}
    </Button>
  ));

  // Dynamic styles for iOS - memoized to prevent re-renders
  const iosStyles = useMemo(() => {
    if (!isIOS) return {};

    return {
      container: {
        paddingBottom:
          keyboardHeight > 0 ? keyboardHeight : 'env(safe-area-inset-bottom)',
        transition: 'padding-bottom 0.3s ease-out',
      },
      form: {
        maxHeight:
          keyboardHeight > 0
            ? `calc(100vh - ${keyboardHeight}px - 100px)`
            : 'none',
        overflowY: keyboardHeight > 0 ? 'auto' : 'visible',
      },
    };
  }, [isIOS, keyboardHeight]);

  const getPostLoginRedirectPath = useCallback(() => {
    if (authValue?.currUser?.default_branch) {
      return '/';
    }
    return '/select-office';
  }, [authValue?.currUser?.default_branch]);

  const handleManualDashboardRedirect = useCallback(() => {
    const redirectPath = getPostLoginRedirectPath();
    try {
      if (window.top && window.top !== window) {
        window.top.location.href = redirectPath;
        return;
      }
    } catch (error) {
      console.warn('Top window redirect failed:', error);
    }

    try {
      if (window.parent && window.parent !== window) {
        window.parent.location.href = redirectPath;
        return;
      }
    } catch (error) {
      console.warn('Parent window redirect failed:', error);
    }

    handleExternalNavigation(redirectPath, false, true);
  }, [getPostLoginRedirectPath, handleExternalNavigation]);

  // Redirect if already logged in
  if (!authInitialized) {
    return null;
  }

  if (authValue?.token && authValue?.currUser) {
    if (isFromWellDoneSite) {
      const messageSent = sendLoginSuccessMessage();

      if (messageSent) {
        return (
          <div
            className='th-flex-center'
            style={{ height: '100vh', background: 'white' }}
          >
            <div className='text-center'>
              <img
                src={Logo}
                style={{ marginBottom: '20px' }}
                alt='welldone'
                height={50}
              />
              <h3>Login Successful!</h3>
              <p>You are being redirected to the dashboard...</p>
              <a
                href={getPostLoginRedirectPath()}
                onClick={(event) => {
                  event.preventDefault();
                  handleManualDashboardRedirect();
                }}
                data-touchable='true'
                style={{
                  color: '#1677ff',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  display: 'inline-block',
                  marginTop: '8px',
                }}
              >
                Click here if not redirected automatically
              </a>
            </div>
          </div>
        );
      }
    }

    if (authValue?.currUser?.default_branch) {
      return <Navigate to={'/'} />;
    }
    return <Navigate to={'/select-office'} />;
  }

  const slider_images = [
    'https://d10xay0j85xemm.cloudfront.net/utils/login_image_1.png',
    'https://d10xay0j85xemm.cloudfront.net/utils/login_image_2.png',
    'https://d10xay0j85xemm.cloudfront.net/utils/login_image_3.png',
    'https://d10xay0j85xemm.cloudfront.net/utils/login_image_4.png',
  ];

  return (
    <Row
      className='bg-white'
      style={{
        minHeight: '100vh',
        overflowY: 'hidden',
        ...iosStyles.container,
      }}
    >
      <Col md={12} xs={24}>
        <div
          style={{
            cursor: 'pointer',
            margin: '12px 0 0 12px',
            position: 'relative',
            zIndex: 2,
          }}
          onClick={() =>
            handleExternalNavigation(
              'https://practice.welldonehealth.in/',
              false,
            )
          }
          data-touchable='true'
        >
          <img src={Logo} alt='welldone' height={50} />
        </div>
        <div
          className='th-flex-center'
          style={{
            minHeight: 'calc(100vh - 72px)',
            padding: '8px 0 24px',
            alignItems: register ? 'flex-start' : 'center',
            ...iosStyles.form,
          }}
        >
          {!register ? (
            <div style={{ maxWidth: '420px' }} className='w-100 p-3 p-sm-4'>
              <div className='d-flex justify-content-between'>
                <h3>Sign In</h3>
                <a
                  href='https://www.youtube.com/watch?v=PDLNsprFQRg'
                  target='__blank'
                  data-external='true'
                  data-touchable='true'
                >
                  <YoutubeFilled
                    className='th-16'
                    style={{ color: '#FE0000' }}
                  />{' '}
                  Need Help?
                </a>
              </div>
              <p className='text-secondary pt-1'>
                {!loginOTP ? 'Login with password' : 'Login with OTP'}
              </p>
              <Form
                form={loginForm}
                name='loginForm'
                initialValues={loginData}
                onFinish={handleLoginSubmit}
                autoComplete='off'
                layout='vertical'
                onFieldsChange={(changedFields) => {
                  // Handle form field changes for better iOS compatibility
                  changedFields.forEach((field) => {
                    if (field.errors && field.errors.length > 0) {
                      console.log(
                        `Field ${field.name[0]} has errors:`,
                        field.errors,
                      );
                    }
                  });
                }}
              >
                <Form.Item
                  label='Contact'
                  name='contact'
                  rules={[
                    { required: true, message: 'Please input your contact!' },
                    {
                      pattern: /^\d{10}$/,
                      message: 'Please enter a valid 10-digit number',
                    },
                  ]}
                >
                  <Input
                    disabled={loginOTPReceived}
                    onChange={handleLoginContactChange}
                    suffix={
                      loginUserCheckLoading ? <span>Checking...</span> : null
                    }
                    inputMode='numeric'
                    pattern='[0-9]*'
                    style={{
                      fontSize: '16px',
                      minHeight: '44px', // iOS minimum touch target
                    }}
                  />
                </Form.Item>

                {!loginOTP ? (
                  <Form.Item
                    label='Password'
                    name='password'
                    rules={[
                      {
                        required: true,
                        message: 'Please input your password!',
                        validator: (_, value) => {
                          if (!value || value.trim() === '') {
                            return Promise.reject(
                              'Please input your password!',
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <Input.Password
                      style={{
                        fontSize: '16px',
                        minHeight: '44px', // iOS minimum touch target
                      }}
                      value={loginData.password}
                      onChange={(e) => {
                        handleFormFieldChange('password', e.target.value);
                      }}
                      onBlur={() => {
                        // Validate on blur for better UX
                        loginForm.validateFields(['password']);
                      }}
                    />
                  </Form.Item>
                ) : loginOTPReceived ? (
                  <Form.Item
                    label='OTP'
                    name='otp'
                    rules={[
                      { required: true, message: 'Please enter the OTP' },
                    ]}
                  >
                    <Input
                      maxLength={6}
                      inputMode='numeric'
                      pattern='[0-9]*'
                      style={{
                        fontSize: '16px',
                        minHeight: '44px', // iOS minimum touch target
                      }}
                      value={loginData.otp}
                      onChange={(e) => {
                        handleFormFieldChange(
                          'otp',
                          sanitizeOTP(e.target.value),
                        );
                      }}
                    />
                  </Form.Item>
                ) : null}

                <Form.Item>
                  <IOSButton
                    type='primary'
                    htmlType='submit'
                    className='w-100'
                    loading={loading || loginLoading}
                    data-touchable='true'
                  >
                    {loginOTP
                      ? loginOTPReceived
                        ? 'Verify & Login'
                        : 'Get OTP'
                      : 'Login'}
                  </IOSButton>
                </Form.Item>
              </Form>

              <div
                style={{
                  marginTop: '20px',
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '16px',
                }}
              >
                <div
                  className='th-pointer'
                  onClick={toggleLoginMethod}
                  data-touchable='true'
                  style={{
                    minHeight: '44px',
                    width: '100%',
                    maxWidth: '420px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: '#F7FAFF',
                    fontSize: '14px',
                    fontWeight: 500,
                  }}
                >
                  {`Want to sign in with ${!loginOTP ? 'OTP' : 'Password'}?`}
                </div>

                {loginOTPReceived && loginOTP && (
                  <div
                    className='col-md-12'
                    style={{
                      width: '100%',
                      maxWidth: '420px',
                    }}
                  >
                    <div className='d-flex justify-content-between align-items-center pl-0 mt-2'>
                      <IOSButton
                        type='primary'
                        disabled={seconds > 0}
                        onClick={() => sendLoginOTP(loginContact)}
                        htmlType='button'
                        className='w-50'
                        loading={loading}
                        data-touchable='true'
                      >
                        Resend OTP
                      </IOSButton>
                      {seconds > 0 && (
                        <div className='font-size-16'>{formatTime()}</div>
                      )}
                    </div>
                  </div>
                )}

                <Divider
                  style={{ margin: '0', width: '100%', maxWidth: '420px' }}
                />

                <div
                  className='d-flex flex-column justify-content-center align-items-center'
                  style={{
                    width: '100%',
                    maxWidth: '420px',
                    gap: '12px',
                    textAlign: 'center',
                  }}
                >
                  <p style={{ margin: 0 }}>Don't have an account?</p>
                  <IOSButton
                    className='w-100'
                    onClick={switchToRegister}
                    data-touchable='true'
                    type='primary'
                  >
                    Create New Account
                  </IOSButton>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ maxWidth: '420px' }} className='w-100 p-3 p-sm-4'>
              <div
                className='d-flex justify-content-between align-items-center'
                style={{ marginTop: '8px' }}
              >
                <h3 className='mb-1'>Register</h3>
                <a
                  href='https://www.youtube.com/watch?v=PDLNsprFQRg'
                  target='__blank'
                  data-external='true'
                  data-touchable='true'
                >
                  <YoutubeFilled
                    className='th-16'
                    style={{ color: '#FE0000' }}
                  />{' '}
                  Need Help?
                </a>
              </div>

              {registrationStep === 2 && (
                <div className='mb-3'>
                  <p>
                    OTP has been sent to your Aadhaar-linked mobile number.
                    Please enter the OTP to verify.
                  </p>
                  {seconds > 0 && (
                    <p className='text-primary'>
                      Time remaining: {formatTime()}
                    </p>
                  )}
                </div>
              )}

              {registrationStep === 3 && (
                <div className='mb-3'>
                  <p className='text-success'>
                    Aadhaar-linked mobile verified successfully! Please set your
                    password.
                  </p>
                </div>
              )}

              <Form
                name='registerForm'
                form={registerForm}
                onFinish={handleRegistrationSubmit}
                layout='vertical'
                initialValues={{ remember: true }}
                preserve={true}
              >
                <Form.Item
                  label='Name'
                  name='name'
                  style={{ marginBottom: '8px' }}
                  rules={[
                    { required: true, message: 'Please input your name!' },
                  ]}
                >
                  <Input
                    autoCapitalize='words'
                    autoComplete='name'
                    style={{
                      fontSize: '16px',
                      minHeight: '44px', // iOS minimum touch target
                    }}
                  />
                </Form.Item>

                <Form.Item
                  label='Email'
                  name='email'
                  style={{ marginBottom: '8px' }}
                  rules={[
                    { required: true, message: 'Please input your email!' },
                    {
                      type: 'email',
                      message: 'Please enter a valid email address!',
                    },
                  ]}
                >
                  <Input
                    inputMode='email'
                    autoComplete='email'
                    style={{
                      fontSize: '16px',
                      minHeight: '44px', // iOS minimum touch target
                    }}
                  />
                </Form.Item>

                <Form.Item
                  label='Phone Number'
                  name='contact'
                  style={{ marginBottom: '8px' }}
                  rules={[
                    {
                      required: true,
                      message: 'Please input your phone number!',
                    },
                    {
                      validator: (_, value) => {
                        if (!value || /^\d{10}$/.test(value)) {
                          return Promise.resolve();
                        }
                        return Promise.reject(
                          new Error(
                            'Please enter a valid 10-digit phone number!',
                          ),
                        );
                      },
                    },
                  ]}
                  extra={
                    registrationContact &&
                    registrationContact !==
                      registerForm.getFieldValue('contact')
                      ? `Aadhaar-linked mobile detected: ${registrationContact}`
                      : undefined
                  }
                >
                  <Input
                    maxLength={10}
                    inputMode='numeric'
                    autoComplete='tel'
                    onChange={(e) => {
                      registerForm.setFieldsValue({
                        contact: e.target.value.replace(/\D/g, ''),
                      });
                    }}
                    style={{
                      fontSize: '16px',
                      minHeight: '44px',
                    }}
                  />
                </Form.Item>

                {registrationStep === 2 && (
                  <Form.Item
                    label='Enter OTP'
                    name='otp'
                    rules={[
                      { required: true, message: 'Please enter the OTP!' },
                    ]}
                  >
                    <Input
                      maxLength={6}
                      inputMode='numeric'
                      pattern='[0-9]*'
                      onChange={(e) => {
                        registerForm.setFieldsValue({
                          otp: sanitizeOTP(e.target.value),
                        });
                      }}
                      style={{
                        fontSize: '16px',
                        minHeight: '44px', // iOS minimum touch target
                      }}
                    />
                  </Form.Item>
                )}

                <Form.Item
                  label='Password'
                  name='password'
                  style={{ marginBottom: '8px' }}
                  extra={
                    'Password Requirements: At least 8 characters, One uppercase letter (A-Z), One lowercase letter (a-z), One number (0-9), One special character (@, $, !, %, *, ?, &)'
                  }
                  rules={[
                    {
                      required: registrationStep === 3,
                      message: 'Please input your password!',
                    },
                    {
                      validator: (_, value) => {
                        if (registrationStep !== 3 || !value) {
                          return Promise.resolve();
                        }
                        return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(
                          value,
                        )
                          ? Promise.resolve()
                          : Promise.reject(
                              new Error(
                                'Password must be at least 8 characters long, include one uppercase letter, one lowercase letter, one number, and one special character.',
                              ),
                            );
                      },
                    },
                  ]}
                >
                  <Input.Password
                    placeholder='Enter your password (e.g., Password@123)'
                    autoComplete='new-password'
                    style={{
                      fontSize: '16px',
                      minHeight: '44px',
                    }}
                  />
                </Form.Item>

                <Form.Item
                  label='Retype Password'
                  name='confirm_password'
                  style={{ marginBottom: '8px' }}
                  rules={[
                    {
                      required: registrationStep === 3,
                      message: 'Please confirm your password!',
                    },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (registrationStep !== 3 || !value) {
                          return Promise.resolve();
                        }
                        if (getFieldValue('password') === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(
                          new Error('The two passwords do not match!'),
                        );
                      },
                    }),
                  ]}
                >
                  <Input.Password
                    placeholder='Retype your password'
                    autoComplete='new-password'
                    style={{
                      fontSize: '16px',
                      minHeight: '44px',
                    }}
                  />
                </Form.Item>

                <Form.Item>
                  <IOSButton
                    type='primary'
                    htmlType='submit'
                    className='w-100'
                    style={{ marginBottom: '8px' }}
                    loading={loading}
                    data-touchable='true'
                  >
                    {registrationStep === 1
                      ? 'Send OTP'
                      : registrationStep === 2
                        ? 'Verify OTP'
                        : 'Submit'}
                  </IOSButton>
                </Form.Item>
              </Form>

              {registrationStep === 2 && (
                <IOSButton
                  className='w-100 mb-3'
                  disabled={seconds > 0}
                  onClick={handleResendOTP}
                  data-touchable='true'
                >
                  Resend OTP {seconds > 0 && `(${formatTime()})`}
                </IOSButton>
              )}

              <IOSButton
                className='w-100'
                onClick={resetRegistration}
                data-touchable='true'
              >
                Back to Login
              </IOSButton>
            </div>
          )}
        </div>
      </Col>

      <MyDesktop>
        <Col md={12} xs={24} className=''>
          <Slider {...settings} className='d-flex justify-content-center'>
            {slider_images.map((url, index) => (
              <div className='p-2' key={index}>
                <img
                  src={url}
                  alt={`Slide ${index + 1}`}
                  style={{ width: '100%' }}
                />
              </div>
            ))}
          </Slider>
        </Col>
      </MyDesktop>
    </Row>
  );
};

export default LoginPage;
