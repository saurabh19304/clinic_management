import { LoadingOutlined, UndoOutlined, UserOutlined } from '@ant-design/icons';
import {
  Avatar,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Spin,
  Tag,
  Tabs,
  Typography,
  message,
} from 'antd';
import { useForm } from 'antd/es/form/Form';
import TabPane from 'antd/es/tabs/TabPane';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../../context/auth-context';
import axios from 'axios';
import ChangePasswordModal from '../../component/Dashboard/ResetPassword';
import OTPInput from '../../component/UtilComponents/OTPInput';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import BackButton from '../../component/BackButton/BackButton';

const OTP_LENGTH = 6;
const OTP_RESEND_SECONDS = 30;
const MOBILE_LOGIN_VERIFIED_CONTACT_KEY = 'mobileLoginVerifiedContact';

const sanitizeEmail = (value) => (value ?? '').trim().toLowerCase();
const sanitizePhone = (value) =>
  (value ?? '').toString().replace(/\D/g, '').slice(0, 10);
const sanitizeOtp = (value) =>
  (value ?? '').toString().replace(/\D/g, '').slice(0, OTP_LENGTH);

const extractErrorMessage = (error, fallback = 'Something went wrong!') => {
  const data = error?.response?.data;
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message;
  }
  if (typeof data?.detail === 'string' && data.detail.trim()) {
    return data.detail;
  }
  if (Array.isArray(data?.non_field_errors) && data.non_field_errors[0]) {
    return data.non_field_errors[0];
  }
  if (data && typeof data === 'object') {
    for (const value of Object.values(data)) {
      if (Array.isArray(value) && value[0]) {
        return value[0];
      }
      if (typeof value === 'string' && value.trim()) {
        return value;
      }
    }
  }
  return fallback;
};

const readVerificationFlag = (source, keys, fallback = false) => {
  for (const key of keys) {
    const value = source?.[key];
    if (typeof value === 'boolean') {
      return value;
    }
    if (typeof value === 'number') {
      return value === 1;
    }
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (['verified', 'true', '1', 'yes'].includes(normalized)) {
        return true;
      }
      if (
        ['not verified', 'unverified', 'false', '0', 'no'].includes(normalized)
      ) {
        return false;
      }
    }
  }
  return fallback;
};

const CONTACT_VERIFICATION_KEYS = {
  email: [
    'email_verified',
    'is_email_verified',
    'verified_email',
    'email_verification_status',
  ],
  phone: [
    'contact_verified',
    'phone_verified',
    'mobile_verified',
    'is_contact_verified',
    'contact_verification_status',
  ],
};

const resolveVerificationStatus = (sources, field) => {
  for (const source of sources) {
    const keys = CONTACT_VERIFICATION_KEYS[field];
    const hasKnownKey = keys.some(
      (key) => source && source[key] !== undefined && source[key] !== null,
    );
    if (hasKnownKey) {
      return readVerificationFlag(source, keys, false);
    }
  }
  return false;
};

const maskEmail = (email) => {
  const sanitized = sanitizeEmail(email);
  if (!sanitized.includes('@')) {
    return sanitized;
  }
  const [name, domain] = sanitized.split('@');
  if (!name) {
    return sanitized;
  }
  const visibleName =
    name.length <= 2
      ? `${name[0] ?? ''}*`
      : `${name.slice(0, 2)}${'*'.repeat(Math.max(name.length - 2, 1))}`;
  return `${visibleName}@${domain}`;
};

const maskPhone = (phone) => {
  const sanitized = sanitizePhone(phone);
  if (sanitized.length < 4) {
    return sanitized;
  }
  return `+91-XXXXXX${sanitized.slice(-4)}`;
};

const getLoginVerifiedContact = () => {
  if (typeof window === 'undefined') {
    return '';
  }
  return sanitizePhone(
    window.localStorage.getItem(MOBILE_LOGIN_VERIFIED_CONTACT_KEY),
  );
};

