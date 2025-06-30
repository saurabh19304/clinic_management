import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './MobileNumber.css';

const MobileNumber = () => {

    const [txnId, setTxnId] = useState(null);
    const [message, setMessage] = useState('');
    const [mobileNumber, setMobileNumber] = useState('');
    const [otp, setOtp] = useState(Array(6).fill(''));
    const [timer, setTimer] = useState(90);
    const [resendEnabled, setResendEnabled] = useState(false); // Track resend button state
    const inputsRef = useRef([]);
    const navigate = useNavigate();
    const [verifying, setVerifying] = useState(false)

    const isValidMobileNumber = (number) => /^[0-9]{10}$/.test(number);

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

    const handleKeyDown = (e, idx) => {
        if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
            inputsRef.current[idx - 1]?.focus();
        }
        else if (e.key === 'Enter' && validateOtp()) {
            verifyOTP();
        }
    };

    const formatTime = (seconds) => {
        const m = String(Math.floor(seconds / 60)).padStart(2, '0');
        const s = String(seconds % 60).padStart(2, '0');
        return `${m}:${s}`;
    };

    const handleNext = async () => {
        if (mobileNumber.length !== 10) {
            alert('Enter a valid mobile number')
            return;
        }
        // setVerifying(true)
        setOtp(Array(6).fill(''));
        try {
            const res = await axios.post('apiV1/abdm/verification/mobile-otp-generation/', {
                loginId: mobileNumber,
            });
            setTxnId(res.data.txnId);
            setMessage(res.data.message);
            setResendEnabled(false); // Disable resend button after sending OTP
            setTimer(90); // Reset timer
        } catch (err) {
            alert('User not found with this mobile number');
            console.error('Error in mobile number OTP generation:', err);
        } finally {
            setVerifying(false)
        }
    };

    const verifyOTP = async () => {
        const otpValue = otp.join('');
        console.log(otpValue.length)
        if (otpValue.length !== 6) {
            alert('Enter a Valid OTP!')
            return
        }

        setVerifying(true)
        try {

            const res = await axios.post('apiV1/abdm/verification/mobile-otp-verify/', {
                txnId, otp: otpValue,
            });
            setTxnId(res.data.txnId)
            if (res.data.authResult === 'success') {
                try {
                    const newResponse = await axios.post('apiV1/abdm/verification/user-verification/', {
                        txnId: txnId,
                        abhaNumber: res.data.accounts[0].ABHANumber,
                        Ttoken: res.data.token
                    });
                    console.log('User verification response:', newResponse.data);
                    localStorage.setItem('token', newResponse.data.token);
                    navigate('/abha/profile');
                } catch (error) {
                    console.error('Error in user verification:', error);
                    alert('Error in user verification. Please try again later.');
                }
            } else {
                alert(res.data.message);
            }
        } catch (err) {
            console.error('Error in OTP verification:', err);
        } finally {
            setVerifying(false)
        }
    };

    const handleMobileNumberChange = (e) => {
        const value = e.target.value.replace(/\D/g, ''); // Remove all non-digits
        if (value.length <= 10) { // Limit to 10 digits
            setMobileNumber(value);
        }
    }

    const validateOtp = () => {
        const otpValue = otp.join('');
        console.log(otpValue)
        if (otpValue.length !== 6) {
            return false;
        }
        return true;
    }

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
                                if (e.key === 'Enter' && isValidMobileNumber(mobileNumber)) {
                                    handleNext();
                                }
                            }}
                            placeholder="Mobile number"
                            maxLength={10}
                        />
                    </div>
                    {!isValidMobileNumber(mobileNumber) && <p className="error">Please enter a valid 10-digit mobile number.</p>}
                    <button
                        style={{ backgroundColor: `${mobileNumber.length !== 10 ? "#afd6ff" : "#007bff"}` }}
                        disabled={mobileNumber.length !== 10}
                        onClick={handleNext}

                    >Next</button>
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
            )}
        </div>
    );
};

export default MobileNumber;