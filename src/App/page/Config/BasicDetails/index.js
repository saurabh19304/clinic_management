
import React from 'react'
import { Card, Typography, Row, Col, Button, Tag, Space, Alert } from "antd";
import { useNavigate } from "react-router-dom";
import {
  EnvironmentOutlined,
  ClockCircleOutlined,
  DollarCircleOutlined,
  IdcardOutlined,
  BankOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  CameraOutlined,
  LinkOutlined,
  SafetyCertificateOutlined
} from "@ant-design/icons";
import BackButton from "../../../component/BackButton/BackButton";

const BasicDetails = () => {
  const { Title, Text } = Typography;
  const navigate = useNavigate();

  // Card data for mapping
  const cardItems = [
    {
      key: "location",
      title: "Location",
      description: "Add your clinic address and location details for patients to find you",
      icon: <EnvironmentOutlined />,
      path: "/location",
      color: "#1890ff",
      gradient: "linear-gradient(135deg, #1890ff 0%, #096dd9 100%)",
      status: "completed",
      importance: "High"
    },
    {
      key: "timings",
      title: "Timings",
      description: "Set your working hours and availability for appointments",
      icon: <ClockCircleOutlined />,
      path: "/timings",
      color: "#52c41a",
      gradient: "linear-gradient(135deg, #52c41a 0%, #389e0d 100%)",
      status: "in-progress",
      importance: "High"
    },
    {
      key: "pricing",
      title: "Pricing",
      description: "Define your consultation fees and service pricing",
      icon: <DollarCircleOutlined />,
      path: "/pricing",
      color: "#fa8c16",
      gradient: "linear-gradient(135deg, #fa8c16 0%, #d46b08 100%)",
      status: "not-started",
      importance: "Medium"
    },
    {
      key: "clinic-premises",
      title: "Clinic Premises",
      description: "Upload photos of your clinic's interior and exterior to showcase your facility",
      icon: <CameraOutlined />,
      path: "/clinic-premises",
      color: "#13c2c2",
      gradient: "linear-gradient(135deg, #13c2c2 0%, #08979c 100%)",
      status: "not-started",
      importance: "High"
    },
    {
      key: "linked-ids-hmis",
      title: "Linked IDs And HMIS",
      description: "Update linked database IDs and mention the HMIS name if the facility uses any HMIS",
      icon: <LinkOutlined />,
      path: "/linked-ids-hmis",
      color: "#2f54eb",
      gradient: "linear-gradient(135deg, #2f54eb 0%, #1d39c4 100%)",
      status: "not-started",
      importance: "High"
    },
    {
      key: "e-sign-submission-certificate",
      title: "E-sign, Submission And Certificate",
      description: "Complete declaration, Aadhaar e-sign, OTP verification, submission status, and certificate download",
      icon: <SafetyCertificateOutlined />,
      path: "/e-sign-submission-certificate",
      color: "#0f766e",
      gradient: "linear-gradient(135deg, #0f766e 0%, #115e59 100%)",
      status: "not-started",
      importance: "High"
    },
    {
      key: "pan-gst-details",
      title: "PAN/GST Details",
      description: "Add your tax information for billing and compliance",
      icon: <IdcardOutlined />,
      path: "/pan-gst-details",
      color: "#722ed1",
      gradient: "linear-gradient(135deg, #722ed1 0%, #391085 100%)",
      status: "not-started",
      importance: "Medium"
    },
    {
      key: "bank-details",
      title: "Bank Details",
      description: "Set up your bank account for receiving payments",
      icon: <BankOutlined />,
      path: "/bank-details",
      color: "#fa541c",
      gradient: "linear-gradient(135deg, #fa541c 0%, #d4380d 100%)",
      status: "not-started",
      importance: "Medium"
    }
  ];

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Section */}
      <Row justify="space-between" align="middle" style={{ marginBottom: '24px' }}>
        <Col>
          <Space direction="vertical" size="small">
            <Title level={2} style={{ 
              margin: 0, 
              color: '#262626',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #262626 0%, #434343 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Start Getting Patients
            </Title>
            <Text style={{ 
              color: '#8c8c8c',
              fontSize: '16px'
            }}>
              Set up your practice details to begin accepting patients
            </Text>
          </Space>
        </Col>
        <Col>
          <BackButton
            label="Back to Dashboard"
            type="default"
            onClick={() => navigate("/dashboard")}
          />
        </Col>
      </Row>

      {/* Description Section */}
      <Alert
        message="Why This Matters"
        description="Setting up your practice details helps patients find you, book appointments, and understand your services. A complete profile builds trust and makes it easier for new patients to choose your practice."
        type="info"
        showIcon
        icon={<InfoCircleOutlined />}
        style={{ 
          marginBottom: '32px',
          borderRadius: '8px'
        }}
      />

      {/* Features Grid */}
      <Title level={4} style={{ 
        marginBottom: '20px',
        color: '#434343',
        fontWeight: 500
      }}>
        Practice Setup Checklist
      </Title>
      
      <Row gutter={[24, 24]}>
        {cardItems.map((item) => (
          <Col xs={24} sm={12} lg={8} key={item.key}>
            <Card
              hoverable
              onClick={() => navigate(item.path)}
              style={{
                height: '100%',
                borderRadius: '12px',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                border: '1px solid #f0f0f0',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                position: 'relative'
              }}
              bodyStyle={{ 
                padding: '24px',
                height: '100%',
                display: 'flex',
                flexDirection: 'column'
              }}
              className="custom-card"
            >
              {/* Status Indicator */}
              {item.status === "completed" && (
                <div style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  background: '#52c41a',
                  borderRadius: '50%',
                  width: '24px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '12px'
                }}>
                  <CheckCircleOutlined />
                </div>
              )}
              
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column',
                height: '100%'
              }}>
                {/* Icon */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'flex-start',
                  alignItems: 'flex-start',
                  marginBottom: '16px'
                }}>
                  <div style={{
                    background: item.gradient,
                    borderRadius: '12px',
                    width: '54px',
                    height: '54px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '20px',
                    boxShadow: `0 4px 12px ${item.color}40`
                  }}>
                    {item.icon}
                  </div>
                </div>
                
                {/* Content Section */}
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: "10px",
                      flexWrap: "wrap",
                      marginBottom: "8px",
                    }}
                  >
                  <Title level={5} style={{ 
                    margin: 0,
                    color: '#262626',
                    fontWeight: 600
                  }}>
                    {item.title}
                  </Title>
                    <Tag 
                      color={
                        item.importance === "High" ? "#ff4d4f" : 
                        item.importance === "Medium" ? "#fa8c16" : "default"
                      } 
                      style={{ 
                        borderRadius: '4px',
                        padding: '2px 8px',
                        border: 'none',
                        margin: 0,
                        fontWeight: 500,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {item.importance} Priority
                    </Tag>
                  </div>
                  <Text style={{ 
                    color: '#8c8c8c',
                    fontSize: '14px',
                    lineHeight: '1.5'
                  }}>
                    {item.description}
                  </Text>
                </div>
                
                {/* Status and Action */}
                <div style={{ 
                  marginTop: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <Text style={{ 
                    color: item.status === "completed" ? '#52c41a' : 
                           item.status === "in-progress" ? '#1890ff' : '#8c8c8c',
                    fontSize: '13px',
                    fontWeight: 500
                  }}>
                    {item.status === "completed" ? "Completed" : 
                     item.status === "in-progress" ? "In Progress" : "Get Started"}
                  </Text>
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: '#f0f0f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    color: '#bfbfbf',
                    transition: 'all 0.2s ease'
                  }}>
                    →
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
      <style jsx>{`
        .custom-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
        }
        .custom-card:hover .anticon-right {
          color: #1890ff !important;
          transform: translateX(3px);
        }
      `}</style>
    </div>
  );
};

export default BasicDetails;
