
//src/page/Profile/index.js
import React from "react";
import { Card, Typography, Progress, Row, Col, Button, Space, Tag } from "antd";
import { useNavigate } from "react-router-dom";
import {
  UserOutlined,
  ReadOutlined,
  SolutionOutlined,
  TeamOutlined,
  BookOutlined,
  FileDoneOutlined,
  AreaChartOutlined,
  CrownOutlined,
  FileTextOutlined,
  SafetyCertificateOutlined,
  DollarOutlined,
  HomeOutlined,
  SettingOutlined,
  IdcardOutlined,
  TrophyOutlined,
  FileSyncOutlined,
  ProfileOutlined,
  ClockCircleOutlined,
  CalendarOutlined
} from "@ant-design/icons";
import MoneyBag from "../../assest/images/money_bag.svg";


const Profile = () => {
  const { Title, Text } = Typography;
  const navigate = useNavigate();

  // Profile completion data (would typically come from backend)
  const profileCompletion = {
    basic: 85,
    professional: 60,
    additional: 30,
    overall: 65
  };

  // Categories for better organization
  const profileCategories = [
    {
      title: "Basic Information",
      description: "Your personal and contact details",
      icon: <UserOutlined />,
      color: "#1890ff",
      items: [
        {
          title: "Display Profile",
          path: "/config/doctor-profile/display-profile",
          icon: <IdcardOutlined />,
          description: "Name, photo, contact information",
          completed: true
        },
        {
          title: "Biography",
          path: "/config/doctor-profile/biography",
          icon: <ProfileOutlined />,
          description: "Tell patients about yourself",
          completed: false
        }
      ]
    },
    {
      title: "Professional Details",
      description: "Your medical credentials and qualifications",
      icon: <SafetyCertificateOutlined />,
      color: "#52c41a",
      items: [
        {
          title: "RMP Authorization",
          path: "/config/doctor-profile/rmp-authorization",
          icon: <ReadOutlined />,
          description: "Medical registration details",
          completed: true
        },
        {
          title: "Qualification",
          path: "/config/doctor-profile/qualification",
          icon: <BookOutlined />,
          description: "Educational background",
          completed: true
        },
        {
          title: "Experience",
          path: "/config/doctor-profile/experience",
          icon: <ClockCircleOutlined />,
          description: "Work history and expertise",
          completed: false
        },
        {
          title: "Profile Documents",
          path: "/config/doctor-profile/profile-documents",
          icon: <FileTextOutlined />,
          description: "Upload certificates and IDs",
          completed: false
        }
      ]
    },
    {
      title: "Practice & Fees",
      description: "Your clinic information and pricing",
      icon: <HomeOutlined />,
      color: "#fa8c16",
      items: [
        {
          title: "Profession Fees",
          path: "/config/doctor-profile/profession-fees",
          icon: <DollarOutlined />,
          description: "Consultation charges",
          completed: true
        }
      ]
    },
    {
      title: "Additional Information",
      description: "Optional details to enhance your profile",
      icon: <SettingOutlined />,
      color: "#722ed1",
      items: [
        {
          title: "Membership",
          path: "/config/doctor-profile/membership",
          icon: <TeamOutlined />,
          description: "Professional associations",
          completed: false
        },
        {
          title: "Achievement",
          path: "/config/doctor-profile/achievement",
          icon: <AreaChartOutlined />,
          description: "Awards and recognitions",
          completed: false
        },
        {
          title: "Accomplishment",
          path: "/config/doctor-profile/accomplishment",
          icon: <TrophyOutlined />,
          description: "Career milestones",
          completed: false
        },
        {
          title: "OPD Timings",
          path: "/config/doctor-profile/pheripheral-opd",
          icon: <CalendarOutlined />,
          description: "Manage doctor visiting and OPD timings",
          completed: false
        }
      ]
    }
  ];

  return (
    <div style={{ padding: '16px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Section */}
      <Row justify="space-between" align="middle" style={{ marginBottom: '24px' }}>
        <Col>
          <Space direction="vertical" size="small">
            <Title level={2} style={{ margin: 0, color: '#262626' }}>
              Doctor Profile Setup
            </Title>
            <Text type="secondary" style={{ fontSize: '16px' }}>
              Complete your profile to help patients learn about you and your practice
            </Text>
          </Space>
        </Col>
        <Col>
          <Button 
            type="primary" 
            size="large"
            onClick={() => navigate("/dashboard")}
            icon={<SolutionOutlined />}
          >
            Go To Dashboard
          </Button>
        </Col>
      </Row>

      {/* Progress Overview Card */}
      <Card 
        style={{ 
          marginBottom: '24px',
          background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
          border: 'none',
          borderRadius: '12px'
        }}
      >
        <Row gutter={24} align="middle">
          <Col xs={24} md={8}>
            <Space direction="vertical" align="center" style={{ width: '100%' }}>
              <Progress
                type="dashboard"
                percent={profileCompletion.overall}
                gapDegree={30}
                size={120}
                strokeColor={{
                  '0%': '#108ee9',
                  '100%': '#87d068',
                }}
                format={percent => (
                  <div style={{ textAlign: 'center' }}>
                    <Title level={3} style={{ margin: 0, color: '#262626' }}>
                      {percent}%
                    </Title>
                    <Text type="secondary">Complete</Text>
                  </div>
                )}
              />
            </Space>
          </Col>
          <Col xs={24} md={16}>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <Title level={4} style={{ margin: 0 }}>
                Profile Completion Status
              </Title>
              <Text>
                Completing your profile helps patients find and trust you. The more information you provide, the better patients can understand your expertise.
              </Text>
              <Row gutter={16}>
                <Col span={12}>
                  <Space direction="vertical" size="small">
                    <Text>Basic Information</Text>
                    <Progress 
                      percent={profileCompletion.basic} 
                      size="small" 
                      strokeColor="#52c41a"
                      showInfo={false}
                    />
                  </Space>
                </Col>
                <Col span={12}>
                  <Space direction="vertical" size="small">
                    <Text>Professional Details</Text>
                    <Progress 
                      percent={profileCompletion.professional} 
                      size="small" 
                      strokeColor="#1890ff"
                      showInfo={false}
                    />
                  </Space>
                </Col>
                <Col span={12}>
                  <Space direction="vertical" size="small">
                    <Text>Practice & Fees</Text>
                    <Progress 
                      percent={profileCompletion.additional} 
                      size="small" 
                      strokeColor="#fa8c16"
                      showInfo={false}
                    />
                  </Space>
                </Col>
              </Row>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Guidance Text */}
      <Card style={{ marginBottom: '24px', backgroundColor: '#f0f8ff', border: '1px dashed #1890ff' }}>
        <Space direction="vertical" size="small">
          <Text strong style={{ color: '#1890ff' }}>
            💡 Helpful Tip:
          </Text>
          <Text>
            Complete your profile step by step. Start with the most important sections first - your basic information and professional credentials. 
            Patients trust doctors with complete and verified profiles.
          </Text>
        </Space>
      </Card>

      {/* Profile Sections */}
      <Row gutter={[24, 24]}>
        {profileCategories.map((category, index) => (
          <Col xs={24} lg={12} key={index}>
            <Card 
              title={
                <Space>
                  <div style={{ color: category.color, fontSize: '20px' }}>
                    {category.icon}
                  </div>
                  <Text strong>{category.title}</Text>
                </Space>
              }
              extra={<Text type="secondary">{category.items.filter(item => item.completed).length}/{category.items.length} completed</Text>}
              style={{ height: '100%', borderRadius: '12px' }}
              styles={{ header: { borderBottom: `2px solid ${category.color}20` } }}
            >
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                <Text type="secondary">{category.description}</Text>
                
                {category.items.map((item, itemIndex) => (
                  <Card 
                    key={itemIndex}
                    hoverable
                    onClick={() => item.component ? null : navigate(item.path)}
                    style={{ 
                      marginBottom: '12px', 
                      borderLeft: `4px solid ${item.completed ? '#52c41a' : '#d9d9d9'}`,
                      borderRadius: '8px'
                    }}
                    styles={{ body: { padding: '16px' } }}
                  >
                    <Row justify="space-between" align="middle">
                      <Col flex="auto">
                        <Space direction="vertical" size="small" style={{ width: '100%' }}>
                          <Space>
                            <Text strong>{item.title}</Text>
                            {item.completed && (
                              <Tag color="green" icon={<FileSyncOutlined />}>
                                Completed
                              </Tag>
                            )}
                          </Space>
                          <Text type="secondary" style={{ fontSize: '12px' }}>
                            {item.description}
                          </Text>
                        </Space>
                      </Col>
                      <Col>
                        <Button 
                          type={item.completed ? "default" : "primary"} 
                          size="small"
                          icon={item.completed ? <FileSyncOutlined /> : undefined}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (item.component) {
                              // If the item has a component, we could open it in a modal or navigate to a special route
                              navigate(item.path);
                            } else {
                              navigate(item.path);
                            }
                          }}
                        >
                          {item.completed ? "Update" : "Setup"}
                        </Button>
                      </Col>
                    </Row>
                  </Card>
                ))}
              </Space>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Quick Actions Footer */}
      <Card style={{ marginTop: '24px', textAlign: 'center' }}>
        
      </Card>
    </div>
  );
};

export default Profile;
