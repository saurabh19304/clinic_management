import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useProgress } from '../../../../context/ProgressContext';
import axios from 'axios';
import './ConcentCollection.css';
export default function ConcentCollection() {
    const { setCurrentStep, setMessage, setTxnId } = useProgress();
    const [aadhaarNumber, setAadhaarNumber] = useState(['', '', '']);
    const [isAadhaarVisible, setIsAadhaarVisible] = useState(true);
    const [isAadhaarValid, setIsAadhaarValid] = useState(false);
    const [isAadhaarConfirmed, setIsAadhaarConfirmed] = useState(false);
    const [aadhaarError, setAadhaarError] = useState('');
    const [hasConsent, setHasConsent] = useState(false);
    const [consentError, setConsentError] = useState('');
    const { setAadhaar } = useProgress();
    const [verifying, setVerifying] = useState(false)

    const handleAadhaarChange = (index, value) => {
        if (value.length > 4) return; // Prevent entering more than 4 digits

        const newAadhaar = [...aadhaarNumber];
        newAadhaar[index] = value;
        setAadhaarNumber(newAadhaar);
        setIsAadhaarConfirmed(false);
        setAadhaarError('');

        const id = newAadhaar[0] + newAadhaar[1] + newAadhaar[2];
        if (id.length === 12) {
            setIsAadhaarValid(/^\d{12}$/.test(id)); // Mark Aadhaar as valid
        } else {
            setIsAadhaarValid(false); // Mark Aadhaar as invalid
        }

        // Automatically move to the next input
        if (value.length === 4 && index < 2) {
            const nextInput = document.getElementById(`aadhaar-input-${index + 1}`);
            if (nextInput) nextInput.focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === 'Backspace' && aadhaarNumber[index] === '' && index > 0) {
            const prevInput = document.getElementById(`aadhaar-input-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
        else if (e.key === 'Enter') {
            confirmAadhaar();
        }
    };

    const confirmAadhaar = () => {
        const id = aadhaarNumber.join('');
        if (!/^\d{12}$/.test(id)) {
            setIsAadhaarValid(false);
            setIsAadhaarConfirmed(false);
            setAadhaarError('Please enter a valid 12-digit Aadhaar number.');
            return;
        }
        setIsAadhaarValid(true);
        setIsAadhaarConfirmed(true);
        setAadhaarError('');
        setAadhaar(id);
    };

    const nextProcess = async () => {
        const id = aadhaarNumber.join('');
        if (!isAadhaarConfirmed) {
            setAadhaarError('Please confirm Aadhaar number before proceeding.');
            return;
        }
        if (!isAadhaarValid || id.length !== 12) {
            setAadhaarError('Please enter a valid Aadhaar number.');
            return;
        }
        if (!hasConsent) {
            setConsentError('Please provide your consent before proceeding.');
            return;
        }
        setConsentError('');
        setVerifying(true)
        try {
            const response = await axios.post('apiV1/abdm/enrollment/aadhaar/otp/', { loginId: id });
            setMessage(response.data.message);
            setTxnId(response.data.txnId);
            setCurrentStep(2); // Proceed to the next step
        } catch (error) {
            console.log('Error in verifying Aadhaar', error);
            if (error?.response?.data?.error?.message) {
                alert(error.response.data.error.message);
            } else {
                alert('Invalid Aadhaar number. Please try again.');
            }
        } finally {
            setVerifying(false)
        }
    };

    const sendOtpDisabled = !isAadhaarConfirmed || verifying || !hasConsent;

    return (
        <div>

            <div className="consent-collection-container">
                <div className="form-content">
                    <div className="aadhaar-section">
                        <label className="form-label">
                            Aadhaar number<span className="required-asterisk">*</span>
                        </label>
                        <div className="aadhaar-input-group">
                            <input
                                id="aadhaar-input-0"
                                type={isAadhaarVisible ? 'number' : 'password'}
                                maxLength={4}
                                value={aadhaarNumber[0]}
                                onChange={(e) => handleAadhaarChange(0, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(e, 0)} // Handle backspace
                                placeholder="0000"
                                className="aadhaar-input"
                            />
                            <span className="aadhaar-separator">-</span>
                            <input
                                id="aadhaar-input-1"
                                type={isAadhaarVisible ? 'number' : 'password'}
                                maxLength={4}
                                value={aadhaarNumber[1]}
                                onChange={(e) => handleAadhaarChange(1, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(e, 1)} // Handle backspace
                                placeholder="0000"
                                className="aadhaar-input"
                            />
                            <span className="aadhaar-separator">-</span>
                            <input
                                id="aadhaar-input-2"
                                type={isAadhaarVisible ? 'number' : 'password'}
                                maxLength={4}
                                value={aadhaarNumber[2]}
                                onChange={(e) => handleAadhaarChange(2, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(e, 2)} // Handle backspace
                                placeholder="0000"
                                className="aadhaar-input"
                            />
                            <button
                                type="button"
                                onClick={() => setIsAadhaarVisible(!isAadhaarVisible)}
                                className="visibility-toggle"
                            >
                                {isAadhaarVisible ? <Eye size={20} /> : <EyeOff size={20} />}
                            </button>
                        </div>
                        {aadhaarError && (
                            <p className="error-message">{aadhaarError}</p>
                        )}
                        <button
                            type="button"
                            onClick={confirmAadhaar}
                            disabled={verifying || aadhaarNumber.join('').length !== 12}
                            className="next-button"
                            style={{
                                marginTop: '12px',
                                backgroundColor: `${(verifying || aadhaarNumber.join('').length !== 12) ? "#afd6ff" : "#007bff"}`,
                                cursor: (verifying || aadhaarNumber.join('').length !== 12) ? 'not-allowed' : 'pointer'
                            }}
                        >
                            Confirm Aadhaar
                        </button>
                        {isAadhaarConfirmed && !aadhaarError && (
                            <p style={{ color: '#1f8b4c', marginTop: '8px' }}>
                                Aadhaar number confirmed.
                            </p>
                        )}
                    </div>

                    <div className="terms-section">
                        <div className="terms-header">
                            <span className="terms-title">Terms and Conditions</span>
                            <span className="collapse-icon">▲</span>
                        </div>
                        <div className="terms-content">
                            I, hereby declare that I am voluntarily sharing my Aadhaar number and demographic information issued by UIDAI, with National Health Authority (NHA) for the sole purpose of creation of ABHA number. I understand that my ABHA number can be used and shared for purposes as may be notified by ABDM from time to time including provision of healthcare services. Further, I am aware that my personal identifiable information (Name, Address, Age, Date of Birth, Gender and Photograph) may be made available to the entities working in the National Digital Health Ecosystem (NDHE) which inter alia includes stakeholders and entities such as healthcare professionals (e.g. doctors), facilities (e.g. hospitals, laboratories) and data fiduciaries (e.g. health programmes), which are registered with or linked to the Ayushman Bharat Digital Mission (ABDM), and various processes there under. I authorize NHA to use my Aadhaar number for performing Aadhaar based authentication with UIDAI as per the provisions of the Aadhaar (Targeted Delivery of Financial and other Subsidies, Benefits and Services) Act, 2016 for the aforesaid purpose. I understand that UIDAI will share my e-KYC details, or response of "Yes" with NHA upon successful authentication. I have been duly informed about the option of using other IDs apart from Aadhaar; however, I consciously choose to use Aadhaar number for the purpose of availing benefits across the NDHE. I am aware that my personal identifiable information excluding Aadhaar number / VID number can be used and shared for purposes as mentioned above. I reserve the right to revoke the given consent at any point of time as per provisions of Aadhaar Act and Regulations.
                        </div>
                        <div className="consent-section">
                            <div className="checkbox-group">
                                <input
                                    type="checkbox"
                                    id="agree"
                                    checked={hasConsent}
                                    onChange={(event) => {
                                        setHasConsent(event.target.checked);
                                        if (consentError) {
                                            setConsentError('');
                                        }
                                    }}
                                    className="consent-checkbox"
                                />
                                <label htmlFor="agree" className="consent-label">I agree</label>
                            </div>
                            {consentError && (
                                <p className="error-message">{consentError}</p>
                            )}
                        </div>
                    </div>

                    <div className="action-buttons">
                        <a href="/abha" className="cancel-button">
                            Back
                        </a>
                        <button
                            disabled={sendOtpDisabled}
                            style={{ backgroundColor: `${sendOtpDisabled ? "#afd6ff" : "#007bff"}` }}
                            onClick={nextProcess}
                            className="next-button"
                        >
                            Send OTP
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
