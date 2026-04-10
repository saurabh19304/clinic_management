import React, { useMemo, useState } from "react";
import { Alert, Button, Input, Modal, Space, Tabs, Typography } from "antd";
import {
  getHealthcareProfessionals,
  setCurrentManagerSession,
  nhprGetUser,
} from "./nhprWorkflowStore";

const { Link, Text, Title } = Typography;

const generateCaptcha = () => Math.random().toString(36).slice(2, 8).toUpperCase();

const LoginModal = ({ open, onClose, onOpenRegister, onLoginSuccess }) => {
  const [loginMode, setLoginMode] = useState("username");
  const [identifier, setIdentifier] = useState("");
  const [registeredMobile, setRegisteredMobile] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaCode, setCaptchaCode] = useState(generateCaptcha);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const identifierLabel = useMemo(
    () =>
      loginMode === "username"
        ? "Healthcare Professional ID / Username"
        : "Mobile Number",
    [loginMode]
  );

  const validateFields = () => {
    const nextErrors = {
      identifier:
        loginMode === "mobile"
          ? /^\d{10}$/.test(identifier)
            ? ""
            : "Mobile number must be 10 digits."
          : identifier.trim()
            ? ""
            : `${identifierLabel} is required.`,
      registeredMobile:
        loginMode === "username"
          ? /^\d{10}$/.test(registeredMobile)
            ? ""
            : "Registered mobile number must be 10 digits."
          : "",
      captchaInput:
        captchaInput.trim().toUpperCase() === captchaCode
          ? ""
          : "Captcha does not match.",
    };

    setFieldErrors(nextErrors);
    return !nextErrors.identifier && !nextErrors.registeredMobile && !nextErrors.captchaInput;
  };

  const handleLogin = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    if (!validateFields()) {
      return;
    }

    setLoading(true);

    try {
      const hpid = identifier.trim();
      const mobileNumber =
        loginMode === "mobile" ? identifier.trim() : registeredMobile.trim();
      const response = await nhprGetUser(hpid);
      const data = response.data || response;

      const session = {
        hpid: data.hpid || hpid,
        name: data.name || data.fullName || hpid,
        roleType: data.roleType || data.role_type || "Healthcare Professional",
      };
      setCurrentManagerSession(session);
      onLoginSuccess?.(session);

      // Also sync to local store
      const professionals = getHealthcareProfessionals();
      const exists = professionals.some(
        (p) => p.hpid?.toLowerCase() === session.hpid.toLowerCase()
      );
      if (!exists) {
        const { createHealthcareProfessional } = await import("./nhprWorkflowStore");
        try {
          createHealthcareProfessional({
            id: data.id || `hp-${Date.now()}`,
            name: session.name,
            hpid: session.hpid,
            mobile: mobileNumber,
            roleType: session.roleType,
          });
        } catch {}
      }

      setSuccessMessage("Login successful. NHPR account verified.");
    } catch (error) {
      console.error("Login error:", error.response?.status, error.response?.data, error.message);
      const errData = error.response?.data;
      const msg = errData?.message || errData?.detail || "Unable to login right now. Please verify the entered details.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={560}
      centered
      title="Login to National Healthcare Providers Registry"
    >
      <div className="abd-card__search-panel">
        <Tabs
          activeKey={loginMode}
          onChange={(activeKey) => {
            setLoginMode(activeKey);
            setFieldErrors({});
            setErrorMessage("");
            setSuccessMessage("");
          }}
          items={[
            { key: "username", label: "Healthcare Professional ID / Username" },
            { key: "mobile", label: "Mobile Number" },
          ]}
        />

        <div>
          <Text strong>{identifierLabel}</Text>
          <Input
            size="large"
            placeholder={`Enter ${identifierLabel}`}
            value={identifier}
            status={fieldErrors.identifier ? "error" : ""}
            onChange={(event) => {
              const nextValue =
                loginMode === "mobile"
                  ? event.target.value.replace(/\D/g, "").slice(0, 10)
                  : event.target.value;
              setIdentifier(nextValue);
              setFieldErrors((prev) => ({ ...prev, identifier: "" }));
            }}
          />
          {fieldErrors.identifier ? <Text type="danger">{fieldErrors.identifier}</Text> : null}
        </div>

        {loginMode === "username" ? (
          <div>
            <Text strong>Registered Mobile Number</Text>
            <Input
              size="large"
              addonBefore="+91"
              maxLength={10}
              placeholder="Enter registered mobile number"
              value={registeredMobile}
              status={fieldErrors.registeredMobile ? "error" : ""}
              onChange={(event) => {
                setRegisteredMobile(event.target.value.replace(/\D/g, "").slice(0, 10));
                setFieldErrors((prev) => ({ ...prev, registeredMobile: "" }));
              }}
            />
            {fieldErrors.registeredMobile ? (
              <Text type="danger">{fieldErrors.registeredMobile}</Text>
            ) : null}
          </div>
        ) : null}

        <div>
          <Text strong>CAPTCHA</Text>
          <Space style={{ width: "100%", marginTop: 8 }} direction="vertical">
            <Space>
              <Title level={5} style={{ margin: 0 }}>
                {captchaCode}
              </Title>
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
          {fieldErrors.captchaInput ? <Text type="danger">{fieldErrors.captchaInput}</Text> : null}
        </div>

        {errorMessage ? (
          <Alert type="error" showIcon message={errorMessage} className="abd-card__alert" />
        ) : null}
        {successMessage ? (
          <Alert type="success" showIcon message={successMessage} className="abd-card__alert" />
        ) : null}

        <Space className="abd-card__actions" wrap>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" loading={loading} disabled={loading} onClick={handleLogin}>
            Login
          </Button>
        </Space>

        <Text type="secondary">
          Do not have an account?{" "}
          <Link
            onClick={() => {
              onClose();
              onOpenRegister();
            }}
          >
            Register Here
          </Link>
        </Text>
      </div>
    </Modal>
  );
};

export default LoginModal;
