

// import React, { useState } from 'react';
// import { Card, Button, Modal } from 'antd';
// import { useNavigate } from 'react-router-dom';
// import abhaIllustration from '../../../assest/images/Chatgpt_Image.png';
// import nationalHealthAuthorityLogo from '../../../assest/images/National_Health_Authority.png';
// import AbdmRegistrationFlow from '../../../component/ABHA/AbdmRegisteration';
// import './index.css';

// // ---------- SCREEN 1: Enrol into ABDM ----------
// function EnrolScreen({ aadhaar, onAadhaarChange, error, onGetStarted, loading }) {
//   const isComplete = /^\d{12}$/.test(aadhaar);

//   return (
//     <div className="abdm-enrol-page">
//       <div className="abdm-enrol-banner">
//         <div className="abdm-white-container">
//           <Card className="abdm-enrol-card" bordered={false}>
//             <h2 className="abdm-enrol-title">
//               Enrol into ABDM and explore the ABHA feature.
//             </h2>

//             <label className="abdm-enrol-label">Please tell us your Aadhaar Number</label>
//             <input
//               className="abdm-enrol-input"
//               placeholder="Enter your 12 digit number"
//               maxLength={12}
//               value={aadhaar}
//               onChange={(e) => onAadhaarChange(e.target.value.replace(/\D/g, '').slice(0, 12))}
//               disabled={loading}
//             />

//             {error && (
//               <p style={{ color: '#e24b4a', marginTop: 8, marginBottom: 0 }}>
//                 {error}
//               </p>
//             )}

//             <div className="abdm-enrol-note abdm-note-green">
//               <span>✓</span>
//               <span>Welldone will never store your Aadhaar and personal details</span>
//             </div>

//             <div className="abdm-enrol-note abdm-note-amber">
//               <span>ⓘ</span>
//               <span>
//                 We need your aadhar Number to create your Health Professional Registry (HPR) ID
//               </span>
//             </div>

//             <Button
//               type="primary"
//               onClick={onGetStarted}
//               block
//               disabled={!isComplete || loading}
//               loading={loading}
//             >
//               {loading ? 'Sending OTP...' : 'Get Started'}
//             </Button>
//           </Card>

//           <div className="abdm-illustration">
//             <img
//               src={abhaIllustration}
//               alt="ABDM illustration"
//               className="abdm-illustration-img"
//             />
//           </div>
//         </div>

//         <div className="abdm-partner-logos">
//           <img
//             src={nationalHealthAuthorityLogo}
//             alt="National Health Authority"
//             className="abdm-partner-logo-img"
//           />
//         </div>
//       </div>
//     </div>
//   );
// }

// // ---------- MAIN PAGE ----------
// function AbdmSettings() {
//   const navigate = useNavigate();

//   const [aadhaar, setAadhaar] = useState('');
//   const [error, setError] = useState('');
//   const [modalOpen, setModalOpen] = useState(false);

//   const handleAadhaarChange = (value) => {
//     setAadhaar(value);
//     setError('');
//   };

//   const handleGetStarted = () => {
//     if (!/^\d{12}$/.test(aadhaar)) {
//       setError('Please enter a valid 12 digit Aadhaar number');
//       return;
//     }

//     setError('');
    
//     setModalOpen(true);
//   };

//   const handleRegistrationComplete = (newHfrId) => {
//     if (newHfrId) {
//       localStorage.setItem('abdm_hfr_id', newHfrId);
//     }
//     setModalOpen(false);
//     navigate('/abha/metrics', { state: { hfrId: newHfrId } });
//   };

//   return (
//     <>
//       <EnrolScreen
//         aadhaar={aadhaar}
//         onAadhaarChange={handleAadhaarChange}
//         error={error}
//         onGetStarted={handleGetStarted}
//         loading={false}
//       />

//       <Modal
//         open={modalOpen}
//         onCancel={() => setModalOpen(false)}
//         footer={null}
//         width={700}
//         centered
//         destroyOnClose
//         closable={false}
//         className="abdm-registration-modal"
//       >
//         <AbdmRegistrationFlow
//           onComplete={handleRegistrationComplete}
//           initialAadhaar={aadhaar}
//         />
//       </Modal>
//     </>
//   );
// }

