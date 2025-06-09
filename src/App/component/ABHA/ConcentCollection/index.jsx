import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useProgress } from '../../../../context/ProgressContext';
import axios from 'axios';
import './ConcentCollection.css'; // Assuming you have a CSS file for styling
export default function ConcentCollection() {
    const { setCurrentStep, setMessage, setTxnId } = useProgress();
    const [aadhaarNumber, setAadhaarNumber] = useState(['', '', '']);
    const [agreeToTerms, setAgreeToTerms] = useState(true);
    const [isAadhaarVisible, setIsAadhaarVisible] = useState(true);
    const [isAadhaarValid, setIsAadhaarValid] = useState(false); // State to track Aadhaar validity
    const [showConsentError, setShowConsentError] = useState(false); // State to track consent error
    const { setAadhaar } = useProgress();

    const handleAadhaarChange = (index, value) => {
        if (value.length > 4) return; // Prevent entering more than 4 digits

        const newAadhaar = [...aadhaarNumber];
        newAadhaar[index] = value;
        setAadhaarNumber(newAadhaar);

        const id = newAadhaar[0] + newAadhaar[1] + newAadhaar[2];
        if (id.length === 12) {
            setIsAadhaarValid(true); // Mark Aadhaar as valid
        } else {
            setIsAadhaarValid(false); // Mark Aadhaar as invalid
        }

        // Automatically move to the next input
        if (value.length === 4 && index < 2) {
            const nextInput = document.getElementById(`aadhaar-input-${index + 1}`);
            if (nextInput) nextInput.focus();
        }
    };

    const nextProcess = async () => {
        if (!agreeToTerms) {
            setShowConsentError(true); // Show error message if checkbox is not checked
            return;
        }

        if (!isAadhaarValid) {
            alert('Please enter a valid Aadhaar number.');
            return;
        }

        try {
            const id = aadhaarNumber.join('');
            const response = await axios.post('apiV1/abdm/enrollment/aadhaar/otp/', { loginId: id });
            console.log(response);
            setAadhaar(id);
            setMessage(response.data.message);
            setTxnId(response.data.txnId);
            setCurrentStep(2); // Proceed to the next step
        } catch (error) {
            console.log('Error in verifying Aadhaar', error);
            if (error?.response?.data?.loginId) {
                alert(error.response.data.loginId);
            } else {
                alert('An error occurred while processing your request. Please try again later.');
            }
        }
    };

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
                                type={isAadhaarVisible ? 'text' : 'password'}
                                maxLength={4}
                                value={aadhaarNumber[0]}
                                onChange={(e) => handleAadhaarChange(0, e.target.value)}
                                placeholder="0000"
                                className="aadhaar-input"
                            />
                            <span className="aadhaar-separator">-</span>
                            <input
                                id="aadhaar-input-1"
                                type={isAadhaarVisible ? 'text' : 'password'}
                                maxLength={4}
                                value={aadhaarNumber[1]}
                                onChange={(e) => handleAadhaarChange(1, e.target.value)}
                                placeholder="0000"
                                className="aadhaar-input"
                            />
                            <span className="aadhaar-separator">-</span>
                            <input
                                id="aadhaar-input-2"
                                type={isAadhaarVisible ? 'text' : 'password'}
                                maxLength={4}
                                value={aadhaarNumber[2]}
                                onChange={(e) => handleAadhaarChange(2, e.target.value)}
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
                        {!isAadhaarValid && (
                            <p className="error-message">Please enter a valid Aadhaar number.</p>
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
                                    checked={true}
                                    onChange={() => {
                                        setAgreeToTerms(!agreeToTerms);
                                        setShowConsentError(false);
                                    }}
                                    className="consent-checkbox"
                                />
                                <label htmlFor="agree" className="consent-label">I agree</label>
                            </div>
                        </div>
                        {showConsentError && (
                            <p className="consent-error">
                                Please provide consent by clicking on "I agree".
                            </p>
                        )}
                    </div>

                    <div className="action-buttons">
                        <button className="cancel-button">
                            Cancel
                        </button>
                        <button
                            onClick={nextProcess}
                            className="next-button"
                        >
                            Next
                        </button>
                    </div>
                </div>

                <div className="page-indicator">1/4</div>
            </div>
        </div>
    );
}