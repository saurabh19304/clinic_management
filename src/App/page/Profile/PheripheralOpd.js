// // src/App/page/Profile/PheripheralOpd.js

// import React, { useState, useEffect } from 'react';
// import { 
//   AlertCircle, 
//   Clock, 
//   Plus, 
//   Trash2, 
//   CheckCircle, 
//   X,
//   Calendar,
//   User,
//   Activity,
//   Settings,
//   RefreshCw,
//   LogIn,
//   WifiOff,
//   AlertTriangle,
//   Shield,
//   Key,
//   Eye,
//   EyeOff,
//   Copy,
//   ExternalLink
// } from 'lucide-react';
// import axios from 'axios';
// import { message } from 'antd';
// // FIX: Add the missing import for MiniOnboardingModal
// import MiniOnboardingModal from "../../component/Dashboard/MiniOnboardingModal";

// // Main component export
// const PheripheralOpd = () => {
//   // State for managing the onboarding modal
//   const [showOnboardingModal, setShowOnboardingModal] = useState(false);
//   const [branchList, setBranchList] = useState([]);
//   const [isLoadingBranches, setIsLoadingBranches] = useState(false);
//   const [branchError, setBranchError] = useState(null);
  
//   // State for doctors
//   const [doctors, setDoctors] = useState([]);
//   const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);
//   const [doctorsError, setDoctorsError] = useState(null);
//   const [selectedDoctor, setSelectedDoctor] = useState('');
  
//   // Fetch branches from API
//   const fetchBranches = async () => {
//     setIsLoadingBranches(true);
//     setBranchError(null);
    
//     try {
//       const token = localStorage.getItem('authToken');
//       if (!token) {
//         setBranchError('No authentication token found');
//         setIsLoadingBranches(false);
//         return;
//       }
      
//       const response = await fetch('https://apidemo.welldonehealth.in/apiV1/user-branch/', {
//         method: 'GET',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//       });
      
//       if (!response.ok) {
//         if (response.status === 401) {
//           setBranchError('Authentication failed (401 Unauthorized)');
//         } else {
//           setBranchError(`Failed to fetch branches: ${response.status} ${response.statusText}`);
//         }
//         setIsLoadingBranches(false);
//         return;
//       }
      
//       const data = await response.json();
      
//       // Transform API data to match our component structure
//       const transformedBranches = data.map(branch => ({
//         id: branch.id,
//         name: branch.name || branch.establishment_name,
//         branch: branch.branch || branch.name,
//         slug: branch.slug || branch.name?.toLowerCase().replace(/\s+/g, '-'),
//         state: branch.state || '',
//         address: branch.address || '',
//         establishment_name: branch.establishment_name || branch.name,
//       }));
      
//       setBranches(transformedBranches);
//       setBranchList(transformedBranches); // Also update branchList for validation
//       if (transformedBranches.length > 0 && !activeBranch) {
//         setActiveBranch(transformedBranches[0].name);
//       }
//     } catch (error) {
//       console.error('Error fetching branches:', error);
//       setBranchError(`Error fetching branches: ${error.message}`);
//     } finally {
//       setIsLoadingBranches(false);
//     }
//   };
  
//   // Fetch doctors from API
//   const fetchDoctors = async () => {
//     setIsLoadingDoctors(true);
//     setDoctorsError(null);
    
//     try {
//       const token = localStorage.getItem('authToken');
//       if (!token) {
//         setDoctorsError('No authentication token found');
//         setIsLoadingDoctors(false);
//         return;
//       }
      
//       const response = await fetch('https://apidemo.welldonehealth.in/apiV1/team/?roles=4,7', {
//         method: 'GET',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//       });
      
//       if (!response.ok) {
//         if (response.status === 401) {
//           setDoctorsError('Authentication failed (401 Unauthorized)');
//         } else {
//           setDoctorsError(`Failed to fetch doctors: ${response.status} ${response.statusText}`);
//         }
//         setIsLoadingDoctors(false);
//         return;
//       }
      
//       const data = await response.json();
//       setDoctors(data);
      
//       // Set the first doctor as selected if available
//       if (data.length > 0 && !selectedDoctor) {
//         setSelectedDoctor(data[0].id.toString());
//       }
//     } catch (error) {
//       console.error('Error fetching doctors:', error);
//       setDoctorsError(`Error fetching doctors: ${error.message}`);
//     } finally {
//       setIsLoadingDoctors(false);
//     }
//   };
  
//   // Function to handle branch creation
//   const handleBranchCreation = async (values) => {
//     const { establishment_name, branch } = values;
    
//     // Check for duplicates before submitting
//     const existsInBranches = branchList.some(
//       b => 
//         b.establishment_name?.toLowerCase() === establishment_name.toLowerCase() && 
//         b.branch?.toLowerCase() === branch.toLowerCase()
//     );
    
//     if (existsInBranches) {
//       message.error("This hospital branch already exists!");
//       return;
//     }
    
//     // If no duplicates, proceed with API call
//     try {
//       const token = localStorage.getItem('authToken');
//       const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/branch/', values, {
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         }
//       });
//       message.success("Hospital branch created successfully!");
//       setShowOnboardingModal(false);
//       fetchBranches(); // Refresh the list
//     } catch (error) {
//       if (error.response?.status === 400 && error.response?.data?.message?.includes("already exists")) {
//         message.error("This hospital branch already exists.");
//       } else {
//         message.error(error.response?.data?.message || "Failed to create hospital branch.");
//       }
//     }
//   };
  
//   // Other existing state and functions
//   const [isOnline, setIsOnline] = useState(true);
//   const [authError, setAuthError] = useState(false);
//   const [tokenValidation, setTokenValidation] = useState({ valid: true, reason: '' });
//   const [showTokenDetails, setShowTokenDetails] = useState(false);
//   const [retryCount, setRetryCount] = useState(0);
//   const [activeBranch, setActiveBranch] = useState('');
//   const [branches, setBranches] = useState([]);
//   const [commonShifts, setCommonShifts] = useState([
//     { id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true },
//     { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }
//   ]);
//   const [days, setDays] = useState(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
//   const [daysEnabled, setDaysEnabled] = useState({
//     Monday: true,
//     Tuesday: true,
//     Wednesday: true,
//     Thursday: true,
//     Friday: true,
//     Saturday: true,
//     Sunday: false
//   });
//   const [dayShifts, setDayShifts] = useState({
//     Monday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//     Tuesday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//     Wednesday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//     Thursday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//     Friday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//     Saturday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//     Sunday: []
//   });
  
//   // Missing function declarations
//   const getAuthToken = () => localStorage.getItem('authToken');
//   const setAuthToken = (token) => localStorage.setItem('authToken', token);
//   const copyTokenToClipboard = () => {
//     const token = getAuthToken();
//     if (token) {
//       navigator.clipboard.writeText(token);
//       alert('Token copied to clipboard!');
//     }
//   };
  
//   const handleAddCommonShift = () => {
//     const newShift = {
//       id: Date.now(),
//       startTime: '09:00',
//       endTime: '13:00',
//       allowOnline: true
//     };
//     setCommonShifts([...commonShifts, newShift]);
//   };
  
//   const handleDeleteCommonShift = (id) => {
//     setCommonShifts(commonShifts.filter(shift => shift.id !== id));
//   };
  
//   const handleDayToggle = (day) => {
//     setDaysEnabled(prev => ({
//       ...prev,
//       [day]: !prev[day]
//     }));
//   };
  
//   const handleAddDayShift = (day) => {
//     const newShift = {
//       id: Date.now(),
//       startTime: '09:00',
//       endTime: '13:00',
//       allowOnline: true
//     };
//     setDayShifts(prev => ({
//       ...prev,
//       [day]: [...prev[day], newShift]
//     }));
//   };
  
//   const handleDeleteDayShift = (day, id) => {
//     setDayShifts(prev => ({
//       ...prev,
//       [day]: prev[day].filter(shift => shift.id !== id)
//     }));
//   };
  
//   const calculateTotalSlots = (shifts) => {
//     return shifts.reduce((total, shift) => {
//       const [startHour, startMin] = shift.startTime.split(':').map(Number);
//       const [endHour, endMin] = shift.endTime.split(':').map(Number);
//       const duration = (endHour * 60 + endMin) - (startHour * 60 + startMin);
//       return total + Math.floor(duration / 10);
//     }, 0);
//   };
  
//   useEffect(() => {
//     // Fetch branches and doctors on component mount
//     fetchBranches();
//     fetchDoctors();
//   }, []);
  
//   return (
//     <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', padding: '16px' }}>
//       <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
//         {/* Header Section */}
//         <div style={{ marginBottom: '24px' }}>
//           <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '16px', letterSpacing: '-0.025em' }}>
//             Doctor Visiting & OPD Timings
//           </h1>
          
//           {/* Network Status Indicator */}
//           {!isOnline && (
//             <div style={{ 
//               display: 'flex', 
//               alignItems: 'center', 
//               padding: '12px 16px', 
//               backgroundColor: '#fef2f2', 
//               border: '1px solid #fecaca', 
//               borderRadius: '8px', 
//               marginBottom: '16px'
//             }}>
//               <WifiOff style={{ color: '#ef4444', marginRight: '12px' }} size={20} />
//               <div>
//                 <p style={{ color: '#b91c1c', fontSize: '14px', fontWeight: '600' }}>
//                   You are offline
//                 </p>
//                 <p style={{ color: '#991b1b', fontSize: '12px' }}>
//                   Please check your internet connection and try again.
//                 </p>
//               </div>
//             </div>
//           )}
          
//           {/* Authentication Error Alert */}
//           {authError && (
//             <div style={{ 
//               display: 'flex', 
//               alignItems: 'flex-start', 
//               padding: '16px', 
//               backgroundColor: '#fef3c7', 
//               border: '1px solid #fcd34d', 
//               borderRadius: '8px', 
//               marginBottom: '16px',
//               boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
//             }}>
//               <Shield style={{ color: '#d97706', marginRight: '12px', marginTop: '2px', flexShrink: 0 }} size={20} />
//               <div style={{ flex: 1 }}>
//                 <p style={{ color: '#92400e', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
//                   Authentication Failed (401 Unauthorized)
//                 </p>
//                 <p style={{ color: '#78350f', fontSize: '13px', lineHeight: '1.5', marginBottom: '12px' }}>
//                   The API server is responding but requires a valid authentication token.
//                 </p>
                
//                 {tokenValidation && (
//                   <div style={{ 
//                     backgroundColor: '#fef2f2', 
//                     border: '1px solid #fecaca', 
//                     borderRadius: '6px', 
//                     padding: '8px 12px', 
//                     marginBottom: '12px' 
//                   }}>
//                     <p style={{ color: '#b91c1c', fontSize: '12px', fontWeight: '500', marginBottom: '4px' }}>
//                       Token Validation Result:
//                     </p>
//                     <p style={{ color: '#991b1b', fontSize: '11px' }}>
//                       {tokenValidation.valid ? '✓ Token format is valid' : `✗ ${tokenValidation.reason}`}
//                     </p>
//                   </div>
//                 )}
                
//                 <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
//                   <button
//                     onClick={() => {
//                       const token = prompt('Please enter your valid authentication token:');
//                       if (token) {
//                         setAuthToken(token);
//                         // Retry fetching branches and doctors after setting token
//                         fetchBranches();
//                         fetchDoctors();
//                       }
//                     }}
//                     style={{
//                       padding: '10px 20px',
//                       borderRadius: '8px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '14px',
//                       backgroundColor: '#dc2626',
//                       color: '#ffffff'
//                     }}
//                   >
//                     <Key size={14} style={{ marginRight: '6px' }} />
//                     Enter Valid Token
//                   </button>
//                   <button
//                     onClick={() => {
//                       setShowTokenDetails(!showTokenDetails);
//                     }}
//                     style={{
//                       padding: '10px 20px',
//                       borderRadius: '8px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '14px',
//                       backgroundColor: '#6b7280',
//                       color: '#ffffff'
//                     }}
//                   >
//                     {showTokenDetails ? <EyeOff size={14} style={{ marginRight: '6px' }} /> : <Eye size={14} style={{ marginRight: '6px' }} />}
//                     {showTokenDetails ? 'Hide' : 'Show'} Token Details
//                   </button>
//                   <button
//                     onClick={copyTokenToClipboard}
//                     style={{
//                       padding: '10px 20px',
//                       borderRadius: '8px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '14px',
//                       backgroundColor: '#3b82f6',
//                       color: '#ffffff'
//                     }}
//                   >
//                     <Copy size={14} style={{ marginRight: '6px' }} />
//                     Copy Token
//                   </button>
//                 </div>
                
//                 {showTokenDetails && (
//                   <div style={{ 
//                     backgroundColor: '#f3f4f6', 
//                     border: '1px solid #d1d5db', 
//                     borderRadius: '6px', 
//                     padding: '10px', 
//                     marginBottom: '12px',
//                     fontSize: '12px',
//                     fontFamily: 'monospace',
//                     wordBreak: 'break-all'
//                   }}>
//                     <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
//                       Current Token: {getAuthToken() ? getAuthToken().substring(0, 30) + '...' : 'None'}
//                     </p>
//                     <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
//                       Branch API URL: https://apidemo.welldonehealth.in/apiV1/user-branch/
//                     </p>
//                     <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
//                       Doctors API URL: https://apidemo.welldonehealth.in/apiV1/team/?roles=4,7
//                     </p>
//                     <p style={{ color: '#059669', fontSize: '11px', fontWeight: '600' }}>
//                       ✓ Branch ID removed from headers
//                     </p>
//                   </div>
//                 )}
                
//                 <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
//                   <button
//                     onClick={() => {
//                       localStorage.clear();
//                       sessionStorage.clear();
//                       setRetryCount(prev => prev + 1);
//                     }}
//                     style={{
//                       padding: '10px 20px',
//                       borderRadius: '8px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '14px',
//                       backgroundColor: '#ef4444',
//                       color: '#ffffff'
//                     }}
//                   >
//                     Clear Storage
//                   </button>
//                   <button
//                     onClick={() => {
//                       window.open('https://apidemo.welldonehealth.in/apiV1/user-branch/', '_blank');
//                     }}
//                     style={{
//                       padding: '10px 20px',
//                       borderRadius: '8px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '14px',
//                       backgroundColor: '#10b981',
//                       color: '#ffffff'
//                     }}
//                   >
//                     <ExternalLink size={14} style={{ marginRight: '6px' }} />
//                     Test Branch API
//                   </button>
//                   <button
//                     onClick={() => {
//                       window.open('https://apidemo.welldonehealth.in/apiV1/team/?roles=4,7', '_blank');
//                     }}
//                     style={{
//                       padding: '10px 20px',
//                       borderRadius: '8px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '14px',
//                       backgroundColor: '#10b981',
//                       color: '#ffffff'
//                     }}
//                   >
//                     <ExternalLink size={14} style={{ marginRight: '6px' }} />
//                     Test Doctors API
//                   </button>
//                 </div>
//               </div>
//             </div>
//           )}
          
//           {/* Alert Message */}
//           <div style={{ 
//             display: 'flex', 
//             alignItems: 'flex-start', 
//             padding: '16px', 
//             backgroundColor: '#fef2f2', 
//             border: '1px solid #fecaca', 
//             borderRadius: '8px', 
//             marginBottom: '24px',
//             boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
//           }}>
//             <AlertCircle style={{ color: '#ef4444', marginRight: '12px', marginTop: '2px', flexShrink: 0 }} size={20} />
//             <p style={{ color: '#b91c1c', fontSize: '14px', lineHeight: '1.5' }}>
//               Please change the Time Range or Date, this Time Range has been added to this Branch on this Day.
//             </p>
//           </div>
          
//           {/* Branch Selector */}
//           <div style={{ 
//             backgroundColor: '#ffffff',
//             borderRadius: '12px',
//             boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
//             border: '1px solid #e2e8f0',
//             padding: '16px',
//             marginBottom: '24px',
//             transition: 'all 0.2s ease'
//           }}>
//             <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
//               <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
//                 {isLoadingBranches ? (
//                   <div style={{ padding: '12px', textAlign: 'center', color: '#64748b', display: 'flex', alignItems: 'center' }}>
//                     <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⟳</div>
//                     Loading branches...
//                   </div>
//                 ) : branchError ? (
//                   <div style={{ padding: '12px', textAlign: 'center', color: '#ef4444', width: '100%' }}>
//                     {branchError}
//                     <button
//                       onClick={fetchBranches}
//                       style={{
//                         padding: '6px 12px',
//                         borderRadius: '6px',
//                         fontWeight: '500',
//                         cursor: 'pointer',
//                         transition: 'all 0.2s ease',
//                         border: 'none',
//                         display: 'inline-flex',
//                         alignItems: 'center',
//                         justifyContent: 'center',
//                         fontSize: '12px',
//                         backgroundColor: '#3b82f6',
//                         color: '#ffffff',
//                         marginLeft: '8px'
//                       }}
//                     >
//                       Retry
//                     </button>
//                   </div>
//                 ) : (
//                   branches.map(branch => (
//                     <button
//                       key={branch.id}
//                       onClick={() => setActiveBranch(branch.name)}
//                       style={{
//                         padding: '10px 20px',
//                         borderRadius: '8px',
//                         fontWeight: '500',
//                         cursor: 'pointer',
//                         transition: 'all 0.2s ease',
//                         border: 'none',
//                         display: 'inline-flex',
//                         alignItems: 'center',
//                         justifyContent: 'center',
//                         fontSize: '14px',
//                         backgroundColor: activeBranch === branch.name ? '#3b82f6' : '#f1f5f9',
//                         color: activeBranch === branch.name ? '#ffffff' : '#475569',
//                         boxShadow: activeBranch === branch.name ? '0 1px 2px 0 rgba(0, 0, 0, 0.05)' : 'none'
//                       }}
//                       onMouseEnter={(e) => {
//                         if (activeBranch !== branch.name) {
//                           e.target.style.backgroundColor = '#e2e8f0';
//                         }
//                       }}
//                       onMouseLeave={(e) => {
//                         if (activeBranch !== branch.name) {
//                           e.target.style.backgroundColor = '#f1f5f9';
//                         }
//                       }}
//                     >
//                       {branch.name}
//                     </button>
//                   ))
//                 )}
//               </div>
//               <button
//                 onClick={() => setShowOnboardingModal(true)}
//                 style={{
//                   padding: '10px 20px',
//                   borderRadius: '8px',
//                   fontWeight: '500',
//                   cursor: 'pointer',
//                   transition: 'all 0.2s ease',
//                   border: 'none',
//                   display: 'inline-flex',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                   fontSize: '14px',
//                   backgroundColor: '#3b82f6',
//                   color: '#ffffff',
//                   alignSelf: 'flex-start'
//                 }}
//                 onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
//                 onMouseLeave={(e) => e.target.style.backgroundColor = '#3b82f6'}
//               >
//                 <span style={{ marginRight: '8px' }}>+</span>
//                 Add Branch
//               </button>
//             </div>
//           </div>
//         </div>
        
