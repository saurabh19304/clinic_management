import React, { useState } from 'react'
import aadhar from "../../../assest/abhalogos/aadharLogo.svg"
import { useNavigate, useLocation } from 'react-router-dom'
import './Home.css'
import Logo from "../../../assest/images/welldone.png";
import { ArrowLeft } from 'lucide-react';

function Home() {
    const navigate = useNavigate();
    const location = useLocation();
    const [selectedCard, setSelectedCard] = useState(null);

    const handleBack = () => {
        try {
            const savedContext = JSON.parse(localStorage.getItem('abhaPatientLinkContext') || '{}');
            if (savedContext?.returnTo) {
                navigate(savedContext.returnTo);
                return;
            }
        } catch (e) {
            console.warn("Failed to parse abhaPatientLinkContext:", e);
        }

        const searchParams = new URLSearchParams(location.search);
        const patientId = searchParams.get('patientId');
        if (patientId) {
            navigate(`/patient-profile?patientId=${patientId}`);
            return;
        }

        if (window.history.length > 1) {
            navigate(-1);
        } else {
            navigate('/');
        }
    };

    const handleCardClick = (cardType) => {
        setSelectedCard(cardType); // Update the selected card
        navigate(`/abha/register${location.search || ''}`); // Preserve query params like patientId
    };

    return (
        <div className='home-container'>
            <div className='home-nav-header' style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', width: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <button
                        type="button"
                        className='back-button'
                        onClick={handleBack}
                        title="Back to previous screen"
                        aria-label="Back to previous screen"
                        style={{
                            backgroundColor: '#f97316',
                            border: '1px solid #f97316',
                            width: '38px',
                            height: '38px',
                            borderRadius: '50%',
                            cursor: 'pointer',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: 0,
                            boxShadow: '0 2px 6px rgba(249, 115, 22, 0.35)',
                            transition: 'all 0.2s ease',
                            flexShrink: 0
                        }}
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <img
                        src={Logo}
                        style={{ cursor: "pointer" }}
                        onClick={() => navigate("/")}
                        alt="welldone"
                        height={50}
                    />
                </div>
            </div>

            <div className='header-section'>
                <p className='main-title'>Create ABHA Number</p>
            </div>

            {/* Cards starts here */}
            <div className="cards-container">
                <div
                    className={`card ${selectedCard === 'aadhaar' ? 'card-selected' : ''}`}
                    onClick={() => handleCardClick('aadhaar')}
                >
                    <div className="card-image">
                        <img
                            src={aadhar}
                            alt="Aadhaar Logo"
                            className="logo-image"
                        />
                    </div>
                    <div className="card-content">
                        <p className="card-text">Create your ABHA number using</p>
                        <p className="card-highlight aadhaar-highlight">Aadhaar</p>
                    </div>
                </div>

                {selectedCard && (
                    <div className="selection-indicator">
                        Selected: {selectedCard === 'aadhaar' ? 'Aadhaar' : 'Driving License'}
                    </div>
                )}
            </div>

            <div className="login-section">
                <span className="login-text">Already have ABHA number? </span>
                <span
                    onClick={() => navigate(`/abha/login${location.search || ''}`)}
                    className="login-link"
                    style={{ cursor: 'pointer' }}
                >
                    Login
                </span>
            </div>
        </div>
    )
}

export default Home