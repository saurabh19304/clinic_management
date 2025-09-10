
import React from "react";
import { Card, Typography, Row, Col, Button, Tag, Space } from "antd";
import { useNavigate } from "react-router-dom";
import {
  LaptopOutlined,
  PartitionOutlined,
  BankOutlined,
  ArrowRightOutlined,
  DashboardOutlined,
  ShareAltOutlined,
  HighlightOutlined, // Using HighlightOutlined instead of PaletteOutlined
  BulbOutlined
} from "@ant-design/icons";

const OfficeProfile = () => {
  const { Title, Text } = Typography;
  const navigate = useNavigate();

  // Card data for mapping
  const cardItems = [
    {
      key: "branding",
      title: "Branding",
      description: "Customize your clinic's logo, colors, and visual identity",
      icon: <HighlightOutlined />, // Changed from PaletteOutlined to HighlightOutlined
      path: "/config/office-profile/branding",
      color: "#1890ff",
      gradient: "linear-gradient(135deg, #1890ff 0%, #096dd9 100%)"
    },
    {
      key: "clinical-display",
      title: "Clinic Display",
      description: "Manage how your clinic information appears to patients",
      icon: <BankOutlined />,
      path: "/config/office-profile/clinical-display",
      color: "#52c41a",
      gradient: "linear-gradient(135deg, #52c41a 0%, #389e0d 100%)"
    },
    {
      key: "social-media",
      title: "Social Media",
      description: "Connect your social profiles and manage online presence",
      icon: <ShareAltOutlined />,
      path: "/config/office-profile/social-media",
      color: "#722ed1",
      gradient: "linear-gradient(135deg, #722ed1 0%, #391085 100%)"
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
              fontWeight: 600
            }}>
              Office Profile
            </Title>
            <Text style={{ 
              color: '#8c8c8c',
              fontSize: '16px'
            }}>
              Customize how your practice appears to patients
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
            Go To Dashboard
          </Button>
        </Col>
      </Row>

      {/* Description Section */}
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
        <Text style={{ fontSize: '15px', color: '#595959' }}>
          Customize your clinic's appearance and information to create a consistent brand experience. 
          These settings ensure patients are well-informed about your practice, fostering a positive 
          and professional patient experience across all touchpoints.
        </Text>
      </Card>

      {/* Features Grid */}
      <Title level={4} style={{ 
        marginBottom: '20px',
        color: '#434343',
        fontWeight: 500
      }}>
        Configuration Options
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
                {/* Icon Section */}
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
                  <ArrowRightOutlined style={{ 
                    color: '#bfbfbf', 
                    fontSize: '16px',
                    transition: 'all 0.2s ease'
                  }} />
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
                
                {/* Footer Section */}
                <div style={{ marginTop: '20px' }}>
                  <Tag color={item.color} style={{ 
                    borderRadius: '4px',
                    padding: '2px 8px',
                    border: 'none'
                  }}>
                    Configure
                  </Tag>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Additional Info Section */}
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
              fontSize: '16px',
              fontWeight: 'bold'
            }}>
              <BulbOutlined />
            </div>
          </Col>
          <Col flex="auto">
            <Text style={{ color: '#595959', fontSize: '14px' }}>
              <strong>Tip:</strong> Consistent branding across all platforms helps patients recognize 
              and remember your practice more easily. Update these settings whenever your 
              practice information changes.
            </Text>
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

export default OfficeProfile;
