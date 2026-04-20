import {
  Button,
  Empty,
  Form,
  Input,
  Modal,
  Space,
  Spin,
  Typography,
  message,
  notification,
  Alert,
} from 'antd';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../context/auth-context';
import { LoadingOutlined } from '@ant-design/icons';
import OtpInput from '../OtpInput';

const sanitizeOTP = (otp) => {
  return (otp ?? '').toString().replace(/\D/g, '').slice(0, 6);
};

function ChangePasswordModal({
  openchangePasswordModal,
  setOpenChangePasswordModal,
}) {
  const authData = useAuth();
  const { logoutHandler } = authData;

  useEffect(() => {
    if (openchangePasswordModal) {
      sendOTP();
    }
  }, [openchangePasswordModal]);

  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(true);

  // Password validation function
  const validatePassword = (_, value) => {
    if (!value) {
      return Promise.reject(new Error('Please input your password!'));
    }

    const minLength = 8;
    const maxLength = 128;
    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumbers = /\d/.test(value);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);
    const hasNoSpaces = !/\s/.test(value);

    // Common password patterns to avoid
    const commonPatterns = [
      /123456/,
      /password/i,
      /qwerty/i,
      /abc123/i,
      /admin/i,
      /user/i,
    ];

    const errors = [];

    if (value.length < minLength) {
      errors.push(`At least ${minLength} characters`);
    }

    if (value.length > maxLength) {
      errors.push(`Maximum ${maxLength} characters`);
    }

    if (!hasUpperCase) {
      errors.push('At least one uppercase letter (A-Z)');
    }

    if (!hasLowerCase) {
      errors.push('At least one lowercase letter (a-z)');
    }

    if (!hasNumbers) {
      errors.push('At least one number (0-9)');
    }

    if (!hasSpecialChar) {
      errors.push('At least one special character (!@#$%^&*(),.?":{}|<>)');
    }

    if (!hasNoSpaces) {
      errors.push('No spaces allowed');
    }

    // Check for common patterns
    const hasCommonPattern = commonPatterns.some((pattern) =>
      pattern.test(value),
    );
    if (hasCommonPattern) {
      errors.push(
        'Password contains common patterns (avoid "123456", "password", etc.)',
      );
    }

    // Check for repeated characters (more than 2 consecutive)
    const hasRepeatedChars = /(.)\1{2,}/.test(value);
    if (hasRepeatedChars) {
      errors.push('No more than 2 consecutive identical characters');
    }

    if (errors.length > 0) {
      return Promise.reject(new Error(errors.join(', ')));
    }

    return Promise.resolve();
  };

  // Confirm password validation
  const validateConfirmPassword = ({ getFieldValue }) => ({
    validator(_, value) {
      if (!value || getFieldValue('password') === value) {
        return Promise.resolve();
      }
      return Promise.reject(new Error('The two passwords do not match!'));
    },
  });

  const sendOTP = () => {
    setOtpLoading(true);
    let contact = authData.currUser.contact?.toString() ?? '';
    axios
      .post(`/apiV1/generate-otp/`, {
        contact: contact,
        method: 'reset',
      })
      .then((res) => {
        setOtpSent(true);
        message.success(
          `OTP is sent to mobile +91-XXXXXX${contact?.substring(
            contact.length - 4,
          )}`,
        );
      })
      .catch((err) => {
        message.error({
          content: err?.response?.data?.message ?? 'Something went wrong!',
          key: 'otp-err',
        });
        console.log(err);
      })
      .finally(() => {
        setOtpLoading(false);
      });
  };

  const [otp, setOtp] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpVerifyLoading, setOtpVerifyLoading] = useState(false);

  const verifyOTP = () => {
    const sanitizedOtp = sanitizeOTP(otp);
    if (sanitizedOtp.length !== 6) {
      message.error({
        content: 'Please enter a valid 6-digit OTP.',
        key: 'otp-err',
      });
      return;
    }

    setOtpVerifyLoading(true);
    let contact = authData.currUser.contact?.toString() ?? '';
    axios
      .post(`/apiV1/verify-otp/`, {
        contact: contact,
        otp: sanitizedOtp,
        method: 'reset',
      })
      .then((res) => {
        setOtpVerified(true);
        message.success({
          content: `OTP verified!`,
          key: 'success-msg',
        });
      })
      .catch((err) => {
        message.error({
          content: err?.response?.data?.message ?? 'Something went wrong!',
          key: 'otp-err',
        });
        console.log(err);
      })
      .finally(() => {
        setOtpVerifyLoading(false);
      });
  };

  const [loader, setLoader] = useState(false);

  const onResetHandler = (values) => {
    setLoader(true);

    // Additional client-side validation (redundant but good practice)
    if (values?.password !== values.confirm_password) {
      message.error({
        content: 'Confirm Password is not same as Password',
        key: 'err-password',
      });
      setLoader(false);
      return;
    }

    axios
      .put('apiV1/change-password/', values)
      .then((res) => {
        setOpenChangePasswordModal(false);
        logoutHandler();
        notification.success({
          message: 'Password changed successfully!',
          description: 'Please login again with your new password.',
          key: 'success-msg',
        });
      })
      .catch((err) => {
        console.log(err?.message);
        message.error({
          content: err?.response?.data?.message ?? 'Something went wrong!',
          key: 'err-password',
        });
      })
      .finally(() => {
        setLoader(false);
      });
  };

  const contact = authData.currUser.contact?.toString() ?? '';

  const onCloseModal = () => {
    setOpenChangePasswordModal(false);
    setOtpSent(false);
    setOtpVerified(false);
  };

  return (
    <div>
      <Modal
        title='Change Password'
        open={openchangePasswordModal}
        footer={null}
        onCancel={onCloseModal}
        width={600}
      >
        {otpLoading ? (
          <div className='my-3 d-flex justify-content-center'>
            <Space direction='vertical' align='center'>
              <Spin indicator={<LoadingOutlined />} size='large' />
              <Typography.Text type='secondary' className='th-14'>
                +91-XXXXXX{contact?.substring(contact.length - 4)} will receive
                an OTP
              </Typography.Text>
            </Space>
          </div>
        ) : otpSent && !otpVerified ? (
          <div className='my-3'>
            <div className='text-center'>
              <Typography.Text type='secondary' className='text-center'>
                We have sent an OTP to +91-XXXXXX
                {contact?.substring(contact.length - 4)}
              </Typography.Text>
            </div>
            <div className='d-flex flex-column align-items-center justify-content-center my-3'>
              <div className='w-100' style={{ maxWidth: '300px' }}>
                <OtpInput
                  length={6}
                  onOtpChange={(value) => {
                    setOtp(sanitizeOTP(value));
                  }}
                />
              </div>
              <Button
                disabled={sanitizeOTP(otp).length !== 6}
                type='primary'
                htmlType='submit'
                className='mt-3 w-100'
                style={{ maxWidth: '300px' }}
                onClick={verifyOTP}
                loading={otpVerifyLoading}
              >
                Submit
              </Button>
            </div>
          </div>
        ) : (
          !otpVerified && (
            <Empty description='Something is wrong with the mobile number.' />
          )
        )}

        {otpVerified && (
          <>
            <Alert
              message='Password Requirements'
              description={
                <ul style={{ marginBottom: 0, paddingLeft: 20 }}>
                  <li>At least 8 characters long</li>
                  <li>At least one uppercase letter (A-Z)</li>
                  <li>At least one lowercase letter (a-z)</li>
                  <li>At least one number (0-9)</li>
                  <li>
                    At least one special character (!@#$%^&*(),.?":{}|&lt;&gt;)
                  </li>
                  <li>No spaces allowed</li>
                  <li>Avoid common patterns like "password", "123456"</li>
                  <li>No more than 2 consecutive identical characters</li>
                </ul>
              }
              type='info'
              showIcon
              style={{ marginBottom: 16 }}
            />

            <Form
              name='ResetForm'
              initialValues={{ remember: true }}
              onFinish={onResetHandler}
              autoComplete='off'
              layout='vertical'
            >
              <Form.Item
                label='New Password'
                name='password'
                rules={[
                  { required: true, message: 'Please input your password!' },
                  { validator: validatePassword },
                ]}
                hasFeedback
              >
                <Input.Password
                  placeholder='Enter your new password'
                  autoComplete='new-password'
                />
              </Form.Item>

              <Form.Item
                label='Confirm New Password'
                name='confirm_password'
                dependencies={['password']}
                rules={[
                  { required: true, message: 'Please confirm your password!' },
                  validateConfirmPassword,
                ]}
                hasFeedback
              >
                <Input.Password
                  placeholder='Confirm your new password'
                  autoComplete='new-password'
                />
              </Form.Item>

              <Form.Item>
                <Button
                  loading={loader}
                  type='primary'
                  htmlType='submit'
                  className='w-100'
                  size='large'
                >
                  Change Password
                </Button>
              </Form.Item>
            </Form>
          </>
        )}
      </Modal>
    </div>
  );
}

export default ChangePasswordModal;
