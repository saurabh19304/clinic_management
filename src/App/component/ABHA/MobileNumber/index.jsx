import React, { useState, useEffect, useRef } from 'react';
import { useLogin } from '../../../../context/LoginContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useProgress } from '../../../../context/ProgressContext';
import './MobileNumber.css';

const MobileNumber = () => {
    const {
        setTxnId, setMesssage, txnId, message,
        mobileNumber, setMobileNumber,
        profiles, setProfiles,
        finalProfile, setFinalProfile
    } = useLogin();
    const [otp, setOtp] = useState(Array(6).fill(''));
    const [timer, setTimer] = useState(90);
    const inputsRef = useRef([]);
    const [authResult, setAuthResult] = useState('failed');
    const navigate = useNavigate();
    const { setToken } = useProgress();
    const [selectedProfile, setSelectedProfile] = useState(null);

    const isValidMobileNumber = (number) => /^[0-9]{10}$/.test(number);

    useEffect(() => {
        const countdown = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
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
    };

    const formatTime = (seconds) => {
        const m = String(Math.floor(seconds / 60)).padStart(2, '0');
        const s = String(seconds % 60).padStart(2, '0');
        return `${m}:${s}`;
    };

    const handleNext = async () => {
        setOtp(Array(6).fill(''));
        try {
            const res = await axios.post('apiV1/abdm/verification/mobile-otp-generation/', {
                loginId: mobileNumber,
            });
            setTxnId(res.data.txnId);
            setMesssage(res.data.message);
        } catch (err) {
            console.error('In mobilenumber', err);
        }
    };

    const verifyOTP = async () => {
        try {
            const otpValue = otp.join('');
            const res = await axios.post('apiV1/abdm/verification/mobile-otp-verify/', {
                txnId, otp: otpValue,
            });
            localStorage.setItem('token', res.data.token);
            if (res.data.authResult === 'success') {
                setProfiles(res.data.accounts);
                setToken(res.data.token);
                if (res.data.accounts.length > 1) {
                    setAuthResult('success');
                } else {
                    localStorage.setItem('selectedProfile', JSON.stringify(res.data.accounts[0]));
                    setFinalProfile(res.data.accounts);
                    navigate('/abha/profile');
                }
            } else {
                alert(res.data.message);
            }
        } catch (err) {
            console.log(err);
        }
    };

    const handleProfileSelect = (profile) => {
        localStorage.setItem('selectedProfile', JSON.stringify(profile));
        setSelectedProfile(profile);
    };

    const handleViewProfile = () => {
        if (selectedProfile) {
            setFinalProfile(selectedProfile);
            navigate('/abha/profile');
        }
    };

    const ProfileCard = ({ profile, isSelected, onSelect }) => (
        <div className={`profile-card ${isSelected ? 'selected' : ''}`} onClick={() => onSelect(profile)}>
            <div className="profile-content">
                <div className="profile-photo">
                    {profile.profilePhoto ? (
                        <img src={`data:image/jpeg;base64,${profile.profilePhoto}`} alt={profile.name} />
                    ) : (
                        <div className="placeholder">{profile.name?.charAt(0) || 'N'}</div>
                    )}
                </div>
                <div className="profile-info">
                    <div className="profile-header">
                        <h3>{profile.name || 'Unknown Name'}</h3>
                        <input type="radio" checked={isSelected} onChange={() => onSelect(profile)} />
                    </div>
                    <div className="profile-status">Verified</div>
                    <div className="profile-details">
                        <div><label>ABHA Number</label><p>{profile.ABHANumber}</p></div>
                        <div><label>ABHA Address</label><p>{profile.preferredAbhaAddress}</p></div>
                    </div>
                </div>
            </div>
            <button onClick={(e) => { e.stopPropagation(); onSelect(profile); }}>
                {isSelected ? 'Selected' : 'Select Profile'}
            </button>
        </div>
    );

    return (
        <div className="mobile-number-container">
            {authResult === 'success' ? (
                <div className="profile-selection">
                    <h2>Select ABHA Profile</h2>
                    <p>Select the ABHA profile linked to the provided mobile number.</p>
                    <div className="profile-list">
                        {profiles.map((profile, i) => (
                            <ProfileCard key={i} profile={profile} isSelected={selectedProfile === profile} onSelect={handleProfileSelect} />
                        ))}
                    </div>
                    <button disabled={!selectedProfile} onClick={handleViewProfile} className="view-profile-btn">
                        View Profile →
                    </button>
                </div>
            ) : !txnId ? (
                <div className="mobile-input-form">
                    <label>Mobile number*</label>
                    <div className="mobile-input">
                        <span>+91</span>
                        <input
                            type="tel"
                            value={mobileNumber}
                            onChange={(e) => setMobileNumber(e.target.value)}
                            placeholder="Mobile number"
                        />
                    </div>
                    {!isValidMobileNumber(mobileNumber) && <p className="error">Please enter a valid 10-digit mobile number.</p>}
                    <button onClick={handleNext}>Next</button>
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
                        <span className="resend" onClick={handleNext}>Resend OTP</span>
                        <span>{formatTime(timer)} remaining</span>
                    </div>
                    <button onClick={verifyOTP} className="verify-btn">Next</button>
                </div>
            )}
        </div>
    );
};

export default MobileNumber;
