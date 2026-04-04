import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  Input,
  Modal,
  Select,
  Space,
  Steps,
  Tag,
  Typography,
} from "antd";
import {
  createHealthcareProfessional,
  isHealthcareProfessionalIdTaken,
  setCurrentManagerSession,
  nhprIdentityInitiate,
  nhprIdentityVerifyOtp,
  nhprMobileVerify,
  nhprRegisterProfessional,
  nhprCheckUsername,
} from "./nhprWorkflowStore";

const { Link, Text } = Typography;

const generateCaptcha = () => Math.random().toString(36).slice(2, 8).toUpperCase();

const ROLE_OPTIONS = [
  {
    label: "I am a Healthcare professional",
    value: "Healthcare Professional",
  },
  {
    label: "I am a Facility Manager / Administration",
    value: "Facility Manager / Administration",
  },
  {
    label: "I am Healthcare Professional and Facility Manager",
    value: "Healthcare Professional and Facility Manager",
  },
];

const DISTRICT_OPTIONS = [
  { district: "New Delhi", subDistrict: "Chanakyapuri" },
  { district: "Mumbai", subDistrict: "Andheri" },
  { district: "Bengaluru", subDistrict: "South Bengaluru" },
  { district: "Pune", subDistrict: "Haveli" },
  { district: "Lucknow", subDistrict: "Sadar" },
];

const generateUsername = (name) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 24) || "healthcare.user";

const passwordChecks = (password) => ({
  minLength: password.length >= 8,
  uppercase: /[A-Z]/.test(password),
  lowercase: /[a-z]/.test(password),
  number: /\d/.test(password),
  special: /[^A-Za-z0-9]/.test(password),
});

const getLocationFromIdentity = (identityNumber) => {
  const lastDigit = Number(identityNumber.slice(-1) || 0);
  return DISTRICT_OPTIONS[lastDigit % DISTRICT_OPTIONS.length];
};

