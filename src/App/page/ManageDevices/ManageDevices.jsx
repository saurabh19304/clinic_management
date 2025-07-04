import { useEffect, useState } from 'react';
import { Button, Row, Col, message, Popconfirm } from 'antd'
import { List, Avatar } from 'antd';
import { MobileOutlined, DesktopOutlined, LogoutOutlined } from '@ant-design/icons';
import dayjs from 'dayjs'; // Optional: for formatting time
import { CodeVerifierModal, TVPairing } from '../../component/TVParing'
import DevicesSVG from '../../assest/images/dashboard/devices.svg'
import PhonePropSVG from '../../assest/images/code/phone_prop.svg'
import './ManageDevices.css';
import axios from 'axios';

const ManageDevices = () => {
  const [isCodeVerifyModalOpen, setIsCodeVerifyModalOpen] = useState(false);
  const [deviceList, setDeviceList] = useState([]);
  

  const handleCodeVerifyClose = () => {
    setIsCodeVerifyModalOpen(false);
  }
  const handleCodeVerifySuccess = (code, data) => {
    console.log("Code verified successfully:", code, data);
    setIsCodeVerifyModalOpen(false);
  }
  const handleCodeVerifyError = (error) => {
    console.error("Code verification error:", error);
    setIsCodeVerifyModalOpen(false);
  }

  /**
   * Fetch the device login list.
   * @param {Object} params - Optional query params (e.g. page, limit, filters)
   * @returns {Promise<Object|null>} The response data or null on error.
   */
  const getDeviceList = async (params = {}) => {
    try {
      const response = await axios.get('apiV1/via-code/login-list/', { params });
      if(!response || response.status !== 200) {
        console.error("Failed to fetch device list:", response);
        return null;
      }
      return response.data; // Contains results, count, next, etc.
    } catch (error) {
      console.error("Error fetching device list:", error);
      // Optional: throw error to let caller handle
      return null;
    }
  };

  useEffect(() => {
    const fetchDevices = async () => {
      const data = await getDeviceList();

      if (data && Array.isArray(data.results)) {
        setDeviceList(data.results);
      } else {
        console.warn("No device data available.");
      }
    };

    fetchDevices();
  }, [isCodeVerifyModalOpen]);

  const handleLogout = async (uuid) => {
    try {
      const response = await axios.get('apiV1/via-code/logout/', {
        params: { 
          uuid 
        }
      });
      if (response.status === 200) {
        // Successfully logged out
        setDeviceList(prevList => prevList.filter(device => device.uuid !== uuid));
        message.success('Device logged out successfully');
      } else {
        message.error("Failed to log out device");
      }
    } catch (error) {
      console.error("Error logging out device:", error);
      message.error("Error logging out device");
    }
  }
  // Render the Manage Devices page
  // This component displays a list of linked devices and allows linking new devices

  return (
    <>
    {/* Main container for the Manage Devices page */}
    <div 
      className='d-flex justify-content-center' 
      style={{
        height: '100%', 
        width: '100%'
      }}
    >
        {/* Container for the content */}
        <div 
          className=''
          style={{
            height: '100%', 
            width: '100%', 
            padding: '5px', 
            boxSizing: 'border-box'
          }}
        >
          {/* Flex container for the inner content */}
          <div style={{ width: '100%', height:'100%', padding: '5px', boxSizing: 'border-box' }}>
            <Row
              gutter={[16, 16]}
              justify="space-between"
              align="middle"
              style={{
                padding: '10px',
                width: '100%',
                height: '100%',
                margin: '0 auto',
              }}
            >
              <Col
                xs={24}
                xl={11}
                className='scanner-container'
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '10px',
                  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
                  borderRadius: '10px',
                }}
              >
                

                {/* Device info and button */}
                <Col
                  xs={24}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '10px',
                    height: '40%'
                  }}
                >
                  <div style={{ marginBottom: '20px', textAlign: 'center' }}>
                    <img
                      src={DevicesSVG}
                      alt="Devices"
                      style={{
                        width: '100px',
                        height: '100px',
                        objectFit: 'contain',
                        marginBottom: '10px',
                      }}
                    />
                    <p style={{ margin: '0' }}>
                      You can link other devices to this account
                    </p>
                  </div>

                  <Button
                    type="primary"
                    size="large"
                    style={{ borderRadius: '5px' }}
                    onClick={() => setIsCodeVerifyModalOpen(true)}
                  >
                    Link New Device
                  </Button>
                </Col>

                {/* Phone Image */}
                <Col
                  sm={0}
                  md={24}
                  className='hide-on-tablet'
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: '50%',
                    padding: '10px',
                  }}
                >
                  <div
                    style={{
                      width: '50%',
                      maxWidth: '300px',
                      height: 'auto',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <img
                      src={PhonePropSVG}
                      alt="Phone"
                      className='hide-on-tablet'
                      style={{
                        width: '100%',
                        maxWidth: '300px',
                        height: 'auto',
                        objectFit: 'contain',
                      }}
                    />
                  </div>
                  <div
                    style={{
                      width: '50%',
                      maxWidth: '300px',
                      height: 'auto',
                      padding: '10px',
                    }}
                  >
                    <h5>Step-1</h5>
                    <p>Create a eQueueTV account at 
                      <br />
                      <span 
                        style={{
                          fontWeight: 'bold',
                          fontSize: '1.2em',
                          color: '#000'
                        }}
                      className='th-text-link'
                      >
                        welldonehealth.in/code
                      </span>
                    </p>
                    <hr />
                    <h5>Step-2</h5>
                    <p>When prompted, enter this activation code to register your device
                      <br />
                      <span
                        style={{
                          fontWeight: 'bold',
                          fontSize: '1.5em',
                          color: '#000',
                        }}
                      >
                        DZPT86
                      </span>
                    </p>
                  </div>
                </Col>
              </Col>
              <Col
                xs={24}
                xl={12}
                className='device-list-container'
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '10px',
                  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
                  borderRadius: '10px',
                  flexDirection: 'column',
                }}
              >
                <h3 style={{ marginBottom: 16, marginTop: 5, fontWeight: 'bold' }}>Linked Devices</h3>
                <List
                  itemLayout="horizontal"
                  dataSource={deviceList}
                  style={{ 
                    width: '100%',
                    overflowY: 'auto',
                    maxHeight: 'calc(100% - 40px)',
                  }}
                  locale={{ emptyText: 'No devices found' }}
                  renderItem={item => (
                    <List.Item
                      actions={[
                        <Popconfirm
                          key="logout"
                          title="Logout Device"
                          description="Are you sure you want to logout this device?"
                          onConfirm={() => handleLogout(item.uuid)}
                          okText="Yes"
                          cancelText="No"
                        >
                          <Button
                            type="default"
                            danger
                            icon={<LogoutOutlined />}
                          >
                            Logout
                          </Button>
                        </Popconfirm>,
                      ]}  
                    >
                      <List.Item.Meta
                        avatar={
                          <Avatar style={{ backgroundColor: '#1890ff' }} icon={
                            item.device_name?.includes('Mobile')
                              ? <MobileOutlined />
                              : <DesktopOutlined />
                          } />
                        }
                        title={item.device_name || 'Unknown Device'}
                        description={
                          <>
                            <div><strong>OS:</strong> {item.device_os || 'Unknown OS'}</div>
                            <div><strong>Location:</strong> {item.device_location || 'Unknown Location'}</div>
                            <div><strong>Logged in at:</strong> {dayjs(item.login_time).format('DD MMM YYYY, hh:mm A')}</div>
                          </>
                        }
                      />
                    </List.Item>
                  )}
                />
              </Col>


            </Row>
          </div>
        </div>
        {/* <TVPairing /> */}
    </div>
    <CodeVerifierModal
      open={isCodeVerifyModalOpen}
      onClose={handleCodeVerifyClose}
      onSuccess={handleCodeVerifySuccess}
      onError={handleCodeVerifyError}
      title="Enter Code to Link Device"
      width={600}
    />
  </>
  )
}

export default ManageDevices