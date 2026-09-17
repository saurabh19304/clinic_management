// import React, { useState, useRef, useEffect } from 'react';
// import {
//   Steps,
//   Card,
//   Form,
//   Input,
//   Button,
//   Radio,
//   Tabs,
//   Result,
//   Space,
//   message,
// } from 'antd';
// import { LeftOutlined } from '@ant-design/icons';
// import axios from 'axios';
// import './index.css';

// const { TabPane } = Tabs;

// const FACILITIES = [
//   {
//     id: 'f1',
//     name: 'RakeshNandre',
//     regId: 'IN2910113957',
//     place: 'Dhule, Maharashtra',
//   },
//   {
//     id: 'f2',
//     name: 'RakeshNandre',
//     regId: 'IN2910113957',
//     place: 'Dhule, Maharashtra',
//   },
// ];

// function splitAadhaarIntoGroups(value) {
//   const digits = (value || '').replace(/\D/g, '').slice(0, 12);

//   return [
//     digits.slice(0, 4),
//     digits.slice(4, 8),
//     digits.slice(8, 12),
//   ];
// }

// function AadhaarStep({ onContinue, loading, initialAadhaar, autoStart }) {
//   const [groups, setGroups] = useState(
//     splitAadhaarIntoGroups(initialAadhaar)
//   );
//   const refs = useRef([]);
//   const [error, setError] = useState('');
//   const autoStartedRef = useRef(false);

//   const fullAadhaar = groups.join('');
//   const isComplete = /^\d{12}$/.test(fullAadhaar);

//   const handleChange = (i, val) => {
//     const v = val.replace(/\D/g, '').slice(0, 4);
//     const next = [...groups];
//     next[i] = v;
//     setGroups(next);
//     setError('');

//     if (v.length === 4 && i < 2) {
//       refs.current[i + 1]?.focus();
//     }
//   };

//   const handleKeyDown = (i, e) => {
//     if (e.key === 'Backspace' && !groups[i] && i > 0) {
//       refs.current[i - 1]?.focus();
//     }
//   };

//   const handleContinue = async () => {
//     if (loading) {
//       return;
//     }

//     if (!isComplete) {
//       setError('Please enter a valid 12 digit Aadhaar number');
//       return;
//     }

//     setError('');

//     try {
//       await onContinue(fullAadhaar);
//     } catch (error) {
//       setError(error?.message || 'Unable to send OTP. Please try again.');
//     }
//   };

//   useEffect(() => {
//     if (autoStart && !autoStartedRef.current && isComplete) {
//       autoStartedRef.current = true;
//       handleContinue();
//     }
//   }, [autoStart, isComplete]);

//   return (
//     <Card className="abdm-card">
//       <h2 className="abdm-title">Verify Yourself Via Aadhar</h2>

//       <div className="abdm-otp-row">
//         {groups.map((g, i) => (
//           <Input
//             key={i}
//             ref={(el) => {
//               refs.current[i] = el?.input;
//             }}
//             value={g}
//             onChange={(e) => handleChange(i, e.target.value)}
//             onKeyDown={(e) => handleKeyDown(i, e)}
//             maxLength={4}
//             className="abdm-otp-box abdm-aadhaar-box"
//             disabled={loading || autoStart}
//           />
//         ))}
//       </div>

//       {error && (
//         <p className="abdm-hint" style={{ color: '#e24b4a', textAlign: 'center' }}>
//           {error}
//         </p>
//       )}

//       <Button
//         type="primary"
//         onClick={handleContinue}
//         block
//         loading={{
//           spinning: loading,
//           indicator: (
//             <span
//               className="ant-spin-dot ant-spin-dot-spin"
//               style={{ color: '#ffffff' }}
//             />
//           ),
//         }}
//         disabled={!isComplete}
//         className={loading ? 'abdm-continue-btn-loading' : ''}
//         style={
//           loading
//             ? {
//                 backgroundColor: '#1668dc',
//                 borderColor: '#1668dc',
//                 color: '#ffffff',
//               }
//             : undefined
//         }
//       >
//         {loading ? '' : 'Continue'}
//       </Button>
//     </Card>
//   );
// }

// // NEW: Mobile number entry step (Image 2)
// // Shown after Aadhaar OTP is verified, before HPR success.
// function MobileNumberStep({ onContinue, onBack, loading, maskedAadhaarMobile }) {
//   const [mobile, setMobile] = useState('');
//   const [error, setError] = useState('');

//   const isComplete = /^\d{10}$/.test(mobile);

//   const handleChange = (e) => {
//     const v = e.target.value.replace(/\D/g, '').slice(0, 10);
//     setMobile(v);
//     setError('');
//   };

//   const handleContinue = async () => {
//     if (loading) {
//       return;
//     }

//     if (!isComplete) {
//       setError('Please enter a valid 10 digit mobile number');
//       return;
//     }

//     setError('');

//     try {
//       await onContinue(mobile);
//     } catch (error) {
//       setError(error?.message || 'Unable to send OTP. Please try again.');
//     }
//   };

//   return (
//     <Card className="abdm-card">
//       <h2 className="abdm-title">Enter your aadhar registerd mobile number</h2>

//       <div className="abdm-mobile-row" style={{ display: 'flex', gap: 8 }}>
//         <Input value="+91" disabled style={{ width: 64, textAlign: 'center' }} />
//         <Input
//           value={mobile}
//           onChange={handleChange}
//           maxLength={10}
//           placeholder="Enter 10 digit mobile"
//           disabled={loading}
//           style={{ flex: 1 }}
//         />
//       </div>

//       <p className="abdm-hint" style={{ textAlign: 'center' }}>
//         ⓘ Use the phone number linked with your Aadhaar
//         {maskedAadhaarMobile ? ` ${maskedAadhaarMobile}` : ''}
//       </p>

//       {error && (
//         <p className="abdm-hint" style={{ color: '#e24b4a', textAlign: 'center' }}>
//           {error}
//         </p>
//       )}

//       <div className="abdm-button-row">
//         <Button onClick={onBack} icon={<LeftOutlined />} disabled={loading}>
//           Back
//         </Button>

//         <Button
//           type="primary"
//           onClick={handleContinue}
//           loading={loading}
//           disabled={loading || !isComplete}
//         >
//           Continue
//         </Button>
//       </div>
//     </Card>
//   );
// }

// function OtpStep({ onVerify, onBack, onResend, loading, timer, otpMessage, title }) {
//   const [digits, setDigits] = useState(['', '', '', '', '', '']);
//   const [error, setError] = useState('');
//   const refs = useRef([]);

//   const handleChange = (i, val) => {
//     const v = val.replace(/\D/g, '').slice(-1);
//     const next = [...digits];
//     next[i] = v;
//     setDigits(next);
//     setError('');

//     if (v && i < 5) {
//       refs.current[i + 1]?.focus();
//     }
//   };

//   const handleKeyDown = (i, e) => {
//     if (e.key === 'Backspace' && !digits[i] && i > 0) {
//       refs.current[i - 1]?.focus();
//     }
//   };

//   const handlePaste = (e) => {
//     e.preventDefault();

//     const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);

//     if (!pasted) {
//       return;
//     }

//     const next = ['', '', '', '', '', ''];

//     pasted.split('').forEach((value, index) => {
//       next[index] = value;
//     });

//     setDigits(next);

//     const nextEmptyIndex = next.findIndex((value) => !value);

//     refs.current[nextEmptyIndex === -1 ? 5 : nextEmptyIndex]?.focus();
//   };

//   const isOtpComplete = digits.join('').length === 6;

//   const handleVerify = async () => {
//     const otpValue = digits.join('');

//     if (!/^\d{6}$/.test(otpValue)) {
//       setError('Please enter a valid 6 digit OTP');
//       return;
//     }

//     setError('');

//     try {
//       await onVerify(otpValue);
//     } catch (error) {
//       setError(error?.message || 'Error verifying OTP. Please try again.');
//     }
//   };

//   const handleResend = async () => {
//     setError('');

//     try {
//       await onResend();

//       setDigits(['', '', '', '', '', '']);

//       refs.current[0]?.focus();
//     } catch (error) {
//       setError(error?.message || 'Unable to resend OTP. Please try again.');
//     }
//   };

//   return (
//     <Card className="abdm-card">
//       <h2 className="abdm-title">{title || 'Enter OTP'}</h2>

//       <div className="abdm-otp-row">
//         {digits.map((d, i) => (
//           <Input
//             key={i}
//             ref={(el) => {
//               refs.current[i] = el?.input;
//             }}
//             value={d}
//             onChange={(e) => handleChange(i, e.target.value)}
//             onKeyDown={(e) => handleKeyDown(i, e)}
//             onPaste={handlePaste}
//             maxLength={1}
//             className="abdm-otp-box"
//             disabled={loading}
//           />
//         ))}
//       </div>

