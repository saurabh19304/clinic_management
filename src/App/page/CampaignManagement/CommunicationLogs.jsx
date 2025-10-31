// import React, { useState } from 'react';

// const CommunicationLogs = () => {
//   // Sample data for regular logs
//   const [patients] = useState([
//     { id: 1, date: '18-10-2025 11:20 AM', name: 'Olivia Rhye', age: 24, gender: 'F', lastVisited: '6 Month ago', template: 'Clinic Closed', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Read' },
//     { id: 2, date: '18-10-2025 11:20 AM', name: 'Phoenix Baker', age: 29, gender: 'M', lastVisited: '30 Days ago', template: 'Medical Camp', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Sent' },
//     { id: 3, date: '18-10-2025 11:20 AM', name: 'Lana Steiner', age: 31, gender: 'F', lastVisited: '2 Month ago', template: 'Clinic Closed', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Delivered' },
//     { id: 4, date: '18-10-2025 11:20 AM', name: 'Demi Wilkinson', age: 27, gender: 'F', lastVisited: '15 Days ago', template: 'Medical Camp', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Read' },
//     { id: 5, date: '18-10-2025 11:20 AM', name: 'Candice Wu', age: 35, gender: 'F', lastVisited: '1 Month ago', template: 'Clinic Closed', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Sent' },
//     { id: 6, date: '18-10-2025 11:20 AM', name: 'Natali Craig', age: 42, gender: 'F', lastVisited: '3 Month ago', template: 'Medical Camp', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Delivered' },
//     { id: 7, date: '18-10-2025 11:20 AM', name: 'Drew Cano', age: 38, gender: 'M', lastVisited: '20 Days ago', template: 'Clinic Closed', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Read' },
//     { id: 8, date: '18-10-2025 11:20 AM', name: 'Orlando Diggs', age: 26, gender: 'M', lastVisited: '45 Days ago', template: 'Medical Camp', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Sent' },
//     { id: 9, date: '18-10-2025 11:20 AM', name: 'Andi Lane', age: 33, gender: 'F', lastVisited: '10 Days ago', template: 'Clinic Closed', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Delivered' },
//     { id: 10, date: '18-10-2025 11:20 AM', name: 'Kate Morrison', age: 28, gender: 'F', lastVisited: '5 Month ago', template: 'Medical Camp', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Read' },
//   ]);

//   // Sample data for failed logs
//   const [failedLogs] = useState([
//     { id: 101, date: '18-10-2025 11:20 AM', name: 'John Smith', age: 45, gender: 'M', lastVisited: '1 Month ago', template: 'Clinic Closed', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Insufficient Balance' },
//     { id: 102, date: '18-10-2025 11:20 AM', name: 'Sarah Johnson', age: 32, gender: 'F', lastVisited: '2 Weeks ago', template: 'Medical Camp', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Invalid Number' },
//     { id: 103, date: '18-10-2025 11:20 AM', name: 'Michael Brown', age: 28, gender: 'M', lastVisited: '3 Days ago', template: 'Appointment Reminder', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Insufficient Balance' },
//     { id: 104, date: '18-10-2025 11:20 AM', name: 'Emily Davis', age: 37, gender: 'F', lastVisited: '1 Week ago', template: 'Clinic Closed', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Network Error' },
//     { id: 105, date: '18-10-2025 11:20 AM', name: 'Robert Wilson', age: 52, gender: 'M', lastVisited: '5 Days ago', template: 'Medical Camp', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Insufficient Balance' },
//     { id: 106, date: '18-10-2025 11:20 AM', name: 'Jessica Taylor', age: 29, gender: 'F', lastVisited: '2 Months ago', template: 'Appointment Reminder', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Invalid Number' },
//     { id: 107, date: '18-10-2025 11:20 AM', name: 'David Martinez', age: 41, gender: 'M', lastVisited: '1 Month ago', template: 'Clinic Closed', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Insufficient Balance' },
//     { id: 108, date: '18-10-2025 11:20 AM', name: 'Lisa Anderson', age: 35, gender: 'F', lastVisited: '3 Weeks ago', template: 'Medical Camp', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Network Error' },
//     { id: 109, date: '18-10-2025 11:20 AM', name: 'James Thomas', age: 48, gender: 'M', lastVisited: '4 Days ago', template: 'Appointment Reminder', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Insufficient Balance' },
//     { id: 110, date: '18-10-2025 11:20 AM', name: 'Jennifer White', age: 26, gender: 'F', lastVisited: '1 Week ago', template: 'Clinic Closed', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Invalid Number' },
//   ]);

//   const [activeTab, setActiveTab] = useState('all'); // 'all' or 'failed'
//   const [currentPage, setCurrentPage] = useState(1);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [dateFilter, setDateFilter] = useState('Last 30 days');
//   const [showCalendar, setShowCalendar] = useState(false);
//   const itemsPerPage = 10;
//   const totalItems = activeTab === 'all' ? 120 : 42; // Different totals for each tab

//   // Get current data based on active tab
//   const currentData = activeTab === 'all' ? patients : failedLogs;

//   // Filter data based on search term
//   const filteredData = currentData.filter(item => {
//     const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
//     return matchesSearch;
//   });

//   // Calculate pagination
//   const indexOfLastItem = currentPage * itemsPerPage;
//   const indexOfFirstItem = indexOfLastItem - itemsPerPage;
//   const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
//   const totalPages = Math.ceil(totalItems / itemsPerPage);

//   // Handle page change
//   const handlePageChange = (pageNumber) => {
//     setCurrentPage(pageNumber);
//   };

//   // Get status badge style based on delivery status
//   const getStatusStyle = (status) => {
//     switch (status) {
//       case 'Read':
//         return { backgroundColor: '#e6f7ff', color: '#1890ff', border: '1px solid #91d5ff' };
//       case 'Sent':
//         return { backgroundColor: '#f6ffed', color: '#52c41a', border: '1px solid #b7eb8f' };
//       case 'Delivered':
//         return { backgroundColor: '#fff2e8', color: '#fa8c16', border: '1px solid #ffd591' };
//       default:
//         return { backgroundColor: '#f5f5f5', color: '#8c8c8c', border: '1px solid #d9d9d9' };
//     }
//   };

//   // Get reason badge style
//   const getReasonStyle = (reason) => {
//     switch (reason) {
//       case 'Insufficient Balance':
//         return { backgroundColor: '#fff1f0', color: '#f5222d', border: '1px solid #ffa39e' };
//       case 'Invalid Number':
//         return { backgroundColor: '#fffbe6', color: '#faad14', border: '1px solid #ffe58f' };
//       case 'Network Error':
//         return { backgroundColor: '#f0f5ff', color: '#597ef7', border: '1px solid #adc6ff' };
//       default:
//         return { backgroundColor: '#f5f5f5', color: '#8c8c8c', border: '1px solid #d9d9d9' };
//     }
//   };

