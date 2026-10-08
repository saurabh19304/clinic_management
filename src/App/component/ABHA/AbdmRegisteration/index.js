import React, { useState, useRef, useEffect } from 'react';
import {
  Steps,
  Card,
  Form,
  Input,
  Button,
  Result,
} from 'antd';
import { LeftOutlined } from '@ant-design/icons';
import axios from 'axios';
import './index.css';

function splitAadhaarIntoGroups(value) {
  const digits = (value || '')
    .replace(/\D/g, '')
    .slice(0, 12);

  return [
    digits.slice(0, 4),
    digits.slice(4, 8),
    digits.slice(8, 12),
  ];
}

function AadhaarStep({
  onContinue,
  loading,
  initialAadhaar,
  autoStart,
}) {
  const [groups, setGroups] = useState(
    splitAadhaarIntoGroups(initialAadhaar)
  );

  const refs = useRef([]);
  const [error, setError] = useState('');
  const autoStartedRef = useRef(false);

  const fullAadhaar = groups.join('');
  const isComplete = /^\d{12}$/.test(fullAadhaar);

  const handleChange = (i, val) => {
    const v = val
      .replace(/\D/g, '')
      .slice(0, 4);

    const next = [...groups];
    next[i] = v;

    setGroups(next);
    setError('');

    if (v.length === 4 && i < 2) {
      refs.current[i + 1]?.focus();
    }
  };

  const handleKeyDown = (i, e) => {
    if (
      e.key === 'Backspace' &&
      !groups[i] &&
      i > 0
    ) {
      refs.current[i - 1]?.focus();
    }
  };

  const handleContinue = async () => {
    if (loading) {
      return;
    }

    if (!isComplete) {
      setError(
        'Please enter a valid 12 digit Aadhaar number'
      );
      return;
    }

    setError('');

    try {
      await onContinue(fullAadhaar);
    } catch (error) {
      setError(
        error?.message ||
          'Unable to send OTP. Please try again.'
      );
    }
  };

  useEffect(() => {
    if (
      autoStart &&
      !autoStartedRef.current &&
      isComplete
    ) {
      autoStartedRef.current = true;
      handleContinue();
    }
  }, [autoStart, isComplete]);

  return (
    <Card className="abdm-card">
      <h2 className="abdm-title">
        Verify Yourself Via Aadhar
      </h2>

      <div className="abdm-otp-row">
        {groups.map((g, i) => (
          <Input
            key={i}
            ref={(el) => {
              refs.current[i] = el?.input;
            }}
            value={g}
            onChange={(e) =>
              handleChange(i, e.target.value)
            }
            onKeyDown={(e) =>
              handleKeyDown(i, e)
            }
            maxLength={4}
            className="abdm-otp-box abdm-aadhaar-box"
            disabled={loading || autoStart}
          />
        ))}
      </div>

      {error && (
        <p
          className="abdm-hint"
          style={{
            color: '#e24b4a',
            textAlign: 'center',
          }}
        >
          {error}
        </p>
      )}

      <Button
        type="primary"
        onClick={handleContinue}
        block
        loading={loading}
        disabled={!isComplete}
        className={
          loading
            ? 'abdm-continue-btn-loading'
            : ''
        }
        style={
          loading
            ? {
                backgroundColor: '#1668dc',
                borderColor: '#1668dc',
                color: '#ffffff',
              }
            : undefined
        }
      >
        {loading ? '' : 'Continue'}
      </Button>
    </Card>
  );
}

/* ----------------------------------------------------------
   MOBILE NUMBER STEP
---------------------------------------------------------- */

function MobileNumberStep({
  onContinue,
  onBack,
  loading,
  maskedAadhaarMobile,
}) {
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');

  const isComplete = /^\d{10}$/.test(mobile);

  const handleChange = (e) => {
    const v = e.target.value
      .replace(/\D/g, '')
      .slice(0, 10);

    setMobile(v);
    setError('');
  };

  const handleContinue = async () => {
    if (loading) {
      return;
    }

    if (!isComplete) {
      setError(
        'Please enter a valid 10 digit mobile number'
      );
      return;
    }

    setError('');

    try {
      await onContinue(mobile);
    } catch (error) {
      setError(
        error?.message ||
          'Unable to send OTP. Please try again.'
      );
    }
  };

  return (
    <Card className="abdm-card">
      <h2 className="abdm-title">
        Enter your aadhar registered mobile number
      </h2>

      <div className="abdm-mobile-input-row">
        <div className="abdm-mobile-prefix">
          +91
        </div>

        <Input
          className="abdm-mobile-input"
          value={mobile}
          onChange={handleChange}
          maxLength={10}
          placeholder="Enter 10 digit mobile"
          disabled={loading}
        />
      </div>

      <p
        className="abdm-hint"
        style={{ textAlign: 'center' }}
      >
        ⓘ Use the phone number linked with your
        Aadhaar
        {maskedAadhaarMobile
          ? ` ${maskedAadhaarMobile}`
          : ''}
      </p>

      {error && (
        <p
          className="abdm-hint"
          style={{
            color: '#e24b4a',
            textAlign: 'center',
          }}
        >
          {error}
        </p>
      )}

      <div className="abdm-button-row">
        <Button
          onClick={onBack}
          icon={<LeftOutlined />}
          disabled={loading}
        >
          Back
        </Button>

        <Button
          type="primary"
          onClick={handleContinue}
          loading={loading}
          disabled={
            loading || !isComplete
          }
        >
          Continue
        </Button>
      </div>
    </Card>
  );
}

