import React from "react";
import { Card, Typography, Row, Col, Button, Tag, Space, Alert } from "antd";
import { useNavigate } from "react-router-dom";
import {
  UserOutlined,
  ReadOutlined,
  FormOutlined,
  TeamOutlined,
  LaptopOutlined,
  PartitionOutlined,
  DashboardOutlined,
  SafetyCertificateOutlined,
  IdcardOutlined,
  SettingOutlined,
  GlobalOutlined,
  InfoCircleOutlined
} from "@ant-design/icons";

const OfficeDetails = () => {
  const { Title, Text } = Typography;
  const navigate = useNavigate();
  const SUPPORT_EMAIL = "rakeshnandre433@gmail.com";

  const handleContactSupport = () => {
    const subject = encodeURIComponent("Support Request - Office Details");
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}`;
  };

  // Card data for mapping
  const cardItems = [
    {
      key: "clinical-registration",
      title: "Clinical Registration",
      description: "Register your clinic with official authorities and obtain necessary licenses",
      icon: <SafetyCertificateOutlined />,
      path: "/config/office-details/clinical-registration",
      color: "#1890ff",
      gradient: "linear-gradient(135deg, #1890ff 0%, #096dd9 100%)",
      importance: "Required"
    },
    {
      key: "system-type",
      title: "System Type",
      description: "Configure your clinic management system preferences and settings",
      icon: <LaptopOutlined />,
      path: "/config/office-details/system-type",
      color: "#52c41a",
      gradient: "linear-gradient(135deg, #52c41a 0%, #389e0d 100%)",
      importance: "Configuration"
    },
    {
      key: "owner",
      title: "Owner Information",
      description: "Add details about the clinic owner and legal representatives",
      icon: <UserOutlined />,
      path: "/config/office-details/owner",
      color: "#722ed1",
      gradient: "linear-gradient(135deg, #722ed1 0%, #391085 100%)",
      importance: "Required"
    },
    {
      key: "person-incharge",
      title: "Person In-Charge",
      description: "Designate responsible personnel for daily operations and management",
      icon: <IdcardOutlined />,
      path: "/config/office-details/person-incharge",
      color: "#fa8c16",
      gradient: "linear-gradient(135deg, #fa8c16 0%, #d46b08 100%)",
      importance: "Required"
    },
    {
      key: "service-areas",
      title: "Service Areas",
      description: "Define the geographical areas and services your clinic provides",
      icon: <GlobalOutlined />,
      path: "/config/office-details/service-areas",
      color: "#fa541c",
      gradient: "linear-gradient(135deg, #fa541c 0%, #d4380d 100%)",
      importance: "Optional"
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
              Establishment Details & Verification
            </Title>
            <Text style={{ 
              color: '#8c8c8c',
              fontSize: '16px'
            }}>
              Manage your clinic's official information and credentials
            </Text>
          </Space>
        </Col>
        <Col>
          <Button
            type="primary"
            size="large"
            icon={<DashboardOutlined />}
            onClick={() => navigate("/dashboard")}
            style={{
              borderRadius: '8px',
              height: '40px',
              padding: '0 16px',
              background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
              border: 'none',
              boxShadow: '0 2px 8px rgba(24, 144, 255, 0.4)'
            }}
          >
            Dashboard
          </Button>
        </Col>
      </Row>

      {/* Info Alert */}
      <Alert
        message="Why This Matters"
        description="Complete and accurate establishment details are essential for ensuring the legitimacy and quality of healthcare services. This information enables patients to make informed decisions and promotes transparency within the healthcare system."
        type="info"
        showIcon
        icon={<InfoCircleOutlined />}
        style={{ 
          marginBottom: '32px',
          borderRadius: '8px'
        }}
      />

      {/* Progress Indicator */}
      <Card 
        bordered={false} 
        style={{ 
          marginBottom: '32px',
          background: 'linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%)',
          borderRadius: '12px',
          border: '1px solid #f0f0f0'
        }}
        bodyStyle={{ padding: '20px 24px' }}
      >
        <Row align="middle" gutter={16} wrap={false}>
          <Col flex="none">
            <div style={{
              background: '#1890ff',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '18px',
              lineHeight: 1,
              flexShrink: 0
            }}>
              <SettingOutlined />
            </div>
          </Col>
          <Col flex="auto">
            <Space direction="vertical" size={6} style={{ width: '100%' }}>
              <Text style={{ color: '#595959', fontSize: '14px', lineHeight: 1.6, display: 'block' }}>
                <strong>Setup Progress:</strong> Complete all required sections to fully verify your establishment.
              </Text>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <Tag
                  color="#ff4d4f"
                  style={{
                    borderRadius: '4px',
                    padding: '2px 8px',
                    border: 'none',
                    margin: 0,
                    fontWeight: 500
                  }}
                >
                  Required
                </Tag>
                <Text style={{ color: '#8c8c8c', fontSize: '13px', lineHeight: 1.5 }}>
                  This red tag matches required sections listed below.
                </Text>
              </div>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Features Grid */}
      <Title level={4} style={{ 
        marginBottom: '20px',
        color: '#434343',
        fontWeight: 500
      }}>
        Establishment Configuration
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
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
              }}
              bodyStyle={{ 
                padding: '24px',
                height: '100%',
                display: 'flex',
                flexDirection: 'column'
              }}
              className="custom-card"
            >
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column',
                height: '100%'
              }}>
                {/* Icon and Importance Tag */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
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
                  <Tag 
                    color={item.importance === "Required" ? "#ff4d4f" : "default"} 
                    style={{ 
                      borderRadius: '4px',
                      padding: '2px 8px',
                      border: 'none',
                      margin: 0,
                      fontWeight: 500
                    }}
                  >
                    {item.importance}
                  </Tag>
                </div>
                
                {/* Content Section */}
                <div style={{ flex: 1 }}>
                  <Title level={5} style={{ 
                    margin: '0 0 8px 0',
                    color: '#262626',
                    fontWeight: 600
                  }}>
                    {item.title}
                  </Title>
                  <Text style={{ 
                    color: '#8c8c8c',
                    fontSize: '14px',
                    lineHeight: '1.5'
                  }}>
                    {item.description}
                  </Text>
                </div>
                
                {/* Action Section */}
                <div style={{ 
                  marginTop: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <Text style={{ 
                    color: item.color,
                    fontSize: '13px',
                    fontWeight: 500
                  }}>
                    Configure settings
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

      {/* Help Section */}
      <Card 
        bordered={false}
        style={{ 
          marginTop: '32px',
          background: 'linear-gradient(135deg, #f6ffed 0%, #f9f9f9 100%)',
          borderRadius: '12px',
          border: '1px dashed #b7eb8f'
        }}
      >
        <Row align="middle" gutter={16}>
          <Col flex="none">
            <div style={{
              background: '#52c41a',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '16px'
            }}>
              <InfoCircleOutlined />
            </div>
          </Col>
          <Col flex="auto">
            <Text style={{ color: '#595959', fontSize: '14px' }}>
              <strong>Need help?</strong> Contact our support team if you need assistance with 
              completing any of these sections or have questions about required documentation.
            </Text>
          </Col>
          <Col flex="none">
            <Button
              type="link"
              style={{ color: '#1890ff', padding: 0 }}
              onClick={handleContactSupport}
            >
              Contact Support
            </Button>
          </Col>
        </Row>
      </Card>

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

export default OfficeDetails;
