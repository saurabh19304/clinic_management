import React from 'react';
import LoginTabs from '../../../component/ABHA/LoginTabs';
import MobileNumber from '../../../component/ABHA/MobileNumber';
import AadhaarNumber from '../../../component/ABHA/AadhaarNumber';
import AbhaNumber from '../../../component/ABHA/AbhaNumber';
import { LoginProvider, useLogin } from '../../../../context/LoginContext';
import './Login.css';
import { ArrowLeft } from 'lucide-react';
function LoginContent() {
    const { activeTab } = useLogin(); // Get activeTab from context

    return (
        <div className="login-container">
            <button className='back-button' onClick={() => window.history.back()}>
                <ArrowLeft /> Back
            </button>
            <LoginTabs />
            {activeTab === 'mobile' && <MobileNumber />}
            {activeTab === 'aadhaar' && <AadhaarNumber />}
            {activeTab === 'abha' && <AbhaNumber />}
        </div>
    );
}

function Login() {
    return (
        <LoginProvider>
            <LoginContent />
        </LoginProvider>
    );
}

export default Login;