//   // Date filter options
//   const dateOptions = [
//     'Last 7 days',
//     'Last 30 days',
//     'Last 3 months',
//     'Last 6 months',
//     'Last year',
//     'Custom range'
//   ];

//   return (
//     <div style={{ 
//       fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
//       backgroundColor: '#ffffff',
//       padding: '20px',
//       borderRadius: '8px',
//       boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
//       height: '100%'
//     }}>
//       {/* Top Section with Total Contacts, Search, and Date Filter */}
//       <div style={{ 
//         display: 'flex', 
//         justifyContent: 'space-between', 
//         alignItems: 'center',
//         marginBottom: '20px',
//         gap: '20px'
//       }}>
//         {/* Total Contacts */}
//         <div style={{ 
//           fontSize: '16px', 
//           fontWeight: '500',
//           color: '#262626',
//           display: 'flex',
//           alignItems: 'center',
//           gap: '8px'
//         }}>
//           <span style={{ 
//             fontSize: '18px',
//             color: '#1890ff'
//           }}>📊</span>
//           Total contacts - {totalItems}
//         </div>

//         {/* Search Bar */}
//         <div style={{ 
//           flex: 1,
//           maxWidth: '400px',
//           position: 'relative'
//         }}>
//           <div style={{
//             position: 'relative',
//             display: 'flex',
//             alignItems: 'center'
//           }}>
//             <svg 
//               width="16" 
//               height="16" 
//               viewBox="0 0 24 24" 
//               fill="none" 
//               stroke="currentColor" 
//               strokeWidth="2"
//               style={{
//                 position: 'absolute',
//                 left: '12px',
//                 color: '#8c8c8c',
//                 zIndex: 1
//               }}
//             >
//               <circle cx="11" cy="11" r="8"></circle>
//               <path d="m21 21-4.35-4.35"></path>
//             </svg>
//             <input
//               type="text"
//               placeholder="Search doctors, patients..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               style={{
//                 width: '100%',
//                 padding: '8px 12px 8px 36px',
//                 border: '1px solid #d9d9d9',
//                 borderRadius: '6px',
//                 fontSize: '14px',
//                 outline: 'none',
//                 transition: 'border-color 0.2s',
//                 backgroundColor: '#ffffff'
//               }}
//               onFocus={(e) => e.target.style.borderColor = '#40a9ff'}
//               onBlur={(e) => e.target.style.borderColor = '#d9d9d9'}
//             />
//           </div>
//         </div>

//         {/* Date Filter with Calendar */}
//         <div style={{ position: 'relative' }}>
//           <button
//             onClick={() => setShowCalendar(!showCalendar)}
//             style={{
//               padding: '8px 12px',
//               backgroundColor: '#ffffff',
//               border: '1px solid #d9d9d9',
//               borderRadius: '6px',
//               fontSize: '14px',
//               cursor: 'pointer',
//               display: 'flex',
//               alignItems: 'center',
//               gap: '8px',
//               color: '#262626',
//               transition: 'border-color 0.2s'
//             }}
//             onMouseEnter={(e) => e.target.style.borderColor = '#40a9ff'}
//             onMouseLeave={(e) => e.target.style.borderColor = '#d9d9d9'}
//           >
//             <svg 
//               width="16" 
//               height="16" 
//               viewBox="0 0 24 24" 
//               fill="none" 
//               stroke="currentColor" 
//               strokeWidth="2"
//             >
//               <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
//               <line x1="16" y1="2" x2="16" y2="6"></line>
//               <line x1="8" y1="2" x2="8" y2="6"></line>
//               <line x1="3" y1="10" x2="21" y2="10"></line>
//             </svg>
//             {dateFilter}
//             <svg 
//               width="12" 
//               height="12" 
//               viewBox="0 0 24 24" 
//               fill="none" 
//               stroke="currentColor" 
//               strokeWidth="2"
//               style={{ marginLeft: '4px' }}
//             >
//               <polyline points="6 9 12 15 18 9"></polyline>
//             </svg>
//           </button>
          
//           {/* Dropdown Menu */}
//           {showCalendar && (
//             <div style={{
//               position: 'absolute',
//               top: '100%',
//               right: '0',
//               marginTop: '4px',
//               backgroundColor: '#ffffff',
//               border: '1px solid #d9d9d9',
//               borderRadius: '6px',
//               boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
//               zIndex: 1000,
//               minWidth: '180px'
//             }}>
//               {dateOptions.map((option) => (
//                 <div
//                   key={option}
//                   onClick={() => {
//                     setDateFilter(option);
//                     setShowCalendar(false);
//                   }}
//                   style={{
//                     padding: '10px 16px',
//                     fontSize: '14px',
//                     color: '#262626',
//                     cursor: 'pointer',
//                     transition: 'background-color 0.2s',
//                     borderBottom: option !== dateOptions[dateOptions.length - 1] ? '1px solid #f0f0f0' : 'none'
//                   }}
//                   onMouseEnter={(e) => e.target.style.backgroundColor = '#f5f5f5'}
//                   onMouseLeave={(e) => e.target.style.backgroundColor = '#ffffff'}
//                 >
//                   {option}
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Tabs */}
//       <div style={{ 
//         display: 'flex', 
//         borderBottom: '1px solid #f0f0f0',
//         marginBottom: '20px'
//       }}>
//         <button
//           onClick={() => {
//             setActiveTab('all');
//             setCurrentPage(1);
//           }}
//           style={{
//             padding: '12px 16px',
//             backgroundColor: 'transparent',
//             border: 'none',
//             borderBottom: activeTab === 'all' ? '2px solid #1890ff' : '2px solid transparent',
//             fontSize: '16px',
//             fontWeight: activeTab === 'all' ? '600' : '400',
//             color: activeTab === 'all' ? '#1890ff' : '#595959',
//             cursor: 'pointer',
//             marginRight: '20px'
//           }}
//         >
//           All Logs
//         </button>
//         <button
//           onClick={() => {
//             setActiveTab('failed');
//             setCurrentPage(1);
//           }}
//           style={{
//             padding: '12px 16px',
//             backgroundColor: 'transparent',
//             border: 'none',
//             borderBottom: activeTab === 'failed' ? '2px solid #1890ff' : '2px solid transparent',
//             fontSize: '16px',
//             fontWeight: activeTab === 'failed' ? '600' : '400',
//             color: activeTab === 'failed' ? '#1890ff' : '#595959',
//             cursor: 'pointer',
//             marginRight: '20px'
//           }}
//         >
//           Failed Logs
//         </button>
//       </div>

