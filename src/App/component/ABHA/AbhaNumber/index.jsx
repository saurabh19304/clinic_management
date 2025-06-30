import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './AbhaNumber.css';

export default function AbhaNumber() {
    const [abhaParts, setAbhaParts] = useState(['', '', '', '']);
    const [otp, setOtp] = useState(Array(6).fill(''));
    const [timer, setTimer] = useState(30); // 1:30 = 90 seconds
    const inputsRef = useRef([]);
    const navigate = useNavigate()
    const [txnId, setTxnId] = useState(null);
    const [message, setMessage] = useState('');
    const [resendEnabled, setResendEnabled] = useState(false);
    const [verifying, setVerifying] = useState(false)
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
        console.log(fullAbha.length)
        if (fullAbha.length < 17) {
            alert('Please enter a valid ABHA number');
            return;
        }
        setVerifying(true)
        setOtp(Array(6).fill(''))
        try {
            const response = await axios.post('apiV1/abdm/verification/abha-otp-generation/', { loginId: fullAbha })
            console.log(response)
            setTxnId(response.data.txnId)
            setMessage(response.data.message)
        } catch (error) {
            alert("Invalid ABHA Number")
            console.error(error)
        } finally {
            setVerifying(false)
        }
    };

    const verifyOTP = async () => {
        const otpValue = otp.join('');
        if (otpValue.length !== 6) {
            alert('Please enter a Valid OTP!')
            return;
        }
        setVerifying(true)
        try {
            const response = await axios.post('apiV1/abdm/verification/abha-otp-verify/', {
                txnId: txnId,
                otp: otpValue
            })
            localStorage.setItem('token', response.data.token)
            if (response.data.authResult === "success") {
                navigate('/abha/profile')
            }
            else {
                alert(response.data.message)
            }
            console.log(response, "verify otp")
        } catch (error) {
            console.log(error)
        }
        finally {
            setVerifying(false)
        }
    }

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
                    setResendEnabled(true); // Enable resend button when timer reaches zero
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
            if (type === 'abha' && abhaParts.join('').length === 14) {
                handleNext();
            } else if (type === 'otp' && otp.join('').length === 6) {
                verifyOTP();
            }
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
                                        id={`abha-input-${index}`} // Add unique ID for each input
                                        type="text"
                                        value={part}
                                        onChange={(e) => handleAbhaChange(index, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, index, 'abha')} // Specify type as 'abha'
                                        placeholder={index === 0 ? "00" : "0000"}
                                        maxLength={index === 0 ? 2 : 4}
                                        className={`abha-input ${index === 0 ? 'abha-input-small' : 'abha-input-large'}`}
                                    />
                                    {index < 3 && <span className="separator">-</span>}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>

                    {/* Next Button */}
                    <div className="button-container">
                        <button
                            disabled={verifying || ((abhaParts[0] + abhaParts[1] + abhaParts[2] + abhaParts[3]) < 14)}
                            style={{ backgroundColor: `${((abhaParts[0].length + abhaParts[1].length + abhaParts[2].length + abhaParts[3].length) < 14) ? "#afd6ff" : "#007bff"}` }}
                            onClick={handleNext}
                            className="next-button"
                        >
                            Next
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
                                onKeyDown={(e) => handleKeyDown(e, idx, 'otp')} // Specify type as 'otp'
                                ref={(el) => (inputsRef.current[idx] = el)}
                                className="otp-input"
                            />
                        ))}
                    </div>

                    <div className="otp-footer">
                        <span>Didn't receive OTP?</span>
                        <span
                            className={`resend ${resendEnabled ? '' : 'disabled'}`}
                            onClick={resendEnabled ? handleNext : null}
                            style={{ cursor: resendEnabled ? 'pointer' : 'not-allowed', color: resendEnabled ? '#003366' : '#ccc' }}
                        >
                            Resend OTP
                        </span>
                        <span>{formatTime(timer)} remaining</span>
                    </div>
                    <button style={{ backgroundColor: `${otp.join('').length !== 6 ? "#afd6ff" : "#007bff"}` }} disabled={otp.join('').length !== 6} onClick={verifyOTP} className="verify-btn">Next</button>
                </div>
            }
        </div>
    );
}