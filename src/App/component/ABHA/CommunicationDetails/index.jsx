import React, { useState } from 'react';
import { useProgress } from '../../../../context/ProgressContext';
import axios from 'axios';
import './CommunicationDetails.css';

function CommunicationDetails() {
    const [email, setEmail] = useState('');
    const [showSuccessMessage, setShowSuccessMessage] = useState(true);
    const [showNextButton, setShowNextButton] = useState(false); // State to show the "Next" button
    const { token, setCurrentStep } = useProgress();
    const [verifying, setVerifying] = useState(false)
    const handleEmailChange = (e) => {
        setEmail(e.target.value);
    };

    const handleVerify = async () => {

        if (!email) {
            alert('Please enter a Valid email address')
            return;
        }

        if (email && isValidEmail(email)) {
            setVerifying(true)
            try {
                const response = await axios.post('apiV1/abdm/enrollment/email/verify-otp/', {
                    email: email,
                    token: token,
                });
                alert(response.data.message); // Show alert with response message
                setShowNextButton(true); // Show the "Next" button
            } catch (error) {
                console.log('Error in email verification', error);
                alert('Failed to send verification link. Please try again.')
            } finally {
                setVerifying(false)
            }
        } else {
            alert('Please enter a valid email address');
        }
    };

    const handleSkipForNow = () => {
        console.log('User chose to skip email verification');
        setCurrentStep(4);
        alert('Email verification skipped');
    };

    const handleNext = () => {
        setCurrentStep(4); // Proceed to the next step
    };

    const isValidEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleCloseSuccessMessage = () => {
        setShowSuccessMessage(false);
    };

    return (
        <div className="communication-container">
            {/* Success Message Banner */}
            {showSuccessMessage && (
                <div className="success-banner">
                    <div className="success-content">
                        <div className="success-icon-wrapper">
                            <svg className="success-icon" fill="currentColor" viewBox="0 0 20 20">
                                <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        </div>
                        <div className="success-message">
                            <p className="success-text">
                                Mobile number has been saved and will be used for all your ABHA communications.
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleCloseSuccessMessage}
                        className="close-button"
                    >
                        <span className="sr-only">Close</span>
                        <svg className="close-icon" fill="currentColor" viewBox="0 0 20 20">
                            <path
                                fillRule="evenodd"
                                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                clipRule="evenodd"
                            />
                        </svg>
                    </button>
                </div>
            )}

            {/* Email Address Input Section */}
            <div className="email-section">
                <div className="email-input-group">
                    <label htmlFor="email" className="email-label">
                        Enter email address
                    </label>
                    <div className="input-with-button">
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={handleEmailChange}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && email) {
                                    handleVerify();
                                }
                            }}
                            placeholder="Enter email address"
                            className="email-input"
                        />
                        <button
                            onClick={handleVerify}
                            disabled={!email && verifying}
                            className="verify-button"
                        >
                            Verify
                        </button>
                    </div>
                </div>

                {/* Info Message */}
                <div className="info-message">
                    <div className="info-icon-wrapper">
                        <svg className="info-icon" fill="currentColor" viewBox="0 0 20 20">
                            <path
                                fillRule="evenodd"
                                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                clipRule="evenodd"
                            />
                        </svg>
                    </div>
                    <p className="info-text">
                        This <span className="email-emphasis">Email address</span> will be used for all communications related to ABHA.
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="action-buttons">
                    {!showNextButton && (
                        <button
                            onClick={handleSkipForNow}
                            className="skip-button"
                        >
                            Skip For Now
                        </button>
                    )}
                    {showNextButton && (
                        <button
                            onClick={handleNext}
                            className="next-button"
                        >
                            Next
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default CommunicationDetails;