//       {/* Header */}
//       <div style={{ 
//         display: 'flex', 
//         justifyContent: 'space-between', 
//         alignItems: 'center',
//         marginBottom: '20px',
//         paddingBottom: '16px'
//       }}>
//         <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
//           <h1 style={{ 
//             fontSize: '20px', 
//             fontWeight: '600', 
//             color: '#262626',
//             margin: '0'
//           }}>
//             {activeTab === 'all' ? 'Communication Logs' : 'Failed Logs'}
//           </h1>
//         </div>
//       </div>

//       {/* Table */}
//       <div style={{ 
//         overflowX: 'auto',
//         borderRadius: '6px',
//         border: '1px solid #f0f0f0'
//       }}>
//         <table style={{ 
//           width: '100%', 
//           borderCollapse: 'collapse',
//           fontSize: '14px'
//         }}>
//           <thead>
//             <tr style={{ 
//               backgroundColor: '#fafafa',
//               borderBottom: '1px solid #f0f0f0'
//             }}>
//               <th style={{ 
//                 padding: '12px 16px', 
//                 textAlign: 'left', 
//                 fontWeight: '500',
//                 color: '#595959',
//                 fontSize: '13px',
//                 borderBottom: '1px solid #f0f0f0'
//               }}>
//                 Date & Time
//               </th>
//               <th style={{ 
//                 padding: '12px 16px', 
//                 textAlign: 'left', 
//                 fontWeight: '500',
//                 color: '#595959',
//                 fontSize: '13px',
//                 borderBottom: '1px solid #f0f0f0'
//               }}>
//                 Patient Name
//               </th>
//               <th style={{ 
//                 padding: '12px 16px', 
//                 textAlign: 'left', 
//                 fontWeight: '500',
//                 color: '#595959',
//                 fontSize: '13px',
//                 borderBottom: '1px solid #f0f0f0'
//               }}>
//                 Last Visited
//               </th>
//               <th style={{ 
//                 padding: '12px 16px', 
//                 textAlign: 'left', 
//                 fontWeight: '500',
//                 color: '#595959',
//                 fontSize: '13px',
//                 borderBottom: '1px solid #f0f0f0'
//               }}>
//                 Template Name
//               </th>
//               <th style={{ 
//                 padding: '12px 16px', 
//                 textAlign: 'left', 
//                 fontWeight: '500',
//                 color: '#595959',
//                 fontSize: '13px',
//                 borderBottom: '1px solid #f0f0f0'
//               }}>
//                 Mobile Number
//               </th>
//               <th style={{ 
//                 padding: '12px 16px', 
//                 textAlign: 'left', 
//                 fontWeight: '500',
//                 color: '#595959',
//                 fontSize: '13px',
//                 borderBottom: '1px solid #f0f0f0'
//               }}>
//                 Language
//               </th>
//               {activeTab === 'all' && (
//                 <>
//                   <th style={{ 
//                     padding: '12px 16px', 
//                     textAlign: 'left', 
//                     fontWeight: '500',
//                     color: '#595959',
//                     fontSize: '13px',
//                     borderBottom: '1px solid #f0f0f0'
//                   }}>
//                     Price
//                   </th>
//                   <th style={{ 
//                     padding: '12px 16px', 
//                     textAlign: 'left', 
//                     fontWeight: '500',
//                     color: '#595959',
//                     fontSize: '13px',
//                     borderBottom: '1px solid #f0f0f0'
//                   }}>
//                     Channel
//                   </th>
//                   <th style={{ 
//                     padding: '12px 16px', 
//                     textAlign: 'left', 
//                     fontWeight: '500',
//                     color: '#595959',
//                     fontSize: '13px',
//                     borderBottom: '1px solid #f0f0f0'
//                   }}>
//                     Sent At
//                   </th>
//                   <th style={{ 
//                     padding: '12px 16px', 
//                     textAlign: 'left', 
//                     fontWeight: '500',
//                     color: '#595959',
//                     fontSize: '13px',
//                     borderBottom: '1px solid #f0f0f0'
//                   }}>
//                     Delivery Report
//                   </th>
//                 </>
//               )}
//               {activeTab === 'failed' && (
//                 <>
//                   <th style={{ 
//                     padding: '12px 16px', 
//                     textAlign: 'left', 
//                     fontWeight: '500',
//                     color: '#595959',
//                     fontSize: '13px',
//                     borderBottom: '1px solid #f0f0f0'
//                   }}>
//                     Channel
//                   </th>
//                   <th style={{ 
//                     padding: '12px 16px', 
//                     textAlign: 'left', 
//                     fontWeight: '500',
//                     color: '#595959',
//                     fontSize: '13px',
//                     borderBottom: '1px solid #f0f0f0'
//                   }}>
//                     Reason
//                   </th>
//                 </>
//               )}
//             </tr>
//           </thead>
//           <tbody>
//             {currentItems.map((item) => (
//               <tr key={item.id} style={{ 
//                 borderBottom: '1px solid #f0f0f0',
//                 transition: 'background-color 0.2s'
//               }}>
//                 <td style={{ 
//                   padding: '12px 16px', 
//                   color: '#262626',
//                   fontSize: '14px'
//                 }}>
//                   {item.date}
//                 </td>
//                 <td style={{ 
//                   padding: '12px 16px', 
//                   color: '#262626',
//                   fontSize: '14px'
//                 }}>
//                   <div>
//                     <div style={{ fontWeight: '500' }}>{item.name}</div>
//                     <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
//                       {item.age} years, {item.gender}
//                     </div>
//                   </div>
//                 </td>
//                 <td style={{ 
//                   padding: '12px 16px', 
//                   color: '#262626',
//                   fontSize: '14px'
//                 }}>
//                   {item.lastVisited}
//                 </td>
//                 <td style={{ 
//                   padding: '12px 16px', 
//                   color: '#262626',
//                   fontSize: '14px'
//                 }}>
//                   {item.template}
//                 </td>
//                 <td style={{ 
//                   padding: '12px 16px', 
//                   color: '#262626',
//                   fontSize: '14px'
//                 }}>
//                   {item.mobile}
//                 </td>
//                 <td style={{ 
//                   padding: '12px 16px', 
//                   color: '#262626',
//                   fontSize: '14px'
//                 }}>
//                   {item.language}
//                 </td>
//                 {activeTab === 'all' && (
//                   <>
//                     <td style={{ 
//                       padding: '12px 16px', 
//                       color: '#262626',
//                       fontSize: '14px'
//                     }}>
//                       ${item.price.toFixed(2)}
//                     </td>
//                     <td style={{ 
//                       padding: '12px 16px', 
//                       color: '#262626',
//                       fontSize: '14px'
//                     }}>
//                       <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
//                         <span style={{ fontSize: '16px' }}>📱</span>
//                         {item.channel}
//                       </div>
//                     </td>
//                     <td style={{ 
//                       padding: '12px 16px', 
//                       color: '#262626',
//                       fontSize: '14px'
//                     }}>
//                       {item.sentAt}
//                     </td>
//                     <td style={{ 
//                       padding: '12px 16px', 
//                       fontSize: '14px'
//                     }}>
//                       <span style={{
//                         padding: '2px 8px',
//                         borderRadius: '4px',
//                         fontSize: '12px',
//                         fontWeight: '500',
//                         ...getStatusStyle(item.deliveryStatus)
//                       }}>
//                         {item.deliveryStatus}
//                       </span>
//                     </td>
//                   </>
//                 )}
//                 {activeTab === 'failed' && (
//                   <>
//                     <td style={{ 
//                       padding: '12px 16px', 
//                       color: '#262626',
//                       fontSize: '14px'
//                     }}>
//                       <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
//                         <span style={{ fontSize: '16px' }}>📱</span>
//                         {item.channel}
//                       </div>
//                     </td>
//                     <td style={{ 
//                       padding: '12px 16px', 
//                       fontSize: '14px'
//                     }}>
//                       <span style={{
//                         padding: '2px 8px',
//                         borderRadius: '4px',
//                         fontSize: '12px',
//                         fontWeight: '500',
//                         ...getReasonStyle(item.reason)
//                       }}>
//                         {item.reason}
//                       </span>
//                     </td>
//                   </>
//                 )}
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//       {/* Pagination */}
//       <div style={{ 
//         display: 'flex', 
//         justifyContent: 'space-between', 
//         alignItems: 'center',
//         marginTop: '16px',
//         padding: '0 4px'
//       }}>
//         <div style={{ 
//           fontSize: '14px', 
//           color: '#8c8c8c' 
//         }}>
//           Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, totalItems)} of {totalItems} contacts
//         </div>
//         <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
//           <button
//             style={{
//               padding: '4px 8px',
//               backgroundColor: currentPage === 1 ? '#f5f5f5' : '#ffffff',
//               border: '1px solid #d9d9d9',
//               borderRadius: '4px',
//               fontSize: '14px',
//               cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
//               color: currentPage === 1 ? '#bfbfbf' : '#595959',
//               display: 'flex',
//               alignItems: 'center'
//             }}
//             onClick={() => handlePageChange(currentPage - 1)}
//             disabled={currentPage === 1}
//           >
//             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//               <polyline points="15 18 9 12 15 6"></polyline>
//             </svg>
//           </button>
//           <div style={{ display: 'flex', gap: '4px' }}>
//             {[...Array(totalPages)].map((_, i) => (
//               <button
//                 key={i}
//                 style={{
//                   width: '32px',
//                   height: '32px',
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'center',
//                   backgroundColor: currentPage === i + 1 ? '#1890ff' : '#ffffff',
//                   border: currentPage === i + 1 ? '1px solid #1890ff' : '1px solid #d9d9d9',
//                   borderRadius: '4px',
//                   fontSize: '14px',
//                   cursor: 'pointer',
//                   color: currentPage === i + 1 ? '#ffffff' : '#595959',
//                   fontWeight: currentPage === i + 1 ? '500' : '400'
//                 }}
//                 onClick={() => handlePageChange(i + 1)}
//               >
//                 {i + 1}
//               </button>
//             ))}
//           </div>
//           <button
//             style={{
//               padding: '4px 8px',
//               backgroundColor: currentPage === totalPages ? '#f5f5f5' : '#ffffff',
//               border: '1px solid #d9d9d9',
//               borderRadius: '4px',
//               fontSize: '14px',
//               cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
//               color: currentPage === totalPages ? '#bfbfbf' : '#595959',
//               display: 'flex',
//               alignItems: 'center'
//             }}
//             onClick={() => handlePageChange(currentPage + 1)}
//             disabled={currentPage === totalPages}
//           >
//             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//               <polyline points="9 18 15 12 9 6"></polyline>
//             </svg>
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CommunicationLogs;


