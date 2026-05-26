import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowDownToLine, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import healthMinLogo from '../../../assest/abhalogos/healthMinLogo.svg';
import healthLogo from '../../../assest/abhalogos/healthLogo.svg';
import sideLogo from '../../../assest/abhalogos/sideLogo.svg';
import './Profile.css'; // Import the CSS file
import { useProgress } from '../../../../context/ProgressContext';

function Profile() {
  const token = localStorage.getItem('token');
  const [qrUrl, setQrUrl] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isLinkingPatient, setIsLinkingPatient] = useState(false);
  const navigate = useNavigate();
  const [profile, setProfile] = useState({});
  const { setCurrentStep } = useProgress();

  const extractErrorMessage = (error, fallback = 'Something went wrong.') => {
    const data = error?.response?.data;
    if (typeof data?.message === 'string' && data.message.trim()) {
      return data.message;
    }
    if (typeof data?.detail === 'string' && data.detail.trim()) {
      return data.detail;
    }
    if (data && typeof data === 'object') {
      for (const value of Object.values(data)) {
        if (Array.isArray(value) && value[0]) {
          return value[0];
        }
        if (typeof value === 'string' && value.trim()) {
          return value;
        }
      }
    }
    return fallback;
  };

  const buildAbhaLinkPayload = (abhaProfile) => ({
    abha_number: abhaProfile.ABHANumber,
    abha_address: abhaProfile.preferredAbhaAddress,
    is_abha_verified: true,
  });

  const updateEntity = async (url, payload) => {
    try {
      await axios.patch(url, payload);
      return true;
    } catch (patchError) {
      try {
        await axios.put(url, payload);
        return true;
      } catch (putError) {
        throw putError;
      }
    }
  };

  const findClinicPatientId = async (context) => {
    if (context?.clinicPatientId) {
      return context.clinicPatientId;
    }

    if (!context?.patientContact && !context?.patientId) {
      return null;
    }

    const params = {
      page: 1,
      page_size: 50,
    };

    if (context?.patientContact) {
      params.contact = context.patientContact;
    }

    const response = await axios.get('/apiV1/clinic-patient/', { params });
    const records = Array.isArray(response?.data?.results)
      ? response.data.results
      : Array.isArray(response?.data)
        ? response.data
        : [];

    const matchedRecord = records.find((record) => {
      const recordPatientId = record?.patient?.id ?? record?.patient;
      return (
        String(recordPatientId || '') === String(context?.patientId || '') ||
        String(record?.id || '') === String(context?.clinicPatientId || '') ||
        String(record?.contact || '') === String(context?.patientContact || '')
      );
    });

    return matchedRecord?.id || null;
  };

  const linkAbhaToPatient = async (abhaProfile) => {
    console.log('🚀 linkAbhaToPatient CALLED');
    console.log('Incoming ABHA Profile:', abhaProfile);
    const contextRaw = localStorage.getItem('abhaPatientLinkContext');
    console.log('Raw Context from localStorage:', contextRaw);
    if (!contextRaw || !abhaProfile?.ABHANumber) {
      return;
    }

    if (!contextRaw) {
      console.log('❌ No context found → linking skipped');
      return;
    }

    if (!abhaProfile?.ABHANumber) {
      console.log('❌ No ABHA number → linking skipped');
      return;
    }

    let context;
    try {
      context = JSON.parse(contextRaw);
      console.log('Parsed Context:', context);
    } catch (error) {
      localStorage.removeItem('abhaPatientLinkContext');
      return;
    }

    if (!context?.patientId) {
      localStorage.removeItem('abhaPatientLinkContext');
      return;
    }

    setIsLinkingPatient(true);
    try {
      const payload = buildAbhaLinkPayload(abhaProfile);

      await updateEntity(`/apiV1/patient/${context.patientId}/`, payload);
      console.log('✅ Patient record updated with ABHA data');

      try {
        const clinicPatientId = await findClinicPatientId(context);
        if (clinicPatientId) {
          await updateEntity(
            `/apiV1/clinic-patient/${clinicPatientId}/`,
            payload,
          );
        }
      } catch (clinicSyncError) {
        console.warn('Clinic patient ABHA sync skipped:', clinicSyncError);
      }

      localStorage.removeItem('abhaPatientLinkContext');
      localStorage.setItem('abhaStatusSync', String(Date.now()));
      window.dispatchEvent(new Event('abhaStatusUpdated'));
      alert('ABHA linked with patient successfully.');
      if (context?.returnTo) {
        navigate(context.returnTo);
      } else {
        navigate(-1); // go back to previous page
      }
    } catch (error) {
      console.error('Error linking ABHA with patient:', error);
      alert(extractErrorMessage(error, 'Failed to link ABHA with patient.'));
    } finally {
      setIsLinkingPatient(false);
    }

    console.log('Context:', context);
    console.log('ABHA Profile:', abhaProfile);
  };

  useEffect(() => {
    if (token) {
      const storedProfile = async () => {
        try {
          const response = await axios.post('apiV1/abdm/profile/', {
            token: token,
          });
          setProfile(response.data);
          await linkAbhaToPatient(response.data);
        } catch (error) {
          console.error('Error fetching profile:', error);
        }
        try {
          const response = await axios.post(
            'apiV1/abdm/profile/qr-code/',
            {
              token: token,
            },
            {
              responseType: 'blob',
            },
          );
          const qrBlob = new Blob([response.data], { type: 'image/png' });
          const qrBlobUrl = URL.createObjectURL(qrBlob);
          setQrUrl(qrBlobUrl);
        } catch (error) {
          console.error('Error fetching QR code:', error);
        }
      };
      storedProfile();
    } else {
      handleLogout();
    }
  }, [token]);

  const downloadProfile = async () => {
    setIsDownloading(true);
    try {
      const response = await axios.post(
        'apiV1/abdm/profile/download-card/',
        { token: token },
        { responseType: 'blob' }, // Ensure the response is treated as binary data
      );

      const blob = new Blob([response.data], { type: 'image/png' });

      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = 'ABHA_Card.png'; // Set the filename
      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);
      URL.revokeObjectURL(url); // Revoke the Blob URL
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download the ABHA card. Please try again.');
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
      localStorage.getItem('token');
      setCurrentStep(1);
      navigate('/abha');
    } catch (error) {
      navigate('/abha');
      setCurrentStep(1);
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className='profile-container'>
      {}

      <div className='header-content'>
        <div className='header-logos'>
          <img src={healthMinLogo} alt='' />
          <img src={sideLogo} alt='' />
        </div>
        <button onClick={handleLogout} className='logout-button'>
          Logout
        </button>
      </div>

      {}
      <div className='main-content'>
        {}
        <div className='welcome-section'>
          <div className='welcome-header'>
            <div className='welcome-user-info'>
              <div className='user-icon-container'>
                <User className='user-icon' />
              </div>
              <div>
                <h2 className='welcome-title'>
                  Welcome, {profile?.name || 'User'}
                </h2>
                <p className='welcome-subtitle'>
                  Ayushman Bharat Health Account
                </p>
              </div>
            </div>

            {}
            <button
              onClick={downloadProfile}
              disabled={isDownloading || isLinkingPatient}
              className={`download-button ${isDownloading ? 'downloading' : ''}`}
            >
              <ArrowDownToLine className='download-icon' />
              <span>
                {isLinkingPatient
                  ? 'Linking Patient...'
                  : isDownloading
                    ? 'Downloading...'
                    : 'Download ABHA Card'}
              </span>
            </button>
          </div>
        </div>

        <div className='abha-card'>
          {}
          <div className='card-header'>
            <div className='card-header-content'>
              <img className='health-logo' src={healthLogo} alt='logo' />
              <div>
                <div className='card-title-en'>
                  Ayushman Bharat Health Account (ABHA)
                </div>
                <div className='card-title-hi'>
                  आयुष्मान भारत स्वास्थ्य खाता (आभा)
                </div>
              </div>
            </div>
            <img className='side-logo' src={sideLogo} alt='' />
          </div>

          {}
          <div className='card-body'>
            {}

            {(profile.kycPhoto || profile.profilePhoto) && (
              <img
                src={`data:image/jpeg;base64,${profile.kycPhoto || profile.profilePhoto}`}
                alt='Profile'
                className='profile-image'
              />
            )}

            {}
            <div className='profile-details'>
              <div className='detail-item'>
                <div className='detail-label'>Name/नाम</div>
                <div className='detail-value'>{`${profile.name}/${profile.localizedDetails?.name}`}</div>
              </div>

              {}
              <div className='detail-item'>
                <div className='detail-label'>ABHA number/आभा-संख्या</div>
                <div className='abha-number'>{profile.ABHANumber}</div>
              </div>

              {}
              <div className='detail-item'>
                <div className='detail-label'>ABHA address/आभा पता</div>
                <div className='abha-address'>
                  {profile.preferredAbhaAddress}
                </div>
              </div>
            </div>

            {}
            <div className='qr-section'>
              <div className='qr-container'>
                {qrUrl ? (
                  <img src={qrUrl} alt='QR Code' className='qr-image' />
                ) : (
                  <span className='qr-loading'>Loading QR...</span>
                )}
              </div>
            </div>
          </div>

          {}
          <div className='card-footer'>
            <div className='footer-item'>
              <div className='detail-label'>Gender/लिंग</div>
              <div className='detail-value'>
                {profile.gender === 'M' ? 'Male/पुरुष' : 'Female/महिला'}
              </div>
            </div>
            <div className='footer-item'>
              <div className='detail-label'>Date of birth/जन्मतिथि</div>
              <div className='detail-value'>{`${profile.dayOfBirth}-${profile.monthOfBirth}-${profile.yearOfBirth}`}</div>
            </div>
            <div className='footer-item'>
              <div className='detail-label'>Mobile/मोबाइल</div>
              <div className='detail-value'>{profile.mobile}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