//         {/* Configuration Row */}
//         <div style={{ 
//           backgroundColor: '#ffffff',
//           borderRadius: '12px',
//           boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
//           border: '1px solid #e2e8f0',
//           padding: '20px',
//           marginBottom: '24px'
//         }}>
//           <div style={{ 
//             display: 'grid', 
//             gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
//             gap: '16px' 
//           }}>
//             <div>
//               <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
//                 Doctor
//               </label>
//               {isLoadingDoctors ? (
//                 <div style={{ 
//                   padding: '10px 12px', 
//                   border: '1px solid #d1d5db', 
//                   borderRadius: '8px', 
//                   fontSize: '14px',
//                   display: 'flex',
//                   alignItems: 'center'
//                 }}>
//                   <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: '8px' }}>⟳</div>
//                   Loading doctors...
//                 </div>
//               ) : doctorsError ? (
//                 <div style={{ 
//                   padding: '10px 12px', 
//                   border: '1px solid #ef4444', 
//                   borderRadius: '8px', 
//                   fontSize: '14px',
//                   color: '#ef4444',
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'space-between'
//                 }}>
//                   <span>{doctorsError}</span>
//                   <button
//                     onClick={fetchDoctors}
//                     style={{
//                       padding: '4px 8px',
//                       borderRadius: '4px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '12px',
//                       backgroundColor: '#ef4444',
//                       color: '#ffffff',
//                       marginLeft: '8px'
//                     }}
//                   >
//                     Retry
//                   </button>
//                 </div>
//               ) : (
//                 <select 
//                   value={selectedDoctor}
//                   onChange={(e) => setSelectedDoctor(e.target.value)}
//                   style={{
//                     padding: '10px 12px',
//                     border: '1px solid #d1d5db',
//                     borderRadius: '8px',
//                     fontSize: '14px',
//                     transition: 'all 0.2s ease',
//                     width: '100%',
//                     outline: 'none'
//                   }}
//                 >
//                   {doctors.map(doctor => (
//                     <option key={doctor.id} value={doctor.id}>
//                       {doctor.registration?.name || doctor.user?.name}
//                       {doctor.registration?.practice_specialty ? ` - ${doctor.registration.practice_specialty}` : ''}
//                     </option>
//                   ))}
//                 </select>
//               )}
//             </div>
//             <div>
//               <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
//                 Appointment Type
//               </label>
//               <select style={{
//                 padding: '10px 12px',
//                 border: '1px solid #d1d5db',
//                 borderRadius: '8px',
//                 fontSize: '14px',
//                 transition: 'all 0.2s ease',
//                 width: '100%',
//                 outline: 'none'
//               }}>
//                 <option>General Consultation</option>
//                 <option>Specialist Consultation</option>
//                 <option>Follow-up</option>
//               </select>
//             </div>
//             <div>
//               <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
//                 Appointment Utility
//               </label>
//               <select style={{
//                 padding: '10px 12px',
//                 border: '1px solid #d1d5db',
//                 borderRadius: '8px',
//                 fontSize: '14px',
//                 transition: 'all 0.2s ease',
//                 width: '100%',
//                 outline: 'none'
//               }}>
//                 <option>In-Person</option>
//                 <option>Telemedicine</option>
//                 <option>Hybrid</option>
//               </select>
//             </div>
//             <div>
//               <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
//                 Avg. Checkup Time (min)
//               </label>
//               <input
//                 type="number"
//                 defaultValue="10"
//                 style={{
//                   padding: '10px 12px',
//                   border: '1px solid #d1d5db',
//                   borderRadius: '8px',
//                   fontSize: '14px',
//                   transition: 'all 0.2s ease',
//                   width: '100%',
//                   outline: 'none'
//                 }}
//               />
//             </div>
//             <div>
//               <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
//                 Auto Appointment Cycles (days)
//               </label>
//               <input
//                 type="number"
//                 defaultValue="7"
//                 style={{
//                   padding: '10px 12px',
//                   border: '1px solid #d1d5db',
//                   borderRadius: '8px',
//                   fontSize: '14px',
//                   transition: 'all 0.2s ease',
//                   width: '100%',
//                   outline: 'none'
//                 }}
//               />
//             </div>
//           </div>
//         </div>
        
//         {/* Manage Your Shifts Section */}
//         <div style={{ 
//           backgroundColor: '#ffffff',
//           borderRadius: '12px',
//           boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
//           border: '1px solid #e2e8f0',
//           padding: '24px',
//           marginBottom: '24px'
//         }}>
//           <div style={{ 
//             display: 'flex', 
//             flexDirection: 'column', 
//             gap: '16px', 
//             marginBottom: '20px' 
//           }}>
//             <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#334155', display: 'flex', alignItems: 'center' }}>
//               <span style={{ marginRight: '8px', color: '#3b82f6' }}>⏰</span>
//               Manage Your Shifts
//             </h2>
//             <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
//               {commonShifts.map(shift => (
//                 <div key={shift.id} style={{ 
//                   display: 'flex', 
//                   flexDirection: 'column', 
//                   gap: '12px', 
//                   padding: '16px', 
//                   backgroundColor: '#f8fafc', 
//                   borderRadius: '8px',
//                   transition: 'all 0.2s ease'
//                 }}>
//                   <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
//                     <label style={{ fontSize: '14px', fontWeight: '500', color: '#64748b', width: '48px' }}>
//                       From:
//                     </label>
//                     <input
//                       type="time"
//                       value={shift.startTime}
//                       onChange={(e) => {
//                         const updatedShifts = commonShifts.map(s => 
//                           s.id === shift.id ? {...s, startTime: e.target.value} : s
//                         );
//                         setCommonShifts(updatedShifts);
//                       }}
//                       style={{
//                         padding: '10px 12px',
//                         border: '1px solid #d1d5db',
//                         borderRadius: '8px',
//                         fontSize: '14px',
//                         transition: 'all 0.2s ease',
//                         width: '100%',
//                         outline: 'none'
//                       }}
//                       onFocus={(e) => {
//                         e.target.style.borderColor = '#3b82f6';
//                         e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
//                       }}
//                       onBlur={(e) => {
//                         e.target.style.borderColor = '#d1d5db';
//                         e.target.style.boxShadow = 'none';
//                       }}
//                     />
//                   </div>
//                   <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
//                     <label style={{ fontSize: '14px', fontWeight: '500', color: '#64748b', width: '48px' }}>
//                       To:
//                     </label>
//                     <input
//                       type="time"
//                       value={shift.endTime}
//                       onChange={(e) => {
//                         const updatedShifts = commonShifts.map(s => 
//                           s.id === shift.id ? {...s, endTime: e.target.value} : s
//                         );
//                         setCommonShifts(updatedShifts);
//                       }}
//                       style={{
//                         padding: '10px 12px',
//                         border: '1px solid #d1d5db',
//                         borderRadius: '8px',
//                         fontSize: '14px',
//                         transition: 'all 0.2s ease',
//                         width: '100%',
//                         outline: 'none'
//                       }}
//                       onFocus={(e) => {
//                         e.target.style.borderColor = '#3b82f6';
//                         e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
//                       }}
//                       onBlur={(e) => {
//                         e.target.style.borderColor = '#d1d5db';
//                         e.target.style.boxShadow = 'none';
//                       }}
//                     />
//                   </div>
//                   <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
//                     <div style={{ display: 'flex', alignItems: 'center' }}>
//                       <input
//                         type="checkbox"
//                         id={`online-${shift.id}`}
//                         checked={shift.allowOnline}
//                         onChange={() => {
//                           const updatedShifts = commonShifts.map(s => 
//                             s.id === shift.id ? {...s, allowOnline: !s.allowOnline} : s
//                           );
//                           setCommonShifts(updatedShifts);
//                         }}
//                         style={{ 
//                           marginRight: '8px', 
//                           height: '16px', 
//                           width: '16px', 
//                           color: '#3b82f6',
//                           cursor: 'pointer'
//                         }}
//                       />
//                       <label htmlFor={`online-${shift.id}`} style={{ fontSize: '14px', fontWeight: '500', color: '#475569', cursor: 'pointer' }}>
//                         Allow Online Booking
//                       </label>
//                     </div>
//                     <button
//                       onClick={() => handleDeleteCommonShift(shift.id)}
//                       style={{
//                         padding: '8px',
//                         color: '#ef4444',
//                         backgroundColor: 'transparent',
//                         border: 'none',
//                         borderRadius: '6px',
//                         cursor: 'pointer',
//                         transition: 'all 0.2s ease'
//                       }}
//                       onMouseEnter={(e) => {
//                         e.target.style.backgroundColor = '#fef2f2';
//                         e.target.style.transform = 'scale(1.05)';
//                       }}
//                       onMouseLeave={(e) => {
//                         e.target.style.backgroundColor = 'transparent';
//                         e.target.style.transform = 'scale(1)';
//                       }}
//                     >
//                       <span style={{ display: 'inline-block', transform: 'rotate(45deg)' }}>🗑</span>
//                     </button>
//                   </div>
//                 </div>
//               ))}
//             </div>
            
//             <button
//               onClick={handleAddCommonShift}
//               style={{
//                 padding: '10px 20px',
//                 borderRadius: '8px',
//                 fontWeight: '500',
//                 cursor: 'pointer',
//                 transition: 'all 0.2s ease',
//                 border: 'none',
//                 display: 'inline-flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 fontSize: '14px',
//                 backgroundColor: '#eff6ff',
//                 color: '#3b82f6',
//                 marginTop: '20px'
//               }}
//               onMouseEnter={(e) => e.target.style.backgroundColor = '#dbeafe'}
//               onMouseLeave={(e) => e.target.style.backgroundColor = '#eff6ff'}
//             >
//               <span style={{ marginRight: '8px' }}>+</span>
//               Add More Shifts
//             </button>
//           </div>
//         </div>
        
//         {/* Day-wise OPD Shift Timing Section - Updated to match reference exactly */}
//         <div style={{ marginBottom: '24px' }}>
//           <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#334155', marginBottom: '20px' }}>
//             Choose day for Doctor OPD Shift Timing
//           </h2>
          
//           <div style={{ 
//             display: 'grid', 
//             gridTemplateColumns: 'repeat(3, 1fr)', 
//             gap: '16px' 
//           }}>
//             {days.map(day => (
//               <div 
//                 key={day} 
//                 style={{
//                   backgroundColor: '#ffffff',
//                   borderRadius: '8px',
//                   boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
//                   border: '1px solid #e5e7eb',
//                   padding: '16px',
//                   height: '100%',
//                   display: 'flex',
//                   flexDirection: 'column',
//                   opacity: daysEnabled[day] ? 1 : 0.6,
//                   gridColumn: day === 'Sunday' ? 'span 3' : 'auto',
//                   maxWidth: day === 'Sunday' ? '350px' : 'none'
//                 }}
//               >
//                 <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
//                   <div style={{ display: 'flex', alignItems: 'center' }}>
//                     <input
//                       type="checkbox"
//                       id={`enable-${day}`}
//                       checked={daysEnabled[day]}
//                       onChange={() => handleDayToggle(day)}
//                       style={{ 
//                         marginRight: '8px', 
//                         height: '16px', 
//                         width: '16px', 
//                         color: '#3b82f6',
//                         cursor: 'pointer'
//                       }}
//                     />
//                     <label htmlFor={`enable-${day}`} style={{ fontWeight: '600', color: '#334155', cursor: 'pointer' }}>
//                       {day}
//                     </label>
//                   </div>
//                   <div style={{ 
//                     fontSize: '12px', 
//                     fontWeight: '500', 
//                     color: '#16a34a'
//                   }}>
//                     Total {calculateTotalSlots(dayShifts[day])} slots each of 10 min.
//                   </div>
//                 </div>
                
//                 {daysEnabled[day] && (
//                   <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
//                     {dayShifts[day].length > 0 ? (
//                       dayShifts[day].map((shift, index) => (
//                         <div key={shift.id} style={{ 
//                           display: 'flex', 
//                           flexDirection: 'column', 
//                           gap: '8px' 
//                         }}>
//                           <div style={{ display: 'flex', gap: '12px' }}>
//                             <div style={{ flex: 1 }}>
//                               <div style={{ fontSize: '12px', fontWeight: '500', color: '#64748b', marginBottom: '4px' }}>
//                                     Start
//                               </div>
//                               <div style={{ 
//                                 display: 'flex', 
//                                 alignItems: 'center', 
//                                 border: '1px solid #d1d5db',
//                                 borderRadius: '20px',
//                                 padding: '6px 12px',
//                                 fontSize: '14px',
//                                 width: '100%',
//                                 outline: 'none'
//                               }}>
//                                 <span style={{ marginRight: '6px', color: '#64748b' }}>🕐</span>
//                                 <input
//                                   type="time"
//                                   value={shift.startTime}
//                                   onChange={(e) => {
//                                     const updatedShifts = {
//                                       ...dayShifts,
//                                       [day]: dayShifts[day].map(s => 
//                                         s.id === shift.id ? {...s, startTime: e.target.value} : s
//                                       )
//                                     };
//                                     setDayShifts(updatedShifts);
//                                   }}
//                                   style={{
//                                     border: 'none',
//                                     outline: 'none',
//                                     fontSize: '14px',
//                                     width: '100%',
//                                     backgroundColor: 'transparent'
//                                   }}
//                                 />
//                               </div>
//                             </div>
//                             <div style={{ flex: 1 }}>
//                               <div style={{ fontSize: '12px', fontWeight: '500', color: '#64748b', marginBottom: '4px' }}>
//                                     End
//                               </div>
//                               <div style={{ 
//                                 display: 'flex', 
//                                 alignItems: 'center', 
//                                 border: '1px solid #d1d5db',
//                                 borderRadius: '20px',
//                                 padding: '6px 12px',
//                                 fontSize: '14px',
//                                 width: '100%',
//                                 outline: 'none'
//                               }}>
//                                 <span style={{ marginRight: '6px', color: '#64748b' }}>🕐</span>
//                                 <input
//                                   type="time"
//                                   value={shift.endTime}
//                                   onChange={(e) => {
//                                     const updatedShifts = {
//                                       ...dayShifts,
//                                       [day]: dayShifts[day].map(s => 
//                                         s.id === shift.id ? {...s, endTime: e.target.value} : s
//                                       )
//                                     };
//                                     setDayShifts(updatedShifts);
//                                   }}
//                                   style={{
//                                     border: 'none',
//                                     outline: 'none',
//                                     fontSize: '14px',
//                                     width: '100%',
//                                     backgroundColor: 'transparent'
//                                   }}
//                                 />
//                               </div>
//                             </div>
//                             {index === 1 && (
//                               <button
//                                 onClick={() => handleDeleteDayShift(day, shift.id)}
//                                 style={{
//                                   width: '24px',
//                                   height: '24px',
//                                   borderRadius: '50%',
//                                   backgroundColor: '#ef4444',
//                                   color: '#ffffff',
//                                   border: 'none',
//                                   cursor: 'pointer',
//                                   display: 'flex',
//                                   alignItems: 'center',
//                                   justifyContent: 'center',
//                                   alignSelf: 'flex-end',
//                                   marginTop: '20px'
//                                 }}
//                               >
//                                 <span style={{ display: 'inline-block', transform: 'rotate(45deg)' }}>×</span>
//                               </button>
//                             )}
//                           </div>
//                           <div style={{ display: 'flex', alignItems: 'center' }}>
//                             <input
//                               type="checkbox"
//                               id={`online-${day}-${shift.id}`}
//                               checked={shift.allowOnline}
//                               onChange={() => {
//                                 const updatedShifts = {
//                                   ...dayShifts,
//                                   [day]: dayShifts[day].map(s => 
//                                     s.id === shift.id ? {...s, allowOnline: !s.allowOnline} : s
//                                   )
//                                 };
//                                 setDayShifts(updatedShifts);
//                               }}
//                               style={{ 
//                                 marginRight: '6px', 
//                                 height: '14px', 
//                                 width: '14px', 
//                                 color: '#3b82f6',
//                                 cursor: 'pointer'
//                               }}
//                             />
//                             <label htmlFor={`online-${day}-${shift.id}`} style={{ 
//                               fontSize: '12px', 
//                               fontWeight: '500', 
//                               color: '#475569',
//                               cursor: 'pointer'
//                             }}>
//                               Accept online appointments
//                             </label>
//                           </div>
//                         </div>
//                       ))
//                     ) : (
//                       <div style={{ 
//                         padding: '20px 0', 
//                         textAlign: 'center',
//                         color: '#94a3b8',
//                         fontSize: '14px'
//                       }}>
//                         No shifts configured
//                       </div>
//                     )}
                    
//                     <button
//                       onClick={() => handleAddDayShift(day)}
//                       style={{
//                         display: 'flex',
//                         alignItems: 'center',
//                         justifyContent: 'center',
//                         width: '100%',
//                         padding: '8px 16px',
//                         backgroundColor: 'transparent',
//                         color: '#3b82f6',
//                         border: '1px solid #3b82f6',
//                         borderRadius: '8px',
//                         fontSize: '14px',
//                         fontWeight: '500',
//                         cursor: 'pointer',
//                         transition: 'all 0.2s ease',
//                         marginTop: '8px'
//                       }}
//                       onMouseEnter={(e) => e.target.style.backgroundColor = '#eff6ff'}
//                       onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
//                     >
//                       <span style={{ marginRight: '6px' }}>+</span>
//                       Add More Shifts
//                     </button>
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
        
//         {/* Footer Actions */}
//         <div style={{ 
//           display: 'flex', 
//           justifyContent: 'flex-end', 
//           gap: '12px',
//           marginTop: '32px'
//         }}>
//           <button
//             style={{
//               padding: '10px 20px',
//               borderRadius: '8px',
//               fontWeight: '500',
//               cursor: 'pointer',
//               transition: 'all 0.2s ease',
//               border: '1px solid #d1d5db',
//               backgroundColor: '#ffffff',
//               color: '#475569'
//             }}
//             onMouseEnter={(e) => {
//               e.target.style.backgroundColor = '#f8fafc';
//               e.target.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
//             }}
//             onMouseLeave={(e) => {
//               e.target.style.backgroundColor = '#ffffff';
//               e.target.style.boxShadow = 'none';
//             }}
//           >
//             Cancel
//           </button>
//           <button
//             style={{
//               padding: '10px 20px',
//               borderRadius: '8px',
//               fontWeight: '500',
//               cursor: 'pointer',
//               transition: 'all 0.2s ease',
//               border: 'none',
//               display: 'inline-flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//               fontSize: '14px',
//               backgroundColor: '#3b82f6',
//               color: '#ffffff'
//             }}
//             onMouseEnter={(e) => {
//               e.target.style.backgroundColor = '#2563eb';
//               e.target.style.boxShadow = '0 4px 6px -1px rgba(59, 130, 246, 0.3)';
//             }}
//             onMouseLeave={(e) => {
//               e.target.style.backgroundColor = '#3b82f6';
//               e.target.style.boxShadow = 'none';
//             }}
//           >
//             Submit
//           </button>
//         </div>
//       </div>
      
//       {/* Onboarding Modal - Conditionally rendered */}
//       {showOnboardingModal && (
//         <MiniOnboardingModal
//           ONBOARDING_NOT_COMPLETE={showOnboardingModal}
//           closable={true}
//           onClose={() => setShowOnboardingModal(false)}
//           onlyClinic={true}
//           callBackFunction={handleBranchCreation}
//           branchList={branchList}
//         />
//       )}
      