import React, { useState, useEffect } from 'react';

const CommunicationLogs = () => {
  const [patients, setPatients] = useState([]);
  const [failedLogs, setFailedLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'failed'
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('Last 30 days');
  const [showCalendar, setShowCalendar] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [authToken, setAuthToken] = useState(''); // State for storing the auth token
  const [showTokenInput, setShowTokenInput] = useState(false); // Control token input visibility
  const [tempToken, setTempToken] = useState(''); // Temporary token input
  const [selectedBranch, setSelectedBranch] = useState(''); // Branch ID from localStorage
  const [customDateRange, setCustomDateRange] = useState({
    start: '',
    end: ''
  });
  const [showCustomDateInput, setShowCustomDateInput] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const itemsPerPage = 10;

  // Function to convert language code to full name
  const getLanguageFullName = (languageCode) => {
    const languageMap = {
      'en': 'English',
      'hi': 'Hindi',
      'mr': 'Marathi',
      'ta': 'Tamil',
      'te': 'Telugu',
      'kn': 'Kannada',
      'gu': 'Gujarati',
      'bn': 'Bengali',
      'ml': 'Malayalam',
      'pa': 'Punjabi',
      'ur': 'Urdu',
      'or': 'Odia',
      'as': 'Assamese'
    };
    
    return languageMap[languageCode] || languageCode;
  };

  // Check window size on mount and resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Load branch ID from localStorage on component mount
  useEffect(() => {
    const branch = localStorage.getItem('selectedBranch');
    if (branch) {
      setSelectedBranch(branch);
    } else {
      // Default to 212 if no branch is found
      setSelectedBranch('212');
    }
  }, []);

  // Fetch data from API
  const fetchData = async (isFailed = false, customFilter = null) => {
    setLoading(true);
    setError(null);
    
    try {
      // Build base URL with branch ID
      let baseUrl = `https://apidemo.welldonehealth.in/apiV1/message-logs/?branch=${selectedBranch}`;
      
      // Add failed flag if needed
      if (isFailed) {
        baseUrl += '&is_failed=true';
      }
      
      // Use custom filter if provided, otherwise use current state
      const filter = customFilter || { dateFilter, customDateRange, searchTerm };
      
      // Add date filter
      if (filter.dateFilter === 'Last 7 days') {
        baseUrl += '&date_filter=7_days';
      } else if (filter.dateFilter === 'Last 30 days') {
        baseUrl += '&date_filter=30_days';
      } else if (filter.dateFilter === 'Last 3 months') {
        baseUrl += '&date_filter=3_months';
      } else if (filter.dateFilter === 'Last 6 months') {
        baseUrl += '&date_filter=6_months';
      } else if (filter.dateFilter === 'Last year') {
        baseUrl += '&date_filter=1_year';
      } else if (filter.dateFilter === 'Custom range' && filter.customDateRange.start && filter.customDateRange.end) {
        baseUrl += `&date_filter=custom&start_date=${filter.customDateRange.start}&end_date=${filter.customDateRange.end}`;
      }
      
      // Add search term if provided
      if (filter.searchTerm && filter.searchTerm.trim()) {
        baseUrl += `&search=${encodeURIComponent(filter.searchTerm.trim())}`;
      }
      
      console.log('Fetching data from:', baseUrl); // Debug log
      
      const response = await fetch(baseUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}` // Add Bearer token to headers
        }
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          // If unauthorized, show token input
          setShowTokenInput(true);
          throw new Error('Authentication required. Please provide a valid token.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (isFailed) {
        // Transform failed logs data to match component structure
        const transformedFailedLogs = data.logs.map(item => ({
          id: item.id || Math.random(),
          date: formatDateTwoLines(item.recorded_at),
          name: item.patient_name,
          age: item.patient__age || 'N/A',
          gender: item.patient__gender || 'N/A',
          lastVisited: formatDateOnly(item.last_visited),
          template: item.template_name,
          mobile: item.contact,
          language: getLanguageFullName(item.language),
          channel: item.channel,
          reason: item.failure_reason || 'Unknown' // Using failure_reason from API response
        }));
        
        setFailedLogs(transformedFailedLogs);
        setTotalItems(data.total_contacts || 0);
      } else {
        // Transform successful logs data to match component structure
        const transformedPatients = data.logs.map(item => ({
          id: item.id || Math.random(),
          date: formatDateTwoLines(item.recorded_at),
          name: item.patient_name,
          age: item.patient__age || 'N/A',
          gender: item.patient__gender || 'N/A',
          lastVisited: formatDateOnly(item.last_visited),
          template: item.template_name,
          mobile: item.contact,
          language: getLanguageFullName(item.language),
          price: item.price || 0,
          channel: item.channel,
          sentAt: formatDateTwoLines(item.sent_at),
          deliveryStatus: item.delivery_status
        }));
        
        setPatients(transformedPatients);
        setTotalItems(data.total_contacts || 0);
      }
    } catch (err) {
      setError(err.message);
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Format date and time in two-line format
  const formatDateTwoLines = (dateString) => {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      const formattedDate = date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }).replace(/\//g, '-');
      const formattedTime = date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      
      return { date: formattedDate, time: formattedTime };
    } catch (e) {
      return { date: 'N/A', time: 'N/A' };
    }
  };

  // Format date only from API response
  const formatDateOnly = (dateString) => {
    if (!dateString) return 'N/A';
    
    try {
      const date = new Date(dateString);
      const formattedDate = date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }).replace(/\//g, '-');
      
      return formattedDate;
    } catch (e) {
      return 'N/A';
    }
  };

  // Handle token submission
  const handleTokenSubmit = () => {
    if (tempToken.trim()) {
      setAuthToken(tempToken.trim());
      setShowTokenInput(false);
      // Save token to localStorage for persistence
      localStorage.setItem('authToken', tempToken.trim());
    }
  };

  // Load token from localStorage on component mount
  useEffect(() => {
    const savedToken = localStorage.getItem('authToken');
    if (savedToken) {
      setAuthToken(savedToken);
    } else {
      // If no token is found, show the token input
      setShowTokenInput(true);
    }
  }, []);

  // Fetch data when component mounts or when filters change
  useEffect(() => {
    if (authToken && selectedBranch) {
      fetchData(activeTab === 'failed');
    }
  }, [activeTab, authToken, selectedBranch, dateFilter, searchTerm]); // Removed customDateRange from dependencies

  // Get current data based on active tab
  const currentData = activeTab === 'all' ? patients : failedLogs;

  // Calculate pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = currentData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // Handle page change
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  // Handle search submit
  const handleSearchSubmit = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      setCurrentPage(1); // Reset to first page when searching
      fetchData(activeTab === 'failed');
    }
  };

  // Get status badge style based on delivery status
  const getStatusStyle = (status) => {
    switch (status) {
      case 'Read':
        return { backgroundColor: '#e6f7ff', color: '#1890ff', border: '1px solid #91d5ff' };
      case 'Sent':
        return { backgroundColor: '#f6ffed', color: '#52c41a', border: '1px solid #b7eb8f' };
      case 'Delivered':
        return { backgroundColor: '#fff2e8', color: '#fa8c16', border: '1px solid #ffd591' };
      default:
        return { backgroundColor: '#f5f5f5', color: '#8c8c8c', border: '1px solid #d9d9d9' };
    }
  };

  // Get reason badge style based on failure reason
  const getReasonStyle = (reason) => {
    if (!reason) return { backgroundColor: '#f5f5f5', color: '#8c8c8c', border: '1px solid #d9d9d9' };
    
    // Check for specific failure reasons
    if (reason.includes('Insufficient Credits')) {
      return { backgroundColor: '#fff1f0', color: '#f5222d', border: '1px solid #ffa39e' };
    } else if (reason.includes('Message undeliverable')) {
      return { backgroundColor: '#fffbe6', color: '#faad14', border: '1px solid #ffe58f' };
    } else if (reason.includes('Network Error')) {
      return { backgroundColor: '#f0f5ff', color: '#597ef7', border: '1px solid #adc6ff' };
    } else {
      return { backgroundColor: '#f5f5f5', color: '#8c8c8c', border: '1px solid #d9d9d9' };
    }
  };

  // Date filter options
  const dateOptions = [
    'Last 7 days',
    'Last 30 days',
    'Last 3 months',
    'Last 6 months',
    'Last year',
    'Custom range'
  ];

  // Handle custom date range submission
  const handleCustomDateSubmit = () => {
    if (customDateRange.start && customDateRange.end) {
      // Create a custom filter object with the new values
      const customFilter = {
        dateFilter: 'Custom range',
        customDateRange: {
          start: customDateRange.start,
          end: customDateRange.end
        },
        searchTerm: searchTerm
      };
      
      // Update the state
      setDateFilter('Custom range');
      setShowCustomDateInput(false);
      setShowCalendar(false);
      setCurrentPage(1); // Reset to first page when changing date filter
      
      // Fetch data with the custom filter
      fetchData(activeTab === 'failed', customFilter);
    }
  };

  // WhatsApp Icon SVG Component
  const WhatsAppIcon = ({ size = 20 }) => (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <path 
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.149-.67.149-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414-.074-.123-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" 
        fill="#25D366"
      />
    </svg>
  );

  return (
    <div style={{ 
      fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
      backgroundColor: '#ffffff',
      padding: isMobile ? '10px' : '20px',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      height: '100%',
      overflow: 'hidden'
    }}>
      {/* Top Section with Total Contacts, Search, and Date Filter */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: isMobile ? 'flex-start' : 'center',
        marginBottom: '20px',
        gap: isMobile ? '10px' : '20px',
        flexDirection: isMobile ? 'column' : 'row'
      }}>
        {/* Total Contacts */}
        <div style={{ 
          fontSize: isMobile ? '14px' : '16px', 
          fontWeight: '500',
          color: '#262626',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          width: isMobile ? '100%' : 'auto'
        }}>
          <span style={{ 
            fontSize: isMobile ? '16px' : '18px',
            color: '#1890ff'
          }}>📊</span>
          Total contacts - {totalItems}
        </div>

        {/* Search Bar */}
        <div style={{ 
          flex: 1,
          maxWidth: isMobile ? '100%' : '400px',
          position: 'relative',
          width: isMobile ? '100%' : 'auto'
        }}>
          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center'
          }}>
            <svg 
              width="16" 
              height="16" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
              style={{
                position: 'absolute',
                left: '12px',
                color: '#8c8c8c',
                zIndex: 1
              }}
            >
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
            <input
              type="text"
              placeholder="Search patients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleSearchSubmit}
              style={{
                width: '100%',
                padding: '8px 12px 8px 36px',
                border: '1px solid #d9d9d9',
                borderRadius: '6px',
                fontSize: '14px',
                outline: 'none',
                transition: 'border-color 0.2s',
                backgroundColor: '#ffffff'
              }}
              onFocus={(e) => e.target.style.borderColor = '#40a9ff'}
              onBlur={(e) => e.target.style.borderColor = '#d9d9d9'}
            />
          
          </div>
        </div>

        {/* Date Filter with Calendar */}
        <div style={{ position: 'relative', width: isMobile ? '100%' : 'auto' }}>
          <button
            onClick={() => setShowCalendar(!showCalendar)}
            style={{
              padding: '8px 12px',
              backgroundColor: '#ffffff',
              border: '1px solid #d9d9d9',
              borderRadius: '6px',
              fontSize: '14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: '#262626',
              transition: 'border-color 0.2s',
              width: isMobile ? '100%' : 'auto',
              justifyContent: isMobile ? 'space-between' : 'center'
            }}
            onMouseEnter={(e) => e.target.style.borderColor = '#40a9ff'}
            onMouseLeave={(e) => e.target.style.borderColor = '#d9d9d9'}
          >
            <svg 
              width="16" 
              height="16" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            {dateFilter}
            <svg 
              width="12" 
              height="12" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
              style={{ marginLeft: '4px' }}
            >
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          
          {/* Dropdown Menu */}
          {showCalendar && (
            <div style={{
              position: 'absolute',
              top: '100%',
              right: '0',
              marginTop: '4px',
              backgroundColor: '#ffffff',
              border: '1px solid #d9d9d9',
              borderRadius: '6px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              zIndex: 1000,
              minWidth: '180px',
              width: isMobile ? '100%' : 'auto'
            }}>
              {dateOptions.map((option) => (
                <div
                  key={option}
                  onClick={() => {
                    if (option === 'Custom range') {
                      setShowCustomDateInput(true);
                    } else {
                      setDateFilter(option);
                      setShowCalendar(false);
                      setCurrentPage(1); // Reset to first page when changing date filter
                    }
                  }}
                  style={{
                    padding: '10px 16px',
                    fontSize: '14px',
                    color: '#262626',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s',
                    borderBottom: option !== dateOptions[dateOptions.length - 1] ? '1px solid #f0f0f0' : 'none'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#f5f5f5'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#ffffff'}
                >
                  {option}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Custom Date Range Input */}
      {showCustomDateInput && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            padding: isMobile ? '16px' : '24px',
            borderRadius: '8px',
            width: isMobile ? '90%' : '400px',
            maxWidth: '90%'
          }}>
            <h2 style={{ marginTop: 0, marginBottom: '16px' }}>Select Date Range</h2>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#595959' }}>
                Start Date
              </label>
              <input
                type="date"
                value={customDateRange.start}
                onChange={(e) => setCustomDateRange({...customDateRange, start: e.target.value})}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = '#40a9ff'}
                onBlur={(e) => e.target.style.borderColor = '#d9d9d9'}
              />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#595959' }}>
                End Date
              </label>
              <input
                type="date"
                value={customDateRange.end}
                onChange={(e) => setCustomDateRange({...customDateRange, end: e.target.value})}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '1px solid #d9d9d9',
                  borderRadius: '6px',
                  fontSize: '14px',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = '#40a9ff'}
                onBlur={(e) => e.target.style.borderColor = '#d9d9d9'}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button
                onClick={() => {
                  setShowCustomDateInput(false);
                  setShowCalendar(false);
                }}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #d9d9d9',
                  borderRadius: '6px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  color: '#595959'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleCustomDateSubmit}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#1890ff',
                  border: '1px solid #1890ff',
                  borderRadius: '6px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  color: '#ffffff'
                }}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ 
        display: 'flex', 
        borderBottom: '1px solid #f0f0f0',
        marginBottom: '20px',
        overflowX: 'auto'
      }}>
        <button
          onClick={() => {
            setActiveTab('all');
            setCurrentPage(1);
          }}
          style={{
            padding: isMobile ? '10px 12px' : '12px 16px',
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'all' ? '2px solid #1890ff' : '2px solid transparent',
            fontSize: isMobile ? '14px' : '16px',
            fontWeight: activeTab === 'all' ? '600' : '400',
            color: activeTab === 'all' ? '#1890ff' : '#595959',
            cursor: 'pointer',
            marginRight: '20px',
            whiteSpace: 'nowrap'
          }}
        >
          All Logs
        </button>
        <button
          onClick={() => {
            setActiveTab('failed');
            setCurrentPage(1);
          }}
          style={{
            padding: isMobile ? '10px 12px' : '12px 16px',
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'failed' ? '2px solid #1890ff' : '2px solid transparent',
            fontSize: isMobile ? '14px' : '16px',
            fontWeight: activeTab === 'failed' ? '600' : '400',
            color: activeTab === 'failed' ? '#1890ff' : '#595959',
            cursor: 'pointer',
            marginRight: '20px',
            whiteSpace: 'nowrap'
          }}
        >
          Failed Logs
        </button>
      </div>

      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '20px',
        paddingBottom: '16px',
        flexDirection: isMobile ? 'column' : 'row',
        gap: isMobile ? '10px' : '0'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <h1 style={{ 
            fontSize: isMobile ? '18px' : '20px', 
            fontWeight: '600', 
            color: '#262626',
            margin: '0'
          }}>
            {activeTab === 'all' ? 'Communication Logs' : 'Failed Logs'}
          </h1>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          padding: '40px',
          color: '#8c8c8c'
        }}>
          Loading logs...
        </div>
      )}

      {/* Error State */}
      {error && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          padding: '40px',
          color: '#f5222d',
          backgroundColor: '#fff1f0',
          borderRadius: '6px',
          marginBottom: '20px'
        }}>
          Error: {error}
        </div>
      )}

      {/* Table */}
      {!loading && !error && (
        <div style={{ 
          overflowX: 'auto',
          borderRadius: '6px',
          border: '1px solid #f0f0f0',
          marginBottom: '20px'
        }}>
          <table style={{ 
            width: '100%', 
            borderCollapse: 'collapse',
            fontSize: isMobile ? '12px' : '14px',
            minWidth: isMobile ? '600px' : '100%'
          }}>
            <thead>
              <tr style={{ 
                backgroundColor: '#fafafa',
                borderBottom: '1px solid #f0f0f0'
              }}>
                <th style={{ 
                  padding: isMobile ? '8px 10px' : '12px 16px', 
                  textAlign: 'left', 
                  fontWeight: '500',
                  color: '#595959',
                  fontSize: isMobile ? '11px' : '13px',
                  borderBottom: '1px solid #f0f0f0',
                  whiteSpace: 'nowrap'
                }}>
                  Date & Time
                </th>
                <th style={{ 
                  padding: isMobile ? '8px 10px' : '12px 16px', 
                  textAlign: 'left', 
                  fontWeight: '500',
                  color: '#595959',
                  fontSize: isMobile ? '11px' : '13px',
                  borderBottom: '1px solid #f0f0f0',
                  whiteSpace: 'nowrap'
                }}>
                  Patient Name
                </th>
                <th style={{ 
                  padding: isMobile ? '8px 10px' : '12px 16px', 
                  textAlign: 'left', 
                  fontWeight: '500',
                  color: '#595959',
                  fontSize: isMobile ? '11px' : '13px',
                  borderBottom: '1px solid #f0f0f0',
                  whiteSpace: 'nowrap'
                }}>
                  Last Visited
                </th>
                <th style={{ 
                  padding: isMobile ? '8px 10px' : '12px 16px', 
                  textAlign: 'left', 
                  fontWeight: '500',
                  color: '#595959',
                  fontSize: isMobile ? '11px' : '13px',
                  borderBottom: '1px solid #f0f0f0',
                  whiteSpace: 'nowrap'
                }}>
                  Template Name
                </th>
                <th style={{ 
                  padding: isMobile ? '8px 10px' : '12px 16px', 
                  textAlign: 'left', 
                  fontWeight: '500',
                  color: '#595959',
                  fontSize: isMobile ? '11px' : '13px',
                  borderBottom: '1px solid #f0f0f0',
                  whiteSpace: 'nowrap'
                }}>
                  Mobile Number
                </th>
                <th style={{ 
                  padding: isMobile ? '8px 10px' : '12px 16px', 
                  textAlign: 'left', 
                  fontWeight: '500',
                  color: '#595959',
                  fontSize: isMobile ? '11px' : '13px',
                  borderBottom: '1px solid #f0f0f0',
                  whiteSpace: 'nowrap'
                }}>
                  Language
                </th>
                {activeTab === 'all' && (
                  <>
                    <th style={{ 
                      padding: isMobile ? '8px 10px' : '12px 16px', 
                      textAlign: 'left', 
                      fontWeight: '500',
                      color: '#595959',
                      fontSize: isMobile ? '11px' : '13px',
                      borderBottom: '1px solid #f0f0f0',
                      whiteSpace: 'nowrap'
                    }}>
                      Price
                    </th>
                    <th style={{ 
                      padding: isMobile ? '8px 10px' : '12px 16px', 
                      textAlign: 'left', 
                      fontWeight: '500',
                      color: '#595959',
                      fontSize: isMobile ? '11px' : '13px',
                      borderBottom: '1px solid #f0f0f0',
                      whiteSpace: 'nowrap'
                    }}>
                      Channel
                    </th>
                    <th style={{ 
                      padding: isMobile ? '8px 10px' : '12px 16px', 
                      textAlign: 'left', 
                      fontWeight: '500',
                      color: '#595959',
                      fontSize: isMobile ? '11px' : '13px',
                      borderBottom: '1px solid #f0f0f0',
                      whiteSpace: 'nowrap'
                    }}>
                      Sent At
                    </th>
                    <th style={{ 
                      padding: isMobile ? '8px 10px' : '12px 16px', 
                      textAlign: 'left', 
                      fontWeight: '500',
                      color: '#595959',
                      fontSize: isMobile ? '11px' : '13px',
                      borderBottom: '1px solid #f0f0f0',
                      whiteSpace: 'nowrap'
                    }}>
                      Delivery Report
                    </th>
                  </>
                )}
                {activeTab === 'failed' && (
                  <>
                    <th style={{ 
                      padding: isMobile ? '8px 10px' : '12px 16px', 
                      textAlign: 'left', 
                      fontWeight: '500',
                      color: '#595959',
                      fontSize: isMobile ? '11px' : '13px',
                      borderBottom: '1px solid #f0f0f0',
                      whiteSpace: 'nowrap'
                    }}>
                      Channel
                    </th>
                    <th style={{ 
                      padding: isMobile ? '8px 10px' : '12px 16px', 
                      textAlign: 'left', 
                      fontWeight: '500',
                      color: '#595959',
                      fontSize: isMobile ? '11px' : '13px',
                      borderBottom: '1px solid #f0f0f0',
                      whiteSpace: 'nowrap'
                    }}>
                      Reason
                    </th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {currentItems.length > 0 ? (
                currentItems.map((item) => (
                  <tr key={item.id} style={{ 
                    borderBottom: '1px solid #f0f0f0',
                    transition: 'background-color 0.2s'
                  }}>
                    <td style={{ 
                      padding: isMobile ? '8px 10px' : '12px 16px', 
                      color: '#262626',
                      fontSize: isMobile ? '12px' : '14px',
                      whiteSpace: 'nowrap',
                      verticalAlign: 'top'
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'flex-start',
                        lineHeight: '1.4'
                      }}>
                        <div style={{ 
                          fontFamily: 'inherit',
                          fontSize: isMobile ? '12px' : '14px',
                          color: '#262626'
                        }}>
                          {item.date.date}
                        </div>
                        <div style={{ 
                          fontFamily: 'inherit',
                          fontSize: isMobile ? '12px' : '14px',
                          color: '#262626'
                        }}>
                          {item.date.time}
                        </div>
                      </div>
                    </td>
                    <td style={{ 
                      padding: isMobile ? '8px 10px' : '12px 16px', 
                      color: '#262626',
                      fontSize: isMobile ? '12px' : '14px',
                      whiteSpace: 'nowrap'
                    }}>
                      <div>
                        <div style={{ fontWeight: '500' }}>{item.name}</div>
                        <div style={{ fontSize: isMobile ? '10px' : '12px', color: '#8c8c8c' }}>
                          {item.age} years, {item.gender}
                        </div>
                      </div>
                    </td>
                    <td style={{ 
                      padding: isMobile ? '8px 10px' : '12px 16px', 
                      color: '#262626',
                      fontSize: isMobile ? '12px' : '14px',
                      whiteSpace: 'nowrap'
                    }}>
                      {item.lastVisited}
                    </td>
                    <td style={{ 
                      padding: isMobile ? '8px 10px' : '12px 16px', 
                      color: '#262626',
                      fontSize: isMobile ? '12px' : '14px',
                      whiteSpace: 'nowrap'
                    }}>
                      {item.template}
                    </td>
                    <td style={{ 
                      padding: isMobile ? '8px 10px' : '12px 16px', 
                      color: '#262626',
                      fontSize: isMobile ? '12px' : '14px',
                      whiteSpace: 'nowrap'
                    }}>
                      {item.mobile}
                    </td>
                    <td style={{ 
                      padding: isMobile ? '8px 10px' : '12px 16px', 
                      color: '#262626',
                      fontSize: isMobile ? '12px' : '14px',
                      whiteSpace: 'nowrap'
                    }}>
                      {item.language}
                    </td>
                    {activeTab === 'all' && (
                      <>
                        <td style={{ 
                          padding: isMobile ? '8px 10px' : '12px 16px', 
                          color: '#262626',
                          fontSize: isMobile ? '12px' : '14px',
                          whiteSpace: 'nowrap'
                        }}>
                          {item.price.toFixed(2)}
                        </td>
                        <td style={{ 
                          padding: isMobile ? '8px 10px' : '12px 16px', 
                          color: '#262626',
                          fontSize: isMobile ? '12px' : '14px',
                          whiteSpace: 'nowrap'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <WhatsAppIcon size={isMobile ? 16 : 18} />
                            {item.channel}
                          </div>
                        </td>
                        <td style={{ 
                          padding: isMobile ? '8px 10px' : '12px 16px', 
                          color: '#262626',
                          fontSize: isMobile ? '12px' : '14px',
                          whiteSpace: 'nowrap',
                          verticalAlign: 'top'
                        }}>
                          <div style={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            alignItems: 'flex-start',
                            lineHeight: '1.4'
                          }}>
                            <div style={{ 
                              fontFamily: 'inherit',
                              fontSize: isMobile ? '12px' : '14px',
                              color: '#262626'
                            }}>
                              {item.sentAt.date}
                            </div>
                            <div style={{ 
                              fontFamily: 'inherit',
                              fontSize: isMobile ? '12px' : '14px',
                              color: '#262626'
                            }}>
                              {item.sentAt.time}
                            </div>
                          </div>
                        </td>
                        <td style={{ 
                          padding: isMobile ? '8px 10px' : '12px 16px', 
                          fontSize: isMobile ? '12px' : '14px',
                          whiteSpace: 'nowrap'
                        }}>
                          <span style={{
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: isMobile ? '10px' : '12px',
                            fontWeight: '500',
                            ...getStatusStyle(item.deliveryStatus)
                          }}>
                            {item.deliveryStatus}
                          </span>
                        </td>
                      </>
                    )}
                    {activeTab === 'failed' && (
                      <>
                        <td style={{ 
                          padding: isMobile ? '8px 10px' : '12px 16px', 
                          color: '#262626',
                          fontSize: isMobile ? '12px' : '14px',
                          whiteSpace: 'nowrap'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <WhatsAppIcon size={isMobile ? 16 : 18} />
                            {item.channel}
                          </div>
                        </td>
                        <td style={{ 
                          padding: isMobile ? '8px 10px' : '12px 16px', 
                          fontSize: isMobile ? '12px' : '14px',
                          whiteSpace: 'nowrap'
                        }}>
                          <span style={{
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: isMobile ? '10px' : '12px',
                            fontWeight: '500',
                            ...getReasonStyle(item.reason)
                          }}>
                            {item.reason}
                          </span>
                        </td>
                      </>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={activeTab === 'all' ? 10 : 8} style={{ 
                    padding: '40px',
                    textAlign: 'center',
                    color: '#8c8c8c'
                  }}>
                    No logs found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && totalPages > 1 && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginTop: '16px',
          padding: '0 4px',
          flexDirection: isMobile ? 'column' : 'row',
          gap: isMobile ? '10px' : '0'
        }}>
          <div style={{ 
            fontSize: isMobile ? '12px' : '14px', 
            color: '#8c8c8c',
            textAlign: isMobile ? 'center' : 'left'
          }}>
            Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, totalItems)} of {totalItems} contacts
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              style={{
                padding: '4px 8px',
                backgroundColor: currentPage === 1 ? '#f5f5f5' : '#ffffff',
                border: '1px solid #d9d9d9',
                borderRadius: '4px',
                fontSize: '14px',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                color: currentPage === 1 ? '#bfbfbf' : '#595959',
                display: 'flex',
                alignItems: 'center'
              }}
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>
            <div style={{ display: 'flex', gap: '4px' }}>
              {/* Show limited page numbers on mobile */}
              {(isMobile ? 
                (currentPage === 1 ? [1, 2, 3] : 
                 currentPage === totalPages ? [totalPages-2, totalPages-1, totalPages] :
                 [currentPage-1, currentPage, currentPage+1]) :
                [...Array(totalPages)].map((_, i) => i + 1)
              ).map((pageNum) => (
                <button
                  key={pageNum}
                  style={{
                    width: isMobile ? '28px' : '32px',
                    height: isMobile ? '28px' : '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: currentPage === pageNum ? '#1890ff' : '#ffffff',
                    border: currentPage === pageNum ? '1px solid #1890ff' : '1px solid #d9d9d9',
                    borderRadius: '4px',
                    fontSize: isMobile ? '12px' : '14px',
                    cursor: 'pointer',
                    color: currentPage === pageNum ? '#ffffff' : '#595959',
                    fontWeight: currentPage === pageNum ? '500' : '400'
                  }}
                  onClick={() => handlePageChange(pageNum)}
                >
                  {pageNum}
                </button>
              ))}
            </div>
            <button
              style={{
                padding: '4px 8px',
                backgroundColor: currentPage === totalPages ? '#f5f5f5' : '#ffffff',
                border: '1px solid #d9d9d9',
                borderRadius: '4px',
                fontSize: '14px',
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                color: currentPage === totalPages ? '#bfbfbf' : '#595959',
                display: 'flex',
                alignItems: 'center'
              }}
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunicationLogs;