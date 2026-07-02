import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { notifyABHAVerificationUpdate } from '../../../utils/abhaSync';
import './AbhaNumber.css';

export default function AbhaNumber() {
    const [abhaParts, setAbhaParts] = useState(['', '', '', '']);
    const [otp, setOtp] = useState(Array(6).fill(''));
    const [timer, setTimer] = useState(30);
    const [sendingOtp, setSendingOtp] = useState(false); // New state for OTP sending
    const [verifying, setVerifying] = useState(false);
    const inputsRef = useRef([]);
    const navigate = useNavigate();
    const [txnId, setTxnId] = useState(null);
    const [message, setMessage] = useState('');
    const [resendEnabled, setResendEnabled] = useState(false);

    const handleAbhaChange = (index, value) => {
        // First field can have 2 digits, others have 4 digits
        const maxLength = index === 0 ? 2 : 4;
        if (value.length <= maxLength && /^\d*$/.test(value)) {
            const newParts = [...abhaParts];
            newParts[index] = value;
            setAbhaParts(newParts);

            // Automatically move to the next input if the current input is filled
            if (value.length === maxLength && index < abhaParts.length - 1) {
                const nextInput = document.getElementById(`abha-input-${index + 1}`);
                if (nextInput) nextInput.focus();
            }
        }
    };

    const handleNext = async () => {
        const fullAbha = abhaParts.join('-');
        const totalLength = abhaParts.join('').length;

        if (totalLength < 14 || sendingOtp) {
            if (totalLength < 14) {
                alert('Please enter a valid ABHA number');
            }
            return;
        }

        setSendingOtp(true);
        setOtp(Array(6).fill(''));

        try {
            const response = await axios.post('apiV1/abdm/verification/abha-otp-generation/', {
                loginId: fullAbha
            });
            setTxnId(response.data.txnId);
            setMessage(response.data.message);
            setResendEnabled(false);
            setTimer(30);
        } catch (error) {
            const serverMsg = error?.response?.data?.message || error?.response?.data?.error || "Invalid ABHA Number";
            alert(serverMsg);
            console.error(error);
        } finally {
            setSendingOtp(false);
        }
    };

    const verifyOTP = async () => {
        const otpValue = otp.join('');

        if (otpValue.length !== 6 || verifying) {
            if (otpValue.length !== 6) {
                alert('Please enter a Valid OTP!');
            }
            return;
        }

        setVerifying(true);

        try {
            const response = await axios.post('apiV1/abdm/verification/abha-otp-verify/', {
                txnId: txnId,
                otp: otpValue
            });
            // ✅ Backend returns abhaToken not token
            const abhaToken = response.data.abhaToken || response.data.token;
            if (!abhaToken) {
                alert('Could not retrieve ABHA token. Please try again.');
                return;
            }
            localStorage.setItem('token', abhaToken);

            if (response.data.authResult === "success") {
                notifyABHAVerificationUpdate();
                navigate('/abha/profile');
            } else {
                alert(response.data.message);
            }
        } catch (error) {
            console.log(error);
            alert('Error verifying OTP. Please try again.');
        } finally {
            setVerifying(false);
        }
    };

    const formatTime = (seconds) => {
        const m = String(Math.floor(seconds / 60)).padStart(2, '0');
        const s = String(seconds % 60).padStart(2, '0');
        return `${m}:${s}`;
    };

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
        const value = e.target.value.replace(/\D/, '');
        const newOtp = [...otp];
        newOtp[idx] = value;
        setOtp(newOtp);
        if (value && idx < 5) inputsRef.current[idx + 1]?.focus();
    };

    const handleKeyDown = (e, index, type) => {
        if (e.key === 'Backspace') {
            if (type === 'abha' && abhaParts[index] === '' && index > 0) {
                const prevInput = document.getElementById(`abha-input-${index - 1}`);
                if (prevInput) prevInput.focus();
            } else if (type === 'otp' && otp[index] === '' && index > 0) {
                const prevInput = inputsRef.current[index - 1];
                if (prevInput) prevInput.focus();
            }
        }
        else if (e.key === 'Enter') {
            if (type === 'abha' && abhaParts.join('').length === 14 && !sendingOtp) {
                handleNext();
            } else if (type === 'otp' && otp.join('').length === 6 && !verifying) {
                verifyOTP();
            }
        }
    };

    const isAbhaValid = () => {
        return abhaParts.join('').length === 14;
    };

    const handleResendOtp = () => {
        if (resendEnabled && !sendingOtp) {
            handleNext();
        }
    };

    return (
        <div>
            {!txnId ?
                <div className="abha-container">
                    {/* ABHA Number Section */}
                    <div className="abha-section">
                        <label className="abha-label">
                            Enter ABHA number <span className="required">*</span>
                        </label>

                        <div className="abha-input-group">
                            {abhaParts.map((part, index) => (
                                <React.Fragment key={index}>
                                    <input
                                        id={`abha-input-${index}`}
                                        type="text"
                                        value={part}
                                        onChange={(e) => handleAbhaChange(index, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, index, 'abha')}
                                        placeholder={index === 0 ? "00" : "0000"}
                                        maxLength={index === 0 ? 2 : 4}
                                        className={`abha-input ${index === 0 ? 'abha-input-small' : 'abha-input-large'}`}
                                        disabled={sendingOtp}
                                    />
                                    {index < 3 && <span className="separator">-</span>}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>

                    {/* Next Button */}
                    <div className="button-container">
                        <button
                            disabled={!isAbhaValid() || sendingOtp}
                            style={{
                                backgroundColor: `${!isAbhaValid() || sendingOtp ? "#afd6ff" : "#007bff"}`,
                                cursor: sendingOtp ? 'not-allowed' : 'pointer'
                            }}
                            onClick={handleNext}
                            className="next-button"
                        >
                            {sendingOtp ? 'Sending...' : 'Next'}
                        </button>
                    </div>
                </div> :
                <div className="otp-container">
                    <h2 className="otp-title">Confirm OTP</h2>
                    <p className="otp-message">{message}</p>

                    <div className="otp-input-group">
                        {otp.map((digit, idx) => (
                            <input
                                key={idx}
                                type="text"
                                value={digit}
                                maxLength={1}
                                onChange={(e) => handleChange(e, idx)}
                                onKeyDown={(e) => handleKeyDown(e, idx, 'otp')}
                                ref={(el) => (inputsRef.current[idx] = el)}
                                className="otp-input"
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
                            backgroundColor: `${otp.join('').length !== 6 || verifying ? "#afd6ff" : "#007bff"}`,
                            cursor: verifying ? 'not-allowed' : 'pointer'
                        }}
                        disabled={otp.join('').length !== 6 || verifying}
                        onClick={verifyOTP}
                        className="verify-btn"
                    >
                        {verifying ? 'Verifying...' : 'Next'}
                    </button>
                </div>
            }
        </div>
    );
}
