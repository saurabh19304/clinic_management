import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowDownToLine, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import healthMinLogo from '../../../assest/abhalogos/healthMinLogo.svg';
import healthLogo from '../../../assest/abhalogos/healthLogo.svg';
import sideLogo from "../../../assest/abhalogos/sideLogo.svg";
import './Profile.css'; // Import the CSS file
import { useProgress } from '../../../../context/ProgressContext';

function Profile() {
  // const { token } = useProgress();
  const token = localStorage.getItem('token');
  const [qrUrl, setQrUrl] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const navigate = useNavigate();
  const finalProfile = JSON.parse(localStorage.getItem('selectedProfile')) || null;
  const [profile, setProfile] = useState({})
  const { setCurrentStep } = useProgress();

  useEffect(() => {

    console.log('Token:', token);

    const storedProfile = async () => {
      try {
        const response = await axios.post('apiV1/abdm/profile/', {
          token: token,
        });
        setProfile(response.data)
        // console.log('Profile fetched:', response.data);

        // localStorage.setItem('finalProfile', JSON.stringify(finalProfile));
        // console.log('Stored Profile:', response.data);
      } catch (error) {
        // if (finalProfile) {
        //   setProfile(finalProfile);
        //   console.log('Using stored profile:', finalProfile);
        //   return;
        // }
        console.error('Error fetching profile:', error);
      }


      try {
        const response = await axios.post('apiV1/abdm/profile/qr-code/', {
          token: token,
        }, {
          responseType: 'blob',
        })
        const qrBlob = new Blob([response.data], { type: 'image/png' });
        const qrBlobUrl = URL.createObjectURL(qrBlob);
        setQrUrl(qrBlobUrl);
      } catch (error) {
        console.error('Error fetching QR code:', error);
      }
    }

    storedProfile()

  }, [token]);

  const downloadProfile = async () => {
    setIsDownloading(true);
    try {
      const response = await axios.post('apiV1/abdm/profile/download-card/', {
        token: token,
      }, {
        responseType: 'blob',
      });

      console.log('download ', response.data);

      // Create a URL for the binary data
      const blob = new Blob([response.data], { type: 'image/png' });
      const url = URL.createObjectURL(blob);

      // Directly download the file
      const link = document.createElement('a');
      link.href = url;
      link.download = 'ABHA_Card.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up the URL
      URL.revokeObjectURL(url);

    } catch (error) {
      console.log('Download error:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post('apiV1/abdm/profile/logout/', {
        token: token,
      });
      localStorage.removeItem('token');
      localStorage.removeItem('selectedProfile');
      localStorage.removeItem('finalProfile');
      localStorage.getItem('token')
      setCurrentStep(1);
      navigate('/abha');
    } catch (error) {
      navigate('/abha');
      setCurrentStep(1);
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="profile-container">
      {/* Header with Logout Button */}
      <div className="profile-header">
        <div className="header-content">
          <div className="header-logos">
            <img src={healthMinLogo} alt="" />
            <img src={sideLogo} alt="" />
          </div>
          <button
            onClick={handleLogout}
            className="logout-button"
          >Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Welcome Section */}
        <div className="welcome-section">
          <div className="welcome-header">
            <div className="welcome-user-info">
              <div className="user-icon-container">
                <User className="user-icon" />
              </div>
              <div>
                <h2 className="welcome-title">
                  Welcome, {profile?.name || 'User'}
                </h2>
                <p className="welcome-subtitle">Ayushman Bharat Health Account</p>
              </div>
            </div>

            {/* Download Button */}
            <button
              onClick={downloadProfile}
              disabled={isDownloading}
              className={`download-button ${isDownloading ? 'downloading' : ''}`}
            >
              <ArrowDownToLine className="download-icon" />
              <span>{isDownloading ? 'Downloading...' : 'Download ABHA Card'}</span>
            </button>
          </div>
        </div>

        <div className="abha-card">
          {/* Header */}
          <div className="card-header">
            <div className="card-header-content">
              <img className='health-logo' src={healthLogo} alt="logo" />
              <div>
                <div className="card-title-en">Ayushman Bharat Health Account (ABHA)</div>
                <div className="card-title-hi">आयुष्मान भारत स्वास्थ्य खाता (आभा)</div>
              </div>
            </div>
            <img className='side-logo' src={sideLogo} alt="" />
          </div>

          {/* Main Content */}
          <div className="card-body">
            {/* Photo */}
            <div className="profile-photo">
              <img
                src={`data:image/jpeg;base64,${profile.kycPhoto || profile.profilePhoto}`}
                alt="Profile"
                className="profile-image"
              />
            </div>

            {/* Details */}
            <div className="profile-details">
              <div className="detail-item">
                <div className="detail-label">Name/नाम</div>
                <div className="detail-value">{`${profile.name}/${profile.localizedDetails?.name}`}</div>
              </div>

              {/* ABHA Number */}
              <div className="detail-item">
                <div className="detail-label">ABHA number/आभा-संख्या</div>
                <div className="abha-number">{profile.ABHANumber}</div>
              </div>

              {/* ABHA Address */}
              <div className="detail-item">
                <div className="detail-label">ABHA address/आभा पता</div>
                <div className="abha-address">{profile.preferredAbhaAddress}</div>
              </div>
            </div>

            {/* QR Code */}
            <div className="qr-section">
              <div className="qr-container">
                {qrUrl ? (
                  <img
                    src={qrUrl}
                    alt="QR Code"
                    className="qr-image"
                  />
                ) : (
                  <span className="qr-loading">Loading QR...</span>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Row */}
          <div className="card-footer">
            <div className="footer-item">
              <div className="detail-label">Gender/लिंग</div>
              <div className="detail-value">{profile.gender === 'M' ? 'Male/पुरुष' : 'Female/महिला'}</div>
            </div>
            <div className="footer-item">
              <div className="detail-label">Date of birth/जन्मतिथि</div>
              <div className="detail-value">{`${profile.dayOfBirth}-${profile.monthOfBirth}-${profile.yearOfBirth}`}</div>
            </div>
            <div className="footer-item">
              <div className="detail-label">Mobile/मोबाइल</div>
              <div className="detail-value">{profile.mobile}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;