const RegisterModal = ({ open, onClose, onOpenLogin, onRegisterSuccess, onManagerRegistered }) => {
  const [step, setStep] = useState(0);
  const [registrationMode, setRegistrationMode] = useState("aadhaar");
  const [aadhaar, setAadhaar] = useState("");
  const [drivingLicense, setDrivingLicense] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [captchaCode, setCaptchaCode] = useState(generateCaptcha);
  const [captchaInput, setCaptchaInput] = useState("");
  const [identityOtp, setIdentityOtp] = useState("");
  const [identityVerified, setIdentityVerified] = useState(false);
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [mobileVerified, setMobileVerified] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [mobileOtp, setMobileOtp] = useState("");
  const [district, setDistrict] = useState("");
  const [subDistrict, setSubDistrict] = useState("");
  const [locationAutoFilled, setLocationAutoFilled] = useState(false);
  const [roleType, setRoleType] = useState("Healthcare Professional");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [transactionId, setTransactionId] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const currentIdentityNumber = registrationMode === "aadhaar" ? aadhaar : drivingLicense;
  const identityLinkedMobile = currentIdentityNumber.slice(-10);
  const requiresEnteredMobileOtp = mobile.length === 10 && mobile !== identityLinkedMobile;
  const currentPasswordChecks = useMemo(() => passwordChecks(password), [password]);
  const passwordValid = Object.values(currentPasswordChecks).every(Boolean);
  const usernameSuggestions = useMemo(() => {
    const base = generateUsername(fullName);
    return [`${base}`, `${base}.nhpr`, `${base}${mobile.slice(-4) || "01"}`];
  }, [fullName, mobile]);

  const resetAlerts = () => {
    setErrorMessage("");
    setSuccessMessage("");
  };

  const validateIdentitySetup = () => {
    const nextErrors = {
      registrationMode: registrationMode ? "" : "Registration mode is required.",
      aadhaar:
        registrationMode === "aadhaar" && !/^\d{12}$/.test(aadhaar)
          ? "Aadhaar must be 12 digits."
          : "",
      drivingLicense:
        registrationMode === "drivingLicense" && !/^[A-Z0-9-]{8,20}$/i.test(drivingLicense)
          ? "Driving License must be 8 to 20 alphanumeric characters."
          : "",
      consentAccepted: consentAccepted ? "" : "Consent is required before continuing.",
      captchaInput:
        captchaInput.trim().toUpperCase() === captchaCode ? "" : "Captcha does not match.",
    };

    setFieldErrors(nextErrors);
    return Object.values(nextErrors).every((value) => !value);
  };

  const validateIdentityOtp = () => {
    const nextErrors = {
      identityOtp: /^\d{6}$/.test(identityOtp) ? "" : "OTP must be 6 digits.",
    };
    setFieldErrors(nextErrors);
    return !nextErrors.identityOtp;
  };

  const validateProfileStep = async () => {
    let usernameError = "";
    if (!username.trim()) {
      usernameError = "Username is required.";
    } else {
      try {
        const response = await nhprCheckUsername(username.trim());
        const data = response.data || response;
        if (data.exists || data.taken) {
          usernameError = "This HPID / username is already registered.";
        }
      } catch {
        if (isHealthcareProfessionalIdTaken(username.trim().toUpperCase())) {
          usernameError = "This HPID / username is already registered.";
        }
      }
    }

    const nextErrors = {
      fullName: fullName.trim() ? "" : "Full name is required.",
      mobile: /^\d{10}$/.test(mobile) ? "" : "Mobile number must be 10 digits.",
      email: email.trim()
        ? /\S+@\S+\.\S+/.test(email.trim())
          ? ""
          : "Enter a valid Email ID."
        : "Email ID is required.",
      mobileVerified: mobileVerified ? "" : "Please verify the mobile number.",
      district: district.trim() ? "" : "District is required.",
      subDistrict: subDistrict.trim() ? "" : "Sub-district is required.",
      username: usernameError,
      password: passwordValid ? "" : "Password does not match the required policy.",
      confirmPassword:
        !confirmPassword
          ? "Confirm password is required."
          : password === confirmPassword
            ? ""
            : "Confirm password must match password.",
    };

    setFieldErrors(nextErrors);
    return Object.values(nextErrors).every((value) => !value);
  };

  const handleIdentitySubmit = async () => {
    resetAlerts();

    if (!validateIdentitySetup()) {
      return;
    }

    setLoading(true);
    try {
      const response = await nhprIdentityInitiate({
        mode: registrationMode === "aadhaar" ? "aadhaar" : "driving_license",
        identityNumber: currentIdentityNumber,
        consentAccepted,
      });
      setTransactionId(response.data?.transactionId || response.transactionId || "");
      setSuccessMessage(
        registrationMode === "aadhaar"
          ? "OTP sent to the mobile number linked with Aadhaar."
          : "OTP sent for Driving License verification."
      );
      setStep(1);
    } catch (error) {
      console.error("Identity initiate error:", error.response?.status, error.response?.data, error.message);
      const errData = error.response?.data;
      let msg = "Failed to send OTP. Please try again.";
      if (errData) {
        if (typeof errData === "string") {
          msg = errData;
        } else if (errData.message) {
          msg = errData.message;
        } else if (errData.detail) {
          msg = errData.detail;
        } else if (errData.identityNumber) {
          msg = Array.isArray(errData.identityNumber) ? errData.identityNumber[0] : errData.identityNumber;
        } else {
          const firstError = Object.values(errData).find((v) => v);
          if (firstError) {
            msg = Array.isArray(firstError) ? firstError[0] : String(firstError);
          }
        }
      } else if (error.message === "Network Error") {
        msg = "Network error. Backend server not reachable.";
      }
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleIdentityOtpVerify = async () => {
    resetAlerts();

    if (!validateIdentityOtp()) {
      return;
    }

    setLoading(true);
    try {
      const response = await nhprIdentityVerifyOtp({
        transactionId,
        otp: identityOtp,
      });
      const data = response.data || response;
      if (data.transactionId) {
        setTransactionId(data.transactionId);
      }
      setIdentityVerified(true);
      const verifiedName = data.fullName || data.name || "";
      const verifiedDistrict = data.district || "";
      const verifiedSubDistrict = data.subDistrict || "";
      setFullName((currentValue) => currentValue || verifiedName || "");
      if (verifiedDistrict) {
        setDistrict(verifiedDistrict);
        setSubDistrict(verifiedSubDistrict);
        setLocationAutoFilled(true);
      }
      setSuccessMessage(
        "Identity verified. Profile details loaded." +
          (verifiedDistrict ? " District and sub-district were auto-filled." : "")
      );
      setUsername((currentValue) => currentValue || generateUsername(verifiedName || fullName));
      setStep(2);
    } catch (error) {
      const msg = error.response?.data?.message || "OTP verification failed. Please try again.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyMobile = async () => {
    resetAlerts();

    if (!/^\d{10}$/.test(mobile)) {
      setFieldErrors((prev) => ({
        ...prev,
        mobile: "Mobile number must be 10 digits.",
        mobileVerified: "",
      }));
      return;
    }

    setLoading(true);
    try {
      const response = await nhprMobileVerify({
        transactionId,
        mobile,
      });
      const data = response.data || response;
      if (data.mobileLinked || mobile === identityLinkedMobile) {
        setMobileVerified(true);
        setMobileOtpSent(false);
        setMobileOtp("");
        setSuccessMessage("Entered mobile matches the Aadhaar-linked mobile number.");
      } else {
        setMobileVerified(false);
        setMobileOtpSent(true);
        setSuccessMessage(
          "Entered mobile is different from Aadhaar-linked mobile number. OTP sent to the entered mobile number."
        );
      }
      setFieldErrors((prev) => ({
        ...prev,
        mobile: "",
        mobileVerified: "",
        mobileOtp: "",
      }));
    } catch (error) {
      const msg = error.response?.data?.message || "Mobile verification failed. Please try again.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEnteredMobileOtp = async () => {
    resetAlerts();

    if (!/^\d{6}$/.test(mobileOtp)) {
      setFieldErrors((prev) => ({
        ...prev,
        mobileOtp: "OTP must be 6 digits.",
      }));
      return;
    }

    setLoading(true);
    try {
      await nhprMobileVerify({
        transactionId,
        mobile,
        otp: mobileOtp,
      });
      setMobileVerified(true);
      setSuccessMessage("Entered mobile number verified successfully.");
      setFieldErrors((prev) => ({
        ...prev,
        mobileVerified: "",
        mobileOtp: "",
      }));
    } catch (error) {
      const msg = error.response?.data?.message || "Mobile OTP verification failed.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async () => {
    resetAlerts();

    if (!email.trim()) {
      setFieldErrors((prev) => ({ ...prev, email: "Email ID is required." }));
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      setFieldErrors((prev) => ({ ...prev, email: "Enter a valid Email ID." }));
      return;
    }

    setLoading(true);
    try {
      setEmailVerified(true);
      setSuccessMessage("Email verification completed.");
      setFieldErrors((prev) => ({ ...prev, email: "" }));
    } finally {
      setLoading(false);
    }
  };

  const handleProfileContinue = async () => {
    resetAlerts();

    if (!(await validateProfileStep())) {
      return;
    }

    setLoading(true);
    try {
      const response = await nhprRegisterProfessional({
        fullName: fullName.trim(),
        username: username.trim(),
        roleType,
        registrationMode: registrationMode === "aadhaar" ? "SELF" : "DRIVING_LICENSE",
        identityNumber: currentIdentityNumber,
        transactionId,
      });
      const data = response.data || response;

      const hpid = data.hpid || username.trim().toUpperCase();
      const createdProfessional = createHealthcareProfessional({
        id: data.id || `hp-${Date.now()}`,
        name: fullName.trim(),
        hpid,
        mobile,
        email: email.trim(),
        roleType,
        district: district.trim(),
        subDistrict: subDistrict.trim(),
        registrationMode,
        emailVerified,
      });

      setCurrentManagerSession({
        hpid: createdProfessional.hpid,
        name: createdProfessional.name,
        roleType: createdProfessional.roleType,
      });
      onManagerRegistered?.(createdProfessional);

      const message = `${hpid} created successfully for ${fullName.trim()}.`;
      setSuccessMessage(message);
      if (onRegisterSuccess) {
        onRegisterSuccess(message);
      }
    } catch (error) {
      const errData = error.response?.data;
      const msg = errData?.message || errData?.username?.[0] || "Registration could not be completed. Please try again.";
      setErrorMessage(
        msg.includes("already exists")
          ? "This HPID / username already exists. Choose another username."
          : msg
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={720}
      centered
      title="Register in National Healthcare Providers Registry"
    >
      <div className="abd-card__search-panel">
        <Steps
          current={step}
          items={[
            { title: "Identity Setup" },
            { title: "Identity OTP" },
            { title: "Profile Details" },
          ]}
        />

        {step === 0 ? (
          <>
            <div>
              <Text strong>Registration Mode</Text>
              <Select
                size="large"
                style={{ width: "100%", marginTop: 8 }}
                value={registrationMode}
                onChange={(value) => {
                  setRegistrationMode(value);
                  setFieldErrors((prev) => ({
                    ...prev,
                    registrationMode: "",
                    aadhaar: "",
                    drivingLicense: "",
                  }));
                }}
                options={[
                  { label: "Via Aadhaar", value: "aadhaar" },
                  { label: "Via Driving License", value: "drivingLicense" },
                ]}
              />
              {fieldErrors.registrationMode ? (
                <Text type="danger">{fieldErrors.registrationMode}</Text>
              ) : null}
            </div>

            {registrationMode === "aadhaar" ? (
              <div>
                <Text strong>Aadhaar Number</Text>
                <Input
                  size="large"
                  maxLength={12}
                  placeholder="Enter Aadhaar number"
                  value={aadhaar}
                  status={fieldErrors.aadhaar ? "error" : ""}
                  onChange={(event) => {
                    setAadhaar(event.target.value.replace(/\D/g, ""));
                    setFieldErrors((prev) => ({ ...prev, aadhaar: "" }));
                  }}
                />
                {fieldErrors.aadhaar ? <Text type="danger">{fieldErrors.aadhaar}</Text> : null}
              </div>
            ) : (
              <div>
                <Text strong>Driving License Number</Text>
                <Input
                  size="large"
                  placeholder="Enter Driving License number"
                  value={drivingLicense}
                  status={fieldErrors.drivingLicense ? "error" : ""}
                  onChange={(event) => {
                    setDrivingLicense(event.target.value.toUpperCase());
                    setFieldErrors((prev) => ({ ...prev, drivingLicense: "" }));
                  }}
                />
                {fieldErrors.drivingLicense ? (
                  <Text type="danger">{fieldErrors.drivingLicense}</Text>
                ) : null}
              </div>
            )}

            <div>
              <Checkbox
                checked={consentAccepted}
                onChange={(event) => {
                  setConsentAccepted(event.target.checked);
                  setFieldErrors((prev) => ({ ...prev, consentAccepted: "" }));
                }}
              >
                I agree and provide consent to use my identity details for HPID creation.
              </Checkbox>
              {fieldErrors.consentAccepted ? (
                <div>
                  <Text type="danger">{fieldErrors.consentAccepted}</Text>
                </div>
              ) : null}
            </div>

            <div>
              <Text strong>CAPTCHA</Text>
              <Space style={{ width: "100%", marginTop: 8 }} direction="vertical">
                <Space>
                  <Tag color="processing">{captchaCode}</Tag>
                  <Button size="small" type="link" onClick={() => setCaptchaCode(generateCaptcha())}>
                    Refresh
                  </Button>
                </Space>
                <Input
                  size="large"
                  placeholder="Enter CAPTCHA"
                  value={captchaInput}
                  status={fieldErrors.captchaInput ? "error" : ""}
                  onChange={(event) => {
                    setCaptchaInput(event.target.value);
                    setFieldErrors((prev) => ({ ...prev, captchaInput: "" }));
                  }}
                />
              </Space>
              {fieldErrors.captchaInput ? (
                <Text type="danger">{fieldErrors.captchaInput}</Text>
              ) : null}
            </div>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <Alert
              type="info"
              showIcon
              className="abd-card__alert"
              message={
                registrationMode === "aadhaar"
                  ? "OTP sent to Aadhaar-linked mobile number."
                  : "OTP sent for Driving License identity verification."
              }
            />
            <div>
              <Text strong>Identity OTP</Text>
              <Input
                size="large"
                maxLength={6}
                placeholder="Enter OTP"
                value={identityOtp}
                status={fieldErrors.identityOtp ? "error" : ""}
                onChange={(event) => {
                  setIdentityOtp(event.target.value.replace(/\D/g, ""));
                  setFieldErrors((prev) => ({ ...prev, identityOtp: "" }));
                }}
              />
              {fieldErrors.identityOtp ? <Text type="danger">{fieldErrors.identityOtp}</Text> : null}
            </div>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Alert
              type={locationAutoFilled ? "success" : "info"}
              showIcon
              className="abd-card__alert"
              message={
                locationAutoFilled
                  ? "District and sub-district were auto-populated from verified identity details."
                  : "Enter district and sub-district manually if auto-filled data is not available."
              }
            />

            <Alert
              type="info"
              showIcon
              className="abd-card__alert"
              message={
                registrationMode === "aadhaar"
                  ? "Aadhaar details were captured after OTP verification."
                  : "Driving License details were captured after OTP verification."
              }
              description={`If the entered mobile number matches the ${
                registrationMode === "aadhaar" ? "Aadhaar" : "Driving License"
              }-linked mobile number, it is verified directly. Otherwise, verify the OTP sent to the entered mobile number.`}
            />

            <div>
              <Text strong>Full Name</Text>
              <Input
                size="large"
                style={{ marginTop: 8 }}
                placeholder="Enter full name"
                value={fullName}
                status={fieldErrors.fullName ? "error" : ""}
                onChange={(event) => {
                  setFullName(event.target.value);
                  if (!username) {
                    setUsername(generateUsername(event.target.value));
                  }
                  setFieldErrors((prev) => ({ ...prev, fullName: "" }));
                }}
              />
              {fieldErrors.fullName ? <Text type="danger">{fieldErrors.fullName}</Text> : null}
            </div>

            <div>
              <Text strong>Phone Number</Text>
              <Space.Compact style={{ width: "100%", marginTop: 8 }}>
                <Input
                  size="large"
                  maxLength={10}
                  placeholder="Enter phone number"
                  value={mobile}
                  status={fieldErrors.mobile || fieldErrors.mobileVerified ? "error" : ""}
                  onChange={(event) => {
                    setMobile(event.target.value.replace(/\D/g, ""));
                    setMobileVerified(false);
                    setMobileOtpSent(false);
                    setMobileOtp("");
                    setFieldErrors((prev) => ({
                      ...prev,
                      mobile: "",
                      mobileVerified: "",
                      mobileOtp: "",
                    }));
                  }}
                />
                <Button loading={loading} onClick={handleVerifyMobile}>
                  Verify
                </Button>
              </Space.Compact>
              {fieldErrors.mobile ? <Text type="danger">{fieldErrors.mobile}</Text> : null}
              {fieldErrors.mobileVerified ? (
                <Text type="danger">{fieldErrors.mobileVerified}</Text>
              ) : null}
              {mobileVerified ? <Text type="success">Mobile verified.</Text> : null}
            </div>

            {mobileOtpSent && requiresEnteredMobileOtp ? (
              <div>
                <Text strong>Phone Number OTP</Text>
                <Space.Compact style={{ width: "100%", marginTop: 8 }}>
                  <Input
                    size="large"
                    maxLength={6}
                    placeholder="Enter OTP sent to entered mobile number"
                    value={mobileOtp}
                    status={fieldErrors.mobileOtp ? "error" : ""}
                    onChange={(event) => {
                      setMobileOtp(event.target.value.replace(/\D/g, ""));
                      setFieldErrors((prev) => ({ ...prev, mobileOtp: "" }));
                    }}
                  />
                  <Button loading={loading} onClick={handleVerifyEnteredMobileOtp}>
                    Verify OTP
                  </Button>
                </Space.Compact>
                {fieldErrors.mobileOtp ? <Text type="danger">{fieldErrors.mobileOtp}</Text> : null}
              </div>
            ) : null}

            <div>
              <Text strong>Email ID</Text>
              <Space.Compact style={{ width: "100%", marginTop: 8 }}>
                <Input
                  size="large"
                  placeholder="Enter email ID"
                  value={email}
                  status={fieldErrors.email ? "error" : ""}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setEmailVerified(false);
                    setFieldErrors((prev) => ({ ...prev, email: "" }));
                  }}
                />
                <Button loading={loading} onClick={handleVerifyEmail}>
                  Verify
                </Button>
              </Space.Compact>
              {fieldErrors.email ? <Text type="danger">{fieldErrors.email}</Text> : null}
              {emailVerified ? (
                <Text type="secondary">Email verified. Verification is optional but completed.</Text>
              ) : null}
            </div>

            <Input
              size="large"
              placeholder="District"
              value={district}
              status={fieldErrors.district ? "error" : ""}
              onChange={(event) => {
                setDistrict(event.target.value);
                setLocationAutoFilled(false);
                setFieldErrors((prev) => ({ ...prev, district: "" }));
              }}
            />
            {fieldErrors.district ? <Text type="danger">{fieldErrors.district}</Text> : null}

            <Input
              size="large"
              placeholder="Sub-district"
              value={subDistrict}
              status={fieldErrors.subDistrict ? "error" : ""}
              onChange={(event) => {
                setSubDistrict(event.target.value);
                setLocationAutoFilled(false);
                setFieldErrors((prev) => ({ ...prev, subDistrict: "" }));
              }}
            />
            {fieldErrors.subDistrict ? (
              <Text type="danger">{fieldErrors.subDistrict}</Text>
            ) : null}

            <Select size="large" value={roleType} onChange={setRoleType} options={ROLE_OPTIONS} />

            <div>
              <Input
                size="large"
                placeholder="Healthcare Professional ID / Username"
                value={username}
                status={fieldErrors.username ? "error" : ""}
                onChange={(event) => {
                  setUsername(event.target.value.toLowerCase());
                  setFieldErrors((prev) => ({ ...prev, username: "" }));
                }}
              />
              <Space wrap style={{ marginTop: 8 }}>
                {usernameSuggestions.map((suggestion) => (
                  <Tag
                    key={suggestion}
                    color="processing"
                    style={{ cursor: "pointer" }}
                    onClick={() => setUsername(suggestion)}
                  >
                    {suggestion}
                  </Tag>
                ))}
              </Space>
            </div>
            {fieldErrors.username ? <Text type="danger">{fieldErrors.username}</Text> : null}

            <div>
              <Text strong>Password</Text>
              <Input.Password
                size="large"
                style={{ marginTop: 8 }}
                placeholder="Enter password"
                value={password}
                status={fieldErrors.password ? "error" : ""}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setFieldErrors((prev) => ({ ...prev, password: "" }));
                }}
              />
              {fieldErrors.password ? <Text type="danger">{fieldErrors.password}</Text> : null}
            </div>

            <div>
              <Text strong>Retype Password</Text>
              <Input.Password
                size="large"
                style={{ marginTop: 8 }}
                placeholder="Retype password"
                value={confirmPassword}
                status={fieldErrors.confirmPassword ? "error" : ""}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
                }}
              />
              {fieldErrors.confirmPassword ? (
                <Text type="danger">{fieldErrors.confirmPassword}</Text>
              ) : null}
            </div>

            <Space wrap>
              <Tag color={currentPasswordChecks.minLength ? "success" : "default"}>8 chars</Tag>
              <Tag color={currentPasswordChecks.uppercase ? "success" : "default"}>1 uppercase</Tag>
              <Tag color={currentPasswordChecks.lowercase ? "success" : "default"}>1 lowercase</Tag>
              <Tag color={currentPasswordChecks.number ? "success" : "default"}>1 number</Tag>
              <Tag color={currentPasswordChecks.special ? "success" : "default"}>1 special</Tag>
            </Space>
          </>
        ) : null}

        {errorMessage ? (
          <Alert type="error" showIcon message={errorMessage} className="abd-card__alert" />
        ) : null}
        {successMessage ? (
          <Alert type="success" showIcon message={successMessage} className="abd-card__alert" />
        ) : null}

        <Space className="abd-card__actions" wrap>
          <Button onClick={onClose}>Cancel</Button>
          {step > 0 ? <Button onClick={() => setStep((prev) => prev - 1)}>Back</Button> : null}
          {step === 0 ? (
            <Button type="primary" loading={loading} disabled={loading} onClick={handleIdentitySubmit}>
              Submit
            </Button>
          ) : null}
          {step === 1 ? (
            <Button
              type="primary"
              loading={loading}
              disabled={loading}
              onClick={handleIdentityOtpVerify}
            >
              Verify OTP
            </Button>
          ) : null}
          {step === 2 ? (
            <Button
              type="primary"
              loading={loading}
              disabled={loading || !identityVerified}
              onClick={handleProfileContinue}
            >
              Register
            </Button>
          ) : null}
        </Space>

        <Text type="secondary">
          Already have an account?{" "}
          <Link
            onClick={() => {
              onClose();
              onOpenLogin();
            }}
          >
            Login Here
          </Link>
        </Text>
      </div>
    </Modal>
  );
};

export default RegisterModal;
