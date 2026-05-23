import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { notifyABHAVerificationUpdate } from '../../../utils/abhaSync';
import './MobileNumber.css';

const MobileNumber = () => {
    const [txnId, setTxnId] = useState(null);
    const [message, setMessage] = useState('');
    const [mobileNumber, setMobileNumber] = useState('');
    const [otp, setOtp] = useState(Array(6).fill(''));
    const [timer, setTimer] = useState(90);
    const [resendEnabled, setResendEnabled] = useState(false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const inputsRef = useRef([]);
    const navigate = useNavigate();

    const isValidMobileNumber = (number) => /^[0-9]{10}$/.test(number);
    const getOtpString = (otpArray) => otpArray.join('').replace(/\D/g, '').slice(0, 6);

    useEffect(() => {
        const countdown = setInterval(() => {
            setTimer((prev) => {
                if (prev > 0) {
                    return prev - 1;
                } else {
                    setResendEnabled(true);
                    return 0;
                }
            });
        }, 1000);
        return () => clearInterval(countdown);
    }, []);

    const handleChange = (e, idx) => {
        const value = e.target.value.replace(/\D/g, '').slice(-1);
        const newOtp = [...otp];
        newOtp[idx] = value;
        setOtp(newOtp);
        if (value && idx < 5) inputsRef.current[idx + 1]?.focus();
    };

    const handleKeyDown = (e, idx) => {
        if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
            inputsRef.current[idx - 1]?.focus();
        }
        else if (e.key === 'Enter' && validateOtp() && !verifying) {
            verifyOTP();
        }
    };

    const formatTime = (seconds) => {
        const m = String(Math.floor(seconds / 60)).padStart(2, '0');
        const s = String(seconds % 60).padStart(2, '0');
        return `${m}:${s}`;
    };

    const handleNext = async () => {
        if (mobileNumber.length !== 10 || sendingOtp) {
            if (mobileNumber.length !== 10) {
                alert('Enter a valid mobile number');
            }
            return;
        }

        setSendingOtp(true);
        setOtp(Array(6).fill(''));

        try {
            const res = await axios.post('apiV1/abdm/verification/mobile-otp-generation/', {
                loginId: mobileNumber,
            });
            setTxnId(res.data.txnId);
            setMessage(res.data.message);
            setResendEnabled(false);
            setTimer(90);
        } catch (err) {
            alert('User not found with this mobile number');
            console.error('Error in mobile number OTP generation:', err);
        } finally {
            setSendingOtp(false);
        }
    };

    const verifyOTP = async () => {
        const otpValue = getOtpString(otp);

        if (otpValue.length !== 6 || verifying) {
            if (otpValue.length !== 6) {
                alert('Enter a Valid OTP!');
            }
            return;
        }

        setVerifying(true);

        try {
            const res = await axios.post('apiV1/abdm/verification/mobile-otp-verify/', {
                txnId, otp: otpValue,
            });

            const updatedTxnId = res.data.txnId;
            setTxnId(updatedTxnId);

            if (res.data.authResult === 'success') {
                // ✅ Null check on accounts
                const accounts = res.data.accounts;

                if (!accounts || accounts.length === 0) {
                    alert('No ABHA account found linked to this mobile number.');
                    return;
                }

                const abhaNumber = accounts[0]?.ABHANumber;

                if (!abhaNumber) {
                    alert('Could not retrieve ABHA number. Please try again.');
                    return;
                }

                try {
                    const newResponse = await axios.post('apiV1/abdm/verification/user-verification/', {
                        txnId: updatedTxnId,
                        abhaNumber: abhaNumber,
                        Ttoken: res.data.token
                    });

                    // ✅ Backend returns abhaToken not token
                    const abhaToken = newResponse.data.abhaToken || newResponse.data.token;
                    if (!abhaToken) {
                        alert('Could not retrieve ABHA token. Please try again.');
                        return;
                    }
                    localStorage.setItem('token', abhaToken);

                    // ✅ Save profile data if available
                    if (newResponse.data.profile) {
                        localStorage.setItem('abha_profile', JSON.stringify(newResponse.data.profile));
                    }

                    notifyABHAVerificationUpdate();
                    navigate('/abha/profile');
                } catch (error) {
                    console.error('Error in user verification:', error);
                    alert('Error in user verification. Please try again later.');
                }
            } else {
                alert(res.data.message || 'OTP verification failed. Please try again.');
            }
        } catch (err) {
            console.error('Error in OTP verification:', err);
            alert('Error in OTP verification. Please try again.');
        } finally {
            setVerifying(false);
        }
    };

    const handleMobileNumberChange = (e) => {
        const value = e.target.value.replace(/\D/g, '');
        if (value.length <= 10) {
            setMobileNumber(value);
        }
    };

    const validateOtp = () => {
        const otpValue = getOtpString(otp);
        return otpValue.length === 6;
    };

    const handleResendOtp = () => {
        if (resendEnabled && !sendingOtp) {
            handleNext();
        }
    };

    return (
        <div className="mobile-number-container">
            {!txnId ? (
                <div className="mobile-input-form">
                    <label>Mobile number*</label>
                    <div className="mobile-input">
                        <span>+91</span>
                        <input
                            type="number"
                            value={mobileNumber}
                            onChange={handleMobileNumberChange}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && isValidMobileNumber(mobileNumber) && !sendingOtp) {
                                    handleNext();
                                }
                            }}
                            placeholder="Mobile number"
                            maxLength={10}
                            disabled={sendingOtp}
                        />
                    </div>
                    {!isValidMobileNumber(mobileNumber) && <p className="error">Please enter a valid 10-digit mobile number.</p>}
                    <button
                        style={{
                            backgroundColor: `${mobileNumber.length !== 10 || sendingOtp ? "#afd6ff" : "#007bff"}`,
                            cursor: sendingOtp ? 'not-allowed' : 'pointer'
                        }}
                        disabled={mobileNumber.length !== 10 || sendingOtp}
                        onClick={handleNext}
                    >
                        {sendingOtp ? 'Sending...' : 'Next'}
                    </button>
                </div>
            ) : (
                <div className="otp-verification">
                    <h2>Confirm OTP</h2>
                    <p>{message}</p>
                    <div className="otp-inputs">
                        {otp.map((digit, idx) => (
                            <input
                                key={idx}
                                type="text"
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handleChange(e, idx)}
                                onKeyDown={(e) => handleKeyDown(e, idx)}
                                ref={(el) => (inputsRef.current[idx] = el)}
                                disabled={verifying}
                            />
                        ))}
                    </div>
                    <div className="otp-footer">
                        <span>Didn't receive OTP?</span>
                        <span
                            className={`resend ${resendEnabled && !sendingOtp ? '' : 'disabled'}`}
                            onClick={handleResendOtp}
                            style={{
                                cursor: (resendEnabled && !sendingOtp) ? 'pointer' : 'not-allowed',
                                color: (resendEnabled && !sendingOtp) ? '#003366' : '#ccc'
                            }}
                        >
                            {sendingOtp ? 'Sending...' : 'Resend OTP'}
                        </span>
                        <span>{formatTime(timer)} remaining</span>
                    </div>
                    <button
                        style={{
                            backgroundColor: `${!validateOtp() || verifying ? "#afd6ff" : "#007bff"}`,
                            cursor: verifying ? 'not-allowed' : 'pointer'
                        }}
                        disabled={!validateOtp() || verifying}
                        onClick={verifyOTP}
                        className="verify-btn"
                    >
                        {verifying ? 'Verifying...' : 'Next'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default MobileNumber;