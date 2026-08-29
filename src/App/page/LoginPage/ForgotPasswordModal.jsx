import React, { useState } from 'react';
import { Modal, Form, Input, Button, Alert, message, notification } from 'antd';
import axios from 'axios';
import OtpInput from '../../component/OtpInput';

const sanitizeOTP = (otp) => {
  return (otp ?? '').toString().replace(/\D/g, '').slice(0, 6);
};

// Same password policy used elsewhere in the app (see ResetPassword.js)
// so the rules stay consistent across "change password" and "forgot password".
const validatePassword = (_, value) => {
  if (!value) {
    return Promise.reject(new Error('Please input your new password!'));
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
    if (!value || getFieldValue('newPassword') === value) {
      return Promise.resolve();
    }
    return Promise.reject(new Error('The two passwords do not match!'));
  },
});

const RESEND_COOLDOWN_SECONDS = 30;

function ForgotPasswordModal({ open, onClose, onSuccess }) {
  const [form] = Form.useForm();

  const [contact, setContact] = useState('');
  const [otp, setOtp] = useState('');

  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const isContactValid = /^\d{10}$/.test(contact);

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

    // TODO(backend): confirm the actual "forgot password" OTP endpoint & payload with the backend team.
    // Placeholder follows the same shape as the existing login/reset OTP calls
    // (POST /apiV1/generate-otp/ with a `method` discriminator) — swap this out once the
    // real endpoint is available.
    axios
      .post(`/apiV1/generate-otp/`, {
        contact,
        method: 'forgot_password',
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

  const resetLocalState = () => {
    form.resetFields();
    setContact('');
    setOtp('');
    setOtpSent(false);
    setResendSeconds(0);
  };

  const handleClose = () => {
    resetLocalState();
    onClose?.();
  };

  const handleSubmit = (values) => {
    const sanitizedOtp = sanitizeOTP(otp);
    if (sanitizedOtp.length !== 6) {
      message.error('Please enter a valid 6-digit OTP.');
      return;
    }

    setSubmitting(true);

    // TODO(backend): confirm the actual "reset password" endpoint & payload.
    // Placeholder mirrors /apiV1/change-password/ (used for logged-in users) but
    // this one must work for a logged-out user, authenticated by contact + OTP instead of a session token.
    axios
      .post(`/apiV1/forgot-password/reset/`, {
        contact,
        otp: sanitizedOtp,
        password: values.newPassword,
        confirm_password: values.confirmPassword,
      })
      .then(() => {
        notification.success({
          message: 'Password reset successfully!',
          description: 'You can now log in with your new password.',
        });
        onSuccess?.(contact);
        handleClose();
      })
      .catch((err) => {
        message.error(
          err?.response?.data?.message ?? 'Something went wrong. Please try again.',
        );
      })
      .finally(() => setSubmitting(false));
  };

  return (
    <Modal
      title="Forgot Password"
      open={open}
      onCancel={handleClose}
      footer={null}
      destroyOnClose
      width={480}
    >
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        message="Enter your registered phone number to receive an OTP, then set a new password."
      />

      <Form form={form} layout="vertical" onFinish={handleSubmit} autoComplete="off">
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
            <Form.Item label="OTP" required>
              <OtpInput length={6} onOtpChange={(value) => setOtp(sanitizeOTP(value))} />
            </Form.Item>

            <Form.Item
              label="New Password"
              name="newPassword"
              rules={[{ validator: validatePassword }]}
              hasFeedback
            >
              <Input.Password placeholder="Enter your new password" autoComplete="new-password" />
            </Form.Item>

            <Form.Item
              label="Confirm New Password"
              name="confirmPassword"
              dependencies={['newPassword']}
              rules={[
                { required: true, message: 'Please confirm your new password!' },
                validateConfirmPassword,
              ]}
              hasFeedback
            >
              <Input.Password placeholder="Confirm your new password" autoComplete="new-password" />
            </Form.Item>

            <Form.Item style={{ marginBottom: 0 }}>
              <Button type="primary" htmlType="submit" block loading={submitting}>
                Reset Password
              </Button>
            </Form.Item>
          </>
        )}
      </Form>
    </Modal>
  );
}

export default ForgotPasswordModal;
