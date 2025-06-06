import React, { createContext, useContext, useState } from 'react';

// Create the context
const LoginContext = createContext();

// Create a provider component
export const LoginProvider = ({ children }) => {
    const [activeTab, setActiveTab] = useState('mobile'); // Default tab is 'mobile'
    const [txnId, setTxnId] = useState('');
    const [message, setMessage] = useState('')
    const [mobileNumber, setMobileNumber] = useState('');
    const [aadhaar, setAadhaar] = useState(['', '', '']);
    const [abhaParts, setAbhaParts] = useState(['', '', '', '']);
    const [profiles, setProfiles] = useState({})
    const [finalProfile, setFinalProfile] = useState({})
    return (
        <LoginContext.Provider value={{ activeTab, setActiveTab, txnId, setTxnId, message, setMessage, mobileNumber, setMobileNumber, aadhaar, setAadhaar, abhaParts, setAbhaParts, profiles, setProfiles, finalProfile, setFinalProfile }}>
            {children}
        </LoginContext.Provider>
    );
};

// Custom hook to use the LoginContext
export const useLogin = () => {
    return useContext(LoginContext);
};