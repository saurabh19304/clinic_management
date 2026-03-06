import React, { createContext, useContext, useState } from 'react';
import { getErrorMessage } from '../App/utils/errorHelper';

// Create the context with a default value
const ProgressContext = createContext({
    currentStep: 1,
    setCurrentStep: () => { }
});

// Create a provider component
export const ProgressProvider = ({ children }) => {
    const [currentStep, setCurrentStep] = useState(1);// Default step is 1
    const [message, setMessageState] = useState('');
    const [txnId, setTxnId] = useState('')
    const [token, setToken] = useState('')
    const [aadhaar, setAadhaar] = useState('')
    const [profile, setProfile] = useState({});

    const setMessage = (nextMessage) => {
        if (typeof nextMessage === 'string') {
            setMessageState(nextMessage);
            return;
        }
        setMessageState(getErrorMessage(nextMessage, ''));
    };

    return (
        <ProgressContext.Provider value={{ currentStep, setCurrentStep, message, setMessage, txnId, setTxnId, token, setToken, aadhaar, setAadhaar, profile, setProfile }}>
            {children}
        </ProgressContext.Provider>
    );
};

// Custom hook to use the ProgressContext with error checking
export const useProgress = () => {
    const context = useContext(ProgressContext);

    // Optional: Add error checking to ensure the hook is used within a provider
    if (!context) {
        throw new Error('useProgress must be used within a ProgressProvider');
    }

    return context;
};
