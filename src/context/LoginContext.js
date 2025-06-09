import React, { createContext, useContext, useState } from 'react';

// Create the context
const LoginContext = createContext();

// Create a provider component
export const LoginProvider = ({ children }) => {
    const [activeTab, setActiveTab] = useState('mobile'); // Default tab is 'mobile'
    return (
        <LoginContext.Provider value={{ activeTab, setActiveTab }}>
            {children}
        </LoginContext.Provider>
    );
};

// Custom hook to use the LoginContext
export const useLogin = () => {
    return useContext(LoginContext);
};