/* ----------------------------------------------------------
   OTP STEP
---------------------------------------------------------- */

function OtpStep({
  onVerify,
  onBack,
  onResend,
  loading,
  timer,
  otpMessage,
  title,
  linkedMobile,
}) {
  const [digits, setDigits] = useState([
    '',
    '',
    '',
    '',
    '',
    '',
  ]);

  const [error, setError] = useState('');
  const refs = useRef([]);

  const handleChange = (i, val) => {
    const v = val
      .replace(/\D/g, '')
      .slice(-1);

    const next = [...digits];
    next[i] = v;

    setDigits(next);
    setError('');

    if (v && i < 5) {
      refs.current[i + 1]?.focus();
    }
  };

  const handleKeyDown = (i, e) => {
    if (
      e.key === 'Backspace' &&
      !digits[i] &&
      i > 0
    ) {
      refs.current[i - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6);

    if (!pasted) {
      return;
    }

    const next = [
      '',
      '',
      '',
      '',
      '',
      '',
    ];

    pasted
      .split('')
      .forEach((value, index) => {
        next[index] = value;
      });

    setDigits(next);

    const nextEmptyIndex =
      next.findIndex(
        (value) => !value
      );

    refs.current[
      nextEmptyIndex === -1
        ? 5
        : nextEmptyIndex
    ]?.focus();
  };

  const isOtpComplete =
    digits.join('').length === 6;

  const handleVerify = async () => {
    const otpValue = digits.join('');

    if (!/^\d{6}$/.test(otpValue)) {
      setError(
        'Please enter a valid 6 digit OTP'
      );
      return;
    }

    setError('');

    try {
      await onVerify(otpValue);
    } catch (error) {
      setError(
        error?.message ||
          'Error verifying OTP. Please try again.'
      );
    }
  };

  const handleResend = async () => {
    setError('');

    try {
      await onResend();

      setDigits([
        '',
        '',
        '',
        '',
        '',
        '',
      ]);

      refs.current[0]?.focus();
    } catch (error) {
      setError(
        error?.message ||
          'Unable to resend OTP. Please try again.'
      );
    }
  };

  return (
    <Card className="abdm-card">
      <h2 className="abdm-title">
        {title || 'Enter OTP'}
      </h2>

      <div className="abdm-otp-row">
        {digits.map((d, i) => (
          <Input
            key={i}
            ref={(el) => {
              refs.current[i] =
                el?.input;
            }}
            value={d}
            onChange={(e) =>
              handleChange(
                i,
                e.target.value
              )
            }
            onKeyDown={(e) =>
              handleKeyDown(i, e)
            }
            onPaste={handlePaste}
            maxLength={1}
            className="abdm-otp-box"
            disabled={loading}
          />
        ))}
      </div>

      {error && (
        <p
          className="abdm-hint"
          style={{
            color: '#e24b4a',
            textAlign: 'center',
          }}
        >
          {error}
        </p>
      )}

      <p
        className="abdm-hint"
        style={{ textAlign: 'center' }}
      >
        {otpMessage ||
          'OTP has been sent to the mobile number linked with your Aadhaar.'}
      </p>

      <p
        className="abdm-hint"
        style={{ textAlign: 'center' }}
      >
        {timer > 0 ? (
          <span className="abdm-resend-timer">
            Resend in 00:
            {timer
              .toString()
              .padStart(2, '0')}
          </span>
        ) : (
          <Button
            type="link"
            onClick={handleResend}
            disabled={loading}
          >
            Resend OTP
          </Button>
        )}
      </p>

      <p
        className="abdm-hint"
        style={{ textAlign: 'center' }}
      >
        ⓘ OTP will be received on the phone
        number
        {linkedMobile
          ? ` - ${linkedMobile}`
          : ''}
      </p>

      <div className="abdm-button-row">
        <Button
          onClick={onBack}
          icon={<LeftOutlined />}
          disabled={loading}
        >
          Back
        </Button>

        <Button
          type="primary"
          onClick={handleVerify}
          loading={loading}
          disabled={
            loading || !isOtpComplete
          }
        >
          {loading
            ? 'Verifying...'
            : 'Verify OTP'}
        </Button>
      </div>
    </Card>
  );
}

/* ----------------------------------------------------------
   HPR PROFESSIONAL DETAILS STEP
---------------------------------------------------------- */

function ProfessionalDetailsStep({
  onSubmit,
  onBack,
  loading,
}) {
  const [form] = Form.useForm();

  return (
    <Card className="abdm-card">
      <h2 className="abdm-title">
        Enter Professional Details
      </h2>

      <Form
        form={form}
        layout="vertical"
        onFinish={onSubmit}
      >
        <Form.Item
          name="firstName"
          label="First Name"
          rules={[
            {
              required: true,
              message: 'Enter first name',
            },
          ]}
        >
          <Input
            placeholder="First Name"
            disabled={loading}
          />
        </Form.Item>

        <Form.Item
          name="middleName"
          label="Middle Name"
        >
          <Input
            placeholder="Middle Name (optional)"
            disabled={loading}
          />
        </Form.Item>

        <Form.Item
          name="lastName"
          label="Last Name"
          rules={[
            {
              required: true,
              message: 'Enter last name',
            },
          ]}
        >
          <Input
            placeholder="Last Name"
            disabled={loading}
          />
        </Form.Item>

        <Form.Item
          name="password"
          label="Password"
          rules={[
            {
              required: true,
              message: 'Enter password',
            },
            {
              min: 8,
              message:
                'Password must be at least 8 characters',
            },
            {
              pattern:
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/,
              message:
                'Password must contain uppercase, lowercase, number and special character',
            },
          ]}
        >
          <Input.Password
            placeholder="Enter password"
            disabled={loading}
          />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            {
              type: 'email',
              message:
                'Enter a valid email address',
            },
          ]}
        >
          <Input
            placeholder="Email (optional)"
            disabled={loading}
          />
        </Form.Item>

        <Form.Item
          name="stateCode"
          label="State Code"
          rules={[
            {
              required: true,
              message: 'Enter state code',
            },
            {
              pattern: /^\d+$/,
              message:
                'State code must be numeric',
            },
          ]}
        >
          <Input
            placeholder="ABDM LGD state code"
            inputMode="numeric"
            disabled={loading}
          />
        </Form.Item>

        <Form.Item
          name="districtCode"
          label="District Code"
          rules={[
            {
              required: true,
              message:
                'Enter district code',
            },
            {
              pattern: /^\d+$/,
              message:
                'District code must be numeric',
            },
          ]}
        >
          <Input
            placeholder="ABDM LGD district code"
            inputMode="numeric"
            disabled={loading}
          />
        </Form.Item>

        <Form.Item
          name="pincode"
          label="Pincode"
          rules={[
            {
              required: true,
              message: 'Enter pincode',
            },
            {
              pattern: /^\d{6}$/,
              message:
                'Enter a valid 6 digit pincode',
            },
          ]}
        >
          <Input
            placeholder="Enter 6 digit pincode"
            maxLength={6}
            inputMode="numeric"
            disabled={loading}
          />
        </Form.Item>

        <Form.Item
          name="hpCategoryCode"
          label="HP Category Code"
          rules={[
            {
              required: true,
              message:
                'Enter HP category code',
            },
            {
              pattern: /^\d+$/,
              message:
                'HP category code must be numeric',
            },
          ]}
        >
          <Input
            placeholder="HP category code"
            inputMode="numeric"
            disabled={loading}
          />
        </Form.Item>

        <Form.Item
          name="hpSubCategoryCode"
          label="HP Sub Category Code"
          rules={[
            {
              required: true,
              message:
                'Enter HP sub category code',
            },
            {
              pattern: /^\d+$/,
              message:
                'HP sub category code must be numeric',
            },
          ]}
        >
          <Input
            placeholder="HP sub category code"
            inputMode="numeric"
            disabled={loading}
          />
        </Form.Item>

        <Form.Item
          name="hprId"
          label="HPR ID"
        >
          <Input
            placeholder="Optional - leave blank for ABDM suggestion"
            disabled={loading}
          />
        </Form.Item>

        <div className="abdm-button-row">
          <Button
            onClick={onBack}
            icon={<LeftOutlined />}
            disabled={loading}
          >
            Back
          </Button>

          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            disabled={loading}
          >
            Continue
          </Button>
        </div>
      </Form>
    </Card>
  );
}

