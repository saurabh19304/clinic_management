import React, { useState } from 'react'
import aadhar from "../../../assest/abhalogos/aadharLogo.svg"
import dl from "../../../assest/abhalogos/DL-logo.svg"
import { useNavigate } from 'react-router-dom'
import './Home.css'
import Logo from "../../../assest/images/welldone.png";
function Home() {
    const navigate = useNavigate();
    const [selectedCard, setSelectedCard] = useState(null);
    const handleCardClick = (cardType) => {
        setSelectedCard(cardType); // Update the selected card
        navigate('/abha/register'); // Navigate to the desired route
    };

    return (
        <div className='home-container'>
            <img
                src={Logo}
                style={{ cursor: "pointer" }}
                onClick={() => navigate("/")}
                alt="welldone"
                height={55}
            />
            <div className='header-section'>
                <p className='main-title'>Create ABHA Number</p>
                <p className='subtitle'>Please choose one of the below option to start with the creation of your ABHA</p>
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

                {/* <div
                    className={`card ${selectedCard === 'license' ? 'card-selected' : ''}`}
                    onClick={() => handleCardClick('license')}
                >
                    <div className="card-image">
                        <img
                            src={dl}
                            alt="Driving License"
                            className="logo-image"
                        />
                    </div>
                    <div className="card-content">
                        <p className="card-text">Create your ABHA number using</p>
                        <p className="card-highlight license-highlight">Driving Licence</p>
                    </div>
                </div> */}

                {selectedCard && (
                    <div className="selection-indicator">
                        Selected: {selectedCard === 'aadhaar' ? 'Aadhaar' : 'Driving License'}
                    </div>
                )}
            </div>

            <div className="login-section">
                <span className="login-text">Already have ABHA number? </span>
                <a href="/abha/login" className="login-link">Login</a>
            </div>
        </div>
    )
}

export default Home