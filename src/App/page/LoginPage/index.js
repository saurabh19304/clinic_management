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
import { useNavigate } from "react-router-dom";
const LoginPage = () => {
  const authValue = useAuth();
  const { loginHandler, loginLoading, otpHandler } = authValue;
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  // Login OTP states
  const [loginOTP, setLoginOTP] = useState(false);
  const [loginOTPReceived, setLoginOTPReceived] = useState(false);
  const [loginContact, setLoginContact] = useState("");

  // Registration states
  const [register, setRegister] = useState(false);
  const [registrationStep, setRegistrationStep] = useState(1); // 1: Initial form, 2: OTP verification, 3: Password creation
  const [registerForm] = Form.useForm();

  // Timer states
  const [seconds, setSeconds] = useState(300);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef(null);

  // Slider settings
  const settings = {
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    dots: true,
    infinite: true,
    arrows: false,
  };

  // Timer effect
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

  // Format time
  const formatTime = () => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs < 10 ? "0" + secs : secs}`;
  };

  // Reset timer
  const resetTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setSeconds(30);
    setIsActive(true);
  };

  // Login OTP handling
  const sendLoginOTP = (contact) => {
    setLoading(true);
    axios
      .post(`/apiV1/generate-otp/`, { contact: contact, method: "login" })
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
    axios
      .post(`/apiV1/generate-signup-otp/`, { contact: contact, method: "signup" })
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

  // Handle login submission
  const handleLoginSubmit = (values) => {
    if (loginOTP) {
      if (!loginOTPReceived) {
        // Send OTP for login
        sendLoginOTP(values.contact);
      } else {
        // Verify OTP for login
        setLoading(true);
        axios
          .post(`apiV1/verify-otp/`, {
            contact: values.contact,
            otp: values.otp,
            method: "login",
          })
          .then((response) => {
            const token = response?.data?.token?.toString();
            const expirationDate = new Date(
              new Date().getTime() + 3600 * 10000
            );
            localStorage.setItem("token", token);
            localStorage.setItem("expirationDate", expirationDate);
            otpHandler(token);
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
    }
  };

  // Handle registration form submission
  const handleRegistrationSubmit = (values) => {
    if (registrationStep === 1) {
      // Generate OTP
      sendRegistrationOTP(values.contact);
    } else if (registrationStep === 2) {
      // Verify OTP
      setLoading(true);
      axios
        .post(`apiV1/verify-signup-otp/`, {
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

      axios
        .post("apiV1/user/", registrationData)
        .then((res) => {
          message.success("User successfully Created");
          // Login with the new credentials
          loginHandler({
            contact: values.contact,
            password: values.password
          });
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
    setSeconds(300);
    setIsActive(false);
  };

  // Reset registration process
  const resetRegistration = () => {
    setRegister(false);
    setRegistrationStep(1);
    registerForm.resetFields();
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setSeconds(300);
    setIsActive(false);
  };

  // Handle login to register switch
  const switchToRegister = () => {
    setRegister(true);
    setLoginOTP(false);
    setLoginOTPReceived(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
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
        <a href="https://practice.welldonehealth.in/" target="_blank" rel="noopener noreferrer">
          <img
            src={Logo}
            style={{ cursor: "pointer", margin: "10px 0 0 10px" }}
            alt="welldone"
            height={50}
          />
        </a>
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
                  <Input disabled={loginOTPReceived} />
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
                    <Input maxLength={6} />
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
                <Button className="w-100" onClick={switchToRegister}>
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
                  <Input />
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
                  <Input />
                </Form.Item>

                <Form.Item
                  label="Contact"
                  name="contact"
                  style={{ marginBottom: '8px' }}
                  rules={[
                    { required: true, message: "Please input your contact!" },
                    {
                      pattern: /^\d{10}$/,
                      message: "Please enter a valid 10-digit number",
                    },
                  ]}
                >
                  <Input maxLength={10} />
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
                    <Input maxLength={6} />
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
                      <Input.Password placeholder="Enter your password (e.g., Password@123)" />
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
                      <Input.Password />
                    </Form.Item>
                  </>
                )}

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    className="w-100"
                    style={{ marginBottom: '8px' }}
                    loading={loading}
                  >
                    {registrationStep === 1
                      ? 'Generate OTP'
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
              <Button className="w-100" onClick={resetRegistration}>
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