import React, { useState, useRef, useEffect } from 'react';
import { useProgress } from '../../../../context/ProgressContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { notifyABHAVerificationUpdate } from '../../../utils/abhaSync';
import "./AadhaarAuthentication.css"

// Constants
const OTP_LENGTH = 6;
const MOBILE_NUMBER_LENGTH = 10;
const INITIAL_TIMER_DURATION = 30;
const RESEND_TIMER_DURATION = 60;

const PROFILE_TYPES = {
    OLD: 'old',
    NEW_SAME_MOBILE: 'new_same',
    NEW_DIFFERENT_MOBILE: 'new_different'
};

function AadhaarAuthentication() {
    // OTP States
    const [aadhaarOtp, setAadhaarOtp] = useState(Array(OTP_LENGTH).fill(''));
    const [mobileOtp, setMobileOtp] = useState(Array(OTP_LENGTH).fill(''));

    // Form States
    const [mobileNumber, setMobileNumber] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Timer States
    const [aadhaarTimer, setAadhaarTimer] = useState(INITIAL_TIMER_DURATION);
    const [mobileTimer, setMobileTimer] = useState(INITIAL_TIMER_DURATION);

    // UI States
    const [activeFlow, setActiveFlow] = useState(null); // 'old', 'same_mobile', 'different_mobile'
    const [showOldProfileModal, setShowOldProfileModal] = useState(false);
    const [showSameMobileModal, setShowSameMobileModal] = useState(false);
    const [showDifferentMobileModal, setShowDifferentMobileModal] = useState(false);
    const [verifying, setVerifying] = useState(false)

    // Error States
    const [errors, setErrors] = useState({
        aadhaarOtp: '',
        mobileOtp: '',
        mobile: '',
        api: ''
    });

    // Refs
    const aadhaarInputRefs = useRef([]);
    const mobileInputRefs = useRef([]);

    // Context
    const {
        message,
        txnId,
        aadhaar,
        setCurrentStep,
        setToken,
        setMessage,
        setTxnId,
        setProfile,
        profile
    } = useProgress();

    const navigate = useNavigate();

    // Timer Effects
    useEffect(() => {
        if (aadhaarTimer > 0) {
            const timer = setTimeout(() => setAadhaarTimer(prev => prev - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [aadhaarTimer]);

    useEffect(() => {
        if (mobileTimer > 0) {
            const timer = setTimeout(() => setMobileTimer(prev => prev - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [mobileTimer]);

    // Utility Functions
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const clearError = (field) => {
        setErrors(prev => ({ ...prev, [field]: '' }));
    };

    const setError = (field, message) => {
        setErrors(prev => ({ ...prev, [field]: message }));
    };

    const validateMobileNumber = (mobile) => {
        return mobile.length === MOBILE_NUMBER_LENGTH && /^\d{10}$/.test(mobile);
    };

    const getOTPString = (otpArray) => {
        return otpArray.join('').replace(/\D/g, '').slice(0, OTP_LENGTH);
    };

    const validateOTP = (otpArray) => {
        const otpString = getOTPString(otpArray);
        return otpString.length === OTP_LENGTH && /^\d{6}$/.test(otpString);
    };

    // OTP Input Handlers
    const createOTPHandler = (otpState, setOtpState, inputRefs, errorField) => ({
        handleChange: (index, value) => {
            if (value && !/^\d$/.test(value)) return;

            clearError(errorField);
            setOtpState((prev) => {
                const newOtp = [...prev];
                newOtp[index] = value;
                return newOtp;
            });

            if (value && index < OTP_LENGTH - 1) {
                inputRefs.current[index + 1]?.focus();
            }
        },

        handleKeyDown: (index, e) => {
            if (e.key === 'Backspace') {
                if (!otpState[index] && index > 0) {
                    inputRefs.current[index - 1]?.focus();
                } else {
                    setOtpState((prev) => {
                        const newOtp = [...prev];
                        newOtp[index] = '';
                        return newOtp;
                    });
                }
            }
            else if (e.key === 'Enter') {
                const currentOtpArray = inputRefs.current
                    .slice(0, OTP_LENGTH)
                    .map((input) => (input?.value || '').replace(/\D/g, '').slice(0, 1));
                const otpValue = getOTPString(currentOtpArray);

                if (otpValue.length === OTP_LENGTH) {
                    if (errorField === 'aadhaarOtp') {
                        verifyAadhaarOTP(otpValue, mobileNumber, txnId);
                    } else if (errorField === 'mobileOtp') {
                        verifyMobileOTP(otpValue, mobileNumber, txnId);
                    }
                } else {
                    setError(errorField, 'Please enter a valid OTP.');
                }
            }
        },

        handlePaste: (e) => {
            e.preventDefault();
            clearError(errorField);
            const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
            const newOtp = Array(OTP_LENGTH).fill('');

            for (let i = 0; i < OTP_LENGTH; i++) {
                newOtp[i] = pastedData[i] || '';
            }
            setOtpState(newOtp);

            const nextEmptyIndex = newOtp.findIndex(val => val === '');
            const focusIndex = nextEmptyIndex === -1 ? OTP_LENGTH - 1 : nextEmptyIndex;
            inputRefs.current[focusIndex]?.focus();
        }
    });

    const aadhaarOtpHandler = createOTPHandler(aadhaarOtp, setAadhaarOtp, aadhaarInputRefs, 'aadhaarOtp');
    const mobileOtpHandler = createOTPHandler(mobileOtp, setMobileOtp, mobileInputRefs, 'mobileOtp');

    // API Functions
    const sendMobileOTP = async (mobile, transactionId) => {

        if (mobile.length !== 10) {
            alert('Please enter a Valid Mobile Number.')
            return
        }

        setVerifying(true)
        try {
            const response = await axios.post('apiV1/abdm/enrollment/mobile/otp/', {
                mobile: mobile,
                txnId: transactionId
            });

            setMessage(response.data.message);
            if (response.data.txnId) {
                setTxnId(response.data.txnId);
            }

            return { success: true, data: response.data };
        } catch (error) {
            console.error('Error sending mobile OTP:', error);
            throw new Error(error.response?.data?.message || 'Failed to send OTP');
        } finally {
            setVerifying(false)
        }
    };

    const verifyAadhaarOTP = async (otpValue, mobile, transactionId) => {
        setVerifying(true)
        const sanitizedOtp = otpValue.replace(/\D/g, '').slice(0, OTP_LENGTH);

        if (sanitizedOtp.length !== OTP_LENGTH) {
            alert('Please enter a Valid OTP');
            return;
        }

        try {
            const response = await axios.post('apiV1/abdm/enrollment/aadhaar/verify-otp/', {
                txnId: transactionId,
                otp: sanitizedOtp,
                mobile: mobile,
            });

            return { success: true, data: response.data };
        } catch (error) {
            console.error('Error verifying Aadhaar OTP:', error);
            throw new Error(error.response?.data?.message || 'Failed to verify OTP');
        }
        finally {
            setVerifying(false)
        }
    };

    const verifyMobileOTP = async (otpValue, mobile, transactionId) => {
        setVerifying(true)
        const sanitizedOtp = otpValue.replace(/\D/g, '').slice(0, OTP_LENGTH);

        if (sanitizedOtp.length !== OTP_LENGTH) {
            alert('Please enter a Valid OTP.')
            return;
        }

        try {
            const response = await axios.post('apiV1/abdm/enrollment/mobile/verify-otp/', {
                txnId: transactionId,
                otp: sanitizedOtp,
                mobile: mobile,
            });

            return { success: true, data: response.data };
        } catch (error) {
            console.error('Error verifying mobile OTP:', error);
            throw new Error(error.response?.data?.message || 'Failed to verify mobile OTP');
        }
        finally {
            setVerifying(false)
        }
    };

    // Event Handlers
    const handleResendAadhaarOTP = async () => {
        setAadhaarTimer(RESEND_TIMER_DURATION);
        setAadhaarOtp(Array(OTP_LENGTH).fill(''));
        aadhaarInputRefs.current[0]?.focus();
        clearError('aadhaarOtp');

        nextProcess();

    };

    const nextProcess = async () => {
        const id = aadhaar;
        try {
            const response = await axios.post('apiV1/abdm/enrollment/aadhaar/otp/', { loginId: id });
            setMessage(response.data.message);
            setTxnId(response.data.txnId);
        } catch (error) {
            console.log('Error in verifying Aadhaar', error);
            if (error?.response?.data?.loginId) {
                alert(error.response.data.loginId);
            } else {
                alert('An error occurred while processing your request. Please try again later.');
            }
        }

    }

    const handleResendMobileOTP = async () => {
        setMobileTimer(RESEND_TIMER_DURATION);
        setMobileOtp(Array(OTP_LENGTH).fill(''));
        mobileInputRefs.current[0]?.focus();
        clearError('mobileOtp');

        try {
            await sendMobileOTP(mobileNumber, txnId);
        } catch (error) {
            setError('api', error.message);
        }
    };

    const handleMobileNumberChange = (value) => {
        const cleanedValue = value.replace(/\D/g, '').slice(0, MOBILE_NUMBER_LENGTH);
        setMobileNumber(cleanedValue);
        clearError('mobile');
    };

    const handleNext = async () => {
        // Clear previous errors
        setErrors({ aadhaarOtp: '', mobileOtp: '', mobile: '', api: '' });

        // Validate inputs
        if (!validateOTP(aadhaarOtp)) {
            setError('aadhaarOtp', 'Please enter a valid 6-digit OTP.');
            return;
        }

        if (!validateMobileNumber(mobileNumber)) {
            setError('mobile', 'Please enter a valid 10-digit mobile number.');
            return;
        }

        setIsLoading(true);

        try {
            const otpValue = getOTPString(aadhaarOtp);
            const result = await verifyAadhaarOTP(otpValue, mobileNumber, txnId);

            if (!result.success) {
                throw new Error('Failed to verify OTP');
            }

            const responseData = result.data;

            // Store token if available
            if (responseData.tokens?.token) {
                setToken(responseData.tokens.token);
                localStorage.setItem('token', responseData.tokens.token);
            }

            // Determine the flow based on response
            if (responseData.ABHAProfile) {
                // Check if it's an existing profile
                if (responseData.isNew === false) {
                    setActiveFlow(PROFILE_TYPES.OLD);
                    setProfile(responseData.ABHAProfile);
                    localStorage.setItem('selectedProfile', JSON.stringify(responseData.ABHAProfile));
                    setShowOldProfileModal(true);
                    return;
                }

                // It's a new profile
                if (responseData.ABHAProfile.isNew === true || responseData.isNew === true) {
                    localStorage.setItem('selectedProfile', JSON.stringify(responseData.ABHAProfile));

                    // Check if mobile number matches Aadhaar-linked number
                    if (responseData.ABHAProfile.mobile === mobileNumber) {
                        setActiveFlow(PROFILE_TYPES.NEW_SAME_MOBILE);
                        setShowSameMobileModal(true);
                    } else {
                        setActiveFlow(PROFILE_TYPES.NEW_DIFFERENT_MOBILE);
                        // Send OTP to the new mobile number
                        try {
                            await sendMobileOTP(mobileNumber, txnId);
                            setMobileTimer(INITIAL_TIMER_DURATION);
                            setShowDifferentMobileModal(true);
                        } catch (mobileError) {
                            setError('api', `Failed to send OTP to mobile number: ${mobileError.message}`);
                        }
                    }
                } else {
                    throw new Error('Unexpected profile structure in response');
                }
            } else {
                throw new Error('No profile information received from server');
            }

        } catch (error) {
            console.error('Error in handleNext:', error);
            setError('api', error.message || 'Failed to verify OTP. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleValidateMobile = async () => {
        clearError('mobileOtp');
        clearError('api');

        if (!validateOTP(mobileOtp)) {
            setError('mobileOtp', 'Please enter a valid 6-digit OTP.');
            return;
        }

        setIsLoading(true);

        try {
            const otpValue = getOTPString(mobileOtp);
            const result = await verifyMobileOTP(otpValue, mobileNumber, txnId);

            if (result.success) {
                // Mobile verification successful, proceed to next step
                setShowDifferentMobileModal(false);
                setCurrentStep(3);
            }
        } catch (error) {
            setError('mobileOtp', error.message || 'Failed to verify mobile OTP. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCloseModals = () => {
        setShowOldProfileModal(false);
        setShowSameMobileModal(false);
        setShowDifferentMobileModal(false);
        setActiveFlow(null);
    };

    const handleContinueFromSameMobile = () => {
        setShowSameMobileModal(false);
        setCurrentStep(3);
    };

    const handleViewProfile = () => {
        setShowOldProfileModal(false);
        notifyABHAVerificationUpdate();
        navigate('/abha/profile');
        setCurrentStep(1);
    };

    // Render OTP Input Component
    const renderOTPInput = (otpArray, handler, inputRefs, error, size = 'large') => (
        <div className="otp-input-container">
            <div className="otp-inputs-row">
                {otpArray.map((digit, index) => (
                    <input
                        key={index}
                        ref={(el) => (inputRefs.current[index] = el)}
                        type="text"
                        value={digit}
                        onChange={(e) => handler.handleChange(index, e.target.value)}
                        onKeyDown={(e) => handler.handleKeyDown(index, e)}
                        onPaste={handler.handlePaste}
                        className={`${size === 'large' ? 'otp-input-large' : 'otp-input-small'} ${error ? 'otp-input-error' : ''
                            }`}
                        maxLength={1}
                        disabled={isLoading}
                    />
                ))}
            </div>
            {error && (
                <p className="otp-error-text">{error}</p>
            )}
        </div>
    );

    return (
        <div className="aadhaar-auth-container">
            {/* Header */}
            <div className="aadhaar-auth-header">
                <h2 className="aadhaar-auth-title">Confirm OTP</h2>
                <p className="aadhaar-auth-subtitle">{message}</p>
            </div>

            {/* API Error Display */}
            {errors.api && (
                <div className="api-error-container">
                    <p className="api-error-text">{errors.api}</p>
                </div>
            )}

            {/* Aadhaar OTP Input */}
            <div className="mb-4">
                {renderOTPInput(aadhaarOtp, aadhaarOtpHandler, aadhaarInputRefs, errors.aadhaarOtp, 'large')}

                <div className="timer-resend-container">
                    <div className="timer-text">
                        {aadhaarTimer > 0 ? (
                            <span>Didn't receive OTP?</span>
                        ) : (
                            <button
                                onClick={handleResendAadhaarOTP}
                                className="resend-button"
                                disabled={isLoading}
                            >
                                Resend OTP
                            </button>
                        )}
                    </div>
                    <div className="timer-remaining">
                        {formatTime(aadhaarTimer)} remaining
                    </div>
                </div>
            </div>

            {/* Mobile Number Input */}
            <div className="mobile-input-container">
                <label className="mobile-label">
                    Mobile number<span className="required-asterisk">*</span>
                </label>
                <div className="mobile-input-wrapper">
                    <span className="mobile-country-code">
                        +91
                    </span>
                    <input
                        type="tel"
                        value={mobileNumber}
                        onChange={(e) => handleMobileNumberChange(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && validateMobileNumber(mobileNumber)) {
                                handleNext();
                            }
                        }}
                        maxLength={MOBILE_NUMBER_LENGTH}
                        placeholder="Mobile number"
                        className={`mobile-input ${errors.mobile ? 'mobile-input-error' : ''}`}
                        disabled={isLoading}
                    />
                </div>
                {errors.mobile && (
                    <p className="mobile-error-text">{errors.mobile}</p>
                )}
            </div>

            {/* Info Message */}
            <div className="info-message-container">
                <p className="info-message-text">
                    ℹ️ It is preferable to use your Aadhaar-linked mobile number. If you choose to use a different mobile number, it will need to be validated again and will be used for all communication related to ABHA.
                </p>
            </div>

            {/* Next Button */}
            <button
                onClick={handleNext}
                disabled={isLoading || getOTPString(aadhaarOtp).length !== OTP_LENGTH || mobileNumber.length !== MOBILE_NUMBER_LENGTH}
                style={{ backgroundColor: `${(isLoading || getOTPString(aadhaarOtp).length !== OTP_LENGTH || mobileNumber.length !== MOBILE_NUMBER_LENGTH) ? "#afd6ff" : "#007bff"}` }}
                className="main-action-button"
            >
                {isLoading ? 'Processing...' : 'Next'}
            </button>

            {/* Old Profile Modal */}
            {showOldProfileModal && (
                <div className="modal-overlay">
                    <div className="modal-container">
                        <h2 className="modal-title">ABHA Account Exists</h2>
                        <div className="modal-content">
                            <p>
                                We have found an ABHA account {profile?.ABHANumber || ''} against the Aadhaar number provided by you.
                            </p>
                        </div>
                        <button
                            onClick={handleViewProfile}
                            className="main-action-button"
                        >
                            View Profile
                        </button>
                    </div>
                </div>
            )}

            {/* Same Mobile Number Modal */}
            {showSameMobileModal && (
                <div className="modal-overlay">
                    <div className="modal-container">
                        <h3 className="modal-title">
                            Mobile Number Confirmed
                        </h3>
                        <div className="modal-content">
                            <p>
                                Mobile number for communication is same as Aadhaar number. No additional verification required.
                            </p>
                        </div>
                        <button
                            onClick={handleContinueFromSameMobile}
                            className="main-action-button"
                        >
                            Continue
                        </button>
                    </div>
                </div>
            )}

            {/* Different Mobile Number Modal */}
            {showDifferentMobileModal && (
                <div className="modal-overlay">
                    <div className="modal-container">
                        <div className="modal-header">
                            <h3 className="modal-title">Mobile OTP Verification</h3>
                            <button
                                onClick={handleCloseModals}
                                className="modal-close-button"
                                disabled={isLoading}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-otp-section">
                            <p className="modal-otp-label">
                                Please enter OTP sent to {mobileNumber}
                            </p>
                            {renderOTPInput(mobileOtp, mobileOtpHandler, mobileInputRefs, errors.mobileOtp, 'small')}

                            <div className="modal-otp-timer-container">
                                <div className="timer-text">
                                    {mobileTimer > 0 ? (
                                        <span>Didn't receive OTP?</span>
                                    ) : (
                                        <button
                                            onClick={handleResendMobileOTP}
                                            className="resend-button"
                                            disabled={isLoading}
                                        >
                                            Resend OTP
                                        </button>
                                    )}
                                </div>
                                <div className="timer-remaining">
                                    {formatTime(mobileTimer)} remaining
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleValidateMobile}
                            disabled={isLoading || getOTPString(mobileOtp).length !== OTP_LENGTH}
                            style={{ backgroundColor: `${(isLoading || getOTPString(mobileOtp).length !== OTP_LENGTH) ? "#afd6ff" : "#007bff"}` }}
                            className="main-action-button"
                        >
                            {isLoading ? 'Verifying...' : 'Continue'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AadhaarAuthentication;