//       {/* Add CSS for spinner animation and modal styles */}
//       <style jsx>{`
//         @keyframes spin {
//           from { transform: rotate(0deg); }
//           to { transform: rotate(360deg); }
//         }
        
//         .modal-overlay {
//           animation: fadeIn 0.3s ease-in-out;
//         }
        
//         @keyframes fadeIn {
//           from { opacity: 0; }
//           to { opacity: 1; }
//         }
        
//         .form-label {
//           display: block;
//           margin-bottom: 5px;
//           font-weight: 500;
//           color: #334155;
//         }
        
//         .form-input {
//           width: 100%;
//           padding: 10px 12px;
//           border: 1px solid #d1d5db;
//           border-radius: 4px;
//           font-size: 14px;
//           transition: all 0.2s ease;
//         }
        
//         .form-input:focus {
//           outline: none;
//           border-color: #3b82f6;
//           box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
//         }
        
//         .form-select {
//           width: 100%;
//           padding: 10px 12px;
//           border: 1px solid #d1d5db;
//           border-radius: 4px;
//           font-size: 14px;
//           background-color: white;
//         }
        
//         .form-group {
//           margin-bottom: 15px;
//         }
        
//         .row {
//           display: flex;
//           gap: 15px;
//         }
        
//         .col-md-4 {
//           flex: 1;
//         }
        
//         .registeras-select {
//           display: flex;
//           align-items: center;
//           margin-bottom: 15px;
//         }
        
//         .registeras-select label {
//           margin-right: 10px;
//           font-weight: 500;
//           color: #334155;
//         }
        
//         .registeras-select select {
//           padding: 8px 12px;
//           border: 1px solid #d1d5db;
//           border-radius: 4px;
//           background-color: white;
//         }
        
//         .profession-select {
//           display: flex;
//           margin-bottom: 15px;
//         }
        
//         .profession-select input[type="radio"] {
//           margin-right: 8px;
//         }
        
//         .profession-select label {
//           display: flex;
//           align-items: center;
//         }
        
//         .establishment-type-select {
//           display: flex;
//           margin-bottom: 15px;
//         }
        
//         .establishment-type-select input[type="radio"] {
//           margin-right: 8px;
//         }
        
//         .establishment-type-select label {
//           display: flex;
//           align-items: center;
//         }
        
//         .establishment-type {
//           display: flex;
//           align-items: center;
//           margin-right: 15px;
//         }
        
//         .establishment-type i {
//           margin-right: 8px;
//           color: #3b82f6;
//         }
        
//         .step {
//           padding: 10px;
//           cursor: pointer;
//           border-radius: 4px;
//           background-color: #f8fafc;
//           border: 1px solid #e2e8f0;
//           transition: all 0.2s ease;
//         }
        
//         .step.active {
//           background-color: #3b82f6;
//           color: white;
//         }
        
//         .step-number {
//           display: inline-block;
//           width: 24px;
//           height: 24px;
//           line-height: 24px;
//           text-align: center;
//           border-radius: 50%;
//           background-color: #e2e8f0;
//           color: #888;
//           margin-right: 8px;
//           font-weight: bold;
//         }
        
//         .step-title {
//           font-weight: 500;
//         }
        
//         .th-br-8 {
//           border-radius: 8px;
//         }
        
//         .th-primary {
//           color: #3b82f6;
//           font-weight: 500;
//         }
        
//         .th-14 {
//           font-size: 14px;
//         }
        
//         .th-fw-600 {
//           font-weight: 600;
//         }
        
//         .th-grey {
//           color: #6b7280;
//         }
        
//         .modal-overlay {
//           animation: fadeIn 0.3s ease-in-out;
//         }
        
//         @keyframes fadeIn {
//           from { opacity: 0; }
//           to { opacity: 1; }
//         }
//       `}</style>
//     </div>
//   );
// };

// export default PheripheralOpd;



// // src/App/page/Profile/PheripheralOpd.js

// import React, { useState, useEffect } from 'react';
// import { 
//   AlertCircle, 
//   Clock, 
//   Plus, 
//   Trash2, 
//   CheckCircle, 
//   X,
//   Calendar,
//   User,
//   Activity,
//   Settings,
//   RefreshCw,
//   LogIn,
//   WifiOff,
//   AlertTriangle,
//   Shield,
//   Key,
//   Eye,
//   EyeOff,
//   Copy,
//   ExternalLink,
//   Info,
//   MapPin,
//   ChevronDown
// } from 'lucide-react';
// import axios from 'axios';
// import { message } from 'antd';
// // FIX: Add the missing import for MiniOnboardingModal
// import MiniOnboardingModal from "../../component/Dashboard/MiniOnboardingModal";

// // Import the medical facility icon
// const medicalIconUrl = "https://z-cdn-media.chatglm.cn/files/d25a540d-6e1d-4681-9313-e9e9ac3860aa.png?auth_key=1866675300-eb21e3d57e014d4cbf72038d6c741c5e-0-c4bc37fb7432603b9e249c9fb79a3bc4";

// // Main component export
// const PheripheralOpd = () => {
//   // State for managing the onboarding modal
//   const [showOnboardingModal, setShowOnboardingModal] = useState(false);
//   const [branchList, setBranchList] = useState([]);
//   const [isLoadingBranches, setIsLoadingBranches] = useState(false);
//   const [branchError, setBranchError] = useState(null);
//   const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  
//   // State for doctors
//   const [doctors, setDoctors] = useState([]);
//   const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);
//   const [doctorsError, setDoctorsError] = useState(null);
//   const [selectedDoctor, setSelectedDoctor] = useState('');
  
//   // State for doctor schedule
//   const [schedule, setSchedule] = useState(null);
//   const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);
//   const [scheduleError, setScheduleError] = useState(null);
//   const [isSavingSchedule, setIsSavingSchedule] = useState(false);
//   const [scheduleNotFound, setScheduleNotFound] = useState(false);
  
//   // Get IDs from local storage
//   const storedBranchId = localStorage.getItem('selectedBranch');
//   const storedDoctorId = localStorage.getItem('selectedDoctor');
  
//   // Form state
//   const [appointmentType, setAppointmentType] = useState('QUEUE');
//   const [cycleDays, setCycleDays] = useState(7);
//   const [appointmentLimit, setAppointmentLimit] = useState(50);
//   const [avgCheckupTime, setAvgCheckupTime] = useState(15);
//   const [isActive, setIsActive] = useState(true);
  
//   // Weekday mapping
//   const weekdayMap = {
//     'Monday': 'MON',
//     'Tuesday': 'TUE',
//     'Wednesday': 'WED',
//     'Thursday': 'THU',
//     'Friday': 'FRI',
//     'Saturday': 'SAT',
//     'Sunday': 'SUN'
//   };
  
//   // Fetch branches from API
//   const fetchBranches = async () => {
//     setIsLoadingBranches(true);
//     setBranchError(null);
    
//     try {
//       const token = localStorage.getItem('authToken');
//       if (!token) {
//         setBranchError('No authentication token found');
//         setIsLoadingBranches(false);
//         return;
//       }
      
//       const response = await fetch('https://apidemo.welldonehealth.in/apiV1/user-branch/', {
//         method: 'GET',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//       });
      
//       if (!response.ok) {
//         if (response.status === 401) {
//           setBranchError('Authentication failed (401 Unauthorized)');
//         } else {
//           setBranchError(`Failed to fetch branches: ${response.status} ${response.statusText}`);
//         }
//         setIsLoadingBranches(false);
//         return;
//       }
      
//       const data = await response.json();
      
//       // Transform API data to match our component structure
//       const transformedBranches = data.map(branch => ({
//         id: branch.id,
//         name: branch.name || branch.establishment_name,
//         branch: branch.branch || branch.name,
//         slug: branch.slug || branch.name?.toLowerCase().replace(/\s+/g, '-'),
//         state: branch.state || '',
//         address: branch.address || '',
//         establishment_name: branch.establishment_name || branch.name,
//       }));
      
//       setBranches(transformedBranches);
//       setBranchList(transformedBranches); // Also update branchList for validation
      
//       // Set active branch based on stored ID or first available
//       if (transformedBranches.length > 0) {
//         if (storedBranchId) {
//           const storedBranch = transformedBranches.find(b => b.id.toString() === storedBranchId);
//           if (storedBranch) {
//             setActiveBranch(storedBranch.name);
//           } else {
//             setActiveBranch(transformedBranches[0].name);
//           }
//         } else {
//           setActiveBranch(transformedBranches[0].name);
//         }
//       }
//     } catch (error) {
//       console.error('Error fetching branches:', error);
//       setBranchError(`Error fetching branches: ${error.message}`);
//     } finally {
//       setIsLoadingBranches(false);
//     }
//   };
  
//   // Fetch doctors from API
//   const fetchDoctors = async () => {
//     setIsLoadingDoctors(true);
//     setDoctorsError(null);
    
//     try {
//       const token = localStorage.getItem('authToken');
//       if (!token) {
//         setDoctorsError('No authentication token found');
//         setIsLoadingDoctors(false);
//         return;
//       }
      
//       const response = await fetch('https://apidemo.welldonehealth.in/apiV1/team/?roles=4,7', {
//         method: 'GET',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//       });
      
//       if (!response.ok) {
//         if (response.status === 401) {
//           setDoctorsError('Authentication failed (401 Unauthorized)');
//         } else {
//           setDoctorsError(`Failed to fetch doctors: ${response.status} ${response.statusText}`);
//         }
//         setIsLoadingDoctors(false);
//         return;
//       }
      
//       const data = await response.json();
//       setDoctors(data);
      
//       // Set selected doctor based on stored ID or first available
//       if (data.length > 0) {
//         if (storedDoctorId) {
//           const storedDoctor = data.find(d => d.id.toString() === storedDoctorId);
//           if (storedDoctor) {
//             setSelectedDoctor(storedDoctor.id.toString());
//           } else {
//             setSelectedDoctor(data[0].id.toString());
//           }
//         } else {
//           setSelectedDoctor(data[0].id.toString());
//         }
//       }
//     } catch (error) {
//       console.error('Error fetching doctors:', error);
//       setDoctorsError(`Error fetching doctors: ${error.message}`);
//     } finally {
//       setIsLoadingDoctors(false);
//     }
//   };
  
//   // Fetch doctor schedule from API
//   const fetchSchedule = async () => {
//     // Use stored IDs from local storage
//     const doctorId = storedDoctorId || selectedDoctor;
//     const branchId = storedBranchId;
    
//     if (!doctorId || !branchId) {
//       console.log('Missing doctor or branch ID, skipping schedule fetch');
//       setScheduleNotFound(false);
//       return;
//     }
    
//     setIsLoadingSchedule(true);
//     setScheduleError(null);
//     setScheduleNotFound(false);
    
//     try {
//       const token = localStorage.getItem('authToken');
//       if (!token) {
//         setScheduleError('No authentication token found');
//         setIsLoadingSchedule(false);
//         return;
//       }
      
//       const response = await fetch(`https://apidemo.welldonehealth.in/apiV1/doctor-schedule/?doctor=${doctorId}&branch=${branchId}`, {
//         method: 'GET',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//       });
      
//       if (!response.ok) {
//         if (response.status === 401) {
//           setScheduleError('Authentication failed (401 Unauthorized)');
//         } else if (response.status === 404) {
//           // No schedule found yet, which is fine
//           console.log('No schedule found for this doctor and branch (404)');
//           setSchedule(null);
//           setScheduleNotFound(true);
//           // Reset form to defaults when no schedule exists
//           resetFormToDefaults();
//         } else {
//           setScheduleError(`Failed to fetch schedule: ${response.status} ${response.statusText}`);
//         }
//         setIsLoadingSchedule(false);
//         return;
//       }
      
//       // Check if the response is HTML (which would indicate a 404 page)
//       const contentType = response.headers.get('content-type');
//       if (contentType && contentType.includes('text/html')) {
//         console.log('Received HTML response, treating as 404');
//         setSchedule(null);
//         setScheduleNotFound(true);
//         resetFormToDefaults();
//         setIsLoadingSchedule(false);
//         return;
//       }
      
//       const data = await response.json();
//       setSchedule(data);
//       setScheduleNotFound(false);
      
//       // Update form state with fetched data
//       setAppointmentType(data.appointment_type || 'QUEUE');
//       setCycleDays(data.cycle_days || 7);
//       setAppointmentLimit(data.appointment_limit_per_day || 50);
//       setAvgCheckupTime(data.average_checkup_time || 15);
//       setIsActive(data.is_active !== undefined ? data.is_active : true);
      
//       // Update shifts in the UI based on the fetched data
//       if (data.shifts && data.shifts.length > 0) {
//         updateShiftsFromSchedule(data.shifts);
//       } else {
//         resetShiftsToDefaults();
//       }
      
//     } catch (error) {
//       console.error('Error fetching schedule:', error);
//       setScheduleError(`Error fetching schedule: ${error.message}`);
//     } finally {
//       setIsLoadingSchedule(false);
//     }
//   };
  
//   // Reset form to default values
//   const resetFormToDefaults = () => {
//     setAppointmentType('QUEUE');
//     setCycleDays(7);
//     setAppointmentLimit(50);
//     setAvgCheckupTime(15);
//     setIsActive(true);
//     resetShiftsToDefaults();
//   };
  
//   // Reset shifts to default values
//   const resetShiftsToDefaults = () => {
//     setDaysEnabled({
//       Monday: true,
//       Tuesday: true,
//       Wednesday: true,
//       Thursday: true,
//       Friday: true,
//       Saturday: true,
//       Sunday: false
//     });
    
//     setDayShifts({
//       Monday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//       Tuesday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//       Wednesday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//       Thursday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//       Friday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//       Saturday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//       Sunday: []
//     });
    
//     setCommonShifts([
//       { id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true },
//       { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }
//     ]);
//   };
  
//   // Update shifts in the UI based on the fetched schedule
//   const updateShiftsFromSchedule = (shifts) => {
//     // Create a new dayShifts object
//     const newDayShifts = {
//       Monday: [],
//       Tuesday: [],
//       Wednesday: [],
//       Thursday: [],
//       Friday: [],
//       Saturday: [],
//       Sunday: []
//     };
    
//     // Create a new daysEnabled object
//     const newDaysEnabled = {
//       Monday: false,
//       Tuesday: false,
//       Wednesday: false,
//       Thursday: false,
//       Friday: false,
//       Saturday: false,
//       Sunday: false
//     };
    
//     // Populate the shifts from the API response
//     shifts.forEach(shift => {
//       const dayName = Object.keys(weekdayMap).find(key => weekdayMap[key] === shift.weekday);
//       if (dayName) {
//         newDaysEnabled[dayName] = true;
//         newDayShifts[dayName].push({
//           id: Date.now() + Math.random(), // Generate a unique ID
//           startTime: shift.start_time.substring(0, 5), // Remove seconds
//           endTime: shift.end_time.substring(0, 5), // Remove seconds
//           allowOnline: shift.allow_online_booking
//         });
//       }
//     });
    
//     setDayShifts(newDayShifts);
//     setDaysEnabled(newDaysEnabled);
//   };
  
//   // Save or update doctor schedule to API
//   const saveSchedule = async () => {
//     // Use stored IDs from local storage
//     const doctorId = storedDoctorId || selectedDoctor;
//     const branchId = storedBranchId;
    
//     if (!doctorId || !branchId) {
//       message.error('Please select a doctor and branch');
//       return;
//     }
    
//     setIsSavingSchedule(true);
    
//     try {
//       const token = localStorage.getItem('authToken');
//       if (!token) {
//         message.error('No authentication token found');
//         setIsSavingSchedule(false);
//         return;
//       }
      
//       // Prepare the shifts array for the API
//       const apiShifts = [];
      
//       // Add all enabled shifts to the API payload
//       Object.keys(dayShifts).forEach(day => {
//         if (daysEnabled[day]) {
//           dayShifts[day].forEach(shift => {
//             apiShifts.push({
//               weekday: weekdayMap[day],
//               start_time: shift.startTime,
//               end_time: shift.endTime,
//               allow_online_booking: shift.allowOnline
//             });
//           });
//         }
//       });
      
//       // Check if at least one day has shifts
//       if (apiShifts.length === 0) {
//         message.error('Please add at least one shift for a working day');
//         setIsSavingSchedule(false);
//         return;
//       }
      
//       // Prepare the payload
//       const payload = {
//         doctor: parseInt(doctorId),
//         branch: parseInt(branchId),
//         appointment_type: appointmentType,
//         cycle_days: cycleDays,
//         appointment_limit_per_day: appointmentLimit,
//         average_checkup_time: avgCheckupTime,
//         shifts: apiShifts
//       };
      
//       // Determine if we should use POST (create) or PUT (update)
//       const isUpdate = schedule !== null && !scheduleNotFound;
      
//       // Send the request
//       let response;
//       if (isUpdate) {
//         // Update existing schedule
//         response = await axios.put('https://apidemo.welldonehealth.in/apiV1/doctor-schedule/', payload, {
//           headers: {
//             'Authorization': `Bearer ${token}`,
//             'Content-Type': 'application/json',
//           }
//         });
//         message.success("Doctor schedule updated successfully!");
//       } else {
//         // Create new schedule
//         response = await axios.post('https://apidemo.welldonehealth.in/apiV1/doctor-schedule/', payload, {
//           headers: {
//             'Authorization': `Bearer ${token}`,
//             'Content-Type': 'application/json',
//           }
//         });
//         message.success("Doctor schedule created successfully!");
//       }
      
//       setScheduleNotFound(false);
      
//       // Fetch the updated schedule
//       fetchSchedule();
      
//     } catch (error) {
//       console.error('Error saving schedule:', error);
//       message.error(error.response?.data?.message || "Failed to save doctor schedule.");
//     } finally {
//       setIsSavingSchedule(false);
//     }
//   };
  
//   // Function to handle branch creation
//   const handleBranchCreation = async (values) => {
//     const { establishment_name, branch } = values;
    
//     // Check for duplicates before submitting
//     const existsInBranches = branchList.some(
//       b => 
//         b.establishment_name?.toLowerCase() === establishment_name.toLowerCase() && 
//         b.branch?.toLowerCase() === branch.toLowerCase()
//     );
    
//     if (existsInBranches) {
//       message.error("This hospital branch already exists!");
//       return;
//     }
    
//     // If no duplicates, proceed with API call
//     try {
//       const token = localStorage.getItem('authToken');
//       const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/branch/', values, {
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         }
//       });
//       message.success("Hospital branch created successfully!");
//       setShowOnboardingModal(false);
//       fetchBranches(); // Refresh the list
//     } catch (error) {
//       if (error.response?.status === 400 && error.response?.data?.message?.includes("already exists")) {
//         message.error("This hospital branch already exists.");
//       } else {
//         message.error(error.response?.data?.message || "Failed to create hospital branch.");
//       }
//     }
//   };
  
