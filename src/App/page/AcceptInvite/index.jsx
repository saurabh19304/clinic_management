import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  Row,
  Col,
  Card,
  Steps,
  Form,
  Input,
  Button,
  Alert,
  Result,
  Typography,
  message,
  notification,
} from 'antd';
import axios from 'axios';
import Logo from '../../assest/images/welldone.png';
import OtpInput from '../../component/OtpInput';

const { Title, Text } = Typography;

const sanitizeOTP = (otp) => {
  return (otp ?? '').toString().replace(/\D/g, '').slice(0, 6);
};

// Same password policy used across the app (see ResetPassword.js / ForgotPasswordModal.jsx)
const validatePassword = (_, value) => {
  if (!value) {
    return Promise.reject(new Error('Please create a password!'));
  }

  const errors = [];
  if (value.length < 8) errors.push('At least 8 characters');
  if (!/[A-Z]/.test(value)) errors.push('At least one uppercase letter (A-Z)');
  if (!/[a-z]/.test(value)) errors.push('At least one lowercase letter (a-z)');
  if (!/\d/.test(value)) errors.push('At least one number (0-9)');
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) errors.push('At least one special character');
  if (/\s/.test(value)) errors.push('No spaces allowed');

  if (errors.length > 0) {
    return Promise.reject(new Error(errors.join(', ')));
  }
  return Promise.resolve();
};

const validateConfirmPassword = ({ getFieldValue }) => ({
  validator(_, value) {
    if (!value || getFieldValue('password') === value) {
      return Promise.resolve();
    }
    return Promise.reject(new Error('The two passwords do not match!'));
  },
});

const RESEND_COOLDOWN_SECONDS = 30;