/* ----------------------------------------------------------
   SUCCESS STEP
---------------------------------------------------------- */

function SuccessStep({
  title,
  idLabel,
  nextLabel,
  onNext,
}) {
  return (
    <Card className="abdm-card">
      <Result
        status="success"
        title={title}
        subTitle={idLabel}
        extra={[
          <Button
            type="primary"
            key="next"
            onClick={onNext}
            block
          >
            {nextLabel}
          </Button>,
        ]}
      />
    </Card>
  );
}

/* ----------------------------------------------------------
   JWT STORAGE
---------------------------------------------------------- */

function storeHprAuthTokens(responseData) {
  if (responseData?.access) {
    localStorage.setItem(
      'access',
      responseData.access
    );
  }

  if (responseData?.refresh) {
    localStorage.setItem(
      'refresh',
      responseData.refresh
    );
  }

  if (responseData?.doctor?.hpid) {
    localStorage.setItem(
      'abdm_hpr_id',
      responseData.doctor.hpid
    );
  }
}

/* ----------------------------------------------------------
   MAIN HPR REGISTRATION FLOW
---------------------------------------------------------- */

export default function AbdmRegistrationFlow({
  onComplete,
  onBackToGetStarted,
  initialScreen,
  initialAadhaar,
  initialTxnId,
  initialOtpMessage,
}) {
  const [screen, setScreen] =
    useState(
      initialScreen || 'aadhaar'
    );

  const [aadhaar, setAadhaar] =
    useState(
      initialAadhaar || ''
    );

  const [txnId, setTxnId] =
    useState(
      initialTxnId || null
    );

  const [otpMessage, setOtpMessage] =
    useState(
      initialOtpMessage || ''
    );

  const [linkedMobile, setLinkedMobile] =
    useState('');

  const [mobileNumber, setMobileNumber] =
    useState('');

  const [mobileTxnId, setMobileTxnId] =
    useState(null);

  const [
    mobileOtpMessage,
    setMobileOtpMessage,
  ] = useState('');

  const [
    mobileTimer,
    setMobileTimer,
  ] = useState(30);

  const [loading, setLoading] =
    useState(false);

  const [timer, setTimer] =
    useState(600);

  const [hprId, setHprId] =
    useState('');

  /* --------------------------------------------------------
     AADHAAR OTP TIMER
  -------------------------------------------------------- */

  useEffect(() => {
    if (
      screen !== 'otp' ||
      timer <= 0
    ) {
      return;
    }

    const interval =
      setTimeout(() => {
        setTimer(
          (previous) =>
            previous - 1
        );
      }, 1000);

    return () =>
      clearTimeout(interval);
  }, [screen, timer]);

  /* --------------------------------------------------------
     MOBILE OTP TIMER
  -------------------------------------------------------- */

  useEffect(() => {
    if (
      screen !== 'mobileOtp' ||
      mobileTimer <= 0
    ) {
      return;
    }

    const interval =
      setTimeout(() => {
        setMobileTimer(
          (previous) =>
            previous - 1
        );
      }, 1000);

    return () =>
      clearTimeout(interval);
  }, [
    screen,
    mobileTimer,
  ]);

  /* --------------------------------------------------------
     1. GENERATE AADHAAR OTP
     
     POST:
     apiV1/hpr-aadhaar-login/generate-otp/

     Payload:
     {
       aadhaarNumber,
       consentAccepted: true
     }
  -------------------------------------------------------- */

  const handleAadhaarContinue =
    async (aadhaarNumber) => {
      if (!/^\d{12}$/.test(aadhaarNumber)) {
        throw new Error(
          'Please enter a valid 12 digit Aadhaar number.'
        );
      }

      setLoading(true);

      try {
        const response =
          await axios.post(
            'apiV1/hpr-aadhaar-login/generate-otp/',
            {
              aadhaarNumber:
                aadhaarNumber,
              consentAccepted: true,
            }
          );

        const responseData =
          response?.data || {};

        if (
          responseData.status !==
            'OTP_SENT' ||
          !responseData.transactionId
        ) {
          throw new Error(
            responseData.message ||
              'Unable to generate Aadhaar OTP.'
          );
        }

        setAadhaar(
          aadhaarNumber
        );

        setTxnId(
          responseData.transactionId
        );

        setLinkedMobile(
          responseData.linkedMobile ||
            ''
        );

        setOtpMessage(
          responseData.message ||
            'OTP has been sent to the mobile number linked with your Aadhaar.'
        );

        setTimer(
          Number(
            responseData.otpValiditySeconds
          ) || 600
        );

        setScreen('otp');
      } catch (error) {
        const backendData =
          error?.response?.data;

        const backendMessage =
          typeof backendData?.message ===
          'string'
            ? backendData.message
            : '';

        throw new Error(
          backendMessage ||
            error?.message ||
            'Unable to send Aadhaar OTP.'
        );
      } finally {
        setLoading(false);
      }
    };

  /* --------------------------------------------------------
     2. VERIFY AADHAAR OTP

     POST:
     apiV1/hpr-aadhaar-login/verify-otp/

     Payload:
     {
       transactionId,
       otp
     }
  -------------------------------------------------------- */

  const handleAadhaarVerify =
    async (otpValue) => {
      if (!txnId) {
        throw new Error(
          'Transaction ID is missing. Please request Aadhaar OTP again.'
        );
      }

      setLoading(true);

      try {
        const response =
          await axios.post(
            'apiV1/hpr-aadhaar-login/verify-otp/',
            {
              transactionId:
                txnId,
              otp: otpValue,
            }
          );

        const responseData =
          response?.data || {};

        if (
          responseData.status !==
            'IDENTITY_VERIFIED' ||
          responseData.verified !== true
        ) {
          throw new Error(
            responseData.message ||
              'Aadhaar OTP verification failed.'
          );
        }

        if (
          responseData.transactionId
        ) {
          setTxnId(
            responseData.transactionId
          );
        }

        setScreen(
          'mobileNumber'
        );
      } catch (error) {
        const backendData =
          error?.response?.data;

        const backendMessage =
          typeof backendData?.message ===
          'string'
            ? backendData.message
            : '';

        if (
          backendData?.status ===
            'INVALID_TRANSACTION' ||
          backendData?.status ===
            'TOO_MANY_ATTEMPTS'
        ) {
          setTxnId(null);
          setScreen('aadhaar');
        }

        throw new Error(
          backendMessage ||
            error?.message ||
            'Error verifying Aadhaar OTP.'
        );
      } finally {
        setLoading(false);
      }
    };

  /* --------------------------------------------------------
     3. RESEND AADHAAR OTP

     Same generate-otp endpoint.
     New transactionId replaces old transactionId.
  -------------------------------------------------------- */

  const handleResendOtp =
    async () => {
      if (!aadhaar) {
        throw new Error(
          'Aadhaar number is missing.'
        );
      }

      setLoading(true);

      try {
        const response =
          await axios.post(
            'apiV1/hpr-aadhaar-login/generate-otp/',
            {
              aadhaarNumber:
                aadhaar,
              consentAccepted: true,
            }
          );

        const responseData =
          response?.data || {};

        if (
          responseData.status !==
            'OTP_SENT' ||
          !responseData.transactionId
        ) {
          throw new Error(
            responseData.message ||
              'Unable to resend Aadhaar OTP.'
          );
        }

        setTxnId(
          responseData.transactionId
        );

        setLinkedMobile(
          responseData.linkedMobile ||
            ''
        );

        setOtpMessage(
          responseData.message ||
            'OTP has been resent to your Aadhaar-linked mobile.'
        );

        setTimer(
          Number(
            responseData.otpValiditySeconds
          ) || 600
        );
      } catch (error) {
        const backendData =
          error?.response?.data;

        throw new Error(
          backendData?.message ||
            error?.message ||
            'Unable to resend Aadhaar OTP.'
        );
      } finally {
        setLoading(false);
      }
    };

  /* --------------------------------------------------------
     4. MOBILE NUMBER VERIFY / MOBILE OTP REQUEST

     POST:
     apiV1/hpr-aadhaar-login/mobile/verify/

     First request payload:
     {
       transactionId,
       mobile
     }

     Possible successful statuses:
     - MOBILE_OTP_REQUIRED
     - MOBILE_VERIFIED
     - EXISTING_DOCTOR_LOGIN
  -------------------------------------------------------- */

  const handleMobileContinue =
    async (mobile) => {
      if (!txnId) {
        throw new Error(
          'Transaction ID is missing. Please verify Aadhaar first.'
        );
      }

      const cleanMobile =
        String(mobile || '')
          .replace(/\D/g, '')
          .slice(0, 10);

      if (
        !/^\d{10}$/.test(
          cleanMobile
        )
      ) {
        throw new Error(
          'Please enter a valid 10 digit mobile number.'
        );
      }

      setLoading(true);

      try {
        const response =
          await axios.post(
            'apiV1/hpr-aadhaar-login/mobile/verify/',
            {
              transactionId:
                txnId,
              mobile:
                cleanMobile,
            }
          );

        const responseData =
          response?.data || {};

        setMobileNumber(
          cleanMobile
        );

        /* --------------------------------------------------
           RETURNING DOCTOR

           Login is already complete.
           Store JWT and go directly to app.
        -------------------------------------------------- */

        if (
          responseData.status ===
          'EXISTING_DOCTOR_LOGIN'
        ) {
          storeHprAuthTokens(
            responseData
          );

          if (
            responseData.doctor?.hpid
          ) {
            setHprId(
              responseData.doctor.hpid
            );
          }

          onComplete?.(
            responseData.doctor?.hpid ||
              ''
          );

          return;
        }

        /* --------------------------------------------------
           NEW DOCTOR - SILENT MOBILE MATCH
        -------------------------------------------------- */

        if (
          responseData.status ===
          'MOBILE_VERIFIED'
        ) {
          setScreen(
            'professionalDetails'
          );

          return;
        }

        /* --------------------------------------------------
           MOBILE OTP REQUIRED
        -------------------------------------------------- */

        if (
          responseData.status ===
          'MOBILE_OTP_REQUIRED'
        ) {
          const nextTxnId =
            responseData.transactionId ||
            responseData.txnId ||
            txnId;

          setMobileTxnId(
            nextTxnId
          );

          setMobileOtpMessage(
            responseData.message ||
              'OTP has been sent to your mobile number.'
          );

          setMobileTimer(
            Number(
              responseData.resendAllowedAfterSeconds
            ) || 30
          );

          setScreen(
            'mobileOtp'
          );

          return;
        }

        throw new Error(
          responseData.message ||
            'Unable to verify mobile number.'
        );
      } catch (error) {
        const backendData =
          error?.response?.data;

        throw new Error(
          backendData?.message ||
            backendData?.error?.message ||
            error?.message ||
            'Unable to verify mobile number.'
        );
      } finally {
        setLoading(false);
      }
    };

  /* --------------------------------------------------------
     5. VERIFY MOBILE OTP

     Same endpoint:
     apiV1/hpr-aadhaar-login/mobile/verify/

     Payload:
     {
       transactionId,
       mobile,
       otp
     }
  -------------------------------------------------------- */

  const handleMobileVerify =
    async (otpValue) => {
      if (!txnId) {
        throw new Error(
          'Transaction ID is missing.'
        );
      }

      if (!mobileNumber) {
        throw new Error(
          'Mobile number is missing.'
        );
      }

      const otp =
        String(otpValue || '')
          .replace(/\D/g, '')
          .slice(0, 6);

      if (
        !/^\d{6}$/.test(otp)
      ) {
        throw new Error(
          'Please enter a valid 6 digit OTP.'
        );
      }

      setLoading(true);

      try {
        const response =
          await axios.post(
            'apiV1/hpr-aadhaar-login/mobile/verify/',
            {
              transactionId:
                mobileTxnId ||
                txnId,
              mobile:
                mobileNumber,
              otp: otp,
            }
          );

        const responseData =
          response?.data || {};

        /* --------------------------------------------------
           RETURNING DOCTOR

           The login is complete here.
        -------------------------------------------------- */

        if (
          responseData.status ===
          'EXISTING_DOCTOR_LOGIN'
        ) {
          storeHprAuthTokens(
            responseData
          );

          if (
            responseData.doctor?.hpid
          ) {
            setHprId(
              responseData.doctor.hpid
            );
          }

          onComplete?.(
            responseData.doctor?.hpid ||
              ''
          );

          return;
        }

        /* --------------------------------------------------
           NEW DOCTOR
        -------------------------------------------------- */

        if (
          responseData.status ===
            'MOBILE_VERIFIED' &&
          responseData.verified ===
            true
        ) {
          setScreen(
            'professionalDetails'
          );

          return;
        }

        throw new Error(
          responseData.message ||
            'Mobile OTP verification failed.'
        );
      } catch (error) {
        const backendData =
          error?.response?.data;

        const backendMessage =
          backendData?.message ||
          backendData?.error?.message ||
          error?.message ||
          '';

        if (
          backendData?.status ===
            'INVALID_TRANSACTION' ||
          backendData?.status ===
            'TOO_MANY_ATTEMPTS'
        ) {
          setMobileTxnId(null);
          setTxnId(null);
          setScreen('aadhaar');
        }

        throw new Error(
          backendMessage ||
            'Unable to verify mobile OTP.'
        );
      } finally {
        setLoading(false);
      }
    };

  /* --------------------------------------------------------
     6. RESEND MOBILE OTP

     There is NO separate resend endpoint.

     Same mobile/verify endpoint:
     {
       transactionId,
       mobile
     }
  -------------------------------------------------------- */

  const handleMobileResendOtp =
    async () => {
      if (!txnId) {
        throw new Error(
          'Transaction ID is missing.'
        );
      }

      if (!mobileNumber) {
        throw new Error(
          'Mobile number is missing.'
        );
      }

      setLoading(true);

      try {
        const response =
          await axios.post(
            'apiV1/hpr-aadhaar-login/mobile/verify/',
            {
              transactionId:
                mobileTxnId ||
                txnId,
              mobile:
                mobileNumber,
            }
          );

        const responseData =
          response?.data || {};

        /* --------------------------------------------------
           RETURNING DOCTOR
        -------------------------------------------------- */

        if (
          responseData.status ===
          'EXISTING_DOCTOR_LOGIN'
        ) {
          storeHprAuthTokens(
            responseData
          );

          if (
            responseData.doctor?.hpid
          ) {
            setHprId(
              responseData.doctor.hpid
            );
          }

          onComplete?.(
            responseData.doctor?.hpid ||
              ''
          );

          return;
        }

        /* --------------------------------------------------
           SILENT MATCH
        -------------------------------------------------- */

        if (
          responseData.status ===
          'MOBILE_VERIFIED'
        ) {
          setScreen(
            'professionalDetails'
          );

          return;
        }

        /* --------------------------------------------------
           OTP REQUIRED
        -------------------------------------------------- */

        if (
          responseData.status !==
          'MOBILE_OTP_REQUIRED'
        ) {
          throw new Error(
            responseData.message ||
              'Unable to resend mobile OTP.'
          );
        }

        const nextTxnId =
          responseData.transactionId ||
          responseData.txnId ||
          mobileTxnId ||
          txnId;

        setMobileTxnId(
          nextTxnId
        );

        setMobileOtpMessage(
          responseData.message ||
            'OTP has been resent to your mobile number.'
        );

        setMobileTimer(
          Number(
            responseData.resendAllowedAfterSeconds
          ) || 30
        );
      } catch (error) {
        const backendData =
          error?.response?.data;

        throw new Error(
          backendData?.message ||
            backendData?.error?.message ||
            error?.message ||
            'Unable to resend mobile OTP.'
        );
      } finally {
        setLoading(false);
      }
    };

  /* --------------------------------------------------------
     7. CREATE HPR ID

     ONLY new doctors reach this API.

     POST:
     apiV1/hpr-aadhaar-login/create/

     Payload:
     {
       transactionId,
       firstName,
       middleName,
       lastName,
       password,
       email,
       stateCode,
       districtCode,
       pincode,
       hpCategoryCode,
       hpSubCategoryCode,
       hprId,
       profilePhoto
     }
  -------------------------------------------------------- */

  const createHprId =
    async (details) => {
      if (!txnId) {
        throw new Error(
          'Transaction ID is missing.'
        );
      }

      const payload = {
        transactionId:
          txnId,

        firstName:
          details.firstName,

        middleName:
          details.middleName || '',

        lastName:
          details.lastName,

        password:
          details.password,

        email:
          details.email || '',

        stateCode:
          details.stateCode,

        districtCode:
          details.districtCode,

        pincode:
          details.pincode,

        hpCategoryCode:
          Number(
            details.hpCategoryCode
          ),

        hpSubCategoryCode:
          Number(
            details.hpSubCategoryCode
          ),

        hprId:
          details.hprId || '',

        profilePhoto:
          details.profilePhoto || '',
      };

      const response =
        await axios.post(
          'apiV1/hpr-aadhaar-login/create/',
          payload
        );

      const responseData =
        response?.data || {};

      if (
        responseData.status !==
        'REGISTERED'
      ) {
        throw new Error(
          responseData.message ||
            'HPR ID could not be created.'
        );
      }

      const createdHprId =
        responseData.doctor?.hpid ||
        responseData.hprIdNumber ||
        '';

      if (!createdHprId) {
        throw new Error(
          responseData.message ||
            'HPR ID could not be created.'
        );
      }

      /* Store final JWT session */
      storeHprAuthTokens(
        responseData
      );

      setHprId(
        createdHprId
      );

      localStorage.setItem(
        'abdm_hpr_id',
        createdHprId
      );

      setScreen(
        'hprSuccess'
      );
    };

  /* --------------------------------------------------------
     STEPPER

     No HFR step because latest MD says HFR/facility linking
     is NOT part of this flow.
  -------------------------------------------------------- */

  const activeIndex =
  screen === 'hprSuccess'
    ? 2
    : screen === 'professionalDetails' ||
      screen === 'mobileNumber' ||
      screen === 'mobileOtp'
    ? 1
    : 0;

return (
  <div className="abdm-wrapper abdm-wrapper-in-modal">

    {/* HEADER */}
    <div className="abdm-header-banner">

      <h1 className="abdm-heading">
        Register Now in 3 Easy Steps!
      </h1>

      <Steps
        current={activeIndex}
        className="abdm-steps"
        items={[
          {
            title: 'HPR Verification',
            description: (
              <>
                Health Create
                <br />
                Professional Registry
              </>
            ),
          },
          {
            title: 'HFR Verification',
            description: (
              <>
                Healthcare Facility
                <br />
                Registry
              </>
            ),
          },
          {
            title: (
              <>
                Onboarding
                <br />
                Completed
              </>
            ),
            description: 'All Done!',
          },
        ]}
      />

    </div>

      {/* --------------------------------------------------
          AADHAAR SCREEN
      -------------------------------------------------- */}

      {screen === 'aadhaar' && (
        <AadhaarStep
          onContinue={
            handleAadhaarContinue
          }
          loading={loading}
          initialAadhaar={
            aadhaar
          }
          autoStart={
            /^\d{12}$/.test(
              aadhaar
            )
          }
        />
      )}

      {/* --------------------------------------------------
          AADHAAR OTP SCREEN
      -------------------------------------------------- */}

      {screen === 'otp' && (
        <OtpStep
          title="Enter OTP"

          onBack={() => {
            if (!loading) {
              onBackToGetStarted?.();
            }
          }}

          onVerify={
            handleAadhaarVerify
          }

          onResend={
            handleResendOtp
          }

          loading={loading}

          timer={
            timer
          }

          otpMessage={
            otpMessage
          }

          linkedMobile={
            linkedMobile
          }
        />
      )}

      {/* --------------------------------------------------
          MOBILE NUMBER SCREEN
      -------------------------------------------------- */}

      {screen ===
        'mobileNumber' && (
        <MobileNumberStep
          onContinue={
            handleMobileContinue
          }

          onBack={() => {
            if (!loading) {
              onBackToGetStarted?.();
            }
          }}

          loading={loading}

          maskedAadhaarMobile={
            linkedMobile
          }
        />
      )}

      {/* --------------------------------------------------
          MOBILE OTP SCREEN
      -------------------------------------------------- */}

      {screen ===
        'mobileOtp' && (
        <OtpStep
          title="Enter OTP"

          onBack={() => {
            if (!loading) {
              setScreen(
                'mobileNumber'
              );
            }
          }}

          onVerify={
            handleMobileVerify
          }

          onResend={
            handleMobileResendOtp
          }

          loading={loading}

          timer={
            mobileTimer
          }

          otpMessage={
            mobileOtpMessage
          }
        />
      )}

      {/* --------------------------------------------------
          PROFESSIONAL DETAILS / KYC

          ONLY NEW DOCTORS REACH THIS SCREEN.
      -------------------------------------------------- */}

      {screen ===
        'professionalDetails' && (
        <ProfessionalDetailsStep
          onSubmit={async (
            details
          ) => {
            setLoading(true);

            try {
              await createHprId(
                details
              );
            } catch (error) {
              const backendData =
                error?.response?.data;

              const fieldMessages =
                backendData &&
                typeof backendData ===
                  'object'
                  ? Object.entries(
                      backendData
                    )
                      .filter(
                        ([key]) =>
                          ![
                            'success',
                            'status',
                            'code',
                            'message',
                            'traceId',
                          ].includes(
                            key
                          )
                      )
                      .map(
                        ([
                          key,
                          value,
                        ]) =>
                          `${key}: ${
                            Array.isArray(
                              value
                            )
                              ? value.join(
                                  ', '
                                )
                              : value
                          }`
                      )
                      .join(
                        ' | '
                      )
                  : '';

              const backendMessage =
                backendData?.message ||
                backendData?.error
                  ?.message ||
                fieldMessages ||
                error?.message ||
                'Unable to create HPR ID.';

              if (
                backendData?.status ===
                  'SERVER_ERROR' &&
                backendData?.hprIdNumber
              ) {
                throw new Error(
                  `${backendMessage} HPR ID: ${backendData.hprIdNumber}. Please contact support before retrying.`
                );
              }

              throw new Error(
                backendMessage
              );
            } finally {
              setLoading(false);
            }
          }}

          onBack={() => {
            if (!loading) {
              setScreen(
                'mobileNumber'
              );
            }
          }}

          loading={loading}
        />
      )}

      {/* --------------------------------------------------
          FINAL HPR SUCCESS

          No HFR/facility screen after this.
      -------------------------------------------------- */}

      {screen ===
        'hprSuccess' && (
        <SuccessStep
          title="Your HPR ID was Created Successfully"

          idLabel={
            hprId
          }

          nextLabel="Go to Dashboard"

          onNext={() =>
            onComplete?.(
              hprId
            )
          }
        />
      )}

    </div>
  );
}