function MyAccount() {
  const [form] = useForm();
  const [emailForm] = Form.useForm();
  const [phoneForm] = Form.useForm();
  const navigate = useNavigate();
  const authData = useAuth();
  const avatarRef = useRef();
  const [userDetails, setUserDetails] = useState();
  const [avatarData, setAvatarData] = useState();
  const [loading, setLoading] = useState(false);
  const { changePassword, changePasswordHandler, refetchCurrentUser } =
    authData;
  const [submitLoading, setSubmitLoading] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [emailSubmitLoading, setEmailSubmitLoading] = useState(false);
  const [phoneSubmitLoading, setPhoneSubmitLoading] = useState(false);
  const [verificationOverrides, setVerificationOverrides] = useState({});
  const [otpModalState, setOtpModalState] = useState({
    open: false,
    field: null,
    value: '',
  });
  const [otpValue, setOtpValue] = useState('');
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [otpError, setOtpError] = useState('');

  const [otpSent, setOtpSent] = useState(false);

  const token = localStorage.getItem('authToken')

  const fetchUserDetails = useCallback(() => {
    let id = authData?.currUser?.id;
    setLoading(true);
    axios
      .get(`/apiV1/user/${id}/`)
      .then((res) => {
        setUserDetails(res.data);
        form.setFieldsValue({
          age: res?.data?.age,
          gender: res?.data?.gender,
          first_name: res?.data?.name?.split(' ')[0],
          last_name: res?.data?.name?.split(' ')[1],
        });
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? 'Something went wrong!');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [authData?.currUser?.id, form]);

  useEffect(() => {
    fetchUserDetails();
  }, [fetchUserDetails]);

  useEffect(() => {
    if (!resendCountdown) {
      return undefined;
    }
    const interval = window.setInterval(() => {
      setResendCountdown((current) => {
        if (current <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [resendCountdown]);

  const [avatarLoading, setAvatarLoading] = useState(false);

  const resolveContactVerification = (field) => {
    const sourceValue =
      field === 'email'
        ? sanitizeEmail(userDetails?.email ?? authData?.currUser?.email)
        : sanitizePhone(userDetails?.contact ?? authData?.currUser?.contact);
    const sourceVerified = resolveVerificationStatus(
      [userDetails, authData?.currUser],
      field,
    );
    const override = verificationOverrides[field];

    if (override && override.value === sourceValue) {
      return {
        value: sourceValue,
        verified: override.verified,
      };
    }

    const loginVerified =
      field === 'phone' &&
      sourceValue &&
      getLoginVerifiedContact() === sourceValue;

    return {
      value: sourceValue,
      verified: sourceVerified || loginVerified,
    };
  };

  const emailVerification = resolveContactVerification('email');
  const phoneVerification = resolveContactVerification('phone');
  const canEditEmail = !emailVerification.verified;
  const canEditPhone = !phoneVerification.verified;

  const updateVerificationOverride = (field, value, verified) => {
    setVerificationOverrides((current) => ({
      ...current,
      [field]: {
        value,
        verified,
      },
    }));
  };

  const openOtpVerificationModal = (field, explicitValue) => {
    const currentValue = explicitValue
      ? field === 'email'
        ? sanitizeEmail(explicitValue)
        : sanitizePhone(explicitValue)
      : field === 'email'
        ? emailVerification.value
        : phoneVerification.value;
    if (!currentValue) {
      message.error(
        field === 'email'
          ? 'Please add an email address first.'
          : 'Please add a mobile number first.',
      );
      return;
    }

    if (field === 'email') {
      sendEmailVerificationMail(currentValue);
      return;
    }

    setOtpValue('');
    setOtpError('');

    setOtpModalState({
      open: true,
      field,
      value: currentValue,
    });

    if (!otpSent) {
      sendVerificationOtp(field, currentValue);
      setOtpSent(true);
    }
  };

  const closeOtpModal = (forceClose = false) => {
    if (!forceClose && (otpSending || otpVerifying)) {
      return;
    }
    setOtpModalState({
      open: false,
      field: null,
      value: '',
    });
    setOtpValue('');
    setOtpError('');
    setResendCountdown(0);
  };

  const getOtpPayload = (field, value, otp = '') => {
    const currentContact = sanitizePhone(
      userDetails?.contact ?? authData?.currUser?.contact,
    );
    const basePayload =
      field === 'email'
        ? {
            email: sanitizeEmail(value),
            contact: currentContact,
            method: 'verify_email',
            type: 'email',
            channel: 'email',
          }
        : {
            contact: sanitizePhone(value),
            method: 'verify_contact',
            type: 'mobile',
            channel: 'sms',
          };

    if (otp) {
      return {
        ...basePayload,
        otp: sanitizeOtp(otp),
      };
    }

    return basePayload;
  };

  const sendVerificationOtp = (field, value, isResend = false) => {
    setOtpSending(true);
    setOtpError('');

    axios
      .post('/apiV1/generate-otp/', getOtpPayload(field, value))
      .then(() => {
        setResendCountdown(OTP_RESEND_SECONDS);
        message.success({
          content:
            field === 'email'
              ? `OTP sent to ${maskEmail(value)}`
              : `OTP sent to ${maskPhone(value)}`,
          key: 'success-msg',
        });
        if (isResend) {
          setOtpValue('');
        }
      })
      .catch((err) => {
        setOtpError(
          err?.response?.data?.message ?? 'Unable to send OTP right now.',
        );
        message.error({
          content: err?.response?.data?.message ?? 'Something went wrong!',
          key: 'err-msg',
        });
      })
      .finally(() => {
        setOtpSending(false);
      });
  };

  const sendEmailVerificationMail = (value) => {
    setOtpSending(true);

    axios
      .post('/apiV1/send-email-verification/', {
        email: sanitizeEmail(value),
      },{
        headers:{
          Authorization: `${token}`
        }
      })
      .then(() => {
        message.success({
          content: `Verification mail sent to ${maskEmail(value)}`,
          key: 'success-msg',
        });
      })
      .catch((err) => {
        const msg = extractErrorMessage(err);

        if (msg.includes('Connection refused')) {
          message.error({
            content:
              'Email service is currently unavailable. Please try again later.',
            key: 'err-refused',
          });
        } else {
          message.error({
            content: msg,
            key: 'err-msg',
          });
        }
      })
      .finally(() => {
        setOtpSending(false);
      });
  };

  const verifyContactOtp = () => {
    const sanitizedOtp = sanitizeOtp(otpValue);
    if (sanitizedOtp.length !== OTP_LENGTH) {
      setOtpError('Please enter a valid 6-digit OTP.');
      return;
    }

    setOtpVerifying(true);
    setOtpError('');

    axios
      .post(
        '/apiV1/verify-otp/',
        getOtpPayload(otpModalState.field, otpModalState.value, sanitizedOtp),
      )
      .then(() => {
        updateVerificationOverride(
          otpModalState.field,
          otpModalState.value,
          true,
        );

        setOtpSent(false);
        message.success(
          otpModalState.field === 'email'
            ? 'Email verified successfully!'
            : 'Mobile number verified successfully!',
        );
        refetchCurrentUser();
        fetchUserDetails();
        closeOtpModal(true);
      })
      .catch((err) => {
        const errorMessage =
          err?.response?.data?.message ?? 'Invalid OTP. Please try again.';
        setOtpError(errorMessage);
        message.error(errorMessage);
      })
      .finally(() => {
        setOtpVerifying(false);
      });
  };

  const handleChangeAvatar = (file) => {
    setAvatarLoading(true);
    const formData = new FormData();
    formData.append('avatar', file, file.name);
    let id = authData?.currUser?.id;
    axios
      .put(`/apiV1/user/${id}/`, formData)
      .then((res) => {
        message.success('Successfully saved changes!');
        fetchUserDetails();
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? 'Something went wrong!');
      })
      .finally(() => {
        setAvatarLoading(false);
      });
  };

  const submitData = (data) => {
    setSubmitLoading(true);
    const formData = {
      name: [data?.first_name ?? '', data?.last_name ?? ''].join(' '),
      age: data?.age,
      gender: data?.gender,
    };
    let id = authData?.currUser?.id;
    axios
      .put(`/apiV1/user/${id}/`, formData)
      .then((res) => {
        message.success('Successfully saved changes!');
        refetchCurrentUser();
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? 'Something went wrong!');
      })
      .finally(() => {
        setSubmitLoading(false);
      });
  };

  const openEmailModal = () => {
    if (!canEditEmail) {
      message.info('Verified email address cannot be edited.');
      return;
    }
    emailForm.setFieldsValue({
      email: emailVerification.value ?? '',
    });
    setEmailModalOpen(true);
  };

  const openPhoneModal = () => {
    if (!canEditPhone) {
      message.info('Verified mobile number cannot be edited.');
      return;
    }
    phoneForm.setFieldsValue({
      contact: phoneVerification.value ?? '',
    });
    setPhoneModalOpen(true);
  };

  const handleUpdateEmail = (values) => {
    const id = authData?.currUser?.id;
    if (!id) {
      message.error('User not found');
      return;
    }
    const nextEmail = sanitizeEmail(values.email);
    if (!nextEmail) {
      message.error('Email is required');
      return;
    }
    if (nextEmail === emailVerification.value) {
      setEmailModalOpen(false);
      return;
    }
    setEmailSubmitLoading(true);
    updateUserContactField(id, 'email', nextEmail)
      .then(() => {
        updateVerificationOverride('email', nextEmail, false);
        message.success('Email address updated. Verification required.');
        setEmailModalOpen(false);
        fetchUserDetails();
        sendEmailVerificationMail(nextEmail);
      })
      .catch((err) => {
        message.error(extractErrorMessage(err));
      })
      .finally(() => {
        setEmailSubmitLoading(false);
      });
  };

  const handleUpdatePhone = (values) => {
    const id = authData?.currUser?.id;
    if (!id) {
      message.error('User not found');
      return;
    }
    const nextPhone = sanitizePhone(values.contact);
    if (!nextPhone) {
      message.error('Phone number is required');
      return;
    }
    if (nextPhone === phoneVerification.value) {
      setPhoneModalOpen(false);
      return;
    }
    setPhoneSubmitLoading(true);
    updateUserContactField(id, 'contact', nextPhone)
      .then(() => {
        updateVerificationOverride('phone', nextPhone, false);
        window.localStorage.removeItem(MOBILE_LOGIN_VERIFIED_CONTACT_KEY);
        message.success('Phone number updated. Verification required.');
        setPhoneModalOpen(false);
        fetchUserDetails();
        openOtpVerificationModal('phone', nextPhone);
      })
      .catch((err) => {
        message.error(extractErrorMessage(err));
      })
      .finally(() => {
        setPhoneSubmitLoading(false);
      });
  };

  const updateUserContactField = async (id, field, value) => {
    const partialPayload = { [field]: value };
    try {
      await axios.patch(`/apiV1/user/${id}/`, partialPayload);
      return;
    } catch (patchError) {
      const fullPayload = {
        name: userDetails?.name ?? authData?.currUser?.name ?? '',
        age: userDetails?.age ?? authData?.currUser?.age ?? null,
        gender: userDetails?.gender ?? authData?.currUser?.gender ?? '',
        email:
          field === 'email'
            ? value
            : sanitizeEmail(userDetails?.email ?? authData?.currUser?.email),
        contact:
          field === 'contact'
            ? value
            : sanitizePhone(
                userDetails?.contact ?? authData?.currUser?.contact,
              ),
      };
      try {
        await axios.put(`/apiV1/user/${id}/`, fullPayload);
        return;
      } catch (putError) {
        throw putError?.response ? putError : patchError;
      }
    }
  };

  return (
    <React.Fragment>
      <div className='px-3 pt-3 d-flex justify-content-between align-items-center flex-wrap'>
        <BackButton
          label='Dashboard'
          type='default'
          onClick={() => navigate('/dashboard')}
        />
        <div className='th-16 th-fw-500'>My Account</div>
      </div>
      <Tabs size='large' className='px-3'>
        <TabPane tab='Profile' key='1'>
          <Spin spinning={submitLoading} indicator={<LoadingOutlined />}>
            <div className='th-grey-card p-2 th-br-4'>
              <div className='d-flex align-items-end'>
                <div className=''>
                  {loading ? (
                    <Avatar
                      icon={<LoadingOutlined />}
                      size={80}
                      shape='square'
                    />
                  ) : avatarData ? (
                    <Avatar
                      src={URL.createObjectURL(avatarData)}
                      size={80}
                      shape='square'
                    />
                  ) : userDetails?.avatar ? (
                    <Avatar
                      src={userDetails?.avatar}
                      size={80}
                      shape='square'
                    />
                  ) : (
                    <Avatar icon={<UserOutlined />} size={80} shape='square' />
                  )}
                </div>
                <div className='mx-2'>
                  <input
                    onChange={(e) => handleChangeAvatar(e.target.files[0])}
                    type='file'
                    ref={avatarRef}
                    className='d-none'
                  />
                  {avatarData ? (
                    <Button
                      danger
                      onClick={() => setAvatarData()}
                      icon={<UndoOutlined />}
                      loading={avatarLoading}
                    >
                      Undo
                    </Button>
                  ) : (
                    <Button
                      onClick={() => {
                        avatarRef.current.click();
                      }}
                      type='primary'
                      loading={avatarLoading}
                    >
                      Upload Image
                    </Button>
                  )}
                </div>
              </div>
              <Form
                form={form}
                id='userForm'
                layout='vertical'
                onFinish={submitData}
              >
                <div className='row mt-3'>
                  <div className='col-md-6'>
                    <Form.Item
                      rules={[{ required: true, message: 'This is required!' }]}
                      name={'first_name'}
                      label='First Name'
                    >
                      <Input className='w-100' />
                    </Form.Item>
                  </div>
                  <div className='col-md-6'>
                    <Form.Item
                      rules={[{ required: true, message: 'This is required!' }]}
                      name={'last_name'}
                      label='Last Name'
                    >
                      <Input className='w-100' />
                    </Form.Item>
                  </div>
                  <div className='col-md-6'>
                    <Form.Item
                      rules={[{ required: true, message: 'This is required!' }]}
                      name={'age'}
                      label='Age'
                    >
                      <InputNumber className='w-100' />
                    </Form.Item>
                  </div>
                  <div className='col-md-6'>
                    <Form.Item
                      rules={[{ required: true, message: 'This is required!' }]}
                      name={'gender'}
                      label='Gender'
                    >
                      <Select className='w-100' placeholder='Select Gender'>
                        <Select.Option value='male'>Male</Select.Option>
                        <Select.Option value='female'>Female</Select.Option>
                      </Select>
                    </Form.Item>
                  </div>
                </div>
                <div className='d-flex justify-content-end'>
                  <Button form='userForm' htmlType='submit' type='primary'>
                    Save Changes
                  </Button>
                </div>
              </Form>
            </div>
            <div className='d-flex'>
              <div className='w-100'>
                <div className='row mt-3'>
                  <div className='col-md-6 '>
                    <div className='th-grey-card p-2 th-br-4 d-flex flex-column justify-content-between h-100'>
                      <div className=''>
                        <div className='d-flex justify-content-between align-items-start gap-2 flex-wrap'>
                          <p className='th-fw-500 m-0'>My Email Address</p>
                          <Tag
                            color={
                              emailVerification.verified ? 'success' : 'warning'
                            }
                          >
                            {emailVerification.verified
                              ? 'Verified'
                              : 'Not Verified'}
                          </Tag>
                        </div>
                        <p className='th-12 m-0'>
                          You can use the following email addresses to sign in
                          to your account and also to reset your password if you
                          ever forget it.
                        </p>
                      </div>
                      <div className='mt-2 d-flex align-items-center'>
                        <Avatar
                          size={40}
                          style={{ background: '#BADAFF' }}
                          icon={<i className='far fa-envelope th-primary' />}
                        />
                        <div className='mx-2'>
                          <p className='m-0'>
                            {emailVerification.value || 'No email added yet'}
                          </p>
                          <p className='m-0 th-12 th-grey'>
                            {emailVerification.verified
                              ? 'Verified email address. Editing is disabled.'
                              : 'Unverified email address can be edited until mail verification is completed.'}
                          </p>
                        </div>
                      </div>
                      <div className='mt-3 d-flex justify-content-between align-items-center gap-2 flex-wrap'>
                        <div
                          className={canEditEmail ? 'th-primary' : 'th-grey'}
                          role={canEditEmail ? 'button' : undefined}
                          tabIndex={canEditEmail ? 0 : -1}
                          onClick={canEditEmail ? openEmailModal : undefined}
                          onKeyDown={(e) => {
                            if (
                              canEditEmail &&
                              (e.key === 'Enter' || e.key === ' ')
                            ) {
                              openEmailModal();
                            }
                          }}
                          style={{
                            cursor: canEditEmail ? 'pointer' : 'not-allowed',
                          }}
                        >
                          {emailVerification.value
                            ? canEditEmail
                              ? 'Edit Email Address'
                              : 'Verified Email Address'
                            : '+ Add Email Address'}
                        </div>
                        {!emailVerification.verified &&
                        emailVerification.value ? (
                          <Button
                            type='primary'
                            onClick={() =>
                              sendEmailVerificationMail(emailVerification.value)
                            }
                            loading={otpSending}
                          >
                            Send Verification Mail
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <div className='col-md-6 '>
                    <div className='th-grey-card p-2 th-br-4 h-100 d-flex flex-column justify-content-between'>
                      <div className=''>
                        <div className='d-flex justify-content-between align-items-start gap-2 flex-wrap'>
                          <p className='th-fw-500 m-0'>My Mobile Numbers</p>
                          <Tag
                            color={
                              phoneVerification.verified ? 'success' : 'warning'
                            }
                          >
                            {phoneVerification.verified
                              ? 'Verified'
                              : 'Not Verified'}
                          </Tag>
                        </div>
                        <p className='th-12 m-0'>
                          View and manage all of the mobile numbers associated
                          with your account.
                        </p>
                      </div>
                      <div className='mt-2 d-flex align-items-center'>
                        <Avatar
                          size={40}
                          style={{ background: '#BADAFF' }}
                          icon={<i className='fas fa-phone-alt th-primary' />}
                        />
                        <div className='mx-2'>
                          <p className='m-0'>
                            {phoneVerification.value
                              ? `+91-${phoneVerification.value}`
                              : 'No mobile number added yet'}
                          </p>
                          <p className='m-0 th-12 th-grey'>
                            {phoneVerification.verified
                              ? 'Verified mobile number. Editing is disabled.'
                              : 'Unverified mobile number can be edited until verification is completed.'}
                          </p>
                        </div>
                      </div>
                      <div className='mt-3 d-flex justify-content-between align-items-center gap-2 flex-wrap'>
                        <div
                          className={canEditPhone ? 'th-primary' : 'th-grey'}
                          role={canEditPhone ? 'button' : undefined}
                          tabIndex={canEditPhone ? 0 : -1}
                          onClick={canEditPhone ? openPhoneModal : undefined}
                          onKeyDown={(e) => {
                            if (
                              canEditPhone &&
                              (e.key === 'Enter' || e.key === ' ')
                            ) {
                              openPhoneModal();
                            }
                          }}
                          style={{
                            cursor: canEditPhone ? 'pointer' : 'not-allowed',
                          }}
                        >
                          {phoneVerification.value
                            ? canEditPhone
                              ? 'Edit Phone Number'
                              : 'Verified Phone Number'
                            : '+ Add Phone Number'}
                        </div>
                        {!phoneVerification.verified &&
                        phoneVerification.value ? (
                          <Button
                            type='primary'
                            onClick={() => openOtpVerificationModal('phone')}
                          >
                            Verify
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Spin>
        </TabPane>
        <TabPane tab='Security' key='2'>
          {/* <div className="d-flex justify-content-center"> */}
          <div className='th-grey-card p-2 p-3 th-br-4 '>
            <div className='d-flex justify-content-between align-items-center'>
              <div className=''>
                <div className='th-16 th-fw-500'>Password</div>
                <p className='th-12 m-0'>
                  Changed last on{' '}
                  {dayjs(authData?.currUser?.last_password_changed).format(
                    'Do MMM, YYYY',
                  )}
                </p>
              </div>
              <Button type='primary' onClick={authData?.changePasswordHandler}>
                Change Password
              </Button>
            </div>
          </div>
          {/* </div> */}
        </TabPane>
      </Tabs>
      <ChangePasswordModal
        openchangePasswordModal={changePassword}
        setOpenChangePasswordModal={changePasswordHandler}
      />
      <Modal
        title={
          emailVerification.value ? 'Edit Email Address' : 'Add Email Address'
        }
        open={emailModalOpen}
        onCancel={() => setEmailModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form
          form={emailForm}
          layout='vertical'
          onFinish={handleUpdateEmail}
          id='emailForm'
        >
          <Form.Item
            name='email'
            label='Email Address'
            rules={[
              { required: true, message: 'Email is required' },
              { type: 'email', message: 'Enter a valid email address' },
            ]}
          >
            <Input placeholder='Enter email address' />
          </Form.Item>
          <Typography.Text type='secondary' className='d-block mb-3'>
            Saving a new email will mark it as Not Verified until verification
            is completed from the verification email.
          </Typography.Text>
          <div className='d-flex justify-content-end'>
            <Button
              type='primary'
              htmlType='submit'
              loading={emailSubmitLoading}
              form='emailForm'
            >
              Save Email
            </Button>
          </div>
        </Form>
      </Modal>
      <Modal
        title={
          phoneVerification.value ? 'Edit Phone Number' : 'Add Phone Number'
        }
        open={phoneModalOpen}
        onCancel={() => setPhoneModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form
          form={phoneForm}
          layout='vertical'
          onFinish={handleUpdatePhone}
          id='phoneForm'
        >
          <Form.Item
            name='contact'
            label='Phone Number'
            getValueFromEvent={(e) =>
              e?.target?.value?.replace(/\D/g, '').slice(0, 10)
            }
            rules={[
              { required: true, message: 'Phone number is required' },
              {
                pattern: /^[0-9]{10}$/,
                message: 'Enter a valid 10-digit phone number',
              },
            ]}
          >
            <Input
              placeholder='Enter phone number'
              maxLength={10}
              inputMode='numeric'
            />
          </Form.Item>
          <Typography.Text type='secondary' className='d-block mb-3'>
            Saving a new mobile number will mark it as Not Verified until mobile
            verification is completed.
          </Typography.Text>
          <div className='d-flex justify-content-end'>
            <Button
              type='primary'
              htmlType='submit'
              loading={phoneSubmitLoading}
              form='phoneForm'
            >
              Save Phone
            </Button>
          </div>
        </Form>
      </Modal>
      <Modal
        title={
          otpModalState.field === 'email'
            ? 'Verify Email Address'
            : 'Verify Mobile Number'
        }
        open={otpModalState.open}
        onCancel={closeOtpModal}
        footer={null}
        destroyOnHidden
        maskClosable={false}
      >
        <Space direction='vertical' size={16} className='w-100'>
          <Typography.Text type='secondary'>
            {otpModalState.field === 'email'
              ? `Enter the 6-digit OTP sent to ${maskEmail(otpModalState.value)}`
              : `Enter the 6-digit OTP sent to ${maskPhone(otpModalState.value)}`}
          </Typography.Text>

          <OTPInput
            length={OTP_LENGTH}
            value={otpValue}
            onChange={(value) => {
              setOtpValue(sanitizeOtp(value));
              if (otpError) {
                setOtpError('');
              }
            }}
            onComplete={(value) => {
              setOtpValue(sanitizeOtp(value));
            }}
            disabled={otpSending || otpVerifying}
            size='large'
          />

          {otpError ? (
            <Typography.Text type='danger'>{otpError}</Typography.Text>
          ) : null}

          <div className='d-flex justify-content-between align-items-center gap-2 flex-wrap'>
            <Typography.Text type='secondary'>
              {resendCountdown > 0
                ? `Resend OTP in ${resendCountdown}s`
                : "Didn't receive the OTP?"}
            </Typography.Text>
            <Button
              type='link'
              className='p-0'
              disabled={otpSending || otpVerifying || resendCountdown > 0}
              onClick={() =>
                sendVerificationOtp(
                  otpModalState.field,
                  otpModalState.value,
                  true,
                )
              }
            >
              Resend OTP
            </Button>
          </div>

          <div className='d-flex justify-content-end gap-2'>
            <Button
              onClick={closeOtpModal}
              disabled={otpSending || otpVerifying}
            >
              Cancel
            </Button>
            <Button
              type='primary'
              onClick={verifyContactOtp}
              loading={otpVerifying}
              disabled={
                otpSending || sanitizeOtp(otpValue).length !== OTP_LENGTH
              }
            >
              Verify
            </Button>
          </div>
        </Space>
      </Modal>
    </React.Fragment>
  );
}

export default MyAccount;
