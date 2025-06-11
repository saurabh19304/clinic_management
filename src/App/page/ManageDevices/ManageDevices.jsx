import { useState } from 'react';
import { Button, Row, Col } from 'antd'
import { CodeVerifierModal, TVPairing } from '../../component/TVParing'
import DevicesSVG from '../../assest/images/dashboard/devices.svg'
import PhonePropSVG from '../../assest/images/code/phone_prop.svg'
import './ManageDevices.css';

const ManageDevices = () => {
  const [isCodeVerifyModalOpen, setIsCodeVerifyModalOpen] = useState(false);
  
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
            height: '50%', 
            width: '100%', 
            padding: '5px', 
            boxSizing: 'border-box'
          }}
        >
          {/* Flex container for the inner content */}
          <div style={{ width: '100%', padding: '5px', boxSizing: 'border-box' }}>
            <Row
              gutter={[16, 16]}
              justify="space-between"
              align="middle"
              style={{
                padding: '10px',
                width: '100%',
                margin: '0 auto',
              }}
            >
              <Col
                xs={24}
                xl={11}
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '10px',
                  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
                  borderRadius: '10px',
                }}
              >
                {/* Left: Phone Image */}
                <Col
                  sm={0}
                  md={12}
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: '100%',
                    padding: '10px',
                  }}
                >
                  <img
                    src={PhonePropSVG}
                    alt="Phone"
                    className='hide-on-phone'
                    style={{
                      width: '100%',
                      maxWidth: '300px',
                      height: 'auto',
                      objectFit: 'contain',
                    }}
                  />
                </Col>

                {/* Right: Device info and button */}
                <Col
                  xs={24}
                  md={12}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '10px',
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
              </Col>
              <Col
                xs={24}
                xl={12}
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  padding: '10px',
                  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
                  borderRadius: '10px',
                }}
              >
                {/* List of Devices */}
                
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