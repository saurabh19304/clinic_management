import React, { useState } from 'react';

const CommunicationLogs = () => {
  // Sample data for regular logs
  const [patients] = useState([
    { id: 1, date: '18-10-2025 11:20 AM', name: 'Olivia Rhye', age: 24, gender: 'F', lastVisited: '6 Month ago', template: 'Clinic Closed', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Read' },
    { id: 2, date: '18-10-2025 11:20 AM', name: 'Phoenix Baker', age: 29, gender: 'M', lastVisited: '30 Days ago', template: 'Medical Camp', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Sent' },
    { id: 3, date: '18-10-2025 11:20 AM', name: 'Lana Steiner', age: 31, gender: 'F', lastVisited: '2 Month ago', template: 'Clinic Closed', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Delivered' },
    { id: 4, date: '18-10-2025 11:20 AM', name: 'Demi Wilkinson', age: 27, gender: 'F', lastVisited: '15 Days ago', template: 'Medical Camp', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Read' },
    { id: 5, date: '18-10-2025 11:20 AM', name: 'Candice Wu', age: 35, gender: 'F', lastVisited: '1 Month ago', template: 'Clinic Closed', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Sent' },
    { id: 6, date: '18-10-2025 11:20 AM', name: 'Natali Craig', age: 42, gender: 'F', lastVisited: '3 Month ago', template: 'Medical Camp', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Delivered' },
    { id: 7, date: '18-10-2025 11:20 AM', name: 'Drew Cano', age: 38, gender: 'M', lastVisited: '20 Days ago', template: 'Clinic Closed', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Read' },
    { id: 8, date: '18-10-2025 11:20 AM', name: 'Orlando Diggs', age: 26, gender: 'M', lastVisited: '45 Days ago', template: 'Medical Camp', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Sent' },
    { id: 9, date: '18-10-2025 11:20 AM', name: 'Andi Lane', age: 33, gender: 'F', lastVisited: '10 Days ago', template: 'Clinic Closed', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Delivered' },
    { id: 10, date: '18-10-2025 11:20 AM', name: 'Kate Morrison', age: 28, gender: 'F', lastVisited: '5 Month ago', template: 'Medical Camp', mobile: '9111234567890', language: 'Hindi', price: 0.80, channel: 'WhatsApp', sentAt: '18-10-2025 11:20 AM', deliveryStatus: 'Read' },
  ]);

  // Sample data for failed logs
  const [failedLogs] = useState([
    { id: 101, date: '18-10-2025 11:20 AM', name: 'John Smith', age: 45, gender: 'M', lastVisited: '1 Month ago', template: 'Clinic Closed', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Insufficient Balance' },
    { id: 102, date: '18-10-2025 11:20 AM', name: 'Sarah Johnson', age: 32, gender: 'F', lastVisited: '2 Weeks ago', template: 'Medical Camp', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Invalid Number' },
    { id: 103, date: '18-10-2025 11:20 AM', name: 'Michael Brown', age: 28, gender: 'M', lastVisited: '3 Days ago', template: 'Appointment Reminder', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Insufficient Balance' },
    { id: 104, date: '18-10-2025 11:20 AM', name: 'Emily Davis', age: 37, gender: 'F', lastVisited: '1 Week ago', template: 'Clinic Closed', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Network Error' },
    { id: 105, date: '18-10-2025 11:20 AM', name: 'Robert Wilson', age: 52, gender: 'M', lastVisited: '5 Days ago', template: 'Medical Camp', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Insufficient Balance' },
    { id: 106, date: '18-10-2025 11:20 AM', name: 'Jessica Taylor', age: 29, gender: 'F', lastVisited: '2 Months ago', template: 'Appointment Reminder', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Invalid Number' },
    { id: 107, date: '18-10-2025 11:20 AM', name: 'David Martinez', age: 41, gender: 'M', lastVisited: '1 Month ago', template: 'Clinic Closed', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Insufficient Balance' },
    { id: 108, date: '18-10-2025 11:20 AM', name: 'Lisa Anderson', age: 35, gender: 'F', lastVisited: '3 Weeks ago', template: 'Medical Camp', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Network Error' },
    { id: 109, date: '18-10-2025 11:20 AM', name: 'James Thomas', age: 48, gender: 'M', lastVisited: '4 Days ago', template: 'Appointment Reminder', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Insufficient Balance' },
    { id: 110, date: '18-10-2025 11:20 AM', name: 'Jennifer White', age: 26, gender: 'F', lastVisited: '1 Week ago', template: 'Clinic Closed', mobile: '911234567890', language: 'Hindi', channel: 'WhatsApp', reason: 'Invalid Number' },
  ]);

  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'failed'
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('Last 30 days');
  const [showCalendar, setShowCalendar] = useState(false);
  const itemsPerPage = 10;
  const totalItems = activeTab === 'all' ? 120 : 42; // Different totals for each tab

  // Get current data based on active tab
  const currentData = activeTab === 'all' ? patients : failedLogs;

  // Filter data based on search term
  const filteredData = currentData.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Calculate pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // Handle page change
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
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

  // Get reason badge style
  const getReasonStyle = (reason) => {
    switch (reason) {
      case 'Insufficient Balance':
        return { backgroundColor: '#fff1f0', color: '#f5222d', border: '1px solid #ffa39e' };
      case 'Invalid Number':
        return { backgroundColor: '#fffbe6', color: '#faad14', border: '1px solid #ffe58f' };
      case 'Network Error':
        return { backgroundColor: '#f0f5ff', color: '#597ef7', border: '1px solid #adc6ff' };
      default:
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

  return (
    <div style={{ 
      fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
      backgroundColor: '#ffffff',
      padding: '20px',
      borderRadius: '8px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
      height: '100%'
    }}>
      {/* Top Section with Total Contacts, Search, and Date Filter */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '20px',
        gap: '20px'
      }}>
        {/* Total Contacts */}
        <div style={{ 
          fontSize: '16px', 
          fontWeight: '500',
          color: '#262626',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ 
            fontSize: '18px',
            color: '#1890ff'
          }}>📊</span>
          Total contacts - {totalItems}
        </div>

        {/* Search Bar */}
        <div style={{ 
          flex: 1,
          maxWidth: '400px',
          position: 'relative'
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
              placeholder="Search doctors, patients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
        <div style={{ position: 'relative' }}>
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
              transition: 'border-color 0.2s'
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
              minWidth: '180px'
            }}>
              {dateOptions.map((option) => (
                <div
                  key={option}
                  onClick={() => {
                    setDateFilter(option);
                    setShowCalendar(false);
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

      {/* Tabs */}
      <div style={{ 
        display: 'flex', 
        borderBottom: '1px solid #f0f0f0',
        marginBottom: '20px'
      }}>
        <button
          onClick={() => {
            setActiveTab('all');
            setCurrentPage(1);
          }}
          style={{
            padding: '12px 16px',
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'all' ? '2px solid #1890ff' : '2px solid transparent',
            fontSize: '16px',
            fontWeight: activeTab === 'all' ? '600' : '400',
            color: activeTab === 'all' ? '#1890ff' : '#595959',
            cursor: 'pointer',
            marginRight: '20px'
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
            padding: '12px 16px',
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'failed' ? '2px solid #1890ff' : '2px solid transparent',
            fontSize: '16px',
            fontWeight: activeTab === 'failed' ? '600' : '400',
            color: activeTab === 'failed' ? '#1890ff' : '#595959',
            cursor: 'pointer',
            marginRight: '20px'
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
        paddingBottom: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <h1 style={{ 
            fontSize: '20px', 
            fontWeight: '600', 
            color: '#262626',
            margin: '0'
          }}>
            {activeTab === 'all' ? 'Communication Logs' : 'Failed Logs'}
          </h1>
        </div>
      </div>

      {/* Table */}
      <div style={{ 
        overflowX: 'auto',
        borderRadius: '6px',
        border: '1px solid #f0f0f0'
      }}>
        <table style={{ 
          width: '100%', 
          borderCollapse: 'collapse',
          fontSize: '14px'
        }}>
          <thead>
            <tr style={{ 
              backgroundColor: '#fafafa',
              borderBottom: '1px solid #f0f0f0'
            }}>
              <th style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                fontWeight: '500',
                color: '#595959',
                fontSize: '13px',
                borderBottom: '1px solid #f0f0f0'
              }}>
                Date & Time
              </th>
              <th style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                fontWeight: '500',
                color: '#595959',
                fontSize: '13px',
                borderBottom: '1px solid #f0f0f0'
              }}>
                Patient Name
              </th>
              <th style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                fontWeight: '500',
                color: '#595959',
                fontSize: '13px',
                borderBottom: '1px solid #f0f0f0'
              }}>
                Last Visited
              </th>
              <th style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                fontWeight: '500',
                color: '#595959',
                fontSize: '13px',
                borderBottom: '1px solid #f0f0f0'
              }}>
                Template Name
              </th>
              <th style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                fontWeight: '500',
                color: '#595959',
                fontSize: '13px',
                borderBottom: '1px solid #f0f0f0'
              }}>
                Mobile Number
              </th>
              <th style={{ 
                padding: '12px 16px', 
                textAlign: 'left', 
                fontWeight: '500',
                color: '#595959',
                fontSize: '13px',
                borderBottom: '1px solid #f0f0f0'
              }}>
                Language
              </th>
              {activeTab === 'all' && (
                <>
                  <th style={{ 
                    padding: '12px 16px', 
                    textAlign: 'left', 
                    fontWeight: '500',
                    color: '#595959',
                    fontSize: '13px',
                    borderBottom: '1px solid #f0f0f0'
                  }}>
                    Price
                  </th>
                  <th style={{ 
                    padding: '12px 16px', 
                    textAlign: 'left', 
                    fontWeight: '500',
                    color: '#595959',
                    fontSize: '13px',
                    borderBottom: '1px solid #f0f0f0'
                  }}>
                    Channel
                  </th>
                  <th style={{ 
                    padding: '12px 16px', 
                    textAlign: 'left', 
                    fontWeight: '500',
                    color: '#595959',
                    fontSize: '13px',
                    borderBottom: '1px solid #f0f0f0'
                  }}>
                    Sent At
                  </th>
                  <th style={{ 
                    padding: '12px 16px', 
                    textAlign: 'left', 
                    fontWeight: '500',
                    color: '#595959',
                    fontSize: '13px',
                    borderBottom: '1px solid #f0f0f0'
                  }}>
                    Delivery Report
                  </th>
                </>
              )}
              {activeTab === 'failed' && (
                <>
                  <th style={{ 
                    padding: '12px 16px', 
                    textAlign: 'left', 
                    fontWeight: '500',
                    color: '#595959',
                    fontSize: '13px',
                    borderBottom: '1px solid #f0f0f0'
                  }}>
                    Channel
                  </th>
                  <th style={{ 
                    padding: '12px 16px', 
                    textAlign: 'left', 
                    fontWeight: '500',
                    color: '#595959',
                    fontSize: '13px',
                    borderBottom: '1px solid #f0f0f0'
                  }}>
                    Reason
                  </th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {currentItems.map((item) => (
              <tr key={item.id} style={{ 
                borderBottom: '1px solid #f0f0f0',
                transition: 'background-color 0.2s'
              }}>
                <td style={{ 
                  padding: '12px 16px', 
                  color: '#262626',
                  fontSize: '14px'
                }}>
                  {item.date}
                </td>
                <td style={{ 
                  padding: '12px 16px', 
                  color: '#262626',
                  fontSize: '14px'
                }}>
                  <div>
                    <div style={{ fontWeight: '500' }}>{item.name}</div>
                    <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
                      {item.age} years, {item.gender}
                    </div>
                  </div>
                </td>
                <td style={{ 
                  padding: '12px 16px', 
                  color: '#262626',
                  fontSize: '14px'
                }}>
                  {item.lastVisited}
                </td>
                <td style={{ 
                  padding: '12px 16px', 
                  color: '#262626',
                  fontSize: '14px'
                }}>
                  {item.template}
                </td>
                <td style={{ 
                  padding: '12px 16px', 
                  color: '#262626',
                  fontSize: '14px'
                }}>
                  {item.mobile}
                </td>
                <td style={{ 
                  padding: '12px 16px', 
                  color: '#262626',
                  fontSize: '14px'
                }}>
                  {item.language}
                </td>
                {activeTab === 'all' && (
                  <>
                    <td style={{ 
                      padding: '12px 16px', 
                      color: '#262626',
                      fontSize: '14px'
                    }}>
                      ${item.price.toFixed(2)}
                    </td>
                    <td style={{ 
                      padding: '12px 16px', 
                      color: '#262626',
                      fontSize: '14px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '16px' }}>📱</span>
                        {item.channel}
                      </div>
                    </td>
                    <td style={{ 
                      padding: '12px 16px', 
                      color: '#262626',
                      fontSize: '14px'
                    }}>
                      {item.sentAt}
                    </td>
                    <td style={{ 
                      padding: '12px 16px', 
                      fontSize: '14px'
                    }}>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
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
                      padding: '12px 16px', 
                      color: '#262626',
                      fontSize: '14px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '16px' }}>📱</span>
                        {item.channel}
                      </div>
                    </td>
                    <td style={{ 
                      padding: '12px 16px', 
                      fontSize: '14px'
                    }}>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: '500',
                        ...getReasonStyle(item.reason)
                      }}>
                        {item.reason}
                      </span>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginTop: '16px',
        padding: '0 4px'
      }}>
        <div style={{ 
          fontSize: '14px', 
          color: '#8c8c8c' 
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
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                style={{
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: currentPage === i + 1 ? '#1890ff' : '#ffffff',
                  border: currentPage === i + 1 ? '1px solid #1890ff' : '1px solid #d9d9d9',
                  borderRadius: '4px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  color: currentPage === i + 1 ? '#ffffff' : '#595959',
                  fontWeight: currentPage === i + 1 ? '500' : '400'
                }}
                onClick={() => handlePageChange(i + 1)}
              >
                {i + 1}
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
    </div>
  );
};

export default CommunicationLogs;