//   // Other existing state and functions
//   const [isOnline, setIsOnline] = useState(true);
//   const [authError, setAuthError] = useState(false);
//   const [tokenValidation, setTokenValidation] = useState({ valid: true, reason: '' });
//   const [showTokenDetails, setShowTokenDetails] = useState(false);
//   const [retryCount, setRetryCount] = useState(0);
//   const [activeBranch, setActiveBranch] = useState('');
//   const [branches, setBranches] = useState([]);
//   const [commonShifts, setCommonShifts] = useState([
//     { id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true },
//     { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }
//   ]);
//   const [days, setDays] = useState(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
//   const [daysEnabled, setDaysEnabled] = useState({
//     Monday: true,
//     Tuesday: true,
//     Wednesday: true,
//     Thursday: true,
//     Friday: true,
//     Saturday: true,
//     Sunday: false
//   });
//   const [dayShifts, setDayShifts] = useState({
//     Monday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//     Tuesday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//     Wednesday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//     Thursday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//     Friday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//     Saturday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
//     Sunday: []
//   });
  
//   // Missing function declarations
//   const getAuthToken = () => localStorage.getItem('authToken');
//   const setAuthToken = (token) => localStorage.setItem('authToken', token);
//   const copyTokenToClipboard = () => {
//     const token = getAuthToken();
//     if (token) {
//       navigator.clipboard.writeText(token);
//       alert('Token copied to clipboard!');
//     }
//   };
  
//   const handleAddCommonShift = () => {
//     const newShift = {
//       id: Date.now(),
//       startTime: '09:00',
//       endTime: '13:00',
//       allowOnline: true
//     };
//     setCommonShifts([...commonShifts, newShift]);
//   };
  
//   const handleDeleteCommonShift = (id) => {
//     setCommonShifts(commonShifts.filter(shift => shift.id !== id));
//   };
  
//   const handleDayToggle = (day) => {
//     setDaysEnabled(prev => ({
//       ...prev,
//       [day]: !prev[day]
//     }));
//   };
  
//   const handleAddDayShift = (day) => {
//     const newShift = {
//       id: Date.now(),
//       startTime: '09:00',
//       endTime: '13:00',
//       allowOnline: true
//     };
//     setDayShifts(prev => ({
//       ...prev,
//       [day]: [...prev[day], newShift]
//     }));
//   };
  
//   const handleDeleteDayShift = (day, id) => {
//     setDayShifts(prev => ({
//       ...prev,
//       [day]: prev[day].filter(shift => shift.id !== id)
//     }));
//   };
  
//   const calculateTotalSlots = (shifts) => {
//     return shifts.reduce((total, shift) => {
//       const [startHour, startMin] = shift.startTime.split(':').map(Number);
//       const [endHour, endMin] = shift.endTime.split(':').map(Number);
//       const duration = (endHour * 60 + endMin) - (startHour * 60 + startMin);
//       return total + Math.floor(duration / 10);
//     }, 0);
//   };
  
//   // Apply common shifts to all enabled days
//   const applyCommonShiftsToAllDays = () => {
//     const newDayShifts = {};
//     const newDaysEnabled = { ...daysEnabled };
    
//     days.forEach(day => {
//       if (newDaysEnabled[day]) {
//         newDayShifts[day] = commonShifts.map(shift => ({
//           ...shift,
//           id: Date.now() + Math.random() // Generate a unique ID
//         }));
//       } else {
//         newDayShifts[day] = [];
//       }
//     });
    
//     setDayShifts(newDayShifts);
//   };
  
//   // Fetch schedule when component mounts or when stored IDs change
//   useEffect(() => {
//     if (storedDoctorId && storedBranchId) {
//       fetchSchedule();
//     }
//   }, [storedDoctorId, storedBranchId]);
  
//   useEffect(() => {
//     // Fetch branches and doctors on component mount
//     fetchBranches();
//     fetchDoctors();
//   }, []);
  
//   return (
//     <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', padding: '16px' }}>
//       <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
//         {/* Header Section */}
//         <div style={{ marginBottom: '24px' }}>
//           <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '16px', letterSpacing: '-0.025em' }}>
//             Doctor Visiting & OPD Timings
//           </h1>
          
         
          
//           {/* Network Status Indicator */}
//           {!isOnline && (
//             <div style={{ 
//               display: 'flex', 
//               alignItems: 'center', 
//               padding: '12px 16px', 
//               backgroundColor: '#fef2f2', 
//               border: '1px solid #fecaca', 
//               borderRadius: '8px', 
//               marginBottom: '16px'
//             }}>
//               <WifiOff style={{ color: '#ef4444', marginRight: '12px' }} size={20} />
//               <div>
//                 <p style={{ color: '#b91c1c', fontSize: '14px', fontWeight: '600' }}>
//                   You are offline
//                 </p>
//                 <p style={{ color: '#991b1b', fontSize: '12px' }}>
//                   Please check your internet connection and try again.
//                 </p>
//               </div>
//             </div>
//           )}
          
//           {/* Authentication Error Alert */}
//           {authError && (
//             <div style={{ 
//               display: 'flex', 
//               alignItems: 'flex-start', 
//               padding: '16px', 
//               backgroundColor: '#fef3c7', 
//               border: '1px solid #fcd34d', 
//               borderRadius: '8px', 
//               marginBottom: '16px',
//               boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
//             }}>
//               <Shield style={{ color: '#d97706', marginRight: '12px', marginTop: '2px', flexShrink: 0 }} size={20} />
//               <div style={{ flex: 1 }}>
//                 <p style={{ color: '#92400e', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
//                   Authentication Failed (401 Unauthorized)
//                 </p>
//                 <p style={{ color: '#78350f', fontSize: '13px', lineHeight: '1.5', marginBottom: '12px' }}>
//                   The API server is responding but requires a valid authentication token.
//                 </p>
                
//                 {tokenValidation && (
//                   <div style={{ 
//                     backgroundColor: '#fef2f2', 
//                     border: '1px solid #fecaca', 
//                     borderRadius: '6px', 
//                     padding: '8px 12px', 
//                     marginBottom: '12px' 
//                   }}>
//                     <p style={{ color: '#b91c1c', fontSize: '12px', fontWeight: '500', marginBottom: '4px' }}>
//                       Token Validation Result:
//                     </p>
//                     <p style={{ color: '#991b1b', fontSize: '11px' }}>
//                       {tokenValidation.valid ? '✓ Token format is valid' : `✗ ${tokenValidation.reason}`}
//                     </p>
//                   </div>
//                 )}
                
//                 <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
//                   <button
//                     onClick={() => {
//                       const token = prompt('Please enter your valid authentication token:');
//                       if (token) {
//                         setAuthToken(token);
//                         // Retry fetching branches and doctors after setting token
//                         fetchBranches();
//                         fetchDoctors();
//                       }
//                     }}
//                     style={{
//                       padding: '10px 20px',
//                       borderRadius: '8px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '14px',
//                       backgroundColor: '#dc2626',
//                       color: '#ffffff'
//                     }}
//                   >
//                     <Key size={14} style={{ marginRight: '6px' }} />
//                     Enter Valid Token
//                   </button>
//                   <button
//                     onClick={() => {
//                       setShowTokenDetails(!showTokenDetails);
//                     }}
//                     style={{
//                       padding: '10px 20px',
//                       borderRadius: '8px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '14px',
//                       backgroundColor: '#6b7280',
//                       color: '#ffffff'
//                     }}
//                   >
//                     {showTokenDetails ? <EyeOff size={14} style={{ marginRight: '6px' }} /> : <Eye size={14} style={{ marginRight: '6px' }} />}
//                     {showTokenDetails ? 'Hide' : 'Show'} Token Details
//                   </button>
//                   <button
//                     onClick={copyTokenToClipboard}
//                     style={{
//                       padding: '10px 20px',
//                       borderRadius: '8px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '14px',
//                       backgroundColor: '#3b82f6',
//                       color: '#ffffff'
//                     }}
//                   >
//                     <Copy size={14} style={{ marginRight: '6px' }} />
//                     Copy Token
//                   </button>
//                 </div>
                
//                 {showTokenDetails && (
//                   <div style={{ 
//                     backgroundColor: '#f3f4f6', 
//                     border: '1px solid #d1d5db', 
//                     borderRadius: '6px', 
//                     padding: '10px', 
//                     marginBottom: '12px',
//                     fontSize: '12px',
//                     fontFamily: 'monospace',
//                     wordBreak: 'break-all'
//                   }}>
//                     <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
//                       Current Token: {getAuthToken() ? getAuthToken().substring(0, 30) + '...' : 'None'}
//                     </p>
//                     <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
//                       Branch API URL: https://apidemo.welldonehealth.in/apiV1/user-branch/
//                     </p>
//                     <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
//                       Doctors API URL: https://apidemo.welldonehealth.in/apiV1/team/?roles=4,7
//                     </p>
//                     <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
//                       Schedule API URL: https://apidemo.welldonehealth.in/apiV1/doctor-schedule/
//                     </p>
//                     <p style={{ color: '#059669', fontSize: '11px', fontWeight: '600' }}>
//                       ✓ Using stored IDs from local storage
//                     </p>
//                   </div>
//                 )}
                
//                 <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
//                   <button
//                     onClick={() => {
//                       localStorage.clear();
//                       sessionStorage.clear();
//                       setRetryCount(prev => prev + 1);
//                     }}
//                     style={{
//                       padding: '10px 20px',
//                       borderRadius: '8px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '14px',
//                       backgroundColor: '#ef4444',
//                       color: '#ffffff'
//                     }}
//                   >
//                     Clear Storage
//                   </button>
//                   <button
//                     onClick={() => {
//                       window.open('https://apidemo.welldonehealth.in/apiV1/user-branch/', '_blank');
//                     }}
//                     style={{
//                       padding: '10px 20px',
//                       borderRadius: '8px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '14px',
//                       backgroundColor: '#10b981',
//                       color: '#ffffff'
//                     }}
//                   >
//                     <ExternalLink size={14} style={{ marginRight: '6px' }} />
//                     Test Branch API
//                   </button>
//                   <button
//                     onClick={() => {
//                       window.open('https://apidemo.welldonehealth.in/apiV1/team/?roles=4,7', '_blank');
//                     }}
//                     style={{
//                       padding: '10px 20px',
//                       borderRadius: '8px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '14px',
//                       backgroundColor: '#10b981',
//                       color: '#ffffff'
//                     }}
//                   >
//                     <ExternalLink size={14} style={{ marginRight: '6px' }} />
//                     Test Doctors API
//                   </button>
//                   <button
//                     onClick={() => {
//                       const doctorId = storedDoctorId || 'N/A';
//                       const branchId = storedBranchId || 'N/A';
//                       window.open(`https://apidemo.welldonehealth.in/apiV1/doctor-schedule/?doctor=${doctorId}&branch=${branchId}`, '_blank');
//                     }}
//                     style={{
//                       padding: '10px 20px',
//                       borderRadius: '8px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '14px',
//                       backgroundColor: '#10b981',
//                       color: '#ffffff'
//                     }}
//                   >
//                     <ExternalLink size={14} style={{ marginRight: '6px' }} />
//                     Test Schedule API
//                   </button>
//                 </div>
//               </div>
//             </div>
//           )}
          
//           {/* Schedule Loading/Error Indicator */}
//           {isLoadingSchedule && (
//             <div style={{ 
//               display: 'flex', 
//               alignItems: 'center', 
//               padding: '12px 16px', 
//               backgroundColor: '#eff6ff', 
//               border: '1px solid #bfdbfe', 
//               borderRadius: '8px', 
//               marginBottom: '16px'
//             }}>
//               <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: '12px' }}>⟳</div>
//               <div>
//                 <p style={{ color: '#1e40af', fontSize: '14px', fontWeight: '600' }}>
//                   Loading doctor schedule...
//                 </p>
//               </div>
//             </div>
//           )}
          
//           {/* Schedule Not Found Info */}
//           {scheduleNotFound && !isLoadingSchedule && (
//             <div style={{ 
//               display: 'flex', 
//               alignItems: 'flex-start', 
//               padding: '16px', 
//               backgroundColor: '#f0fdf4', 
//               border: '1px solid #bbf7d0', 
//               borderRadius: '8px', 
//               marginBottom: '16px',
//               boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
//             }}>
//               <Info style={{ color: '#16a34a', marginRight: '12px', marginTop: '2px', flexShrink: 0 }} size={20} />
//               <div style={{ flex: 1 }}>
//                 <p style={{ color: '#15803d', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
//                   No Schedule Found
//                 </p>
//                 <p style={{ color: '#166534', fontSize: '13px', lineHeight: '1.5', marginBottom: '12px' }}>
//                   No schedule has been created for this doctor at this branch yet. You can create a new schedule by filling out the form below and clicking "Submit".
//                 </p>
//                 <p style={{ color: '#166534', fontSize: '12px' }}>
//                   The form has been reset to default values for your convenience.
//                 </p>
//               </div>
//             </div>
//           )}
          
//           {scheduleError && (
//             <div style={{ 
//               display: 'flex', 
//               alignItems: 'center', 
//               padding: '12px 16px', 
//               backgroundColor: '#fef2f2', 
//               border: '1px solid #fecaca', 
//               borderRadius: '8px', 
//               marginBottom: '16px'
//             }}>
//               <AlertCircle style={{ color: '#ef4444', marginRight: '12px' }} size={20} />
//               <div>
//                 <p style={{ color: '#b91c1c', fontSize: '14px', fontWeight: '600' }}>
//                   {scheduleError}
//                 </p>
//                 <button
//                   onClick={fetchSchedule}
//                   style={{
//                     padding: '6px 12px',
//                     borderRadius: '6px',
//                     fontWeight: '500',
//                     cursor: 'pointer',
//                     transition: 'all 0.2s ease',
//                     border: 'none',
//                     display: 'inline-flex',
//                     alignItems: 'center',
//                     justifyContent: 'center',
//                     fontSize: '12px',
//                     backgroundColor: '#ef4444',
//                     color: '#ffffff',
//                     marginTop: '8px'
//                   }}
//                 >
//                   Retry
//                 </button>
//               </div>
//             </div>
//           )}
          
//           {/* Alert Message */}
//           <div style={{ 
//             display: 'flex', 
//             alignItems: 'flex-start', 
//             padding: '16px', 
//             backgroundColor: '#fef2f2', 
//             border: '1px solid #fecaca', 
//             borderRadius: '8px', 
//             marginBottom: '24px',
//             boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
//           }}>
//             <AlertCircle style={{ color: '#ef4444', marginRight: '12px', marginTop: '2px', flexShrink: 0 }} size={20} />
//             <p style={{ color: '#b91c1c', fontSize: '14px', lineHeight: '1.5' }}>
//               Please change the Time Range or Date, this Time Range has been added to this Branch on this Day.
//             </p>
//           </div>
          
//           {/* Improved Branch Selector */}
//           <div style={{ 
//             backgroundColor: '#ffffff',
//             borderRadius: '12px',
//             boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
//             border: '1px solid #e2e8f0',
//             padding: '16px',
//             marginBottom: '24px',
//             transition: 'all 0.2s ease'
//           }}>
//             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
//               <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#334155', display: 'flex', alignItems: 'center' }}>
//                 <img src={medicalIconUrl} alt="Medical Facility" style={{ marginRight: '8px', width: '20px', height: '20px' }} />
//                 Select Branch
//               </h2>
//               <button
//                 onClick={() => setShowOnboardingModal(true)}
//                 style={{
//                   padding: '8px 16px',
//                   borderRadius: '8px',
//                   fontWeight: '500',
//                   cursor: 'pointer',
//                   transition: 'all 0.2s ease',
//                   border: 'none',
//                   display: 'inline-flex',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                   fontSize: '14px',
//                   backgroundColor: '#3b82f6',
//                   color: '#ffffff'
//                 }}
//                 onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
//                 onMouseLeave={(e) => e.target.style.backgroundColor = '#3b82f6'}
//               >
//                 <Plus size={16} style={{ marginRight: '6px' }} />
//                 Add New Branch
//               </button>
//             </div>
            
//             {isLoadingBranches ? (
//               <div style={{ 
//                 padding: '24px', 
//                 textAlign: 'center', 
//                 color: '#64748b', 
//                 display: 'flex', 
//                 alignItems: 'center', 
//                 justifyContent: 'center',
//                 flexDirection: 'column',
//                 gap: '12px'
//               }}>
//                 <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', fontSize: '24px' }}>⟳</div>
//                 <span>Loading branches...</span>
//               </div>
//             ) : branchError ? (
//               <div style={{ 
//                 padding: '16px', 
//                 textAlign: 'center', 
//                 color: '#ef4444',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'space-between'
//               }}>
//                 <span>{branchError}</span>
//                 <button
//                   onClick={fetchBranches}
//                   style={{
//                     padding: '8px 16px',
//                     borderRadius: '8px',
//                     fontWeight: '500',
//                     cursor: 'pointer',
//                     transition: 'all 0.2s ease',
//                     border: 'none',
//                     display: 'inline-flex',
//                     alignItems: 'center',
//                     justifyContent: 'center',
//                     fontSize: '14px',
//                     backgroundColor: '#ef4444',
//                     color: '#ffffff',
//                     marginLeft: '8px'
//                   }}
//                 >
//                   <RefreshCw size={14} style={{ marginRight: '6px' }} />
//                   Retry
//                 </button>
//               </div>
//             ) : (
//               <div style={{ position: 'relative' }}>
//                 {/* Current Selected Branch Display */}
//                 <div 
//                   onClick={() => setShowBranchDropdown(!showBranchDropdown)}
//                   style={{
//                     padding: '12px 16px',
//                     border: '1px solid #d1d5db',
//                     borderRadius: '8px',
//                     fontSize: '14px',
//                     cursor: 'pointer',
//                     display: 'flex',
//                     alignItems: 'center',
//                     justifyContent: 'space-between',
//                     backgroundColor: '#f8fafc',
//                     transition: 'all 0.2s ease'
//                   }}
//                   onMouseEnter={(e) => e.target.style.backgroundColor = '#f1f5f9'}
//                   onMouseLeave={(e) => e.target.style.backgroundColor = '#f8fafc'}
//                 >
//                   <div style={{ display: 'flex', alignItems: 'center' }}>
//                     <img src={medicalIconUrl} alt="Medical Facility" style={{ marginRight: '8px', width: '16px', height: '16px' }} />
//                     <span style={{ fontWeight: '500' }}>
//                       {activeBranch || 'Select a branch'}
//                     </span>
//                   </div>
//                   <ChevronDown 
//                     size={16} 
//                     style={{ 
//                       transition: 'transform 0.2s ease',
//                       transform: showBranchDropdown ? 'rotate(180deg)' : 'rotate(0deg)'
//                     }} 
//                   />
//                 </div>
                
//                 {/* Branch Dropdown */}
//                 {showBranchDropdown && (
//                   <div style={{
//                     position: 'absolute',
//                     top: '100%',
//                     left: 0,
//                     right: 0,
//                     backgroundColor: '#ffffff',
//                     border: '1px solid #d1d5db',
//                     borderRadius: '8px',
//                     marginTop: '4px',
//                     maxHeight: '240px',
//                     overflowY: 'auto',
//                     zIndex: 10,
//                     boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
//                   }}>
//                     {branches.map(branch => (
//                       <div
//                         key={branch.id}
//                         onClick={() => {
//                           setActiveBranch(branch.name);
//                           localStorage.setItem('selectedBranch', branch.id.toString());
//                           setShowBranchDropdown(false);
//                         }}
//                         style={{
//                           padding: '12px 16px',
//                           borderBottom: '1px solid #f1f5f9',
//                           cursor: 'pointer',
//                           display: 'flex',
//                           alignItems: 'center',
//                           backgroundColor: activeBranch === branch.name ? '#eff6ff' : '#ffffff',
//                           transition: 'all 0.2s ease'
//                         }}
//                         onMouseEnter={(e) => {
//                           if (activeBranch !== branch.name) {
//                             e.target.style.backgroundColor = '#f8fafc';
//                           }
//                         }}
//                         onMouseLeave={(e) => {
//                           if (activeBranch !== branch.name) {
//                             e.target.style.backgroundColor = '#ffffff';
//                           }
//                         }}
//                       >
//                         <img 
//                           src={medicalIconUrl} 
//                           alt="Medical Facility" 
//                           style={{ 
//                             marginRight: '12px', 
//                             width: '16px', 
//                             height: '16px',
//                             opacity: activeBranch === branch.name ? 1 : 0.7
//                           }} 
//                         />
//                         <div style={{ flex: 1 }}>
//                           <div style={{ 
//                             fontWeight: activeBranch === branch.name ? '600' : '500',
//                             color: activeBranch === branch.name ? '#1e40af' : '#334155'
//                           }}>
//                             {branch.name}
//                           </div>
//                           {branch.address && (
//                             <div style={{ 
//                               fontSize: '12px', 
//                               color: '#64748b',
//                               display: 'flex',
//                               alignItems: 'center',
//                               marginTop: '4px'
//                             }}>
//                               <MapPin size={12} style={{ marginRight: '4px' }} />
//                               {branch.address}
//                             </div>
//                           )}
//                           {branch.state && (
//                             <div style={{ 
//                               fontSize: '12px', 
//                               color: '#64748b',
//                               marginTop: '2px'
//                             }}>
//                               {branch.state}
//                             </div>
//                           )}
//                         </div>
//                         {activeBranch === branch.name && (
//                           <CheckCircle size={16} style={{ color: '#3b82f6' }} />
//                         )}
//                       </div>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
        
//         {/* Configuration Row */}
//         <div style={{ 
//           backgroundColor: '#ffffff',
//           borderRadius: '12px',
//           boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
//           border: '1px solid #e2e8f0',
//           padding: '20px',
//           marginBottom: '24px'
//         }}>
//           <div style={{ 
//             display: 'grid', 
//             gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
//             gap: '16px' 
//           }}>
//             <div>
//               <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
//                 Doctor
//               </label>
//               {isLoadingDoctors ? (
//                 <div style={{ 
//                   padding: '10px 12px', 
//                   border: '1px solid #d1d5db', 
//                   borderRadius: '8px', 
//                   fontSize: '14px',
//                   display: 'flex',
//                   alignItems: 'center'
//                 }}>
//                   <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: '8px' }}>⟳</div>
//                   Loading doctors...
//                 </div>
//               ) : doctorsError ? (
//                 <div style={{ 
//                   padding: '10px 12px', 
//                   border: '1px solid #ef4444', 
//                   borderRadius: '8px', 
//                   fontSize: '14px',
//                   color: '#ef4444',
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'space-between'
//                 }}>
//                   <span>{doctorsError}</span>
//                   <button
//                     onClick={fetchDoctors}
//                     style={{
//                       padding: '4px 8px',
//                       borderRadius: '4px',
//                       fontWeight: '500',
//                       cursor: 'pointer',
//                       transition: 'all 0.2s ease',
//                       border: 'none',
//                       display: 'inline-flex',
//                       alignItems: 'center',
//                       justifyContent: 'center',
//                       fontSize: '12px',
//                       backgroundColor: '#ef4444',
//                       color: '#ffffff',
//                       marginLeft: '8px'
//                     }}
//                   >
//                     Retry
//                   </button>
//                 </div>
//               ) : (
//                 <select 
//                   value={selectedDoctor}
//                   onChange={(e) => {
//                     setSelectedDoctor(e.target.value);
//                     // Update local storage when doctor is selected
//                     localStorage.setItem('selectedDoctor', e.target.value);
//                   }}
//                   style={{
//                     padding: '10px 12px',
//                     border: '1px solid #d1d5db',
//                     borderRadius: '8px',
//                     fontSize: '14px',
//                     transition: 'all 0.2s ease',
//                     width: '100%',
//                     outline: 'none'
//                   }}
//                 >
//                   {doctors.map(doctor => (
//                     <option key={doctor.id} value={doctor.id}>
//                       {doctor.registration?.name || doctor.user?.name}
//                       {doctor.registration?.practice_specialty ? ` - ${doctor.registration.practice_specialty}` : ''}
//                     </option>
//                   ))}
//                 </select>
//               )}
//             </div>
//             <div>
//               <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
//                 Appointment Type
//               </label>
//               <select 
//                 value={appointmentType}
//                 onChange={(e) => setAppointmentType(e.target.value)}
//                 style={{
//                   padding: '10px 12px',
//                   border: '1px solid #d1d5db',
//                   borderRadius: '8px',
//                   fontSize: '14px',
//                   transition: 'all 0.2s ease',
//                   width: '100%',
//                   outline: 'none'
//                 }}
//               >
//                 <option value="QUEUE">Queue</option>
//                 <option value="SLOT">Slot</option>
//               </select>
//             </div>
//             <div>
//               <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
//                 Avg. Checkup Time (min)
//               </label>
//               <input
//                 type="number"
//                 value={avgCheckupTime}
//                 onChange={(e) => setAvgCheckupTime(parseInt(e.target.value))}
//                 style={{
//                   padding: '10px 12px',
//                   border: '1px solid #d1d5db',
//                   borderRadius: '8px',
//                   fontSize: '14px',
//                   transition: 'all 0.2s ease',
//                   width: '100%',
//                   outline: 'none'
//                 }}
//               />
//             </div>
//             <div>
//               <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
//                 Auto Appointment Cycles (days)
//               </label>
//               <input
//                 type="number"
//                 value={cycleDays}
//                 onChange={(e) => setCycleDays(parseInt(e.target.value))}
//                 style={{
//                   padding: '10px 12px',
//                   border: '1px solid #d1d5db',
//                   borderRadius: '8px',
//                   fontSize: '14px',
//                   transition: 'all 0.2s ease',
//                   width: '100%',
//                   outline: 'none'
//                 }}
//               />
//             </div>
//             <div>
//               <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
//                 Appointments Limit Per Day
//               </label>
//               <input
//                 type="number"
//                 value={appointmentLimit}
//                 onChange={(e) => setAppointmentLimit(parseInt(e.target.value))}
//                 style={{
//                   padding: '10px 12px',
//                   border: '1px solid #d1d5db',
//                   borderRadius: '8px',
//                   fontSize: '14px',
//                   transition: 'all 0.2s ease',
//                   width: '100%',
//                   outline: 'none'
//                 }}
//               />
//             </div>
//             {/* <div>
//               <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
//                 Status
//               </label>
//               <div style={{ display: 'flex', alignItems: 'center', padding: '10px 0' }}>
//                 <input
//                   type="checkbox"
//                   id="is-active"
//                   checked={isActive}
//                   onChange={(e) => setIsActive(e.target.checked)}
//                   style={{ 
//                     marginRight: '8px', 
//                     height: '16px', 
//                     width: '16px', 
//                     color: '#3b82f6',
//                     cursor: 'pointer'
//                   }}
//                 />
//                 <label htmlFor="is-active" style={{ fontSize: '14px', fontWeight: '500', color: '#475569', cursor: 'pointer' }}>
//                   Active
//                 </label>
//               </div>
//             </div> */}
//           </div>
//         </div>
        
//         {/* Manage Your Shifts Section */}
//         <div style={{ 
//           backgroundColor: '#ffffff',
//           borderRadius: '12px',
//           boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
//           border: '1px solid #e2e8f0',
//           padding: '24px',
//           marginBottom: '24px'
//         }}>
//           <div style={{ 
//             display: 'flex', 
//             flexDirection: 'column', 
//             gap: '16px', 
//             marginBottom: '20px' 
//           }}>
//             <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#334155', display: 'flex', alignItems: 'center' }}>
//               <span style={{ marginRight: '8px', color: '#3b82f6' }}>⏰</span>
//               Manage Your Shifts
//             </h2>
//             <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
//               {commonShifts.map(shift => (
//                 <div key={shift.id} style={{ 
//                   display: 'flex', 
//                   flexDirection: 'column', 
//                   gap: '12px', 
//                   padding: '16px', 
//                   backgroundColor: '#f8fafc', 
//                   borderRadius: '8px',
//                   transition: 'all 0.2s ease'
//                 }}>
//                   <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
//                     <label style={{ fontSize: '14px', fontWeight: '500', color: '#64748b', width: '48px' }}>
//                       From:
//                     </label>
//                     <input
//                       type="time"
//                       value={shift.startTime}
//                       onChange={(e) => {
//                         const updatedShifts = commonShifts.map(s => 
//                           s.id === shift.id ? {...s, startTime: e.target.value} : s
//                         );
//                         setCommonShifts(updatedShifts);
//                       }}
//                       style={{
//                         padding: '10px 12px',
//                         border: '1px solid #d1d5db',
//                         borderRadius: '8px',
//                         fontSize: '14px',
//                         transition: 'all 0.2s ease',
//                         width: '100%',
//                         outline: 'none'
//                       }}
//                       onFocus={(e) => {
//                         e.target.style.borderColor = '#3b82f6';
//                         e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
//                       }}
//                       onBlur={(e) => {
//                         e.target.style.borderColor = '#d1d5db';
//                         e.target.style.boxShadow = 'none';
//                       }}
//                     />
//                   </div>
//                   <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
//                     <label style={{ fontSize: '14px', fontWeight: '500', color: '#64748b', width: '48px' }}>
//                       To:
//                     </label>
//                     <input
//                       type="time"
//                       value={shift.endTime}
//                       onChange={(e) => {
//                         const updatedShifts = commonShifts.map(s => 
//                           s.id === shift.id ? {...s, endTime: e.target.value} : s
//                         );
//                         setCommonShifts(updatedShifts);
//                       }}
//                       style={{
//                         padding: '10px 12px',
//                         border: '1px solid #d1d5db',
//                         borderRadius: '8px',
//                         fontSize: '14px',
//                         transition: 'all 0.2s ease',
//                         width: '100%',
//                         outline: 'none'
//                       }}
//                       onFocus={(e) => {
//                         e.target.style.borderColor = '#3b82f6';
//                         e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
//                       }}
//                       onBlur={(e) => {
//                         e.target.style.borderColor = '#d1d5db';
//                         e.target.style.boxShadow = 'none';
//                       }}
//                     />
//                   </div>
//                   <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
//                     <div style={{ display: 'flex', alignItems: 'center' }}>
//                       <input
//                         type="checkbox"
//                         id={`online-${shift.id}`}
//                         checked={shift.allowOnline}
//                         onChange={() => {
//                           const updatedShifts = commonShifts.map(s => 
//                             s.id === shift.id ? {...s, allowOnline: !s.allowOnline} : s
//                           );
//                           setCommonShifts(updatedShifts);
//                         }}
//                         style={{ 
//                           marginRight: '8px', 
//                           height: '16px', 
//                           width: '16px', 
//                           color: '#3b82f6',
//                           cursor: 'pointer'
//                         }}
//                       />
//                       <label htmlFor={`online-${shift.id}`} style={{ fontSize: '14px', fontWeight: '500', color: '#475569', cursor: 'pointer' }}>
//                         Allow Online Booking
//                       </label>
//                     </div>
//                     <button
//                       onClick={() => handleDeleteCommonShift(shift.id)}
//                       style={{
//                         padding: '8px',
//                         color: '#ef4444',
//                         backgroundColor: 'transparent',
//                         border: 'none',
//                         borderRadius: '6px',
//                         cursor: 'pointer',
//                         transition: 'all 0.2s ease'
//                       }}
//                       onMouseEnter={(e) => {
//                         e.target.style.backgroundColor = '#fef2f2';
//                         e.target.style.transform = 'scale(1.05)';
//                       }}
//                       onMouseLeave={(e) => {
//                         e.target.style.backgroundColor = 'transparent';
//                         e.target.style.transform = 'scale(1)';
//                       }}
//                     >
//                       <span style={{ display: 'inline-block', transform: 'rotate(45deg)' }}>🗑</span>
//                     </button>
//                   </div>
//                 </div>
//               ))}
//             </div>
            
//             <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
//               <button
//                 onClick={handleAddCommonShift}
//                 style={{
//                   padding: '10px 20px',
//                   borderRadius: '8px',
//                   fontWeight: '500',
//                   cursor: 'pointer',
//                   transition: 'all 0.2s ease',
//                   border: 'none',
//                   display: 'inline-flex',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                   fontSize: '14px',
//                   backgroundColor: '#eff6ff',
//                   color: '#3b82f6'
//                 }}
//                 onMouseEnter={(e) => e.target.style.backgroundColor = '#dbeafe'}
//                 onMouseLeave={(e) => e.target.style.backgroundColor = '#eff6ff'}
//               >
//                 <span style={{ marginRight: '8px' }}>+</span>
//                 Add More Shifts
//               </button>
//               <button
//                 onClick={applyCommonShiftsToAllDays}
//                 style={{
//                   padding: '10px 20px',
//                   borderRadius: '8px',
//                   fontWeight: '500',
//                   cursor: 'pointer',
//                   transition: 'all 0.2s ease',
//                   border: 'none',
//                   display: 'inline-flex',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                   fontSize: '14px',
//                   backgroundColor: '#f0fdf4',
//                   color: '#16a34a'
//                 }}
//                 onMouseEnter={(e) => e.target.style.backgroundColor = '#dcfce7'}
//                 onMouseLeave={(e) => e.target.style.backgroundColor = '#f0fdf4'}
//               >
//                 <span style={{ marginRight: '8px' }}>✓</span>
//                 Apply to All Days
//               </button>
//             </div>
//           </div>
//         </div>
        
//         {/* Day-wise OPD Shift Timing Section - Updated to match reference exactly */}
//         <div style={{ marginBottom: '24px' }}>
//           <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#334155', marginBottom: '20px' }}>
//             Choose day for Doctor OPD Shift Timing
//           </h2>
          
//           <div style={{ 
//             display: 'grid', 
//             gridTemplateColumns: 'repeat(3, 1fr)', 
//             gap: '16px' 
//           }}>
//             {days.map(day => (
//               <div 
//                 key={day} 
//                 style={{
//                   backgroundColor: '#ffffff',
//                   borderRadius: '8px',
//                   boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
//                   border: '1px solid #e5e7eb',
//                   padding: '16px',
//                   height: '100%',
//                   display: 'flex',
//                   flexDirection: 'column',
//                   opacity: daysEnabled[day] ? 1 : 0.6,
//                   gridColumn: day === 'Sunday' ? 'span 3' : 'auto',
//                   maxWidth: day === 'Sunday' ? '350px' : 'none'
//                 }}
//               >
//                 <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
//                   <div style={{ display: 'flex', alignItems: 'center' }}>
//                     <input
//                       type="checkbox"
//                       id={`enable-${day}`}
//                       checked={daysEnabled[day]}
//                       onChange={() => handleDayToggle(day)}
//                       style={{ 
//                         marginRight: '8px', 
//                         height: '16px', 
//                         width: '16px', 
//                         color: '#3b82f6',
//                         cursor: 'pointer'
//                       }}
//                     />
//                     <label htmlFor={`enable-${day}`} style={{ fontWeight: '600', color: '#334155', cursor: 'pointer' }}>
//                       {day}
//                     </label>
//                   </div>
//                   <div style={{ 
//                     fontSize: '12px', 
//                     fontWeight: '500', 
//                     color: '#16a34a'
//                   }}>
//                     Total {calculateTotalSlots(dayShifts[day])} slots each of 10 min.
//                   </div>
//                 </div>
                
//                 {daysEnabled[day] && (
//                   <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
//                     {dayShifts[day].length > 0 ? (
//                       dayShifts[day].map((shift, index) => (
//                         <div key={shift.id} style={{ 
//                           display: 'flex', 
//                           flexDirection: 'column', 
//                           gap: '8px' 
//                         }}>
//                           <div style={{ display: 'flex', gap: '12px' }}>
//                             <div style={{ flex: 1 }}>
//                               <div style={{ fontSize: '12px', fontWeight: '500', color: '#64748b', marginBottom: '4px' }}>
//                                     Start
//                               </div>
//                               <div style={{ 
//                                 display: 'flex', 
//                                 alignItems: 'center', 
//                                 border: '1px solid #d1d5db',
//                                 borderRadius: '20px',
//                                 padding: '6px 12px',
//                                 fontSize: '14px',
//                                 width: '100%',
//                                 outline: 'none'
//                               }}>
//                                 <span style={{ marginRight: '6px', color: '#64748b' }}>🕐</span>
//                                 <input
//                                   type="time"
//                                   value={shift.startTime}
//                                   onChange={(e) => {
//                                     const updatedShifts = {
//                                       ...dayShifts,
//                                       [day]: dayShifts[day].map(s => 
//                                         s.id === shift.id ? {...s, startTime: e.target.value} : s
//                                       )
//                                     };
//                                     setDayShifts(updatedShifts);
//                                   }}
//                                   style={{
//                                     border: 'none',
//                                     outline: 'none',
//                                     fontSize: '14px',
//                                     width: '100%',
//                                     backgroundColor: 'transparent'
//                                   }}
//                                 />
//                               </div>
//                             </div>
//                             <div style={{ flex: 1 }}>
//                               <div style={{ fontSize: '12px', fontWeight: '500', color: '#64748b', marginBottom: '4px' }}>
//                                     End
//                               </div>
//                               <div style={{ 
//                                 display: 'flex', 
//                                 alignItems: 'center', 
//                                 border: '1px solid #d1d5db',
//                                 borderRadius: '20px',
//                                 padding: '6px 12px',
//                                 fontSize: '14px',
//                                 width: '100%',
//                                 outline: 'none'
//                               }}>
//                                 <span style={{ marginRight: '6px', color: '#64748b' }}>🕐</span>
//                                 <input
//                                   type="time"
//                                   value={shift.endTime}
//                                   onChange={(e) => {
//                                     const updatedShifts = {
//                                       ...dayShifts,
//                                       [day]: dayShifts[day].map(s => 
//                                         s.id === shift.id ? {...s, endTime: e.target.value} : s
//                                       )
//                                     };
//                                     setDayShifts(updatedShifts);
//                                   }}
//                                   style={{
//                                     border: 'none',
//                                     outline: 'none',
//                                     fontSize: '14px',
//                                     width: '100%',
//                                     backgroundColor: 'transparent'
//                                   }}
//                                 />
//                               </div>
//                             </div>
//                             {index === 1 && (
//                               <button
//                                 onClick={() => handleDeleteDayShift(day, shift.id)}
//                                 style={{
//                                   width: '24px',
//                                   height: '24px',
//                                   borderRadius: '50%',
//                                   backgroundColor: '#ef4444',
//                                   color: '#ffffff',
//                                   border: 'none',
//                                   cursor: 'pointer',
//                                   display: 'flex',
//                                   alignItems: 'center',
//                                   justifyContent: 'center',
//                                   alignSelf: 'flex-end',
//                                   marginTop: '20px'
//                                 }}
//                               >
//                                 <span style={{ display: 'inline-block', transform: 'rotate(45deg)' }}>×</span>
//                               </button>
//                             )}
//                           </div>
//                           <div style={{ display: 'flex', alignItems: 'center' }}>
//                             <input
//                               type="checkbox"
//                               id={`online-${day}-${shift.id}`}
//                               checked={shift.allowOnline}
//                               onChange={() => {
//                                 const updatedShifts = {
//                                   ...dayShifts,
//                                   [day]: dayShifts[day].map(s => 
//                                     s.id === shift.id ? {...s, allowOnline: !s.allowOnline} : s
//                                   )
//                                 };
//                                 setDayShifts(updatedShifts);
//                               }}
//                               style={{ 
//                                 marginRight: '6px', 
//                                 height: '14px', 
//                                 width: '14px', 
//                                 color: '#3b82f6',
//                                 cursor: 'pointer'
//                               }}
//                             />
//                             <label htmlFor={`online-${day}-${shift.id}`} style={{ 
//                               fontSize: '12px', 
//                               fontWeight: '500', 
//                               color: '#475569',
//                               cursor: 'pointer'
//                             }}>
//                               Accept online appointments
//                             </label>
//                           </div>
//                         </div>
//                       ))
//                     ) : (
//                       <div style={{ 
//                         padding: '20px 0', 
//                         textAlign: 'center',
//                         color: '#94a3b8',
//                         fontSize: '14px'
//                       }}>
//                         No shifts configured
//                       </div>
//                     )}
                    
