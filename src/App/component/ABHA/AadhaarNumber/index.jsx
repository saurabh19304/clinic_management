import React, { useState, useRef, useEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AadhaarNumber.css';

export default function AadhaarForm() {
  const [showAadhaar, setShowAadhaar] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [otp, setOtp] = useState(Array(6).fill(''));
  const [timer, setTimer] = useState(90); // 1:30 = 90 seconds
  const [isAadhaarValid, setIsAadhaarValid] = useState(false); // State to track Aadhaar validity
  const [aadhaarError, setAadhaarError] = useState(''); // State to store Aadhaar error message
  const inputsRef = useRef([]);
  const navigate = useNavigate();
  const [txnId, setTxnId] = useState(null);
  const [message, setMessage] = useState('');
  const [aadhaar, setAadhaar] = useState(['', '', '']); // Split Aadhaar into 3 parts
  const [resendEnabled, setResendEnabled] = useState(false);
  const [verifying, setVerifying] = useState(false)

  const handleAadhaarChange = (index, value) => {
    if (value.length > 4 || !/^\d*$/.test(value)) return; // Allow only digits and limit to 4 characters

    const newParts = [...aadhaar];
    newParts[index] = value;
    setAadhaar(newParts);

    const fullAadhaar = newParts.join('');
    if (fullAadhaar.length === 12) {
      setIsAadhaarValid(/^\d{12}$/.test(fullAadhaar)); // Validate Aadhaar number format
      setAadhaarError(''); // Clear error message
    } else {
      setIsAadhaarValid(false);
      setAadhaarError('Invalid Aadhaar number');
    }

    // Automatically move to the next input if the current input is filled
    if (value.length === 4 && index < 2) {
      const nextInput = document.getElementById(`aadhaar-input-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleNext = async () => {
    const fullAadhaar = aadhaar.join('');
    if (!agreed) {
      alert('Please agree to the terms and conditions.');
      return;
    }

    if (!isAadhaarValid) {
      setAadhaarError('Invalid Aadhaar number');
      return;
    }

    if (fullAadhaar.length !== 12) {
      alert('Please enter a Valid Aadhaar')
      return
    }

    setVerifying(true)

    try {
      setOtp(Array(6).fill(''));
      const otpResponse = await axios.post('apiV1/abdm/verification/aadhaar-otp-generation/', {
        loginId: fullAadhaar,
      });
      console.log(otpResponse);
      setTxnId(otpResponse.data.txnId);
      setMessage(otpResponse.data.message);
    } catch (error) {
      console.error(error);
      alert('Invalid Aadhaar number')
      setAadhaarError('Failed to validate Aadhaar number. Please try again.');
    } finally {
      setVerifying(false)
    }
  };

  const verifyOTP = async () => {
    setVerifying(true)
    try {
      const otpValue = otp.join('');
      const response = await axios.post('apiV1/abdm/verification/aadhaar-otp-verify/', {
        txnId: txnId,
        otp: otpValue,
      });
      localStorage.setItem('token', response.data.token);

      if (response.data.authResult === 'success') {
        navigate('/abha/profile');
      } else {
        alert(response.data.message);
      }

      console.log(response, 'verify otp');
    } catch (error) {
      console.log(error);
    } finally {
      setVerifying(false)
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
          setResendEnabled(true); // Enable resend button when timer reaches zero
          return 0;
        }
      });
    }, 1000);
    return () => clearInterval(countdown);
  }, []);

  const handleChange = (e, idx) => {
    const value = e.target.value.replace(/\D/, ''); // Only digits
    const newOtp = [...otp];
    newOtp[idx] = value; // Update the specific index with the new value
    setOtp(newOtp);

    // Move to the next input if the current input is filled
    if (value && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index, type) => {
    if (e.key === 'Backspace') {
      if (type === 'aadhaar' && aadhaar[index] === '' && index > 0) {
        const prevInput = document.getElementById(`aadhaar-input-${index - 1}`);
        if (prevInput) prevInput.focus();
      } else if (type === 'otp' && otp[index] === '' && index > 0) {
        const prevInput = inputsRef.current[index - 1];
        if (prevInput) prevInput.focus();
      }
    }
    else if (e.key === 'Enter') {
      if (type === 'aadhaar' && isAadhaarValid) {
        handleNext();
      } else if (type === 'otp' && checkOtp()) {
        verifyOTP();
      }
    }
  };

  const checkOtp = () => {
    const otpValue = otp.join('');

    if (otpValue.length != 6) {
      return false;

    }
    return true
  }

  return (
    <div className="aadhaar-form">
      {!txnId ? (
        <div className="aadhaar-form-container">
          {/* Aadhaar Number Section */}
          <div className="aadhaar-section">
            <label className="form-label">
              Aadhaar number <span className="required">*</span>
            </label>

            <div className="aadhaar-input-group">
              {aadhaar.map((part, index) => (
                <React.Fragment key={index}>
                  <input
                    id={`aadhaar-input-${index}`} // Add unique ID for each input
                    type={showAadhaar ? 'text' : 'password'}
                    value={part}
                    onChange={(e) => handleAadhaarChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, index, 'aadhaar')} // Specify type as 'aadhaar'
                    placeholder="0000"
                    maxLength={4}
                    className="aadhaar-input"
                  />
                  {index < 2 && <span className="separator">-</span>}
                </React.Fragment>
              ))}

              <button
                type="button"

                onClick={() => setShowAadhaar(!showAadhaar)}
                className="visibility-toggle"
              >
                {showAadhaar ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>
            {aadhaarError && (
              <p className="error-message">{aadhaarError}</p>
            )}
          </div>

          {/* Terms and Conditions */}
          <div className="terms-section">
            <h3 className="terms-title">Terms and Conditions</h3>

            <div className="terms-content">
              <p>
                I, hereby declare that I am voluntarily sharing my Aadhaar number and demographic information issued by UIDAI, with National Health Authority (NHA) for the sole purpose of creation of ABHA number. I understand that my ABHA number can be used and shared for purposes as may be notified by ABDM from time to time including provision of healthcare services. Further, I am aware that my personal identifiable information (Name, Address, Age, Date of Birth, Gender and Photograph) may be made available to the entities working in the National Digital Health Ecosystem (NDHE) which inter alia includes stakeholders and entities such as healthcare professionals (e.g. doctors), facilities (e.g. hospitals, laboratories) and data fiduciaries (e.g. health programmes), which are registered with or linked to the Ayushman Bharat Digital Mission (ABDM), and various processes there under. I authorize NHA to use my Aadhaar number for performing Aadhaar based authentication with UIDAI as per the provisions of the Aadhaar (Targeted Delivery of Financial and other Subsidies, Benefits and Services) Act, 2016 for the aforesaid purpose. I understand that UIDAI will share my e-KYC details, or response of "Yes" with NHA upon successful authentication. I have been duly informed about the option of using other IDs apart from Aadhaar; however, I consciously choose to use Aadhaar number for the purpose of availing benefits across the NDHE. I am aware that my personal identifiable information excluding Aadhaar number / VID number can be used and shared for purposes as mentioned above. I reserve the right to revoke the given consent at any point of time as per provisions of Aadhaar Act and Regulations.
              </p>
            </div>

            <div className="agreement-checkbox">
              <input
                type="checkbox"
                id="agree"
                checked={true}
                onChange={(e) => setAgreed(e.target.checked)}
                className="checkbox"
              />
              <label htmlFor="agree" className="checkbox-label">
                I agree
              </label>
            </div>
          </div>

          {/* Next Button */}
          <div className="button-container">
            <button
              onClick={handleNext}
              style={{ backgroundColor: `${!agreed || !isAadhaarValid ? "#afd6ff" : "#007bff"}` }}
              disabled={!agreed || !isAadhaarValid} // Disable button if Aadhaar is invalid or checkbox is not checked
              className={`next-button ${agreed && isAadhaarValid ? 'enabled' : 'disabled'}`}
            >
              Next
            </button>
          </div>
        </div>
      ) : (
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
      )}
    </div>
  );
}