function AcceptInvite() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();

  // The invite link is expected to carry a token, e.g. /accept-invite?token=xxxx
  // TODO(backend): confirm the actual query param name (and whether contact/email
  // also need to be passed) once the invite-email/SMS link format is finalized.
  const inviteToken = searchParams.get('token');

  const [contact, setContact] = useState('');
  const [otp, setOtp] = useState('');

  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const isContactValid = /^\d{10}$/.test(contact);

  if (!inviteToken) {
    return (
      <Row justify="center" align="middle" style={{ minHeight: '100vh', background: '#F7FAFF' }}>
        <Col xs={22} sm={16} md={10} lg={8}>
          <Card>
            <Result
              status="error"
              title="Invalid invite link"
              subTitle="This invite link is missing or has expired. Please ask your admin to resend the invitation."
              extra={
                <Link to="/login">
                  <Button type="primary">Back to Login</Button>
                </Link>
              }
            />
          </Card>
        </Col>
      </Row>
    );
  }

  const startResendCooldown = () => {
    setResendSeconds(RESEND_COOLDOWN_SECONDS);
    const timer = setInterval(() => {
      setResendSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendOtp = () => {
    if (!isContactValid) {
      message.error('Please enter a valid 10-digit phone number.');
      return;
    }

    setSendingOtp(true);

    // TODO(backend): replace with the real invite OTP endpoint.
    // Expected to look up the pending invitation by `token` and text an OTP to `contact`.
    axios
      .post(`/apiV1/invite/generate-otp/`, {
        token: inviteToken,
        contact,
      })
      .then(() => {
        setOtpSent(true);
        startResendCooldown();
        message.success(`OTP sent to +91-XXXXXX${contact.slice(-4)}`);
      })
      .catch((err) => {
        message.error(
          err?.response?.data?.message ?? 'Could not send OTP. Please try again.',
        );
      })
      .finally(() => setSendingOtp(false));
  };

  const handleVerifyOtp = () => {
    const sanitizedOtp = sanitizeOTP(otp);
    if (sanitizedOtp.length !== 6) {
      message.error('Please enter a valid 6-digit OTP.');
      return;
    }

    setVerifyingOtp(true);

    // TODO(backend): replace with the real invite OTP-verification endpoint.
    axios
      .post(`/apiV1/invite/verify-otp/`, {
        token: inviteToken,
        contact,
        otp: sanitizedOtp,
      })
      .then(() => {
        setOtpVerified(true);
        message.success('OTP verified!');
      })
      .catch((err) => {
        message.error(
          err?.response?.data?.message ?? 'Invalid OTP. Please try again.',
        );
      })
      .finally(() => setVerifyingOtp(false));
  };

  const handleCreatePassword = (values) => {
    setSubmitting(true);

    // TODO(backend): replace with the real "accept invite / set password" endpoint.
    // This should finalize the invited user's account (mark invitation accepted) and
    // save the chosen password so they can log in normally afterwards.
    axios
      .post(`/apiV1/invite/set-password/`, {
        token: inviteToken,
        contact,
        password: values.password,
        confirm_password: values.confirmPassword,
      })
      .then(() => {
        setDone(true);
        notification.success({
          message: 'Account activated!',
          description: 'Your password has been saved. You can now log in.',
        });
      })
      .catch((err) => {
        message.error(
          err?.response?.data?.message ?? 'Could not save your password. Please try again.',
        );
      })
      .finally(() => setSubmitting(false));
  };

  const currentStep = done ? 2 : otpVerified ? 1 : 0;

  return (
    <Row justify="center" align="middle" style={{ minHeight: '100vh', background: '#F7FAFF', padding: '24px' }}>
      <Col xs={24} sm={18} md={12} lg={9}>
        <Card style={{ borderRadius: '12px' }}>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <img src={Logo} alt="welldone" height={40} style={{ marginBottom: '12px' }} />
            <Title level={4} style={{ margin: 0 }}>
              Activate Your Account
            </Title>
            <Text type="secondary">Verify your phone number and set a password to get started.</Text>
          </div>

          <Steps
            size="small"
            current={currentStep}
            items={[
              { title: 'Verify OTP' },
              { title: 'Set Password' },
              { title: 'Done' },
            ]}
            style={{ marginBottom: '24px' }}
          />

          {done ? (
            <Result
              status="success"
              title="Your account is ready!"
              subTitle="You can now log in using your phone number and the password you just created."
              extra={
                <Button type="primary" onClick={() => navigate('/login')}>
                  Go to Login
                </Button>
              }
            />
          ) : !otpVerified ? (
            <>
              <Form.Item label="Phone Number" required>
                <Input.Group compact style={{ display: 'flex', gap: 8 }}>
                  <Input
                    maxLength={10}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="10-digit phone number"
                    value={contact}
                    disabled={otpSent}
                    onChange={(e) => setContact(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    style={{ flex: 1 }}
                  />
                  <Button
                    onClick={handleSendOtp}
                    loading={sendingOtp}
                    disabled={!isContactValid || resendSeconds > 0}
                  >
                    {otpSent ? (resendSeconds > 0 ? `Resend (${resendSeconds}s)` : 'Resend OTP') : 'Send OTP'}
                  </Button>
                </Input.Group>
              </Form.Item>

              {otpSent && (
                <>
                  <Form.Item label="Enter OTP" required>
                    <OtpInput length={6} onOtpChange={(value) => setOtp(sanitizeOTP(value))} />
                  </Form.Item>

                  <Button
                    type="primary"
                    block
                    onClick={handleVerifyOtp}
                    loading={verifyingOtp}
                    disabled={sanitizeOTP(otp).length !== 6}
                  >
                    Verify OTP
                  </Button>
                </>
              )}
            </>
          ) : (
            <>
              <Alert
                type="success"
                showIcon
                message="Phone number verified"
                style={{ marginBottom: '16px' }}
              />
              <Alert
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
                message="Password requirements"
                description="At least 8 characters, one uppercase, one lowercase, one number, one special character, and no spaces."
              />

              <Form form={form} layout="vertical" onFinish={handleCreatePassword} autoComplete="off">
                <Form.Item
                  label="Create Password"
                  name="password"
                  rules={[{ validator: validatePassword }]}
                  hasFeedback
                >
                  <Input.Password placeholder="Create a password" autoComplete="new-password" />
                </Form.Item>

                <Form.Item
                  label="Confirm Password"
                  name="confirmPassword"
                  dependencies={['password']}
                  rules={[
                    { required: true, message: 'Please confirm your password!' },
                    validateConfirmPassword,
                  ]}
                  hasFeedback
                >
                  <Input.Password placeholder="Confirm your password" autoComplete="new-password" />
                </Form.Item>

                <Form.Item style={{ marginBottom: 0 }}>
                  <Button type="primary" htmlType="submit" block loading={submitting}>
                    Save Password &amp; Activate Account
                  </Button>
                </Form.Item>
              </Form>
            </>
          )}
        </Card>
      </Col>
    </Row>
  );
}

export default AcceptInvite;