// export default AbdmSettings;








import React, { useState } from 'react';
import { Card, Button, Modal } from 'antd';
import { useNavigate } from 'react-router-dom';
import abhaIllustration from '../../../assest/images/Chatgpt_Image.png';
import nationalHealthAuthorityLogo from '../../../assest/images/National_Health_Authority.png';
import AbdmRegistrationFlow from '../../../component/ABHA/AbdmRegisteration';
import './index.css';

// ---------- SCREEN 1: Enrol into ABDM ----------
function EnrolScreen({ aadhaar, onAadhaarChange, error, onGetStarted, loading }) {
  const isComplete = /^\d{12}$/.test(aadhaar);

  return (
    <div className="abdm-enrol-page">
      <div className="abdm-enrol-banner">
        <div className="abdm-white-container">
          <Card className="abdm-enrol-card" bordered={false}>
            <h2 className="abdm-enrol-title">
              Enrol into ABDM and explore the ABHA feature.
            </h2>

            <label className="abdm-enrol-label">Please tell us your Aadhaar Number</label>
            <input
              className="abdm-enrol-input"
              placeholder="Enter your 12 digit number"
              maxLength={12}
              value={aadhaar}
              onChange={(e) => onAadhaarChange(e.target.value.replace(/\D/g, '').slice(0, 12))}
              disabled={loading}
            />

            {error && (
              <p style={{ color: '#e24b4a', marginTop: 8, marginBottom: 0 }}>
                {error}
              </p>
            )}

            <div className="abdm-enrol-note abdm-note-green">
              <span>✓</span>
              <span>Welldone will never store your Aadhaar and personal details</span>
            </div>

            <div className="abdm-enrol-note abdm-note-amber">
              <span>ⓘ</span>
              <span>
                We need your aadhar Number to create your Health Professional Registry (HPR) ID
              </span>
            </div>

            <Button
              type="primary"
              onClick={onGetStarted}
              block
              disabled={!isComplete || loading}
              loading={loading}
            >
              {loading ? 'Sending OTP...' : 'Get Started'}
            </Button>
          </Card>

          <div className="abdm-illustration">
            <img
              src={abhaIllustration}
              alt="ABDM illustration"
              className="abdm-illustration-img"
            />
          </div>
        </div>

        <div className="abdm-partner-logos">
          <img
            src={nationalHealthAuthorityLogo}
            alt="National Health Authority"
            className="abdm-partner-logo-img"
          />
        </div>
      </div>
    </div>
  );
}

// ---------- MAIN PAGE ----------
function AbdmSettings() {
  const navigate = useNavigate();

  const [aadhaar, setAadhaar] = useState('');
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const handleAadhaarChange = (value) => {
    setAadhaar(value);
    setError('');
  };

  const handleGetStarted = () => {
    if (!/^\d{12}$/.test(aadhaar)) {
      setError('Please enter a valid 12 digit Aadhaar number');
      return;
    }

    setError('');
    
    setModalOpen(true);
  };

  const handleRegistrationComplete = (newHfrId) => {
    if (newHfrId) {
      localStorage.setItem('abdm_hfr_id', newHfrId);
    }
    setModalOpen(false);
    navigate('/abha/metrics', { state: { hfrId: newHfrId } });
  };

  return (
    <>
      <EnrolScreen
        aadhaar={aadhaar}
        onAadhaarChange={handleAadhaarChange}
        error={error}
        onGetStarted={handleGetStarted}
        loading={false}
      />

      <Modal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={700}
        centered
        destroyOnClose
        closable={false}
        className="abdm-registration-modal"
      >
        
        <AbdmRegistrationFlow
  onComplete={handleRegistrationComplete}
  onBackToGetStarted={() => {
    setModalOpen(false);
  }}
  initialAadhaar={aadhaar}
/>
      </Modal>
    </>
  );
}

export default AbdmSettings;