//       {error && (
//         <p className="abdm-hint" style={{ color: '#e24b4a', textAlign: 'center' }}>
//           {error}
//         </p>
//       )}

//       <p className="abdm-hint" style={{ textAlign: 'center' }}>
//         {otpMessage || 'OTP has been sent to the mobile number linked with your Aadhaar.'}
//       </p>

//       <p className="abdm-hint" style={{ textAlign: 'center' }}>
//         {timer > 0 ? (
//           <span className="abdm-resend-timer">
//             Resend in 00:{timer.toString().padStart(2, '0')}
//           </span>
//         ) : (
//           <Button type="link" onClick={handleResend} disabled={loading}>
//             Resend OTP
//           </Button>
//         )}
//       </p>

//       <p className="abdm-hint" style={{ textAlign: 'center' }}>
//         ⓘ OTP will be received on the phone number linked with your Aadhaar.
//       </p>

//       <div className="abdm-button-row">
//         <Button onClick={onBack} icon={<LeftOutlined />} disabled={loading}>
//           Back
//         </Button>

//         <Button
//           type="primary"
//           onClick={handleVerify}
//           loading={loading}
//           disabled={loading || !isOtpComplete}
//         >
//           {loading ? 'Verifying...' : 'Verify OTP'}
//         </Button>
//       </div>
//     </Card>
//   );
// }

// function SuccessStep({ title, idLabel, nextLabel, onNext }) {
//   return (
//     <Card className="abdm-card">
//       <Result
//         status="success"
//         title={title}
//         subTitle={idLabel}
//         extra={[
//           <Button type="primary" key="next" onClick={onNext} block>
//             {nextLabel}
//           </Button>,
//         ]}
//       />
//     </Card>
//   );
// }

// function FacilityStep({ onSubmit, onCancel }) {
//   const [selected, setSelected] = useState(FACILITIES[0].id);
//   const [form] = Form.useForm();

//   const handleExistingSubmit = () => {
//     onSubmit();
//   };

//   const handleNewSubmit = () => {
//     onSubmit();
//   };

//   return (
//     <Card className="abdm-card">
//       <h2 className="abdm-title" style={{ textAlign: 'left' }}>
//         Verify your Clinic Details
//       </h2>

//       <Tabs defaultActiveKey="existing">
//         <TabPane tab="Your Facilities" key="existing">
//           <div className="abdm-facility-header">
//             <span>Select Your Facility</span>

//             <span className="abdm-hint">1 Facility fetched from NHPR Repository</span>
//           </div>

//           <Radio.Group
//             value={selected}
//             onChange={(e) => setSelected(e.target.value)}
//             style={{ width: '100%' }}
//           >
//             <Space direction="vertical" style={{ width: '100%' }}>
//               {FACILITIES.map((f) => (
//                 <Radio key={f.id} value={f.id} className="abdm-facility-radio">
//                   <div>
//                     <div className="abdm-facility-name">{f.name}</div>

//                     <div className="abdm-hint">
//                       {f.regId}, {f.place}
//                     </div>
//                   </div>
//                 </Radio>
//               ))}
//             </Space>
//           </Radio.Group>

//           <Space style={{ width: '100%', marginTop: 24 }}>
//             <Button onClick={onCancel}>Cancel</Button>

//             <Button type="primary" onClick={handleExistingSubmit} block>
//               Submit
//             </Button>
//           </Space>
//         </TabPane>

//         <TabPane tab="Create New" key="new">
//           <Form form={form} layout="vertical" onFinish={handleNewSubmit}>
//             <Form.Item
//               name="name"
//               label="Clinic Name"
//               rules={[{ required: true, message: 'Enter clinic name' }]}
//             >
//               <Input placeholder="Krishna Clinic" />
//             </Form.Item>

//             <Form.Item
//               name="pin"
//               label="Pin code"
//               rules={[
//                 { required: true, message: 'Enter pin code' },
//                 { pattern: /^\d{6}$/, message: 'Enter a valid 6 digit pin code' },
//               ]}
//             >
//               <Input placeholder="656544" maxLength={6} />
//             </Form.Item>

//             <Form.Item name="address" label="Clinic Address">
//               <Input placeholder="Regent gateway road number 2, Dhule Maharashtra" />
//             </Form.Item>

//             <Button type="primary" htmlType="submit" block>
//               Submit
//             </Button>
//           </Form>
//         </TabPane>
//       </Tabs>
//     </Card>
//   );
// }

// export default function AbdmRegistrationFlow({
//   onComplete,
//   onBackToGetStarted,
//   initialScreen,
//   initialAadhaar,
//   initialTxnId,
//   initialOtpMessage,
// }) {
//   // screen values now: 'aadhaar' -> 'otp' -> 'mobileNumber' -> 'mobileOtp'
//   // -> 'hprSuccess' -> 'facility' -> 'hfrSuccess' -> 'complete'
//   const [screen, setScreen] = useState(initialScreen || 'aadhaar');

//   const [aadhaar, setAadhaar] = useState(initialAadhaar || '');
//   const [txnId, setTxnId] = useState(initialTxnId || null);
//   const [otpMessage, setOtpMessage] = useState(initialOtpMessage || '');

//   // NEW: mobile number verification state
//   const [mobileNumber, setMobileNumber] = useState('');
//   const [mobileTxnId, setMobileTxnId] = useState(null);
//   const [mobileOtpMessage, setMobileOtpMessage] = useState('');
//   const [mobileTimer, setMobileTimer] = useState(90);

//   const [loading, setLoading] = useState(false);
//   const [timer, setTimer] = useState(90);
//   const [hfrId] = useState('IN2910113957');
//   const [hprId, setHprId] = useState('');

//   // Aadhaar OTP resend timer
//   useEffect(() => {
//     if (screen !== 'otp' || timer <= 0) {
//       return;
//     }

//     const interval = setTimeout(() => {
//       setTimer((previous) => previous - 1);
//     }, 1000);

//     return () => clearTimeout(interval);
//   }, [screen, timer]);

//   // NEW: Mobile OTP resend timer
//   useEffect(() => {
//     if (screen !== 'mobileOtp' || mobileTimer <= 0) {
//       return;
//     }

//     const interval = setTimeout(() => {
//       setMobileTimer((previous) => previous - 1);
//     }, 1000);

//     return () => clearTimeout(interval);
//   }, [screen, mobileTimer]);

//   const handleAadhaarContinue = async (aadhaarNumber) => {
//     setLoading(true);

//     try {
//       const response = await axios.post(
//         'apiV1/abdm/verification/aadhaar-otp-generation/',
//         { loginId: aadhaarNumber }
//       );

//       const responseData = response.data || {};

//       if (!responseData.txnId) {
//         throw new Error('Unable to generate OTP. Please try again.');
//       }

//       setAadhaar(aadhaarNumber);
//       setTxnId(responseData.txnId);
//       setOtpMessage(
//         responseData.message ||
//           'OTP has been sent to the mobile number linked with your Aadhaar.'
//       );
//       setTimer(90);
//       setScreen('otp');
//     } catch (error) {
//       const backendData = error.response?.data;
//       const backendMessage =
//         typeof backendData?.message === 'string' ? backendData.message : '';
//       const loginIdError =
//         typeof backendData?.loginId === 'string' ? backendData.loginId : '';
//       const combinedError = `${backendMessage} ${loginIdError}`.toLowerCase();

//       if (
//         combinedError.includes('invalid') ||
//         combinedError.includes('loginid') ||
//         combinedError.includes('aadhaar')
//       ) {
//         throw new Error('Invalid Aadhaar number');
//       }

//       throw new Error(backendMessage || 'Unable to send OTP. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleAadhaarVerify = async (otpValue) => {
//     if (!txnId) {
//       throw new Error('Transaction ID is missing. Please request OTP again.');
//     }

//     setLoading(true);

//     try {
//       const response = await axios.post(
//         'apiV1/abdm/verification/aadhaar-otp-verify/',
//         { txnId: txnId, otp: otpValue }
//       );

//       const responseData = response.data || {};
//       const abhaToken = responseData.abhaToken || responseData.token;

//       if (abhaToken) {
//         localStorage.setItem('token', abhaToken);
//       }

//       const aadhaarVerified =
//         responseData.authResult === 'success' ||
//         responseData.success === true ||
//         responseData.status === 'success';

//       if (aadhaarVerified) {
//         // CHANGED: after Aadhaar OTP is verified, go collect the mobile
//         // number (Image 2) instead of jumping straight to HPR success.
//         setScreen('mobileNumber');
//         return;
//       }