//                     <button
//                       onClick={() => handleAddDayShift(day)}
//                       style={{
//                         display: 'flex',
//                         alignItems: 'center',
//                         justifyContent: 'center',
//                         width: '100%',
//                         padding: '8px 16px',
//                         backgroundColor: 'transparent',
//                         color: '#3b82f6',
//                         border: '1px solid #3b82f6',
//                         borderRadius: '8px',
//                         fontSize: '14px',
//                         fontWeight: '500',
//                         cursor: 'pointer',
//                         transition: 'all 0.2s ease',
//                         marginTop: '8px'
//                       }}
//                       onMouseEnter={(e) => e.target.style.backgroundColor = '#eff6ff'}
//                       onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
//                     >
//                       <span style={{ marginRight: '6px' }}>+</span>
//                       Add More Shifts
//                     </button>
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
        
//         {/* Footer Actions */}
//         <div style={{ 
//           display: 'flex', 
//           justifyContent: 'flex-end', 
//           gap: '12px',
//           marginTop: '32px'
//         }}>
//           <button
//             style={{
//               padding: '10px 20px',
//               borderRadius: '8px',
//               fontWeight: '500',
//               cursor: 'pointer',
//               transition: 'all 0.2s ease',
//               border: '1px solid #d1d5db',
//               backgroundColor: '#ffffff',
//               color: '#475569'
//             }}
//             onMouseEnter={(e) => {
//               e.target.style.backgroundColor = '#f8fafc';
//               e.target.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
//             }}
//             onMouseLeave={(e) => {
//               e.target.style.backgroundColor = '#ffffff';
//               e.target.style.boxShadow = 'none';
//             }}
//           >
//             Cancel
//           </button>
//           <button
//             onClick={saveSchedule}
//             disabled={isSavingSchedule}
//             style={{
//               padding: '10px 20px',
//               borderRadius: '8px',
//               fontWeight: '500',
//               cursor: 'pointer',
//               transition: 'all 0.2s ease',
//               border: 'none',
//               display: 'inline-flex',
//               alignItems: 'center',
//               justifyContent: 'center',
//               fontSize: '14px',
//               backgroundColor: isSavingSchedule ? '#9ca3af' : '#3b82f6',
//               color: '#ffffff'
//             }}
//             onMouseEnter={(e) => {
//               if (!isSavingSchedule) {
//                 e.target.style.backgroundColor = '#2563eb';
//                 e.target.style.boxShadow = '0 4px 6px -1px rgba(59, 130, 246, 0.3)';
//               }
//             }}
//             onMouseLeave={(e) => {
//               if (!isSavingSchedule) {
//                 e.target.style.backgroundColor = '#3b82f6';
//                 e.target.style.boxShadow = 'none';
//               }
//             }}
//           >
//             {isSavingSchedule ? (
//               <>
//                 <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: '8px' }}>⟳</div>
//                 Saving...
//               </>
//             ) : (
//               schedule && !scheduleNotFound ? 'Update Schedule' : 'Create Schedule'
//             )}
//           </button>
//         </div>
//       </div>
      
//       {/* Onboarding Modal - Conditionally rendered */}
//       {showOnboardingModal && (
//         <MiniOnboardingModal
//           ONBOARDING_NOT_COMPLETE={showOnboardingModal}
//           closable={true}
//           onClose={() => setShowOnboardingModal(false)}
//           onlyClinic={true}
//           callBackFunction={handleBranchCreation}
//           branchList={branchList}
//         />
//       )}
      
//       {/* Add CSS for spinner animation and modal styles */}
//       <style jsx>{`
//         @keyframes spin {
//           from { transform: rotate(0deg); }
//           to { transform: rotate(360deg); }
//         }
        
//         .modal-overlay {
//           animation: fadeIn 0.3s ease-in-out;
//         }
        
//         @keyframes fadeIn {
//           from { opacity: 0; }
//           to { opacity: 1; }
//         }
        
//         .form-label {
//           display: block;
//           margin-bottom: 5px;
//           font-weight: 500;
//           color: #334155;
//         }
        
//         .form-input {
//           width: 100%;
//           padding: 10px 12px;
//           border: 1px solid #d1d5db;
//           border-radius: 4px;
//           font-size: 14px;
//           transition: all 0.2s ease;
//         }
        
//         .form-input:focus {
//           outline: none;
//           border-color: #3b82f6;
//           box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
//         }
        
//         .form-select {
//           width: 100%;
//           padding: 10px 12px;
//           border: 1px solid #d1d5db;
//           border-radius: 4px;
//           font-size: 14px;
//           background-color: white;
//         }
        
//         .form-group {
//           margin-bottom: 15px;
//         }
        
//         .row {
//           display: flex;
//           gap: 15px;
//         }
        
//         .col-md-4 {
//           flex: 1;
//         }
        
//         .registeras-select {
//           display: flex;
//           align-items: center;
//           margin-bottom: 15px;
//         }
        
//         .registeras-select label {
//           margin-right: 10px;
//           font-weight: 500;
//           color: #334155;
//         }
        
//         .registeras-select select {
//           padding: 8px 12px;
//           border: 1px solid #d1d5db;
//           border-radius: 4px;
//           background-color: white;
//         }
        
//         .profession-select {
//           display: flex;
//           margin-bottom: 15px;
//         }
        
//         .profession-select input[type="radio"] {
//           margin-right: 8px;
//         }
        
//         .profession-select label {
//           display: flex;
//           align-items: center;
//         }
        
//         .establishment-type-select {
//           display: flex;
//           margin-bottom: 15px;
//         }
        
//         .establishment-type-select input[type="radio"] {
//           margin-right: 8px;
//         }
        
//         .establishment-type-select label {
//           display: flex;
//           align-items: center;
//         }
        
//         .establishment-type {
//           display: flex;
//           align-items: center;
//           margin-right: 15px;
//         }
        
//         .establishment-type i {
//           margin-right: 8px;
//           color: #3b82f6;
//         }
        
//         .step {
//           padding: 10px;
//           cursor: pointer;
//           border-radius: 4px;
//           background-color: #f8fafc;
//           border: 1px solid #e2e8f0;
//           transition: all 0.2s ease;
//         }
        
//         .step.active {
//           background-color: #3b82f6;
//           color: white;
//         }
        
//         .step-number {
//           display: inline-block;
//           width: 24px;
//           height: 24px;
//           line-height: 24px;
//           text-align: center;
//           border-radius: 50%;
//           background-color: #e2e8f0;
//           color: #888;
//           margin-right: 8px;
//           font-weight: bold;
//         }
        
//         .step-title {
//           font-weight: 500;
//         }
        
//         .th-br-8 {
//           border-radius: 8px;
//         }
        
//         .th-primary {
//           color: #3b82f6;
//           font-weight: 500;
//         }
        
//         .th-14 {
//           font-size: 14px;
//         }
        
//         .th-fw-600 {
//           font-weight: 600;
//         }
        
//         .th-grey {
//           color: #6b7280;
//         }
        
//         .modal-overlay {
//           animation: fadeIn 0.3s ease-in-out;
//         }
        
//         @keyframes fadeIn {
//           from { opacity: 0; }
//           to { opacity: 1; }
//         }
//       `}</style>
//     </div>
//   );
// };

// export default PheripheralOpd;



// src/App/page/Profile/PheripheralOpd.js

import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  Clock, 
  Plus, 
  Trash2, 
  CheckCircle, 
  X,
  Calendar,
  User,
  Activity,
  Settings,
  RefreshCw,
  LogIn,
  WifiOff,
  AlertTriangle,
  Shield,
  Key,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  Info,
  MapPin,
  ChevronDown
} from 'lucide-react';
import axios from 'axios';
import { message } from 'antd';
// FIX: Add the missing import for MiniOnboardingModal
import MiniOnboardingModal from "../../component/Dashboard/MiniOnboardingModal";

// Import the medical facility icon
const medicalIconUrl = "https://z-cdn-media.chatglm.cn/files/d25a540d-6e1d-4681-9313-e9e9ac3860aa.png?auth_key=1866675300-eb21e3d57e014d4cbf72038d6c741c5e-0-c4bc37fb7432603b9e249c9fb79a3bc4";

// Custom TimePicker Component with 12-hour format
const TimePicker = ({ value, onChange, id, disabled = false }) => {
  // Convert 24-hour time string to 12-hour format
  const convert24To12 = (time24) => {
    if (!time24) return { hour: '12', minute: '00', period: 'AM' };
    
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours, 10);
    const minute = minutes;
    
    let period = 'AM';
    let hour12 = hour;
    
    if (hour >= 12) {
      period = 'PM';
      if (hour > 12) hour12 = hour - 12;
    }
    
    if (hour12 === 0) hour12 = 12;
    
    return {
      hour: hour12.toString().padStart(2, '0'),
      minute,
      period
    };
  };
  
  // Convert 12-hour format to 24-hour time string
  const convert12To24 = (hour, minute, period) => {
    let hour24 = parseInt(hour, 10);
    
    if (period === 'PM' && hour24 < 12) {
      hour24 += 12;
    } else if (period === 'AM' && hour24 === 12) {
      hour24 = 0;
    }
    
    return `${hour24.toString().padStart(2, '0')}:${minute}`;
  };
  
  // Initialize state from 24-hour value
  const [time12, setTime12] = useState(convert24To12(value));
  
  // Update state when value prop changes
  useEffect(() => {
    setTime12(convert24To12(value));
  }, [value]);
  
  // Handle changes to any part of the time
  const handleChange = (field, newValue) => {
    const newTime12 = { ...time12, [field]: newValue };
    setTime12(newTime12);
    
    // Convert to 24-hour format and call onChange
    const time24 = convert12To24(newTime12.hour, newTime12.minute, newTime12.period);
    onChange(time24);
  };
  
  // Generate hour options (01-12)
  const hourOptions = Array.from({ length: 12 }, (_, i) => {
    const hour = (i + 1).toString().padStart(2, '0');
    return <option key={hour} value={hour}>{hour}</option>;
  });
  
  // Generate minute options (00-59)
  const minuteOptions = Array.from({ length: 60 }, (_, i) => {
    const minute = i.toString().padStart(2, '0');
    return <option key={minute} value={minute}>{minute}</option>;
  });
  
  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      border: '1px solid #d1d5db',
      borderRadius: '20px',
      padding: '6px 12px',
      fontSize: '14px',
      width: '100%',
      outline: 'none'
    }}>
      <span style={{ marginRight: '6px', color: '#64748b' }}>🕐</span>
      <select
        id={`${id}-hour`}
        value={time12.hour}
        onChange={(e) => handleChange('hour', e.target.value)}
        disabled={disabled}
        style={{
          border: 'none',
          outline: 'none',
          fontSize: '14px',
          backgroundColor: 'transparent',
          marginRight: '4px'
        }}
      >
        {hourOptions}
      </select>
      <span style={{ margin: '0 4px', color: '#64748b' }}>:</span>
      <select
        id={`${id}-minute`}
        value={time12.minute}
        onChange={(e) => handleChange('minute', e.target.value)}
        disabled={disabled}
        style={{
          border: 'none',
          outline: 'none',
          fontSize: '14px',
          backgroundColor: 'transparent',
          marginRight: '4px'
        }}
      >
        {minuteOptions}
      </select>
      <select
        id={`${id}-period`}
        value={time12.period}
        onChange={(e) => handleChange('period', e.target.value)}
        disabled={disabled}
        style={{
          border: 'none',
          outline: 'none',
          fontSize: '14px',
          backgroundColor: 'transparent',
          fontWeight: '500'
        }}
      >
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
};

