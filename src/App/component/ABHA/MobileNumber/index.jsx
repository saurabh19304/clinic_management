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
    const [accounts, setAccounts] = useState([]);
    const [selectedAccount, setSelectedAccount] = useState(null);
    const [xTokenStore, setXTokenStore] = useState('');
    const [viewMode, setViewMode] = useState('input-mobile');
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
            setViewMode('input-otp');
        } catch (err) {
            alert('User not found with this mobile number');
            console.error('Error in mobile number OTP generation:', err);
        } finally {
            setSendingOtp(false);
        }
    };

    // const finalizeUserVerification = async (currentTxnId, abhaNumber, xToken) => {
    //     setVerifying(true);
    //     try {


    //         const newResponse = await axios.post('apiV1/abdm/verification/user-verification/', {
    //             txnId: currentTxnId,
    //             abhaNumber: abhaNumber,
    //             Ttoken: xToken
    //         });

    //         const abhaToken = newResponse.data.abhaToken || newResponse.data.token;
    //         if (!abhaToken) {
    //             alert('Could not retrieve ABHA token. Please try again.');
    //             return;
    //         }
    //         localStorage.setItem('token', abhaToken);

    //         if (newResponse.data.profile) {
    //             localStorage.setItem('abha_profile', JSON.stringify(newResponse.data.profile));
    //         }

    //         notifyABHAVerificationUpdate();
    //         navigate('/abha/profile');
    //     } catch (error) {
    //         console.error('Error in user verification:', error);
    //         alert('Error in user verification. Please try again later.');
    //     } finally {
    //         setVerifying(false);
    //     }
    // };

    const finalizeUserVerification = async (
    currentTxnId,
    abhaNumber,
    xToken
) => {
    setVerifying(true);

    try {
        console.log('Finalizing ABHA verification:', {
            txnId: currentTxnId,
            abhaNumber: abhaNumber,
            hasToken: !!xToken
        });

        const newResponse = await axios.post(
            'apiV1/abdm/verification/user-verification/',
            {
                txnId: currentTxnId,
                abhaNumber: abhaNumber,
                Ttoken: xToken
            }
        );

        console.log(
            'User verification response:',
            newResponse.data
        );

        const abhaToken =
            newResponse.data.abhaToken ||
            newResponse.data.token;

        if (!abhaToken) {
            alert(
                newResponse.data.message ||
                'Could not retrieve ABHA token. Please try again.'
            );
            return;
        }

        localStorage.setItem('token', abhaToken);

        if (newResponse.data.profile) {
            localStorage.setItem(
                'abha_profile',
                JSON.stringify(newResponse.data.profile)
            );
        }

        notifyABHAVerificationUpdate();
        navigate('/abha/profile');

    } catch (error) {
        console.error(
            'Error in user verification:',
            error.response?.data || error
        );

        alert(
            error.response?.data?.message ||
            'Error in user verification. Please try again later.'
        );
    } finally {
        setVerifying(false);
    }
};

   

    const handleAccountConfirm = () => {
        if (!selectedAccount) return;
        finalizeUserVerification(txnId, selectedAccount.ABHANumber, xTokenStore);
    };

    // const verifyOTP = async () => {
    //     const otpValue = getOtpString(otp);

    //     if (otpValue.length !== 6 || verifying) {
    //         if (otpValue.length !== 6) {
    //             alert('Enter a Valid OTP!');
    //         }
    //         return;
    //     }

    //     setVerifying(true);

    //     try {
    //         const res = await axios.post('apiV1/abdm/verification/mobile-otp-verify/', {
    //             txnId, otp: otpValue,
    //         });
         
    //         const updatedTxnId = res.data.txnId;
    //         setTxnId(updatedTxnId);

    //         if (res.data.authResult === 'success') {
    //             const xToken = res.data.abhaToken || res.data.token;
    //             const accountsList = res.data.accounts || [];

    //             if (accountsList.length === 0) {
    //                 if (res.data.profile) {
    //                     localStorage.setItem('token', xToken);
    //                     localStorage.setItem('abha_profile', JSON.stringify(res.data.profile));
    //                     notifyABHAVerificationUpdate();
    //                     navigate('/abha/profile');
    //                 } else {
    //                     alert('No ABHA accounts found linked to this mobile number.');
    //                 }
    //                 return;
    //             }

    //             if (accountsList.length === 1) {
    //                 await finalizeUserVerification(updatedTxnId, accountsList[0].ABHANumber, xToken);
    //             } else {
    //                 setAccounts(accountsList);
    //                 setXTokenStore(xToken);
    //                 setViewMode('select-account');
    //             }
    //         } else {
    //             alert(res.data.message || 'OTP verification failed. Please try again.');
    //         }
    //     } catch (err) {
    //         console.error('Error in OTP verification:', err);
    //         alert('Error in OTP verification. Please try again.');
    //     } finally {
    //         setVerifying(false);
    //     }
    // };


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
        const res = await axios.post(
            'apiV1/abdm/verification/mobile-otp-verify/',
            {
                txnId: txnId,
                otp: otpValue,
            }
        );

        console.log('OTP verification response:', res.data);

        if (res.data.authResult !== 'success') {
            alert(
                res.data.message ||
                'OTP verification failed. Please try again.'
            );
            return;
        }

        // Get ABHA token from response
        const xToken = res.data.abhaToken || res.data.token;

        if (!xToken) {
            alert('ABHA token was not received.');
            return;
        }

        // Check if accounts are directly returned by backend
        const accountsList = res.data.accounts || [];

        // --------------------------------------------------
        // CASE 1: Backend returned ABHA accounts
        // --------------------------------------------------
        if (accountsList.length > 0) {

            const updatedTxnId = res.data.txnId || txnId;

            setTxnId(updatedTxnId);

            // Only one ABHA account
            if (accountsList.length === 1) {
                await finalizeUserVerification(
                    updatedTxnId,
                    accountsList[0].ABHANumber,
                    xToken
                );
            }

            // Multiple ABHA accounts
            else {
                setAccounts(accountsList);
                setXTokenStore(xToken);
                setViewMode('select-account');
            }

            return;
        }

        // --------------------------------------------------
        // CASE 2: No accounts returned
        // Extract ABHA number and txnId from ABHA token
        // --------------------------------------------------

        const decodeJwtPayload = (token) => {
            try {
                const payload = token.split('.')[1];

                const base64 = payload
                    .replace(/-/g, '+')
                    .replace(/_/g, '/');

                const decodedPayload = atob(base64);

                return JSON.parse(decodedPayload);
            } catch (error) {
                console.error('Error decoding ABHA token:', error);
                return null;
            }
        };

        const tokenPayload = decodeJwtPayload(xToken);

        console.log('Decoded ABHA token:', tokenPayload);

        if (!tokenPayload) {
            alert('Unable to read ABHA token.');
            return;
        }

        // Get ABHA number from token
        const extractedAbhaNumber = tokenPayload.abhaNumber;

        // Get transaction ID from token
        const extractedTxnId =
            tokenPayload.txnId ||
            res.data.txnId ||
            txnId;

        console.log('Extracted ABHA Number:', extractedAbhaNumber);
        console.log('Extracted Transaction ID:', extractedTxnId);

        if (!extractedAbhaNumber) {
            alert('ABHA number was not found in the verification response.');
            return;
        }

        if (!extractedTxnId) {
            alert('Transaction ID was not found in the verification response.');
            return;
        }

        setTxnId(extractedTxnId);
        setXTokenStore(xToken);

        // Finalize ABHA verification
        await finalizeUserVerification(
            extractedTxnId,
            extractedAbhaNumber,
            xToken
        );

    } catch (err) {
        console.error(
            'Error in OTP verification:',
            err.response?.data || err
        );

        alert(
            err.response?.data?.message ||
            'Error in OTP verification. Please try again.'
        );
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
            {viewMode === 'input-mobile' && (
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
            )}

            {viewMode === 'input-otp' && (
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

            {viewMode === 'select-account' && (
                <div className="profile-selection">
                    <h2>Select your ABHA Account</h2>
                    <p>Multiple ABHA numbers are linked to this mobile. Please select one to proceed.</p>
                    <div className="profile-list">
                        {accounts.map((account, idx) => (
                            <div
                                key={idx}
                                className={`profile-card ${selectedAccount?.ABHANumber === account.ABHANumber ? 'selected' : ''}`}
                                onClick={() => setSelectedAccount(account)}
                            >
                                <div className="profile-content">
                                    <div className="placeholder">
                                        {account.name ? account.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'A'}
                                    </div>
                                    <div className="profile-info">
                                        <div className="profile-header">
                                            <h3>{account.name}</h3>
                                        </div>
                                        <div className="profile-details">
                                            <p><strong>ABHA Number:</strong> {account.ABHANumber}</p>
                                            <p><strong>ABHA Address:</strong> {account.preferredAbhaAddress || account.abhaAddress || 'N/A'}</p>
                                            <p><strong>Gender:</strong> {account.gender === 'M' ? 'Male' : account.gender === 'F' ? 'Female' : 'Other'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button
                        style={{
                            backgroundColor: `${!selectedAccount || verifying ? "#afd6ff" : "#007bff"}`,
                            cursor: (!selectedAccount || verifying) ? 'not-allowed' : 'pointer'
                        }}
                        disabled={!selectedAccount || verifying}
                        onClick={handleAccountConfirm}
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