//       throw new Error(responseData.message || 'OTP verification failed. Please try again.');
//     } catch (error) {
//       const backendData = error.response?.data;
//       const backendMessage =
//         typeof backendData?.message === 'string' ? backendData.message : '';
//       const backendError =
//         typeof backendData?.error === 'string' ? backendData.error : '';
//       const errorText = `${backendMessage} ${backendError}`.toLowerCase();

//       if (
//         errorText.includes('invalid otp') ||
//         errorText.includes('otp invalid') ||
//         errorText.includes('incorrect otp') ||
//         errorText.includes('wrong otp')
//       ) {
//         throw new Error(
//           'Invalid OTP. Please enter the OTP received on your Aadhaar-linked mobile number.'
//         );
//       }

//       throw new Error(
//         backendMessage || backendError || error.message || 'Error verifying OTP. Please try again.'
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleResendOtp = async () => {
//     if (!aadhaar) {
//       throw new Error('Aadhaar number is missing. Please go back and try again.');
//     }

//     setLoading(true);

//     try {
//       const response = await axios.post(
//         'apiV1/abdm/verification/aadhaar-otp-generation/',
//         { loginId: aadhaar }
//       );

//       const responseData = response.data || {};

//       if (!responseData.txnId) {
//         throw new Error('Unable to resend OTP. Please try again.');
//       }

//       setTxnId(responseData.txnId);
//       setOtpMessage(
//         responseData.message ||
//           'OTP has been resent to the mobile number linked with your Aadhaar.'
//       );
//       setTimer(90);
//     } catch (error) {
//       const backendData = error.response?.data;
//       const backendMessage =
//         typeof backendData?.message === 'string' ? backendData.message : '';

//       throw new Error(backendMessage || 'Unable to resend OTP. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // NEW: Mobile number -> generate OTP (Image 2 "Continue" button)
//   const handleMobileContinue = async (mobile) => {
//     setLoading(true);

//     try {
//       const response = await axios.post(
//         'apiV1/abdm/verification/mobile-otp-generation/',
//         { loginId: mobile }
//       );

//       const responseData = response.data || {};

//       if (!responseData.txnId) {
//         throw new Error('Unable to generate OTP. Please try again.');
//       }

//       setMobileNumber(mobile);
//       setMobileTxnId(responseData.txnId);
//       setMobileOtpMessage(
//         responseData.message ||
//           'OTP has been sent to your mobile number.'
//       );
//       setMobileTimer(90);
//       setScreen('mobileOtp');
//     } catch (error) {
//       const backendData = error.response?.data;
//       const backendMessage =
//         typeof backendData?.message === 'string' ? backendData.message : '';
//       const loginIdError =
//         typeof backendData?.loginId === 'string' ? backendData.loginId : '';
//       const combinedError = `${backendMessage} ${loginIdError}`.toLowerCase();

//       if (combinedError.includes('invalid') || combinedError.includes('loginid')) {
//         throw new Error('Invalid mobile number');
//       }

//       throw new Error(backendMessage || 'Unable to send OTP. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // NEW: Verify mobile OTP -> proceed to HPR success (Image 3)
//   const handleMobileVerify = async (otpValue) => {
//     if (!mobileTxnId) {
//       throw new Error('Transaction ID is missing. Please request OTP again.');
//     }

//     setLoading(true);

//     try {
//       const response = await axios.post(
//         'apiV1/abdm/verification/mobile-otp-verify/',
//         { txnId: mobileTxnId, otp: otpValue }
//       );

//       const responseData = response.data || {};
//       const abhaToken = responseData.abhaToken || responseData.token;

//       if (abhaToken) {
//         localStorage.setItem('token', abhaToken);
//       }

//       const mobileVerified =
//         responseData.authResult === 'success' ||
//         responseData.success === true ||
//         responseData.status === 'success';

//       if (mobileVerified) {
//         if (responseData.hpid) {
//           setHprId(responseData.hpid);
//           localStorage.setItem('abdm_hpr_id', responseData.hpid);
//         }

//         setScreen('hprSuccess');
//         return;
//       }

//       throw new Error(responseData.message || 'OTP verification failed. Please try again.');
//     } catch (error) {
//       const backendData = error.response?.data;
//       const backendMessage =
//         typeof backendData?.message === 'string' ? backendData.message : '';
//       const backendError =
//         typeof backendData?.error === 'string' ? backendData.error : '';
//       const errorText = `${backendMessage} ${backendError}`.toLowerCase();

//       if (
//         errorText.includes('invalid otp') ||
//         errorText.includes('otp invalid') ||
//         errorText.includes('incorrect otp') ||
//         errorText.includes('wrong otp')
//       ) {
//         throw new Error('Invalid OTP. Please enter the OTP received on your mobile number.');
//       }

//       throw new Error(
//         backendMessage || backendError || error.message || 'Error verifying OTP. Please try again.'
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   // NEW: Resend mobile OTP
//   const handleMobileResendOtp = async () => {
//     if (!mobileNumber) {
//       throw new Error('Mobile number is missing. Please go back and try again.');
//     }

//     setLoading(true);

//     try {
//       const response = await axios.post(
//         'apiV1/abdm/verification/mobile-otp-generation/',
//         { loginId: mobileNumber }
//       );

//       const responseData = response.data || {};

//       if (!responseData.txnId) {
//         throw new Error('Unable to resend OTP. Please try again.');
//       }

//       setMobileTxnId(responseData.txnId);
//       setMobileOtpMessage(
//         responseData.message || 'OTP has been resent to your mobile number.'
//       );
//       setMobileTimer(90);
//     } catch (error) {
//       const backendData = error.response?.data;
//       const backendMessage =
//         typeof backendData?.message === 'string' ? backendData.message : '';

//       throw new Error(backendMessage || 'Unable to resend OTP. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const activeIndex =
//     screen === 'aadhaar' ||
//     screen === 'otp' ||
//     screen === 'mobileNumber' ||
//     screen === 'mobileOtp' ||
//     screen === 'hprSuccess'
//       ? 0
//       : screen === 'facility' || screen === 'hfrSuccess'
//       ? 1
//       : 2;

//   return (
//     <div className="abdm-wrapper abdm-wrapper-in-modal">
//       <div className="abdm-header-banner">
//         <h1 className="abdm-heading">Register Now in 3 Easy Steps!</h1>

//         <Steps
//           current={activeIndex}
//           className="abdm-steps"
//           items={[
//             {
//               title: 'HPR Verification',
//               description: 'Health Create Professional Registry',
//             },
//             {
//               title: 'HFR Verification',
//               description: 'Healthcare Facility Registry',
//             },
//             {
//               title: 'Onboarding Completed',
//               description: 'All Done!',
//             },
//           ]}
//         />
//       </div>

//       {screen === 'aadhaar' && (
//         <AadhaarStep
//           onContinue={handleAadhaarContinue}
//           loading={loading}
//           initialAadhaar={aadhaar}
//           autoStart={/^\d{12}$/.test(aadhaar)}
//         />
//       )}

//       {screen === 'otp' && (
//         <OtpStep
//           title="Enter OTP"
//           onBack={() => {
//             if (!loading) {
//               onBackToGetStarted?.();
//             }
//           }}
//           onVerify={handleAadhaarVerify}
//           onResend={handleResendOtp}
//           loading={loading}
//           timer={timer}
//           otpMessage={otpMessage}
//         />
//       )}

//       {/* NEW: Image 2 — mobile number entry, between Aadhaar OTP verify and HPR success */}
//       {screen === 'mobileNumber' && (
//         <MobileNumberStep
//           onContinue={handleMobileContinue}
//           onBack={() => {
//             if (!loading) {
//               onBackToGetStarted?.();
//             }
//           }}
//           loading={loading}
//         />
//       )}

//       {/* NEW: OTP screen for the mobile number just entered */}
//       {screen === 'mobileOtp' && (
//         <OtpStep
//           title="Enter OTP"
//           onBack={() => {
//             if (!loading) {
//               onBackToGetStarted?.();
//             }
//           }}
//           onVerify={handleMobileVerify}
//           onResend={handleMobileResendOtp}
//           loading={loading}
//           timer={mobileTimer}
//           otpMessage={mobileOtpMessage}
//         />
//       )}

//       {screen === 'hprSuccess' && (
//         <SuccessStep
//           title="Your HPR ID was Created Successfully"
//           idLabel={hprId || 'rakesh11@hpr.abdm'}
//           nextLabel="Next"
//           onNext={() => setScreen('facility')}
//         />
//       )}

//       {screen === 'facility' && (
//         <FacilityStep
//           onCancel={() => setScreen('hprSuccess')}
//           onSubmit={() => setScreen('hfrSuccess')}
//         />
//       )}

//       {screen === 'hfrSuccess' && (
//         <SuccessStep
//           title="Your HFR ID was Created Successfully"
//           idLabel={hfrId}
//           nextLabel="Continue"
//           onNext={() => setScreen('complete')}
//         />
//       )}

//       {screen === 'complete' && (
//         <Card className="abdm-card">
//           <Result
//             status="success"
//             title="Onboarding completed"
//             subTitle="Your clinic is now registered with ABDM. You can start using ABHA features."
//             extra={[
//               <Button
//                 type="primary"
//                 key="done"
//                 onClick={() => onComplete?.(hfrId)}
//                 block
//               >
//                 Go to Dashboard
//               </Button>,
//             ]}
//           />
//         </Card>
//       )}
//     </div>
//   );
// }









// import React, { useState, useRef, useEffect } from 'react';
// import {
//   Steps,
//   Card,
//   Form,
//   Input,
//   Button,
//   Radio,
//   Tabs,
//   Result,
//   Space,
//   message,
// } from 'antd';
// import { LeftOutlined } from '@ant-design/icons';
// import axios from 'axios';
// import './index.css';

// const { TabPane } = Tabs;

// const FACILITIES = [
//   {
//     id: 'f1',
//     name: 'RakeshNandre',
//     regId: 'IN2910113957',
//     place: 'Dhule, Maharashtra',
//   },
//   {
//     id: 'f2',
//     name: 'RakeshNandre',
//     regId: 'IN2910113957',
//     place: 'Dhule, Maharashtra',
//   },
// ];

// function extractApiErrorMessage(error, fallback) {
//   const data = error?.response?.data;

//   if (!data) {
//     return error?.message || fallback;
//   }

//   if (data.success === undefined && data.status === undefined) {
//     const firstField = Object.keys(data)[0];
//     const fieldErrors = firstField ? data[firstField] : null;

//     if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {
//       return fieldErrors[0];
//     }
//   }

//   return data.message || fallback;
// }

// function getStatusErrorMessage(data, fallback) {
//   if (data?.message) {
//     return data.message;
//   }

//   switch (data?.status) {
//     case 'INVALID_OTP':
//       return 'Invalid OTP. Please enter the correct OTP and try again.';

//     case 'OTP_EXPIRED':
//       return 'OTP has expired. Please start the registration again.';

//     case 'TRANSACTION_EXPIRED':
//       return 'Your registration session has expired. Please start again.';

//     case 'INVALID_TRANSACTION':
//       return 'Invalid transaction. Please start the registration again.';

//     case 'MOBILE_NOT_LINKED':
//       return 'The entered mobile number is not linked with your Aadhaar.';

//     case 'MOBILE_MISMATCH':
//       return 'This session has already verified a different mobile number.';

//     case 'IDENTITY_NOT_VERIFIED':
//       return 'Please complete Aadhaar verification first.';

//     case 'MOBILE_NOT_VERIFIED':
//       return 'Please complete mobile verification first.';

//     case 'ABDM_TIMEOUT':
//       return 'ABDM did not respond in time. Please try again.';

//     case 'ABDM_VALIDATION_FAILED':
//       return 'ABDM could not validate the request. Please try again.';

//     case 'ABDM_UNAVAILABLE':
//       return 'ABDM is temporarily unavailable. Please try again.';

//     case 'SERVER_ERROR':
//       return 'Something went wrong on the server. Please try again.';

//     default:
//       return fallback;
//   }
// }

// function splitAadhaarIntoGroups(value) {
//   const digits = (value || '')
//     .replace(/\D/g, '')
//     .slice(0, 12);

//   return [
//     digits.slice(0, 4),
//     digits.slice(4, 8),
//     digits.slice(8, 12),
//   ];
// }

// function AadhaarStep({
//   onContinue,
//   loading,
//   initialAadhaar,
//   autoStart,
// }) {
//   const [groups, setGroups] = useState(
//     splitAadhaarIntoGroups(initialAadhaar)
//   );

//   const refs = useRef([]);
//   const [error, setError] = useState('');
//   const autoStartedRef = useRef(false);

//   const fullAadhaar = groups.join('');
//   const isComplete = /^\d{12}$/.test(fullAadhaar);

//   const handleChange = (i, val) => {
//     const v = val
//       .replace(/\D/g, '')
//       .slice(0, 4);

//     const next = [...groups];
//     next[i] = v;

//     setGroups(next);
//     setError('');

//     if (v.length === 4 && i < 2) {
//       refs.current[i + 1]?.focus();
//     }
//   };

//   const handleKeyDown = (i, e) => {
//     if (
//       e.key === 'Backspace' &&
//       !groups[i] &&
//       i > 0
//     ) {
//       refs.current[i - 1]?.focus();
//     }
//   };

//   const handleContinue = async () => {
//     if (loading) {
//       return;
//     }

//     if (!isComplete) {
//       setError(
//         'Please enter a valid 12 digit Aadhaar number'
//       );
//       return;
//     }

//     setError('');

//     try {
//       await onContinue(fullAadhaar);
//     } catch (error) {
//       setError(
//         error?.message ||
//           'Unable to send OTP. Please try again.'
//       );
//     }
//   };

//   useEffect(() => {
//     if (
//       autoStart &&
//       !autoStartedRef.current &&
//       isComplete
//     ) {
//       autoStartedRef.current = true;
//       handleContinue();
//     }
//   }, [autoStart, isComplete]);

//   return (
//     <Card className="abdm-card">
//       <h2 className="abdm-title">
//         Verify Yourself Via Aadhar
//       </h2>

//       <div className="abdm-otp-row">
//         {groups.map((g, i) => (
//           <Input
//             key={i}
//             ref={(el) => {
//               refs.current[i] = el?.input;
//             }}
//             value={g}
//             onChange={(e) =>
//               handleChange(
//                 i,
//                 e.target.value
//               )
//             }
//             onKeyDown={(e) =>
//               handleKeyDown(i, e)
//             }
//             maxLength={4}
//             className="abdm-otp-box abdm-aadhaar-box"
//             disabled={loading || autoStart}
//           />
//         ))}
//       </div>

//       {error && (
//         <p
//           className="abdm-hint"
//           style={{
//             color: '#e24b4a',
//             textAlign: 'center',
//           }}
//         >
//           {error}
//         </p>
//       )}

//       <Button
//         type="primary"
//         onClick={handleContinue}
//         block
//         loading={loading}
//         disabled={!isComplete}
//         className={
//           loading
//             ? 'abdm-continue-btn-loading'
//             : ''
//         }
//         style={
//           loading
//             ? {
//                 backgroundColor: '#1668dc',
//                 borderColor: '#1668dc',
//                 color: '#ffffff',
//               }
//             : undefined
//         }
//       >
//         {loading ? '' : 'Continue'}
//       </Button>
//     </Card>
//   );
// }

// function MobileNumberStep({
//   onContinue,
//   onBack,
//   loading,
//   maskedAadhaarMobile,
// }) {
//   const [mobile, setMobile] = useState('');
//   const [error, setError] = useState('');

//   const isComplete = /^\d{10}$/.test(mobile);

//   const handleChange = (e) => {
//     const v = e.target.value
//       .replace(/\D/g, '')
//       .slice(0, 10);

//     setMobile(v);
//     setError('');
//   };

//   const handleContinue = async () => {
//     if (loading) {
//       return;
//     }

//     if (!isComplete) {
//       setError(
//         'Please enter a valid 10 digit mobile number'
//       );
//       return;
//     }

//     setError('');

//     try {
//       await onContinue(mobile);
//     } catch (error) {
//       setError(
//         error?.message ||
//           'Unable to send OTP. Please try again.'
//       );
//     }
//   };

//   return (
//     <Card className="abdm-card">
//       <h2 className="abdm-title">
//         Enter your aadhar registered mobile number
//       </h2>

//       <div className="abdm-mobile-input-row">
//         <div className="abdm-mobile-prefix">
//           +91
//         </div>

//         <Input
//           className="abdm-mobile-input"
//           value={mobile}
//           onChange={handleChange}
//           maxLength={10}
//           placeholder="Enter 10 digit mobile"
//           disabled={loading}
//         />
//       </div>

//       <p
//         className="abdm-hint"
//         style={{ textAlign: 'center' }}
//       >
//         ⓘ Use the phone number linked with your
//         Aadhaar
//         {maskedAadhaarMobile
//           ? ` ${maskedAadhaarMobile}`
//           : ''}
//       </p>

//       {error && (
//         <p
//           className="abdm-hint"
//           style={{
//             color: '#e24b4a',
//             textAlign: 'center',
//           }}
//         >
//           {error}
//         </p>
//       )}

//       <div className="abdm-button-row">
//         <Button
//           onClick={onBack}
//           icon={<LeftOutlined />}
//           disabled={loading}
//         >
//           Back
//         </Button>

//         <Button
//           type="primary"
//           onClick={handleContinue}
//           loading={loading}
//           disabled={
//             loading || !isComplete
//           }
//         >
//           Continue
//         </Button>
//       </div>
//     </Card>
//   );
// }

// function OtpStep({
//   onVerify,
//   onBack,
//   onResend,
//   loading,
//   timer,
//   otpMessage,
//   title,
//   linkedMobile,
// }) {
//   const [digits, setDigits] = useState([
//     '',
//     '',
//     '',
//     '',
//     '',
//     '',
//   ]);

//   const [error, setError] = useState('');
//   const refs = useRef([]);

//   const handleChange = (i, val) => {
//     const v = val
//       .replace(/\D/g, '')
//       .slice(-1);

//     const next = [...digits];
//     next[i] = v;

//     setDigits(next);
//     setError('');

//     if (v && i < 5) {
//       refs.current[i + 1]?.focus();
//     }
//   };

//   const handleKeyDown = (i, e) => {
//     if (
//       e.key === 'Backspace' &&
//       !digits[i] &&
//       i > 0
//     ) {
//       refs.current[i - 1]?.focus();
//     }
//   };

//   const handlePaste = (e) => {
//     e.preventDefault();

//     const pasted = e.clipboardData
//       .getData('text')
//       .replace(/\D/g, '')
//       .slice(0, 6);

//     if (!pasted) {
//       return;
//     }

//     const next = [
//       '',
//       '',
//       '',
//       '',
//       '',
//       '',
//     ];

//     pasted
//       .split('')
//       .forEach((value, index) => {
//         next[index] = value;
//       });

//     setDigits(next);

//     const nextEmptyIndex =
//       next.findIndex(
//         (value) => !value
//       );

//     refs.current[
//       nextEmptyIndex === -1
//         ? 5
//         : nextEmptyIndex
//     ]?.focus();
//   };

//   const isOtpComplete =
//     digits.join('').length === 6;

//   const handleVerify = async () => {
//     const otpValue = digits.join('');

//     if (!/^\d{6}$/.test(otpValue)) {
//       setError(
//         'Please enter a valid 6 digit OTP'
//       );
//       return;
//     }

//     setError('');

//     try {
//       await onVerify(otpValue);
//     } catch (error) {
//       setError(
//         error?.message ||
//           'Error verifying OTP. Please try again.'
//       );
//     }
//   };

//   const handleResend = async () => {
//     setError('');

//     try {
//       await onResend();

//       setDigits([
//         '',
//         '',
//         '',
//         '',
//         '',
//         '',
//       ]);

//       refs.current[0]?.focus();
//     } catch (error) {
//       setError(
//         error?.message ||
//           'Unable to resend OTP. Please try again.'
//       );
//     }
//   };

//   return (
//     <Card className="abdm-card">
//       <h2 className="abdm-title">
//         {title || 'Enter OTP'}
//       </h2>

//       <div className="abdm-otp-row">
//         {digits.map((d, i) => (
//           <Input
//             key={i}
//             ref={(el) => {
//               refs.current[i] =
//                 el?.input;
//             }}
//             value={d}
//             onChange={(e) =>
//               handleChange(
//                 i,
//                 e.target.value
//               )
//             }
//             onKeyDown={(e) =>
//               handleKeyDown(i, e)
//             }
//             onPaste={handlePaste}
//             maxLength={1}
//             className="abdm-otp-box"
//             disabled={loading}
//           />
//         ))}
//       </div>

//       {error && (
//         <p
//           className="abdm-hint"
//           style={{
//             color: '#e24b4a',
//             textAlign: 'center',
//           }}
//         >
//           {error}
//         </p>
//       )}

//       <p
//         className="abdm-hint"
//         style={{ textAlign: 'center' }}
//       >
//         {otpMessage ||
//           'OTP has been sent to the mobile number linked with your Aadhaar.'}
//       </p>

//       <p
//         className="abdm-hint"
//         style={{ textAlign: 'center' }}
//       >
//         {timer > 0 ? (
//           <span className="abdm-resend-timer">
//             Resend in 00:
//             {timer
//               .toString()
//               .padStart(2, '0')}
//           </span>
//         ) : (
//           <Button
//             type="link"
//             onClick={handleResend}
//             disabled={loading}
//           >
//             Resend OTP
//           </Button>
//         )}
//       </p>

//       <p
//         className="abdm-hint"
//         style={{ textAlign: 'center' }}
//       >
//         ⓘ OTP will be received on the phone
//         number
//         {linkedMobile
//           ? ` - ${linkedMobile}`
//           : ''}
//       </p>

//       <div className="abdm-button-row">
//         <Button
//           onClick={onBack}
//           icon={<LeftOutlined />}
//           disabled={loading}
//         >
//           Back
//         </Button>

//         <Button
//           type="primary"
//           onClick={handleVerify}
//           loading={loading}
//           disabled={
//             loading || !isOtpComplete
//           }
//         >
//           {loading
//             ? 'Verifying...'
//             : 'Verify OTP'}
//         </Button>
//       </div>
//     </Card>
//   );
// }

// function ProfessionalDetailsStep({
//   onSubmit,
//   onBack,
//   loading,
// }) {
//   const [form] = Form.useForm();
//   const [error, setError] = useState('');
//   const [photoBase64, setPhotoBase64] =
//     useState('');

//   const handlePhotoChange = (e) => {
//     const file = e.target.files?.[0];

//     if (!file) {
//       setPhotoBase64('');
//       return;
//     }

//     const reader = new FileReader();

//     reader.onload = () => {
//       const result = reader.result || '';

//       const base64 =
//         typeof result === 'string'
//           ? result.split(',')[1] || ''
//           : '';

//       setPhotoBase64(base64);
//     };

//     reader.readAsDataURL(file);
//   };

//   const handleFinish = async (values) => {
//     setError('');

//     try {
//       await onSubmit({
//         firstName:
//           values.firstName?.trim(),

//         middleName:
//           values.middleName?.trim() || '',

//         lastName:
//           values.lastName?.trim(),

//         password: values.password,

//         email:
//           values.email?.trim() || '',

//         stateCode:
//           String(values.stateCode).trim(),

//         districtCode:
//           String(values.districtCode).trim(),

//         pincode:
//           String(values.pincode).trim(),

//         hpCategoryCode:
//           Number(values.hpCategoryCode),

//         hpSubCategoryCode:
//           Number(values.hpSubCategoryCode),

//         hprId:
//           values.hprId?.trim() || '',

//         profilePhoto:
//           photoBase64,
//       });
//     } catch (error) {
//       setError(
//         error?.message ||
//           'Unable to create HPR ID. Please try again.'
//       );
//     }
//   };

//   return (
//     <Card className="abdm-card">
//       <h2
//         className="abdm-title"
//         style={{ textAlign: 'left' }}
//       >
//         Professional Details
//       </h2>

//       <p
//         className="abdm-hint"
//         style={{ marginBottom: 16 }}
//       >
//         ABDM needs a few more details to create your HPR ID.
//       </p>

//       <Form
//         form={form}
//         layout="vertical"
//         onFinish={handleFinish}
//         requiredMark={false}
//       >
//         <Form.Item
//           name="firstName"
//           label="First Name"
//           rules={[
//             {
//               required: true,
//               message: 'Enter first name',
//             },
//           ]}
//         >
//           <Input
//             placeholder="Ayushman"
//             disabled={loading}
//           />
//         </Form.Item>

//         <Form.Item
//           name="middleName"
//           label="Middle Name"
//         >
//           <Input
//             placeholder="(optional)"
//             disabled={loading}
//           />
//         </Form.Item>

//         <Form.Item
//           name="lastName"
//           label="Last Name"
//           rules={[
//             {
//               required: true,
//               message: 'Enter last name',
//             },
//           ]}
//         >
//           <Input
//             placeholder="Mission"
//             disabled={loading}
//           />
//         </Form.Item>

//         <Form.Item
//           name="password"
//           label="Password"
//           rules={[
//             {
//               required: true,
//               message:
//                 'Please enter a password',
//             },
//             {
//               pattern:
//                 /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/,
//               message:
//                 'Min 8 characters with 1 uppercase, 1 lowercase, 1 digit & 1 special character',
//             },
//           ]}
//         >
//           <Input.Password
//             placeholder="Create a password"
//             disabled={loading}
//           />
//         </Form.Item>

//         <Form.Item
//           name="email"
//           label="Email"
//           rules={[
//             {
//               type: 'email',
//               message:
//                 'Enter a valid email',
//             },
//           ]}
//         >
//           <Input
//             placeholder="user@example.com"
//             disabled={loading}
//           />
//         </Form.Item>

//         <Form.Item
//           name="stateCode"
//           label="State Code (LGD)"
//           rules={[
//             {
//               required: true,
//               message:
//                 'Enter state code',
//             },
//           ]}
//         >
//           <Input
//             placeholder="7"
//             disabled={loading}
//           />
//         </Form.Item>

//         <Form.Item
//           name="districtCode"
//           label="District Code (LGD)"
//           rules={[
//             {
//               required: true,
//               message:
//                 'Enter district code',
//             },
//           ]}
//         >
//           <Input
//             placeholder="71"
//             disabled={loading}
//           />
//         </Form.Item>

//         <Form.Item
//           name="pincode"
//           label="Pincode"
//           rules={[
//             {
//               required: true,
//               message:
//                 'Enter pincode',
//             },
//             {
//               pattern: /^\d{6}$/,
//               message:
//                 'Enter a valid 6 digit pincode',
//             },
//           ]}
//         >
//           <Input
//             placeholder="110001"
//             maxLength={6}
//             disabled={loading}
//           />
//         </Form.Item>

//         <Form.Item
//           name="hpCategoryCode"
//           label="Professional Category Code"
//           rules={[
//             {
//               required: true,
//               message:
//                 'Enter category code',
//             },
//           ]}
//         >
//           <Input
//             placeholder="1"
//             disabled={loading}
//           />
//         </Form.Item>

//         <Form.Item
//           name="hpSubCategoryCode"
//           label="Professional Sub-Category Code"
//           rules={[
//             {
//               required: true,
//               message:
//                 'Enter sub-category code',
//             },
//           ]}
//         >
//           <Input
//             placeholder="1"
//             disabled={loading}
//           />
//         </Form.Item>

//         <Form.Item
//           name="hprId"
//           label="Preferred HPR ID / Username"
//         >
//           <Input
//             placeholder="(optional - ABDM will suggest one)"
//             disabled={loading}
//           />
//         </Form.Item>

//         <Form.Item label="Profile Photo">
//           <input
//             type="file"
//             accept="image/*"
//             onChange={handlePhotoChange}
//             disabled={loading}
//           />
//         </Form.Item>

//         {error && (
//           <p
//             className="abdm-hint"
//             style={{
//               color: '#e24b4a',
//               textAlign: 'center',
//             }}
//           >
//             {error}
//           </p>
//         )}

//         <div className="abdm-button-row">
//           <Button
//             onClick={onBack}
//             icon={<LeftOutlined />}
//             disabled={loading}
//           >
//             Back
//           </Button>

//           <Button
//             type="primary"
//             htmlType="submit"
//             loading={loading}
//           >
//             {loading
//               ? 'Creating HPR ID...'
//               : 'Create HPR ID'}
//           </Button>
//         </div>
//       </Form>
//     </Card>
//   );
// }

// function SuccessStep({
//   title,
//   idLabel,
//   nextLabel,
//   onNext,
// }) {
//   return (
//     <Card className="abdm-card">
//       <Result
//         status="success"
//         title={title}
//         subTitle={idLabel}
//         extra={[
//           <Button
//             type="primary"
//             key="next"
//             onClick={onNext}
//             block
//           >
//             {nextLabel}
//           </Button>,
//         ]}
//       />
//     </Card>
//   );
// }

// function FacilityStep({
//   onSubmit,
//   onCancel,
// }) {
//   const [selected, setSelected] =
//     useState(FACILITIES[0].id);

//   const [form] = Form.useForm();

//   const handleExistingSubmit = () => {
//     onSubmit();
//   };

//   const handleNewSubmit = () => {
//     onSubmit();
//   };

//   return (
//     <Card className="abdm-card">
//       <h2
//         className="abdm-title"
//         style={{ textAlign: 'left' }}
//       >
//         Verify your Clinic Details
//       </h2>

//       <Tabs defaultActiveKey="existing">
//         <TabPane
//           tab="Your Facilities"
//           key="existing"
//         >
//           <div className="abdm-facility-header">
//             <span>
//               Select Your Facility
//             </span>

//             <span className="abdm-hint">
//               1 Facility fetched from NHPR
//               Repository
//             </span>
//           </div>

//           <Radio.Group
//             value={selected}
//             onChange={(e) =>
//               setSelected(e.target.value)
//             }
//             style={{ width: '100%' }}
//           >
//             <Space
//               direction="vertical"
//               style={{ width: '100%' }}
//             >
//               {FACILITIES.map((f) => (
//                 <Radio
//                   key={f.id}
//                   value={f.id}
//                   className="abdm-facility-radio"
//                 >
//                   <div>
//                     <div className="abdm-facility-name">
//                       {f.name}
//                     </div>

//                     <div className="abdm-hint">
//                       {f.regId},{' '}
//                       {f.place}
//                     </div>
//                   </div>
//                 </Radio>
//               ))}
//             </Space>
//           </Radio.Group>

//           <Space
//             style={{
//               width: '100%',
//               marginTop: 24,
//             }}
//           >
//             <Button onClick={onCancel}>
//               Cancel
//             </Button>

//             <Button
//               type="primary"
//               onClick={
//                 handleExistingSubmit
//               }
//               block
//             >
//               Submit
//             </Button>
//           </Space>
//         </TabPane>

//         <TabPane
//           tab="Create New"
//           key="new"
//         >
//           <Form
//             form={form}
//             layout="vertical"
//             onFinish={handleNewSubmit}
//           >
//             <Form.Item
//               name="name"
//               label="Clinic Name"
//               rules={[
//                 {
//                   required: true,
//                   message:
//                     'Enter clinic name',
//                 },
//               ]}
//             >
//               <Input
//                 placeholder="Krishna Clinic"
//               />
//             </Form.Item>

//             <Form.Item
//               name="pin"
//               label="Pin code"
//               rules={[
//                 {
//                   required: true,
//                   message:
//                     'Enter pin code',
//                 },
//                 {
//                   pattern: /^\d{6}$/,
//                   message:
//                     'Enter a valid 6 digit pin code',
//                 },
//               ]}
//             >
//               <Input
//                 placeholder="656544"
//                 maxLength={6}
//               />
//             </Form.Item>

//             <Form.Item
//               name="address"
//               label="Clinic Address"
//             >
//               <Input
//                 placeholder="Regent gateway road number 2, Dhule Maharashtra"
//               />
//             </Form.Item>

//             <Button
//               type="primary"
//               htmlType="submit"
//               block
//             >
//               Submit
//             </Button>
//           </Form>
//         </TabPane>
//       </Tabs>
//     </Card>
//   );
// }

// export default function AbdmRegistrationFlow({
//   onComplete,
//   onBackToGetStarted,
//   initialScreen,
//   initialAadhaar,
//   initialTxnId,
//   initialOtpMessage,
// }) {
//   const [screen, setScreen] =
//     useState(
//       initialScreen || 'aadhaar'
//     );

//   const [aadhaar, setAadhaar] =
//     useState(
//       initialAadhaar || ''
//     );

//   const [txnId, setTxnId] =
//     useState(
//       initialTxnId || null
//     );

//   const [otpMessage, setOtpMessage] =
//     useState(
//       initialOtpMessage || ''
//     );

//   const [linkedMobile, setLinkedMobile] =
//     useState('');

//   const [isSandbox, setIsSandbox] =
//     useState(false);

//   const [sandboxOtp, setSandboxOtp] =
//     useState('');

//   const [mobileNumber, setMobileNumber] =
//     useState('');

//   const [
//     mobileOtpMessage,
//     setMobileOtpMessage,
//   ] = useState('');

//   const [
//     mobileTimer,
//     setMobileTimer,
//   ] = useState(90);

//   const [loading, setLoading] =
//     useState(false);

//   const [timer, setTimer] =
//     useState(90);

//   const [hprId, setHprId] =
//     useState('');

//   const [hfrId] =
//     useState(
//       'IN2910113957'
//     );

//   useEffect(() => {
//     if (
//       screen !== 'otp' ||
//       timer <= 0
//     ) {
//       return;
//     }

//     const interval =
//       setTimeout(() => {
//         setTimer(
//           (previous) =>
//             previous - 1
//         );
//       }, 1000);

//     return () =>
//       clearTimeout(interval);
//   }, [screen, timer]);

//   useEffect(() => {
//     if (
//       screen !== 'mobileOtp' ||
//       mobileTimer <= 0
//     ) {
//       return;
//     }

//     const interval =
//       setTimeout(() => {
//         setMobileTimer(
//           (previous) =>
//             previous - 1
//         );
//       }, 1000);

//     return () =>
//       clearTimeout(interval);
//   }, [
//     screen,
//     mobileTimer,
//   ]);

//   const handleAadhaarContinue =
//     async (aadhaarNumber) => {
//       setLoading(true);

//       try {
//         const response =
//           await axios.post(
//             'apiV1/abdm/nhpr/identity/initiate/',
//             {
//               mode: 'aadhaar',
//               identityNumber:
//                 aadhaarNumber,
//               consentAccepted:
//                 true,
//             }
//           );

//         const responseData =
//           response?.data || {};

//         if (
//           !(
//             responseData.success === true &&
//             responseData.status ===
//               'OTP_SENT' &&
//             responseData.transactionId
//           )
//         ) {
//           throw new Error(
//             getStatusErrorMessage(
//               responseData,
//               'Unable to generate Aadhaar OTP.'
//             )
//           );
//         }

//         const sandboxMode =
//           responseData.is_sandbox === true &&
//           Boolean(responseData.sandbox_otp);

//         setIsSandbox(sandboxMode);

//         setSandboxOtp(
//           sandboxMode
//             ? String(responseData.sandbox_otp)
//             : ''
//         );

//         setAadhaar(
//           aadhaarNumber
//         );

//         setTxnId(
//           responseData.transactionId
//         );

//         setLinkedMobile(
//           responseData.linkedMobile ||
//             ''
//         );

//         setOtpMessage(
//           responseData.message ||
//             'OTP has been sent to the mobile number linked with your Aadhaar.'
//         );

//         setTimer(90);

//         setScreen('otp');
//       } catch (error) {
//         throw new Error(
//           extractApiErrorMessage(
//             error,
//             'Unable to send Aadhaar OTP.'
//           )
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//   const handleAadhaarVerify =
//     async (otpValue) => {
//       if (!txnId) {
//         throw new Error(
//           'Transaction ID is missing. Please request Aadhaar OTP again.'
//         );
//       }

//       setLoading(true);

//       try {
//         const response =
//           await axios.post(
//             'apiV1/abdm/nhpr/identity/verify-otp/',
//             {
//               transactionId:
//                 txnId,
//               otp: otpValue,
//             }
//           );

//         const responseData =
//           response?.data || {};

//         if (
//           responseData.success !== true ||
//           responseData.status !==
//             'IDENTITY_VERIFIED' ||
//           responseData.verified !== true
//         ) {
//           if (
//             responseData.status ===
//             'ABDM_UNAVAILABLE'
//           ) {
//             throw new Error(
//               isSandbox
//                 ? `Sandbox mode: enter ${
//                     sandboxOtp ||
//                     '888888'
//                   } to continue.`
//                 : 'ABDM is temporarily unavailable. Please try again.'
//             );
//           }

//           if (
//             responseData.status ===
//               'OTP_EXPIRED' ||
//             responseData.status ===
//               'INVALID_TRANSACTION'
//           ) {
//             setScreen('aadhaar');
//           }

//           throw new Error(
//             getStatusErrorMessage(
//               responseData,
//               'Aadhaar OTP verification failed.'
//             )
//           );
//         }

//         setScreen(
//           'mobileNumber'
//         );
//       } catch (error) {
//         throw new Error(
//           extractApiErrorMessage(
//             error,
//             'Error verifying Aadhaar OTP.'
//           )
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//   const handleResendOtp =
//     async () => {
//       if (isSandbox) {
//         setOtpMessage(
//           `Sandbox mode: enter ${
//             sandboxOtp ||
//             '888888'
//           } as the OTP.`
//         );

//         setTimer(0);

//         return;
//       }

//       throw new Error(
//         'Aadhaar OTP resend is not defined by the current backend contract. Please restart the registration to request a new OTP.'
//       );
//     };

//   const createHprId =
//     async (professionalDetails) => {
//       if (!txnId) {
//         throw new Error(
//           'Transaction ID is missing.'
//         );
//       }

//       setLoading(true);

//       try {
//         const response =
//           await axios.post(
//             'apiV1/abdm/nhpr/professionals/',
//             {
//               transactionId:
//                 txnId,
//               ...professionalDetails,
//             }
//           );

//         const responseData =
//           response?.data || {};

//         const okStatus =
//           responseData.status ===
//             'REGISTERED' ||
//           responseData.status ===
//             'HPID_ALREADY_EXISTS';

//         if (
//           responseData.success !== true ||
//           !okStatus ||
//           !responseData.hpid
//         ) {
//           throw new Error(
//             getStatusErrorMessage(
//               responseData,
//               'HPR ID could not be created.'
//             )
//           );
//         }

//         setHprId(
//           responseData.hpid
//         );

//         localStorage.setItem(
//           'abdm_hpr_id',
//           responseData.hpid
//         );

//         setScreen(
//           'hprSuccess'
//         );
//       } catch (error) {
//         const backendData =
//           error?.response?.data;

//         if (
//           backendData?.status ===
//             'SERVER_ERROR' &&
//           backendData?.hprIdNumber
//         ) {
//           throw new Error(
//             `Your HPR ID (${backendData.hprIdNumber}) may already be created, but saving it failed on our end. Please contact support before retrying.`
//           );
//         }

//         if (
//           backendData?.status ===
//           'ABDM_UNAVAILABLE'
//         ) {
//           throw new Error(
//             'ABDM is temporarily unavailable while creating your HPR ID. Please retry the same request.'
//           );
//         }

//         if (
//           backendData?.status ===
//           'MOBILE_NOT_VERIFIED'
//         ) {
//           setScreen('mobileNumber');
//         }

//         throw new Error(
//           extractApiErrorMessage(
//             error,
//             'Unable to create HPR ID.'
//           )
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//   const handleProfessionalDetailsSubmit =
//     async (professionalDetails) => {
//       await createHprId(
//         professionalDetails
//       );
//     };

//   const handleMobileContinue =
//     async (mobile) => {
//       if (!txnId) {
//         throw new Error(
//           'Transaction ID is missing. Please verify Aadhaar first.'
//         );
//       }

//       const cleanMobile =
//         String(mobile || '')
//           .replace(/\D/g, '')
//           .slice(0, 10);

//       if (
//         !/^\d{10}$/.test(
//           cleanMobile
//         )
//       ) {
//         throw new Error(
//           'Please enter a valid 10 digit mobile number.'
//         );
//       }

//       setLoading(true);

//       try {
//         const response =
//           await axios.post(
//             'apiV1/abdm/nhpr/mobile/verify/',
//             {
//               transactionId:
//                 txnId,
//               mobile:
//                 cleanMobile,
//             }
//           );

//         const responseData =
//           response?.data || {};

//         if (
//           responseData.status ===
//             'MOBILE_VERIFIED' &&
//           responseData.success ===
//             true &&
//           responseData.verified ===
//             true
//         ) {
//           setMobileNumber(
//             cleanMobile
//           );

//           setScreen(
//             'professionalDetails'
//           );

//           return;
//         }

//         if (
//           responseData.status ===
//             'MOBILE_OTP_REQUIRED' &&
//           responseData.success ===
//             true &&
//           responseData.otpSent ===
//             true
//         ) {
//           setMobileNumber(
//             cleanMobile
//           );

//           setMobileOtpMessage(
//             responseData.message ||
//               'OTP has been sent to your mobile number.'
//           );

//           setMobileTimer(90);

//           setScreen(
//             'mobileOtp'
//           );

//           return;
//         }

//         if (
//           responseData.status ===
//           'MOBILE_NOT_LINKED'
//         ) {
//           throw new Error(
//             getStatusErrorMessage(
//               responseData,
//               'The entered mobile number is not linked with your Aadhaar.'
//             )
//           );
//         }

//         if (
//           responseData.status ===
//           'MOBILE_MISMATCH'
//         ) {
//           throw new Error(
//             getStatusErrorMessage(
//               responseData,
//               'This session has already verified a different mobile number.'
//             )
//           );
//         }

//         if (
//           responseData.status ===
//           'IDENTITY_NOT_VERIFIED'
//         ) {
//           setScreen('otp');

//           throw new Error(
//             getStatusErrorMessage(
//               responseData,
//               'Please complete Aadhaar verification first.'
//             )
//           );
//         }

//         if (
//           responseData.status ===
//             'TRANSACTION_EXPIRED' ||
//           responseData.status ===
//             'INVALID_TRANSACTION'
//         ) {
//           setScreen('aadhaar');

//           throw new Error(
//             getStatusErrorMessage(
//               responseData,
//               'Your registration session has expired. Please start again.'
//             )
//           );
//         }

//         throw new Error(
//           getStatusErrorMessage(
//             responseData,
//             'Unable to verify mobile number.'
//           )
//         );
//       } catch (error) {
//         throw new Error(
//           extractApiErrorMessage(
//             error,
//             'Unable to send mobile OTP.'
//           )
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//   const handleMobileVerify =
//     async (otpValue) => {
//       if (!txnId) {
//         throw new Error(
//           'Transaction ID is missing.'
//         );
//       }

//       if (!mobileNumber) {
//         throw new Error(
//           'Mobile number is missing.'
//         );
//       }

//       const otp =
//         String(otpValue || '')
//           .replace(/\D/g, '')
//           .slice(0, 6);

//       if (!/^\d{6}$/.test(otp)) {
//         throw new Error(
//           'Please enter a valid 6 digit OTP.'
//         );
//       }

//       setLoading(true);

//       try {
//         const response =
//           await axios.post(
//             'apiV1/abdm/nhpr/mobile/verify/',
//             {
//               transactionId:
//                 txnId,
//               mobile:
//                 mobileNumber,
//               otp,
//             }
//           );

//         const responseData =
//           response?.data || {};

//         if (
//           responseData.status ===
//             'MOBILE_VERIFIED' &&
//           responseData.success ===
//             true &&
//           responseData.verified ===
//             true
//         ) {
//           setScreen(
//             'professionalDetails'
//           );

//           return;
//         }

//         if (
//           responseData.status ===
//           'ABDM_UNAVAILABLE'
//         ) {
//           throw new Error(
//             isSandbox
//               ? `Sandbox mode: enter ${
//                   sandboxOtp ||
//                   '888888'
//                 } to continue.`
//               : 'ABDM is temporarily unavailable. Please try again.'
//           );
//         }

//         if (
//           responseData.status ===
//           'INVALID_OTP'
//         ) {
//           throw new Error(
//             getStatusErrorMessage(
//               responseData,
//               'Invalid mobile OTP.'
//             )
//           );
//         }

//         if (
//           responseData.status ===
//             'TRANSACTION_EXPIRED' ||
//           responseData.status ===
//             'INVALID_TRANSACTION'
//         ) {
//           setScreen('aadhaar');

//           throw new Error(
//             getStatusErrorMessage(
//               responseData,
//               'Your registration session has expired. Please start again.'
//             )
//           );
//         }

//         throw new Error(
//           getStatusErrorMessage(
//             responseData,
//             'Mobile OTP verification failed.'
//           )
//         );
//       } catch (error) {
//         throw new Error(
//           extractApiErrorMessage(
//             error,
//             'Unable to verify mobile OTP.'
//           )
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//   const handleMobileResendOtp =
//     async () => {
//       if (!txnId) {
//         throw new Error(
//           'Transaction ID is missing.'
//         );
//       }

//       if (!mobileNumber) {
//         throw new Error(
//           'Mobile number is missing.'
//         );
//       }

//       setLoading(true);

//       try {
//         const response =
//           await axios.post(
//             'apiV1/abdm/nhpr/mobile/verify/',
//             {
//               transactionId:
//                 txnId,
//               mobile:
//                 mobileNumber,
//             }
//           );

//         const responseData =
//           response?.data || {};

//         if (
//           responseData.status ===
//             'MOBILE_VERIFIED' &&
//           responseData.success ===
//             true &&
//           responseData.verified ===
//             true
//         ) {
//           setScreen(
//             'professionalDetails'
//           );

//           return;
//         }

//         if (
//           responseData.status ===
//             'MOBILE_OTP_REQUIRED' &&
//           responseData.success ===
//             true &&
//           responseData.otpSent ===
//             true
//         ) {
//           setMobileOtpMessage(
//             responseData.message ||
//               'OTP has been resent to your mobile number.'
//           );

//           setMobileTimer(90);

//           return;
//         }

//         if (
//           responseData.status ===
//             'TRANSACTION_EXPIRED' ||
//           responseData.status ===
//             'INVALID_TRANSACTION'
//         ) {
//           setScreen('aadhaar');

//           throw new Error(
//             getStatusErrorMessage(
//               responseData,
//               'Your registration session has expired. Please start again.'
//             )
//           );
//         }

//         if (
//           responseData.status ===
//           'ABDM_UNAVAILABLE'
//         ) {
//           throw new Error(
//             isSandbox
//               ? `Sandbox mode: enter ${
//                   sandboxOtp ||
//                   '888888'
//                 } to continue.`
//               : 'ABDM is temporarily unavailable. Please try again.'
//           );
//         }

//         throw new Error(
//           getStatusErrorMessage(
//             responseData,
//             'Unable to resend mobile OTP.'
//           )
//         );
//       } catch (error) {
//         throw new Error(
//           extractApiErrorMessage(
//             error,
//             'Unable to resend mobile OTP.'
//           )
//         );
//       } finally {
//         setLoading(false);
//       }
//     };

//   const activeIndex =
//     screen === 'aadhaar' ||
//     screen === 'otp' ||
//     screen === 'mobileNumber' ||
//     screen === 'mobileOtp' ||
//     screen === 'professionalDetails' ||
//     screen === 'hprSuccess'
//       ? 0
//       : screen === 'facility' ||
//         screen === 'hfrSuccess'
//       ? 1
//       : 2;

//   return (
//     <div className="abdm-wrapper abdm-wrapper-in-modal">

//       <div className="abdm-header-banner">
//         <h1 className="abdm-heading">
//           Register Now in 3 Easy Steps!
//         </h1>

//         <Steps
//           current={activeIndex}
//           className="abdm-steps"
//           items={[
//             {
//               title:
//                 'HPR Verification',
//               description:
//                 'Health Create Professional Registry',
//             },
//             {
//               title:
//                 'HFR Verification',
//               description:
//                 'Healthcare Facility Registry',
//             },
//             {
//               title:
//                 'Onboarding Completed',
//               description:
//                 'All Done!',
//             },
//           ]}
//         />
//       </div>

//       {screen === 'aadhaar' && (
//         <AadhaarStep
//           onContinue={
//             handleAadhaarContinue
//           }
//           loading={loading}
//           initialAadhaar={
//             aadhaar
//           }
//           autoStart={
//             /^\d{12}$/.test(
//               aadhaar
//             )
//           }
//         />
//       )}

//       {screen === 'otp' && (
//         <OtpStep
//           title="Enter OTP"
//           onBack={() => {
//             if (!loading) {
//               onBackToGetStarted?.();
//             }
//           }}
//           onVerify={
//             handleAadhaarVerify
//           }
//           onResend={
//             handleResendOtp
//           }
//           loading={loading}
//           timer={timer}
//           otpMessage={
//             otpMessage
//           }
//           linkedMobile={
//             linkedMobile
//           }
//         />
//       )}

//       {screen ===
//         'mobileNumber' && (
//         <MobileNumberStep
//           onContinue={
//             handleMobileContinue
//           }
//           onBack={() => {
//             if (!loading) {
//               onBackToGetStarted?.();
//             }
//           }}
//           loading={loading}
//           maskedAadhaarMobile={
//             linkedMobile
//           }
//         />
//       )}

//       {screen ===
//         'mobileOtp' && (
//         <OtpStep
//           title="Enter OTP"
//           onBack={() => {
//             if (!loading) {
//               setScreen(
//                 'mobileNumber'
//               );
//             }
//           }}
//           onVerify={
//             handleMobileVerify
//           }
//           onResend={
//             handleMobileResendOtp
//           }
//           loading={loading}
//           timer={
//             mobileTimer
//           }
//           otpMessage={
//             mobileOtpMessage
//           }
//         />
//       )}

//       {screen ===
//         'professionalDetails' && (
//         <ProfessionalDetailsStep
//           onSubmit={
//             handleProfessionalDetailsSubmit
//           }
//           onBack={() => {
//             if (!loading) {
//               setScreen(
//                 'mobileNumber'
//               );
//             }
//           }}
//           loading={loading}
//         />
//       )}

//       {screen ===
//         'hprSuccess' && (
//         <SuccessStep
//           title="Your HPR ID was Created Successfully"
//           idLabel={
//             hprId
//           }
//           nextLabel="Next"
//           onNext={() =>
//             setScreen(
//               'facility'
//             )
//           }
//         />
//       )}

//       {screen ===
//         'facility' && (
//         <FacilityStep
//           onCancel={() =>
//             setScreen(
//               'hprSuccess'
//             )
//           }
//           onSubmit={() =>
//             setScreen(
//               'hfrSuccess'
//             )
//           }
//         />
//       )}

//       {screen ===
//         'hfrSuccess' && (
//         <SuccessStep
//           title="Your HFR ID was Created Successfully"
//           idLabel={hfrId}
//           nextLabel="Continue"
//           onNext={() =>
//             setScreen(
//               'complete'
//             )
//           }
//         />
//       )}

//       {screen === 'complete' && (
//         <Card className="abdm-card">
//           <Result
//             status="success"
//             title="Onboarding completed"
//             subTitle="Your clinic is now registered with ABDM. You can start using ABHA features."
//             extra={[
//               <Button
//                 type="primary"
//                 key="done"
//                 onClick={() =>
//                   onComplete?.(
//                     hfrId
//                   )
//                 }
//                 block
//               >
//                 Go to Dashboard
//               </Button>,
//             ]}
//           />
//         </Card>
//       )}
//     </div>
//   );
// }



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