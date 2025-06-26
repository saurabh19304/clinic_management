import React from 'react';
import { useLogin } from '../../../../context/LoginContext';
import './LoginTabs.css';

const LoginTabs = () => {
    const { activeTab, setActiveTab } = useLogin();

    const tabs = [
        { id: 'mobile', label: 'Mobile Number' },
        { id: 'aadhaar', label: 'Aadhaar Number' },
        { id: 'abha', label: 'ABHA Number' },
    ];

    return (
        <div className="login-tabs-container">

            <h1 className="login-title">
                Login To Your ABHA
            </h1>
            <div className="tabs-wrapper">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`tab-button ${activeTab === tab.id ? 'tab-active' : 'tab-inactive'}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default LoginTabs;