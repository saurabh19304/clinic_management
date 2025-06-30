import React, { useEffect, useState } from 'react'
import { useProgress } from '../../../../context/ProgressContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './ABHA_AddressCreation.css';

function ABHA_AddressCreation() {
    const [abhaAddress, setABHAAddress] = useState('');
    const { txnId, token } = useProgress();
    const [suggestions, setSuggestions] = useState([])
    const navigate = useNavigate()
    const [verifying, setVerifying] = useState(false)
    const handleSuggestionClick = (suggestion) => {
        setABHAAddress(suggestion);
    };

    useEffect(() => {
        setVerifying(true)
        const suggestAddress = async () => {
            try {
                const response = await axios.post('apiV1/abdm/enrollment/address-suggestion/', {
                    txnId: txnId,
                    token: token
                })
                setVerifying(false)
                setSuggestions(response.data.abhaAddressList)
                console.log(response)

            } catch (error) {
                alert('Error in fetching suggestions.')
                console.error('Error in finding suggestions', error)
            } finally {

            }

        }
        suggestAddress()

    }, [token, txnId])

    const handleCreateABHA = async () => {
        setVerifying(true)

        if (!abhaAddress) {
            alert('Please select a valid AbhaAddress from the suggestions')
            return
        }

        if (abhaAddress.trim()) {
            console.log('Creating ABHA with address:', abhaAddress + '@abdm');
            // Add your ABHA creation logic here
            try {
                const response = await axios.post('apiV1/abdm/enrollment/address/', {
                    txnId: txnId,
                    abhaAddress: abhaAddress,
                    token: token
                })
                navigate('/abha/profile')

                console.log("ABHA address creation", response)

            } catch (error) {
                alert('ABHA Creation failed')
                console.log(error)
            } finally {
                setVerifying(false)
            }

        }
    };

    const isValidLength = abhaAddress.length >= 8 && abhaAddress.length <= 18;
    const hasValidChars = /^[a-zA-Z0-9._]*$/.test(abhaAddress);
    const isValid = isValidLength && hasValidChars && abhaAddress.trim() !== '';

    return (
        <div className="abha-creation-container">
            <h1 className="abha-title">
                Create Your Unique ABHA Address
            </h1>

            <p className="abha-description">
                ABHA (Ayushman Bharat Health Account) address is a unique username that allows you to share and access your health records digitally. It is similar to an email address, but it is only used for health records.
            </p>

            <p className="abha-requirements">
                To create ABHA address, it should have Min - 8 characters, Max - 18 characters, special characters allowed - 1 dot (.) and/or 1 underscore (_).
            </p>

            <div className="address-input-section">
                <label htmlFor="abhaAddress" className="address-label">
                    Enter ABHA address<span className="required">*</span>
                </label>

                <div className="address-input-container">
                    <input
                        type="text"
                        id="abhaAddress"
                        value={abhaAddress}
                        onChange={(e) => setABHAAddress(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && isValid) {
                                handleCreateABHA();
                            }
                        }}
                        placeholder="Enter ABHA address"
                        className="address-input"
                        maxLength={18}
                    />
                    <div className="address-suffix">
                        @abdm
                    </div>
                </div>

                {abhaAddress && !isValid && (
                    <p className="validation-error">
                        Address must be 8-18 characters and can only contain letters, numbers, dots (.), and underscores (_)
                    </p>
                )}
            </div>

            <div className="suggestions-section">
                <p className="suggestions-text">
                    <span className="suggestions-label">Suggestions:</span>{' '}
                    {suggestions.map((suggestion, index) => (
                        <span key={index}>
                            <button
                                onClick={() => handleSuggestionClick(suggestion)}
                                className="suggestion-button"
                            >
                                {suggestion}
                            </button>
                            {index < suggestions.length - 1 && ', '}
                        </span>
                    ))}
                </p>
            </div>

            <div className="create-button-container">
                <button
                    onClick={handleCreateABHA}
                    disabled={!isValid && verifying}
                    className={`create-button ${isValid ? 'enabled' : 'disabled'}`}
                >
                    Create ABHA
                </button>
            </div>
        </div>
    );
}

export default ABHA_AddressCreation