// Main component export
const PheripheralOpd = () => {
  // State for managing the onboarding modal
  const [showOnboardingModal, setShowOnboardingModal] = useState(false);
  const [branchList, setBranchList] = useState([]);
  const [isLoadingBranches, setIsLoadingBranches] = useState(false);
  const [branchError, setBranchError] = useState(null);
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  
  // State for doctors
  const [doctors, setDoctors] = useState([]);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(false);
  const [doctorsError, setDoctorsError] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  
  // State for doctor schedule
  const [schedule, setSchedule] = useState(null);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);
  const [scheduleError, setScheduleError] = useState(null);
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const [scheduleNotFound, setScheduleNotFound] = useState(false);
  
  // Get IDs from local storage
  const storedBranchId = localStorage.getItem('selectedBranch');
  const storedDoctorId = localStorage.getItem('selectedDoctor');
  
  // Form state
  const [appointmentType, setAppointmentType] = useState('QUEUE');
  const [cycleDays, setCycleDays] = useState(7);
  const [appointmentLimit, setAppointmentLimit] = useState(50);
  const [avgCheckupTime, setAvgCheckupTime] = useState(15);
  const [isActive, setIsActive] = useState(true);
  
  // Weekday mapping
  const weekdayMap = {
    'Monday': 'MON',
    'Tuesday': 'TUE',
    'Wednesday': 'WED',
    'Thursday': 'THU',
    'Friday': 'FRI',
    'Saturday': 'SAT',
    'Sunday': 'SUN'
  };
  
  // Function to convert 24-hour time to 12-hour format for display
  const formatTime12Hour = (time24) => {
    if (!time24) return '';
    
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours, 10);
    const minute = minutes;
    
    let period = 'AM';
    let hour12 = hour;
    
    if (hour >= 12) {
      period = 'PM';
      if (hour > 12) hour12 = hour - 12;
    }
    
    if (hour12 === 0) hour12 = 12;
    
    return `${hour12.toString().padStart(2, '0')}:${minute} ${period}`;
  };
  
  // Fetch branches from API
  const fetchBranches = async () => {
    setIsLoadingBranches(true);
    setBranchError(null);
    
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setBranchError('No authentication token found');
        setIsLoadingBranches(false);
        return;
      }
      
      const response = await fetch('https://apidemo.welldonehealth.in/apiV1/user-branch/', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          setBranchError('Authentication failed (401 Unauthorized)');
        } else {
          setBranchError(`Failed to fetch branches: ${response.status} ${response.statusText}`);
        }
        setIsLoadingBranches(false);
        return;
      }
      
      const data = await response.json();
      
      // Transform API data to match our component structure
      const transformedBranches = data.map(branch => ({
        id: branch.id,
        name: branch.name || branch.establishment_name,
        branch: branch.branch || branch.name,
        slug: branch.slug || branch.name?.toLowerCase().replace(/\s+/g, '-'),
        state: branch.state || '',
        address: branch.address || '',
        establishment_name: branch.establishment_name || branch.name,
      }));
      
      setBranches(transformedBranches);
      setBranchList(transformedBranches); // Also update branchList for validation
      
      // Set active branch based on stored ID or first available
      if (transformedBranches.length > 0) {
        if (storedBranchId) {
          const storedBranch = transformedBranches.find(b => b.id.toString() === storedBranchId);
          if (storedBranch) {
            setActiveBranch(storedBranch.name);
          } else {
            setActiveBranch(transformedBranches[0].name);
          }
        } else {
          setActiveBranch(transformedBranches[0].name);
        }
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
      setBranchError(`Error fetching branches: ${error.message}`);
    } finally {
      setIsLoadingBranches(false);
    }
  };
  
  // Fetch doctors from API
  const fetchDoctors = async () => {
    setIsLoadingDoctors(true);
    setDoctorsError(null);
    
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setDoctorsError('No authentication token found');
        setIsLoadingDoctors(false);
        return;
      }
      
      const response = await fetch('https://apidemo.welldonehealth.in/apiV1/team/?roles=4,7', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          setDoctorsError('Authentication failed (401 Unauthorized)');
        } else {
          setDoctorsError(`Failed to fetch doctors: ${response.status} ${response.statusText}`);
        }
        setIsLoadingDoctors(false);
        return;
      }
      
      const data = await response.json();
      setDoctors(data);
      
      // Set selected doctor based on stored ID or first available
      if (data.length > 0) {
        if (storedDoctorId) {
          const storedDoctor = data.find(d => d.id.toString() === storedDoctorId);
          if (storedDoctor) {
            setSelectedDoctor(storedDoctor.id.toString());
          } else {
            setSelectedDoctor(data[0].id.toString());
          }
        } else {
          setSelectedDoctor(data[0].id.toString());
        }
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
      setDoctorsError(`Error fetching doctors: ${error.message}`);
    } finally {
      setIsLoadingDoctors(false);
    }
  };
  
  // Fetch doctor schedule from API
  const fetchSchedule = async () => {
    // Use stored IDs from local storage
    const doctorId = storedDoctorId || selectedDoctor;
    const branchId = storedBranchId;
    
    if (!doctorId || !branchId) {
      console.log('Missing doctor or branch ID, skipping schedule fetch');
      setScheduleNotFound(false);
      return;
    }
    
    setIsLoadingSchedule(true);
    setScheduleError(null);
    setScheduleNotFound(false);
    
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setScheduleError('No authentication token found');
        setIsLoadingSchedule(false);
        return;
      }
      
      const response = await fetch(`https://apidemo.welldonehealth.in/apiV1/doctor-schedule/?doctor=${doctorId}&branch=${branchId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          setScheduleError('Authentication failed (401 Unauthorized)');
        } else if (response.status === 404) {
          // No schedule found yet, which is fine
          console.log('No schedule found for this doctor and branch (404)');
          setSchedule(null);
          setScheduleNotFound(true);
          // Reset form to defaults when no schedule exists
          resetFormToDefaults();
        } else {
          setScheduleError(`Failed to fetch schedule: ${response.status} ${response.statusText}`);
        }
        setIsLoadingSchedule(false);
        return;
      }
      
      // Check if the response is HTML (which would indicate a 404 page)
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('text/html')) {
        console.log('Received HTML response, treating as 404');
        setSchedule(null);
        setScheduleNotFound(true);
        resetFormToDefaults();
        setIsLoadingSchedule(false);
        return;
      }
      
      const data = await response.json();
      setSchedule(data);
      setScheduleNotFound(false);
      
      // Update form state with fetched data
      setAppointmentType(data.appointment_type || 'QUEUE');
      setCycleDays(data.cycle_days || 7);
      setAppointmentLimit(data.appointment_limit_per_day || 50);
      setAvgCheckupTime(data.average_checkup_time || 15);
      setIsActive(data.is_active !== undefined ? data.is_active : true);
      
      // Update shifts in the UI based on the fetched data
      if (data.shifts && data.shifts.length > 0) {
        updateShiftsFromSchedule(data.shifts);
      } else {
        resetShiftsToDefaults();
      }
      
    } catch (error) {
      console.error('Error fetching schedule:', error);
      setScheduleError(`Error fetching schedule: ${error.message}`);
    } finally {
      setIsLoadingSchedule(false);
    }
  };
  
  // Reset form to default values
  const resetFormToDefaults = () => {
    setAppointmentType('QUEUE');
    setCycleDays(7);
    setAppointmentLimit(50);
    setAvgCheckupTime(15);
    setIsActive(true);
    resetShiftsToDefaults();
  };
  
  // Reset shifts to default values
  const resetShiftsToDefaults = () => {
    setDaysEnabled({
      Monday: true,
      Tuesday: true,
      Wednesday: true,
      Thursday: true,
      Friday: true,
      Saturday: true,
      Sunday: false
    });
    
    setDayShifts({
      Monday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
      Tuesday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
      Wednesday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
      Thursday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
      Friday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
      Saturday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
      Sunday: []
    });
    
    setCommonShifts([
      { id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true },
      { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }
    ]);
  };
  
  // Update shifts in the UI based on the fetched schedule
  const updateShiftsFromSchedule = (shifts) => {
    // Create a new dayShifts object
    const newDayShifts = {
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
      Saturday: [],
      Sunday: []
    };
    
    // Create a new daysEnabled object
    const newDaysEnabled = {
      Monday: false,
      Tuesday: false,
      Wednesday: false,
      Thursday: false,
      Friday: false,
      Saturday: false,
      Sunday: false
    };
    
    // Populate the shifts from the API response
    shifts.forEach(shift => {
      const dayName = Object.keys(weekdayMap).find(key => weekdayMap[key] === shift.weekday);
      if (dayName) {
        newDaysEnabled[dayName] = true;
        newDayShifts[dayName].push({
          id: Date.now() + Math.random(), // Generate a unique ID
          startTime: shift.start_time.substring(0, 5), // Remove seconds
          endTime: shift.end_time.substring(0, 5), // Remove seconds
          allowOnline: shift.allow_online_booking
        });
      }
    });
    
    setDayShifts(newDayShifts);
    setDaysEnabled(newDaysEnabled);
  };
  
  // Save or update doctor schedule to API
  const saveSchedule = async () => {
    // Use stored IDs from local storage
    const doctorId = storedDoctorId || selectedDoctor;
    const branchId = storedBranchId;
    
    if (!doctorId || !branchId) {
      message.error('Please select a doctor and branch');
      return;
    }
    
    setIsSavingSchedule(true);
    
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        message.error('No authentication token found');
        setIsSavingSchedule(false);
        return;
      }
      
      // Prepare the shifts array for the API
      const apiShifts = [];
      
      // Add all enabled shifts to the API payload
      Object.keys(dayShifts).forEach(day => {
        if (daysEnabled[day]) {
          dayShifts[day].forEach(shift => {
            apiShifts.push({
              weekday: weekdayMap[day],
              start_time: shift.startTime,
              end_time: shift.endTime,
              allow_online_booking: shift.allowOnline
            });
          });
        }
      });
      
      // Check if at least one day has shifts
      if (apiShifts.length === 0) {
        message.error('Please add at least one shift for a working day');
        setIsSavingSchedule(false);
        return;
      }
      
      // Prepare the payload
      const payload = {
        doctor: parseInt(doctorId),
        branch: parseInt(branchId),
        appointment_type: appointmentType,
        cycle_days: cycleDays,
        appointment_limit_per_day: appointmentLimit,
        average_checkup_time: avgCheckupTime,
        shifts: apiShifts
      };
      
      // Determine if we should use POST (create) or PUT (update)
      const isUpdate = schedule !== null && !scheduleNotFound;
      
      // Send the request
      let response;
      if (isUpdate) {
        // Update existing schedule
        response = await axios.put('https://apidemo.welldonehealth.in/apiV1/doctor-schedule/', payload, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        });
        message.success("Doctor schedule updated successfully!");
      } else {
        // Create new schedule
        response = await axios.post('https://apidemo.welldonehealth.in/apiV1/doctor-schedule/', payload, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        });
        message.success("Doctor schedule created successfully!");
      }
      
      setScheduleNotFound(false);
      
      // Fetch the updated schedule
      fetchSchedule();
      
    } catch (error) {
      console.error('Error saving schedule:', error);
      message.error(error.response?.data?.message || "Failed to save doctor schedule.");
    } finally {
      setIsSavingSchedule(false);
    }
  };
  
  // Function to handle branch creation
  const handleBranchCreation = async (values) => {
    const { establishment_name, branch } = values;
    
    // Check for duplicates before submitting
    const existsInBranches = branchList.some(
      b => 
        b.establishment_name?.toLowerCase() === establishment_name.toLowerCase() && 
        b.branch?.toLowerCase() === branch.toLowerCase()
    );
    
    if (existsInBranches) {
      message.error("This hospital branch already exists!");
      return;
    }
    
    // If no duplicates, proceed with API call
    try {
      const token = localStorage.getItem('authToken');
      const response = await axios.post('https://apidemo.welldonehealth.in/apiV1/branch/', values, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      message.success("Hospital branch created successfully!");
      setShowOnboardingModal(false);
      fetchBranches(); // Refresh the list
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.message?.includes("already exists")) {
        message.error("This hospital branch already exists.");
      } else {
        message.error(error.response?.data?.message || "Failed to create hospital branch.");
      }
    }
  };
  
  // Other existing state and functions
  const [isOnline, setIsOnline] = useState(true);
  const [authError, setAuthError] = useState(false);
  const [tokenValidation, setTokenValidation] = useState({ valid: true, reason: '' });
  const [showTokenDetails, setShowTokenDetails] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [activeBranch, setActiveBranch] = useState('');
  const [branches, setBranches] = useState([]);
  const [commonShifts, setCommonShifts] = useState([
    { id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true },
    { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }
  ]);
  const [days, setDays] = useState(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
  const [daysEnabled, setDaysEnabled] = useState({
    Monday: true,
    Tuesday: true,
    Wednesday: true,
    Thursday: true,
    Friday: true,
    Saturday: true,
    Sunday: false
  });
  const [dayShifts, setDayShifts] = useState({
    Monday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
    Tuesday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
    Wednesday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
    Thursday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
    Friday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
    Saturday: [{ id: 1, startTime: '09:00', endTime: '13:00', allowOnline: true }, { id: 2, startTime: '14:00', endTime: '18:00', allowOnline: true }],
    Sunday: []
  });
  
  // Missing function declarations
  const getAuthToken = () => localStorage.getItem('authToken');
  const setAuthToken = (token) => localStorage.setItem('authToken', token);
  const copyTokenToClipboard = () => {
    const token = getAuthToken();
    if (token) {
      navigator.clipboard.writeText(token);
      alert('Token copied to clipboard!');
    }
  };
  
  const handleAddCommonShift = () => {
    const newShift = {
      id: Date.now(),
      startTime: '09:00',
      endTime: '13:00',
      allowOnline: true
    };
    setCommonShifts([...commonShifts, newShift]);
  };
  
  const handleDeleteCommonShift = (id) => {
    setCommonShifts(commonShifts.filter(shift => shift.id !== id));
  };
  
  const handleDayToggle = (day) => {
    setDaysEnabled(prev => ({
      ...prev,
      [day]: !prev[day]
    }));
  };
  
  const handleAddDayShift = (day) => {
    const newShift = {
      id: Date.now(),
      startTime: '09:00',
      endTime: '13:00',
      allowOnline: true
    };
    setDayShifts(prev => ({
      ...prev,
      [day]: [...prev[day], newShift]
    }));
  };
  
  const handleDeleteDayShift = (day, id) => {
    setDayShifts(prev => ({
      ...prev,
      [day]: prev[day].filter(shift => shift.id !== id)
    }));
  };
  
  const calculateTotalSlots = (shifts) => {
    return shifts.reduce((total, shift) => {
      const [startHour, startMin] = shift.startTime.split(':').map(Number);
      const [endHour, endMin] = shift.endTime.split(':').map(Number);
      const duration = (endHour * 60 + endMin) - (startHour * 60 + startMin);
      return total + Math.floor(duration / 10);
    }, 0);
  };
  
  // Apply common shifts to all enabled days
  const applyCommonShiftsToAllDays = () => {
    const newDayShifts = {};
    const newDaysEnabled = { ...daysEnabled };
    
    days.forEach(day => {
      if (newDaysEnabled[day]) {
        newDayShifts[day] = commonShifts.map(shift => ({
          ...shift,
          id: Date.now() + Math.random() // Generate a unique ID
        }));
      } else {
        newDayShifts[day] = [];
      }
    });
    
    setDayShifts(newDayShifts);
  };
  
  // Fetch schedule when component mounts or when stored IDs change
  useEffect(() => {
    if (storedDoctorId && storedBranchId) {
      fetchSchedule();
    }
  }, [storedDoctorId, storedBranchId]);
  
  useEffect(() => {
    // Fetch branches and doctors on component mount
    fetchBranches();
    fetchDoctors();
  }, []);
  
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', padding: '16px' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Header Section */}
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '16px', letterSpacing: '-0.025em' }}>
            Doctor Visiting & OPD Timings
          </h1>
          
         
          
          {/* Network Status Indicator */}
          {!isOnline && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              padding: '12px 16px', 
              backgroundColor: '#fef2f2', 
              border: '1px solid #fecaca', 
              borderRadius: '8px', 
              marginBottom: '16px'
            }}>
              <WifiOff style={{ color: '#ef4444', marginRight: '12px' }} size={20} />
              <div>
                <p style={{ color: '#b91c1c', fontSize: '14px', fontWeight: '600' }}>
                  You are offline
                </p>
                <p style={{ color: '#991b1b', fontSize: '12px' }}>
                  Please check your internet connection and try again.
                </p>
              </div>
            </div>
          )}
          
          {/* Authentication Error Alert */}
          {authError && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'flex-start', 
              padding: '16px', 
              backgroundColor: '#fef3c7', 
              border: '1px solid #fcd34d', 
              borderRadius: '8px', 
              marginBottom: '16px',
              boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
            }}>
              <Shield style={{ color: '#d97706', marginRight: '12px', marginTop: '2px', flexShrink: 0 }} size={20} />
              <div style={{ flex: 1 }}>
                <p style={{ color: '#92400e', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                  Authentication Failed (401 Unauthorized)
                </p>
                <p style={{ color: '#78350f', fontSize: '13px', lineHeight: '1.5', marginBottom: '12px' }}>
                  The API server is responding but requires a valid authentication token.
                </p>
                
                {tokenValidation && (
                  <div style={{ 
                    backgroundColor: '#fef2f2', 
                    border: '1px solid #fecaca', 
                    borderRadius: '6px', 
                    padding: '8px 12px', 
                    marginBottom: '12px' 
                  }}>
                    <p style={{ color: '#b91c1c', fontSize: '12px', fontWeight: '500', marginBottom: '4px' }}>
                      Token Validation Result:
                    </p>
                    <p style={{ color: '#991b1b', fontSize: '11px' }}>
                      {tokenValidation.valid ? '✓ Token format is valid' : `✗ ${tokenValidation.reason}`}
                    </p>
                  </div>
                )}
                
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                  <button
                    onClick={() => {
                      const token = prompt('Please enter your valid authentication token:');
                      if (token) {
                        setAuthToken(token);
                        // Retry fetching branches and doctors after setting token
                        fetchBranches();
                        fetchDoctors();
                      }
                    }}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                      backgroundColor: '#dc2626',
                      color: '#ffffff'
                    }}
                  >
                    <Key size={14} style={{ marginRight: '6px' }} />
                    Enter Valid Token
                  </button>
                  <button
                    onClick={() => {
                      setShowTokenDetails(!showTokenDetails);
                    }}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                      backgroundColor: '#6b7280',
                      color: '#ffffff'
                    }}
                  >
                    {showTokenDetails ? <EyeOff size={14} style={{ marginRight: '6px' }} /> : <Eye size={14} style={{ marginRight: '6px' }} />}
                    {showTokenDetails ? 'Hide' : 'Show'} Token Details
                  </button>
                  <button
                    onClick={copyTokenToClipboard}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                      backgroundColor: '#3b82f6',
                      color: '#ffffff'
                    }}
                  >
                    <Copy size={14} style={{ marginRight: '6px' }} />
                    Copy Token
                  </button>
                </div>
                
                {showTokenDetails && (
                  <div style={{ 
                    backgroundColor: '#f3f4f6', 
                    border: '1px solid #d1d5db', 
                    borderRadius: '6px', 
                    padding: '10px', 
                    marginBottom: '12px',
                    fontSize: '12px',
                    fontFamily: 'monospace',
                    wordBreak: 'break-all'
                  }}>
                    <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
                      Current Token: {getAuthToken() ? getAuthToken().substring(0, 30) + '...' : 'None'}
                    </p>
                    <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
                      Branch API URL: https://apidemo.welldonehealth.in/apiV1/user-branch/
                    </p>
                    <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
                      Doctors API URL: https://apidemo.welldonehealth.in/apiV1/team/?roles=4,7
                    </p>
                    <p style={{ color: '#374151', fontSize: '11px', marginBottom: '4px' }}>
                      Schedule API URL: https://apidemo.welldonehealth.in/apiV1/doctor-schedule/
                    </p>
                    <p style={{ color: '#059669', fontSize: '11px', fontWeight: '600' }}>
                      ✓ Using stored IDs from local storage
                    </p>
                  </div>
                )}
                
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => {
                      localStorage.clear();
                      sessionStorage.clear();
                      setRetryCount(prev => prev + 1);
                    }}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                      backgroundColor: '#ef4444',
                      color: '#ffffff'
                    }}
                  >
                    Clear Storage
                  </button>
                  <button
                    onClick={() => {
                      window.open('https://apidemo.welldonehealth.in/apiV1/user-branch/', '_blank');
                    }}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                      backgroundColor: '#10b981',
                      color: '#ffffff'
                    }}
                  >
                    <ExternalLink size={14} style={{ marginRight: '6px' }} />
                    Test Branch API
                  </button>
                  <button
                    onClick={() => {
                      window.open('https://apidemo.welldonehealth.in/apiV1/team/?roles=4,7', '_blank');
                    }}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                      backgroundColor: '#10b981',
                      color: '#ffffff'
                    }}
                  >
                    <ExternalLink size={14} style={{ marginRight: '6px' }} />
                    Test Doctors API
                  </button>
                  <button
                    onClick={() => {
                      const doctorId = storedDoctorId || 'N/A';
                      const branchId = storedBranchId || 'N/A';
                      window.open(`https://apidemo.welldonehealth.in/apiV1/doctor-schedule/?doctor=${doctorId}&branch=${branchId}`, '_blank');
                    }}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                      backgroundColor: '#10b981',
                      color: '#ffffff'
                    }}
                  >
                    <ExternalLink size={14} style={{ marginRight: '6px' }} />
                    Test Schedule API
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Schedule Loading/Error Indicator */}
          {isLoadingSchedule && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              padding: '12px 16px', 
              backgroundColor: '#eff6ff', 
              border: '1px solid #bfdbfe', 
              borderRadius: '8px', 
              marginBottom: '16px'
            }}>
              <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: '12px' }}>⟳</div>
              <div>
                <p style={{ color: '#1e40af', fontSize: '14px', fontWeight: '600' }}>
                  Loading doctor schedule...
                </p>
              </div>
            </div>
          )}
          
          {/* Schedule Not Found Info */}
          {scheduleNotFound && !isLoadingSchedule && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'flex-start', 
              padding: '16px', 
              backgroundColor: '#f0fdf4', 
              border: '1px solid #bbf7d0', 
              borderRadius: '8px', 
              marginBottom: '16px',
              boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
            }}>
              <Info style={{ color: '#16a34a', marginRight: '12px', marginTop: '2px', flexShrink: 0 }} size={20} />
              <div style={{ flex: 1 }}>
                <p style={{ color: '#15803d', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>
                  No Schedule Found
                </p>
                <p style={{ color: '#166534', fontSize: '13px', lineHeight: '1.5', marginBottom: '12px' }}>
                  No schedule has been created for this doctor at this branch yet. You can create a new schedule by filling out the form below and clicking "Submit".
                </p>
                <p style={{ color: '#166534', fontSize: '12px' }}>
                  The form has been reset to default values for your convenience.
                </p>
              </div>
            </div>
          )}
          
          {scheduleError && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              padding: '12px 16px', 
              backgroundColor: '#fef2f2', 
              border: '1px solid #fecaca', 
              borderRadius: '8px', 
              marginBottom: '16px'
            }}>
              <AlertCircle style={{ color: '#ef4444', marginRight: '12px' }} size={20} />
              <div>
                <p style={{ color: '#b91c1c', fontSize: '14px', fontWeight: '600' }}>
                  {scheduleError}
                </p>
                <button
                  onClick={fetchSchedule}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    marginTop: '8px'
                  }}
                >
                  Retry
                </button>
              </div>
            </div>
          )}
          
          {/* Alert Message */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'flex-start', 
            padding: '16px', 
            backgroundColor: '#fef2f2', 
            border: '1px solid #fecaca', 
            borderRadius: '8px', 
            marginBottom: '24px',
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
          }}>
            <AlertCircle style={{ color: '#ef4444', marginRight: '12px', marginTop: '2px', flexShrink: 0 }} size={20} />
            <p style={{ color: '#b91c1c', fontSize: '14px', lineHeight: '1.5' }}>
              Please change the Time Range or Date, this Time Range has been added to this Branch on this Day.
            </p>
          </div>
          
          {/* Improved Branch Selector */}
          <div style={{ 
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            border: '1px solid #e2e8f0',
            padding: '16px',
            marginBottom: '24px',
            transition: 'all 0.2s ease'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#334155', display: 'flex', alignItems: 'center' }}>
                <img src={medicalIconUrl} alt="Medical Facility" style={{ marginRight: '8px', width: '20px', height: '20px' }} />
                Select Branch
              </h2>
              <button
                onClick={() => setShowOnboardingModal(true)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  backgroundColor: '#3b82f6',
                  color: '#ffffff'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#3b82f6'}
              >
                <Plus size={16} style={{ marginRight: '6px' }} />
                Add New Branch
              </button>
            </div>
            
            {isLoadingBranches ? (
              <div style={{ 
                padding: '24px', 
                textAlign: 'center', 
                color: '#64748b', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', fontSize: '24px' }}>⟳</div>
                <span>Loading branches...</span>
              </div>
            ) : branchError ? (
              <div style={{ 
                padding: '16px', 
                textAlign: 'center', 
                color: '#ef4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span>{branchError}</span>
                <button
                  onClick={fetchBranches}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    marginLeft: '8px'
                  }}
                >
                  <RefreshCw size={14} style={{ marginRight: '6px' }} />
                  Retry
                </button>
              </div>
            ) : (
              <div style={{ position: 'relative' }}>
                {/* Current Selected Branch Display */}
                <div 
                  onClick={() => setShowBranchDropdown(!showBranchDropdown)}
                  style={{
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#f8fafc',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#f1f5f9'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#f8fafc'}
                >
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <img src={medicalIconUrl} alt="Medical Facility" style={{ marginRight: '8px', width: '16px', height: '16px' }} />
                    <span style={{ fontWeight: '500' }}>
                      {activeBranch || 'Select a branch'}
                    </span>
                  </div>
                  <ChevronDown 
                    size={16} 
                    style={{ 
                      transition: 'transform 0.2s ease',
                      transform: showBranchDropdown ? 'rotate(180deg)' : 'rotate(0deg)'
                    }} 
                  />
                </div>
                
                {/* Branch Dropdown */}
                {showBranchDropdown && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    backgroundColor: '#ffffff',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    marginTop: '4px',
                    maxHeight: '240px',
                    overflowY: 'auto',
                    zIndex: 10,
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                  }}>
                    {branches.map(branch => (
                      <div
                        key={branch.id}
                        onClick={() => {
                          setActiveBranch(branch.name);
                          localStorage.setItem('selectedBranch', branch.id.toString());
                          setShowBranchDropdown(false);
                        }}
                        style={{
                          padding: '12px 16px',
                          borderBottom: '1px solid #f1f5f9',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          backgroundColor: activeBranch === branch.name ? '#eff6ff' : '#ffffff',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          if (activeBranch !== branch.name) {
                            e.target.style.backgroundColor = '#f8fafc';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (activeBranch !== branch.name) {
                            e.target.style.backgroundColor = '#ffffff';
                          }
                        }}
                      >
                        <img 
                          src={medicalIconUrl} 
                          alt="Medical Facility" 
                          style={{ 
                            marginRight: '12px', 
                            width: '16px', 
                            height: '16px',
                            opacity: activeBranch === branch.name ? 1 : 0.7
                          }} 
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ 
                            fontWeight: activeBranch === branch.name ? '600' : '500',
                            color: activeBranch === branch.name ? '#1e40af' : '#334155'
                          }}>
                            {branch.name}
                          </div>
                          {branch.address && (
                            <div style={{ 
                              fontSize: '12px', 
                              color: '#64748b',
                              display: 'flex',
                              alignItems: 'center',
                              marginTop: '4px'
                            }}>
                              <MapPin size={12} style={{ marginRight: '4px' }} />
                              {branch.address}
                            </div>
                          )}
                          {branch.state && (
                            <div style={{ 
                              fontSize: '12px', 
                              color: '#64748b',
                              marginTop: '2px'
                            }}>
                              {branch.state}
                            </div>
                          )}
                        </div>
                        {activeBranch === branch.name && (
                          <CheckCircle size={16} style={{ color: '#3b82f6' }} />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        
        {/* Configuration Row */}
        <div style={{ 
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          border: '1px solid #e2e8f0',
          padding: '20px',
          marginBottom: '24px'
        }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '16px' 
          }}>
            <div>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
                Doctor
              </label>
              {isLoadingDoctors ? (
                <div style={{ 
                  padding: '10px 12px', 
                  border: '1px solid #d1d5db', 
                  borderRadius: '8px', 
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: '8px' }}>⟳</div>
                  Loading doctors...
                </div>
              ) : doctorsError ? (
                <div style={{ 
                  padding: '10px 12px', 
                  border: '1px solid #ef4444', 
                  borderRadius: '8px', 
                  fontSize: '14px',
                  color: '#ef4444',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <span>{doctorsError}</span>
                  <button
                    onClick={fetchDoctors}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      backgroundColor: '#ef4444',
                      color: '#ffffff',
                      marginLeft: '8px'
                    }}
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <select 
                  value={selectedDoctor}
                  onChange={(e) => {
                    setSelectedDoctor(e.target.value);
                    // Update local storage when doctor is selected
                    localStorage.setItem('selectedDoctor', e.target.value);
                  }}
                  style={{
                    padding: '10px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    transition: 'all 0.2s ease',
                    width: '100%',
                    outline: 'none'
                  }}
                >
                  {doctors.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.registration?.name || doctor.user?.name}
                      {doctor.registration?.practice_specialty ? ` - ${doctor.registration.practice_specialty}` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
                Appointment Type
              </label>
              <select 
                value={appointmentType}
                onChange={(e) => setAppointmentType(e.target.value)}
                style={{
                  padding: '10px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  transition: 'all 0.2s ease',
                  width: '100%',
                  outline: 'none'
                }}
              >
                <option value="QUEUE">Queue</option>
                <option value="SLOT">Slot</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
                Avg. Checkup Time (min)
              </label>
              <input
                type="number"
                value={avgCheckupTime}
                onChange={(e) => setAvgCheckupTime(parseInt(e.target.value))}
                style={{
                  padding: '10px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  transition: 'all 0.2s ease',
                  width: '100%',
                  outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
                Auto Appointment Cycles (days)
              </label>
              <input
                type="number"
                value={cycleDays}
                onChange={(e) => setCycleDays(parseInt(e.target.value))}
                style={{
                  padding: '10px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  transition: 'all 0.2s ease',
                  width: '100%',
                  outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
                Appointments Limit Per Day
              </label>
              <input
                type="number"
                value={appointmentLimit}
                onChange={(e) => setAppointmentLimit(parseInt(e.target.value))}
                style={{
                  padding: '10px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '14px',
                  transition: 'all 0.2s ease',
                  width: '100%',
                  outline: 'none'
                }}
              />
            </div>
            {/* <div>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '6px', display: 'block' }}>
                Status
              </label>
              <div style={{ display: 'flex', alignItems: 'center', padding: '10px 0' }}>
                <input
                  type="checkbox"
                  id="is-active"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  style={{ 
                    marginRight: '8px', 
                    height: '16px', 
                    width: '16px', 
                    color: '#3b82f6',
                    cursor: 'pointer'
                  }}
                />
                <label htmlFor="is-active" style={{ fontSize: '14px', fontWeight: '500', color: '#475569', cursor: 'pointer' }}>
                  Active
                </label>
              </div>
            </div> */}
          </div>
        </div>
        
        {/* Manage Your Shifts Section */}
        <div style={{ 
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          border: '1px solid #e2e8f0',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '16px', 
            marginBottom: '20px' 
          }}>
            <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#334155', display: 'flex', alignItems: 'center' }}>
              <span style={{ marginRight: '8px', color: '#3b82f6' }}>⏰</span>
              Manage Your Shifts
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {commonShifts.map(shift => (
                <div key={shift.id} style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '12px', 
                  padding: '16px', 
                  backgroundColor: '#f8fafc', 
                  borderRadius: '8px',
                  transition: 'all 0.2s ease'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <label style={{ fontSize: '14px', fontWeight: '500', color: '#64748b', width: '48px' }}>
                      From:
                    </label>
                    <TimePicker
                      id={`common-start-${shift.id}`}
                      value={shift.startTime}
                      onChange={(newTime) => {
                        const updatedShifts = commonShifts.map(s => 
                          s.id === shift.id ? {...s, startTime: newTime} : s
                        );
                        setCommonShifts(updatedShifts);
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <label style={{ fontSize: '14px', fontWeight: '500', color: '#64748b', width: '48px' }}>
                      To:
                    </label>
                    <TimePicker
                      id={`common-end-${shift.id}`}
                      value={shift.endTime}
                      onChange={(newTime) => {
                        const updatedShifts = commonShifts.map(s => 
                          s.id === shift.id ? {...s, endTime: newTime} : s
                        );
                        setCommonShifts(updatedShifts);
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <input
                        type="checkbox"
                        id={`online-${shift.id}`}
                        checked={shift.allowOnline}
                        onChange={() => {
                          const updatedShifts = commonShifts.map(s => 
                            s.id === shift.id ? {...s, allowOnline: !s.allowOnline} : s
                          );
                          setCommonShifts(updatedShifts);
                        }}
                        style={{ 
                          marginRight: '8px', 
                          height: '16px', 
                          width: '16px', 
                          color: '#3b82f6',
                          cursor: 'pointer'
                        }}
                      />
                      <label htmlFor={`online-${shift.id}`} style={{ fontSize: '14px', fontWeight: '500', color: '#475569', cursor: 'pointer' }}>
                        Allow Online Booking
                      </label>
                    </div>
                    <button
                      onClick={() => handleDeleteCommonShift(shift.id)}
                      style={{
                        padding: '8px',
                        color: '#ef4444',
                        backgroundColor: 'transparent',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#fef2f2';
                        e.target.style.transform = 'scale(1.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'transparent';
                        e.target.style.transform = 'scale(1)';
                      }}
                    >
                      <span style={{ display: 'inline-block', transform: 'rotate(45deg)' }}>🗑</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
              <button
                onClick={handleAddCommonShift}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  backgroundColor: '#eff6ff',
                  color: '#3b82f6'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#dbeafe'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#eff6ff'}
              >
                <span style={{ marginRight: '8px' }}>+</span>
                Add More Shifts
              </button>
              <button
                onClick={applyCommonShiftsToAllDays}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  backgroundColor: '#f0fdf4',
                  color: '#16a34a'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#dcfce7'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#f0fdf4'}
              >
                <span style={{ marginRight: '8px' }}>✓</span>
                Apply to All Days
              </button>
            </div>
          </div>
        </div>
        
        {/* Day-wise OPD Shift Timing Section - Updated to match reference exactly */}
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#334155', marginBottom: '20px' }}>
            Choose day for Doctor OPD Shift Timing
          </h2>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            gap: '16px' 
          }}>
            {days.map(day => (
  <div 
    key={day} 
    style={{
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      border: '1px solid #e5e7eb',
      padding: '16px',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      opacity: daysEnabled[day] ? 1 : 0.6,
      // Remove the gridColumn and maxWidth properties
      // gridColumn: day === 'Sunday' ? 'span 3' : 'auto',
      // maxWidth: day === 'Sunday' ? '350px' : 'none'
      width: '100%'  // Ensure it uses the full width available within its grid cell
    }}
  >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <input
                      type="checkbox"
                      id={`enable-${day}`}
                      checked={daysEnabled[day]}
                      onChange={() => handleDayToggle(day)}
                      style={{ 
                        marginRight: '8px', 
                        height: '16px', 
                        width: '16px', 
                        color: '#3b82f6',
                        cursor: 'pointer'
                      }}
                    />
                    <label htmlFor={`enable-${day}`} style={{ fontWeight: '600', color: '#334155', cursor: 'pointer' }}>
                      {day}
                    </label>
                  </div>
                  <div style={{ 
                    fontSize: '12px', 
                    fontWeight: '500', 
                    color: '#16a34a'
                  }}>
                    Total {calculateTotalSlots(dayShifts[day])} slots each of 10 min.
                  </div>
                </div>
                
                {daysEnabled[day] && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                    {dayShifts[day].length > 0 ? (
                      dayShifts[day].map((shift, index) => (
                        <div key={shift.id} style={{ 
                          display: 'flex', 
                          flexDirection: 'column', 
                          gap: '8px' 
                        }}>
                          <div style={{ display: 'flex', gap: '12px' }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: '12px', fontWeight: '500', color: '#64748b', marginBottom: '4px' }}>
                                    Start
                              </div>
                              <TimePicker
                                id={`${day}-start-${shift.id}`}
                                value={shift.startTime}
                                onChange={(newTime) => {
                                  const updatedShifts = {
                                    ...dayShifts,
                                    [day]: dayShifts[day].map(s => 
                                      s.id === shift.id ? {...s, startTime: newTime} : s
                                    )
                                  };
                                  setDayShifts(updatedShifts);
                                }}
                              />
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: '12px', fontWeight: '500', color: '#64748b', marginBottom: '4px' }}>
                                    End
                              </div>
                              <TimePicker
                                id={`${day}-end-${shift.id}`}
                                value={shift.endTime}
                                onChange={(newTime) => {
                                  const updatedShifts = {
                                    ...dayShifts,
                                    [day]: dayShifts[day].map(s => 
                                      s.id === shift.id ? {...s, endTime: newTime} : s
                                    )
                                  };
                                  setDayShifts(updatedShifts);
                                }}
                              />
                            </div>
                            {index === 1 && (
                              <button
                                onClick={() => handleDeleteDayShift(day, shift.id)}
                                style={{
                                  width: '24px',
                                  height: '24px',
                                  borderRadius: '50%',
                                  backgroundColor: '#ef4444',
                                  color: '#ffffff',
                                  border: 'none',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  alignSelf: 'flex-end',
                                  marginTop: '20px'
                                }}
                              >
                                <span style={{ display: 'inline-block', transform: 'rotate(45deg)' }}>×</span>
                              </button>
                            )}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <input
                              type="checkbox"
                              id={`online-${day}-${shift.id}`}
                              checked={shift.allowOnline}
                              onChange={() => {
                                const updatedShifts = {
                                  ...dayShifts,
                                  [day]: dayShifts[day].map(s => 
                                    s.id === shift.id ? {...s, allowOnline: !s.allowOnline} : s
                                  )
                                };
                                setDayShifts(updatedShifts);
                              }}
                              style={{ 
                                marginRight: '6px', 
                                height: '14px', 
                                width: '14px', 
                                color: '#3b82f6',
                                cursor: 'pointer'
                              }}
                            />
                            <label htmlFor={`online-${day}-${shift.id}`} style={{ 
                              fontSize: '12px', 
                              fontWeight: '500', 
                              color: '#475569',
                              cursor: 'pointer'
                            }}>
                              Accept online appointments
                            </label>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ 
                        padding: '20px 0', 
                        textAlign: 'center',
                        color: '#94a3b8',
                        fontSize: '14px'
                      }}>
                        No shifts configured
                      </div>
                    )}
                    
                    <button
                      onClick={() => handleAddDayShift(day)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100%',
                        padding: '8px 16px',
                        backgroundColor: 'transparent',
                        color: '#3b82f6',
                        border: '1px solid #3b82f6',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        marginTop: '8px'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#eff6ff'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                    >
                      <span style={{ marginRight: '6px' }}>+</span>
                      Add More Shifts
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        {/* Footer Actions */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'flex-end', 
          gap: '12px',
          marginTop: '32px'
        }}>
          <button
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              border: '1px solid #d1d5db',
              backgroundColor: '#ffffff',
              color: '#475569'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#f8fafc';
              e.target.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#ffffff';
              e.target.style.boxShadow = 'none';
            }}
          >
            Cancel
          </button>
          <button
            onClick={saveSchedule}
            disabled={isSavingSchedule}
            style={{
              padding: '10px 20px',
              borderRadius: '8px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              border: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
              backgroundColor: isSavingSchedule ? '#9ca3af' : '#3b82f6',
              color: '#ffffff'
            }}
            onMouseEnter={(e) => {
              if (!isSavingSchedule) {
                e.target.style.backgroundColor = '#2563eb';
                e.target.style.boxShadow = '0 4px 6px -1px rgba(59, 130, 246, 0.3)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isSavingSchedule) {
                e.target.style.backgroundColor = '#3b82f6';
                e.target.style.boxShadow = 'none';
              }
            }}
          >
            {isSavingSchedule ? (
              <>
                <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: '8px' }}>⟳</div>
                Saving...
              </>
            ) : (
              schedule && !scheduleNotFound ? 'Update Schedule' : 'Create Schedule'
            )}
          </button>
        </div>
      </div>
      
      {/* Onboarding Modal - Conditionally rendered */}
      {showOnboardingModal && (
        <MiniOnboardingModal
          ONBOARDING_NOT_COMPLETE={showOnboardingModal}
          closable={true}
          onClose={() => setShowOnboardingModal(false)}
          onlyClinic={true}
          callBackFunction={handleBranchCreation}
          branchList={branchList}
        />
      )}
      
      {/* Add CSS for spinner animation and modal styles */}
      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .modal-overlay {
          animation: fadeIn 0.3s ease-in-out;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        .form-label {
          display: block;
          margin-bottom: 5px;
          font-weight: 500;
          color: #334155;
        }
        
        .form-input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          font-size: 14px;
          transition: all 0.2s ease;
        }
        
        .form-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .form-select {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          font-size: 14px;
          background-color: white;
        }
        
        .form-group {
          margin-bottom: 15px;
        }
        
        .row {
          display: flex;
          gap: 15px;
        }
        
        .col-md-4 {
          flex: 1;
        }
        
        .registeras-select {
          display: flex;
          align-items: center;
          margin-bottom: 15px;
        }
        
        .registeras-select label {
          margin-right: 10px;
          font-weight: 500;
          color: #334155;
        }
        
        .registeras-select select {
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          background-color: white;
        }
        
        .profession-select {
          display: flex;
          margin-bottom: 15px;
        }
        
        .profession-select input[type="radio"] {
          margin-right: 8px;
        }
        
        .profession-select label {
          display: flex;
          align-items: center;
        }
        
        .establishment-type-select {
          display: flex;
          margin-bottom: 15px;
        }
        
        .establishment-type-select input[type="radio"] {
          margin-right: 8px;
        }
        
        .establishment-type-select label {
          display: flex;
          align-items: center;
        }
        
        .establishment-type {
          display: flex;
          align-items: center;
          margin-right: 15px;
        }
        
        .establishment-type i {
          margin-right: 8px;
          color: #3b82f6;
        }
        
        .step {
          padding: 10px;
          cursor: pointer;
          border-radius: 4px;
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
          transition: all 0.2s ease;
        }
        
        .step.active {
          background-color: #3b82f6;
          color: white;
        }
        
        .step-number {
          display: inline-block;
          width: 24px;
          height: 24px;
          line-height: 24px;
          text-align: center;
          border-radius: 50%;
          background-color: #e2e8f0;
          color: #888;
          margin-right: 8px;
          font-weight: bold;
        }
        
        .step-title {
          font-weight: 500;
        }
        
        .th-br-8 {
          border-radius: 8px;
        }
        
        .th-primary {
          color: #3b82f6;
          font-weight: 500;
        }
        
        .th-14 {
          font-size: 14px;
        }
        
        .th-fw-600 {
          font-weight: 600;
        }
        
        .th-grey {
          color: #6b7280;
        }
        
        .modal-overlay {
          animation: fadeIn 0.3s ease-in-out;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default PheripheralOpd;