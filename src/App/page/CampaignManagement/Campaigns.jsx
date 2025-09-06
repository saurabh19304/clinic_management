import React, { useEffect, useState } from "react";
import { 
  Card, Spin, Alert, Row, Col, Tag, Select, Switch, Typography, 
  Space, Divider, Button, Input, Statistic, Progress, Modal, Tooltip,
  Dropdown, Menu, Avatar, Badge, Timeline, Empty
} from "antd";
import axios from "axios";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import {
  CalendarOutlined,
  SendOutlined,
  EyeOutlined,
  FilterOutlined,
  BulbOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  BarChartOutlined,
  SearchOutlined,
  SyncOutlined,
  RocketOutlined,
  TeamOutlined,
  ClockCircleOutlined
} from "@ant-design/icons";
import { motion, AnimatePresence } from "framer-motion";

// Extend dayjs with relativeTime plugin
dayjs.extend(relativeTime);

const { Option } = Select;
const { Title, Text, Paragraph } = Typography;
const { Search } = Input;

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [showActiveOnly, setShowActiveOnly] = useState(false);
  const [allCategories, setAllCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Stats state
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    scheduled: 0
  });

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = () => {
    setLoading(true);
    axios
      .get("apiV1/branch-message-campaign/")
      .then((response) => {
        const data = response.data.results;
        setCampaigns(data);
        extractUniqueCategories(data);
        calculateStats(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err);
        setLoading(false);
      });
  };

  const extractUniqueCategories = (campaigns) => {
    const uniqueCategories = new Set();
    campaigns.forEach((c) =>
      (c.categories || []).forEach((cat) => uniqueCategories.add(cat))
    );
    setAllCategories(Array.from(uniqueCategories));
  };

  const calculateStats = (campaigns) => {
    const total = campaigns.length;
    const active = campaigns.filter(c => c.is_active === true).length;
    const inactive = total - active;
    const scheduled = campaigns.filter(c => c.schedule_type !== "now").length;
    
    setStats({ total, active, inactive, scheduled });
  };

  useEffect(() => {
    const filtered = campaigns.filter((campaign) => {
      const matchesActive = !showActiveOnly || campaign.is_active === true;
      const matchesCategory =
        selectedCategories.length === 0 ||
        (campaign.categories || []).some((cat) =>
          selectedCategories.includes(cat)
        );
      const matchesSearch = 
        searchQuery === "" ||
        campaign.final_template?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        campaign.id?.toString().includes(searchQuery);
      
      return matchesActive && matchesCategory && matchesSearch;
    });
    setFilteredCampaigns(filtered);
  }, [campaigns, selectedCategories, showActiveOnly, searchQuery]);

  const handleViewDetails = (campaign) => {
    setSelectedCampaign(campaign);
    setDetailModalVisible(true);
  };

  const handleToggleStatus = (campaignId, currentStatus) => {
    // In a real implementation, you would make an API call here
    const updatedCampaigns = campaigns.map(campaign => 
      campaign.id === campaignId 
        ? { ...campaign, is_active: !currentStatus } 
        : campaign
    );
    
    setCampaigns(updatedCampaigns);
    calculateStats(updatedCampaigns);
  };

  const getStatusColor = (isActive) => {
    return isActive ? "green" : "red";
  };

  const getStatusIcon = (isActive) => {
    return isActive ? <PlayCircleOutlined /> : <PauseCircleOutlined />;
  };

  const menuItems = (campaign) => [
    {
      key: 'view',
      label: 'View Details',
      icon: <EyeOutlined />,
      onClick: () => handleViewDetails(campaign)
    },
    {
      key: 'edit',
      label: 'Edit Campaign',
      icon: <EditOutlined />,
      onClick: () => console.log('Edit', campaign.id)
    },
    {
      key: 'toggle',
      label: campaign.is_active ? 'Pause Campaign' : 'Activate Campaign',
      icon: campaign.is_active ? <PauseCircleOutlined /> : <PlayCircleOutlined />,
      onClick: () => handleToggleStatus(campaign.id, campaign.is_active)
    },
    {
      type: 'divider',
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: <DeleteOutlined />,
      danger: true,
      onClick: () => console.log('Delete', campaign.id)
    }
  ];

  if (loading) {
    return (
      <div style={{ 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        minHeight: "60vh",
        flexDirection: "column",
        gap: 16
      }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <SyncOutlined style={{ fontSize: 32, color: "#1890ff" }} />
        </motion.div>
        <Text>Loading campaigns...</Text>
      </div>
    );
  }

  if (error) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ padding: "24px" }}
      >
        <Alert 
          message="Error fetching campaigns" 
          description="Please check your connection and try again." 
          type="error" 
          showIcon 
          closable
          action={
            <Button size="small" type="primary" onClick={fetchCampaigns}>
              Retry
            </Button>
          }
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      style={{ padding: "24px", maxWidth: "1600px", margin: "0 auto" }}
    >
      <div style={{ marginBottom: "24px" }}>
        <Space direction="vertical" size="small" style={{ width: "100%" }}>
          <Title level={2} style={{ margin: 0 }}>
            Message Campaigns
          </Title>
          <Text type="secondary">
            Manage and monitor your message campaigns with advanced analytics
          </Text>
        </Space>
      </div>

      {/* Stats Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={12} sm={6}>
            <Card size="small" bordered={false} className="stats-card">
              <Statistic
                title="Total Campaigns"
                value={stats.total}
                prefix={<RocketOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card size="small" bordered={false} className="stats-card">
              <Statistic
                title="Active"
                value={stats.active}
                prefix={<PlayCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card size="small" bordered={false} className="stats-card">
              <Statistic
                title="Inactive"
                value={stats.inactive}
                prefix={<PauseCircleOutlined />}
                valueStyle={{ color: '#ff4d4f' }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={6}>
            <Card size="small" bordered={false} className="stats-card">
              <Statistic
                title="Scheduled"
                value={stats.scheduled}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
        </Row>
      </motion.div>

      {/* Filters Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card 
          className="filters-card"
          style={{ marginBottom: "24px", borderRadius: "12px", background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)" }}
        >
          <div style={{ display: "flex", alignItems: "center", marginBottom: "16px" }}>
            <FilterOutlined style={{ marginRight: "8px", color: "#1890ff", fontSize: "18px" }} />
            <Title level={5} style={{ margin: 0 }}>Filter Campaigns</Title>
          </div>
          
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} md={8}>
              <Search
                placeholder="Search campaigns..."
                allowClear
                enterButton={<SearchOutlined />}
                size="large"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onSearch={setSearchQuery}
              />
            </Col>
            
            <Col xs={24} md={8}>
              <Space direction="vertical" size="small" style={{ width: "100%" }}>
                <Text strong>Categories</Text>
                <Select
                  mode="multiple"
                  allowClear
                  style={{ width: "100%" }}
                  placeholder="Select categories"
                  value={selectedCategories}
                  onChange={(value) => setSelectedCategories(value)}
                  suffixIcon={null}
                  size="large"
                >
                  {allCategories.map((cat) => (
                    <Option key={cat} value={cat}>
                      {cat}
                    </Option>
                  ))}
                </Select>
              </Space>
            </Col>

            <Col xs={24} md={8}>
              <Space direction="vertical" size="small">
                <Text strong>Status</Text>
                <Space>
                  <Switch
                    checked={showActiveOnly}
                    onChange={(checked) => setShowActiveOnly(checked)}
                    checkedChildren="Active"
                    unCheckedChildren="All"
                  />
                  <Badge 
                    count={filteredCampaigns.length} 
                    showZero 
                    overflowCount={999}
                    style={{ backgroundColor: '#1890ff' }}
                  />
                  <Button 
                    icon={<SyncOutlined />} 
                    onClick={() => {
                      setSelectedCategories([]);
                      setShowActiveOnly(false);
                      setSearchQuery("");
                    }}
                    size="small"
                  >
                    Reset
                  </Button>
                </Space>
              </Space>
            </Col>
          </Row>
        </Card>
      </motion.div>

      {/* Campaigns Grid */}
      <AnimatePresence mode="wait">
        {filteredCampaigns.length === 0 ? (
          <motion.div
            key="empty-state"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <Card style={{ textAlign: "center", borderRadius: "12px", padding: "40px 20px" }}>
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <BulbOutlined style={{ fontSize: "64px", color: "#ffd666", marginBottom: "16px" }} />
              </motion.div>
              <Title level={4} style={{ color: "#bfbfbf", marginBottom: "8px" }}>
                No campaigns found
              </Title>
              <Text type="secondary" style={{ display: "block", marginBottom: "24px" }}>
                Try adjusting your filters or create a new campaign
              </Text>
              <Button type="primary" icon={<RocketOutlined />}>
                Create New Campaign
              </Button>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="campaigns-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Row gutter={[16, 16]}>
              <AnimatePresence>
                {filteredCampaigns.map((campaign, index) => (
                  <Col key={campaign.id} xs={24} sm={12} lg={8} xl={6}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ y: -5 }}
                    >
                      <Card
                        className="campaign-card"
                        style={{
                          borderRadius: "12px",
                          height: "100%",
                          overflow: "hidden",
                          position: "relative"
                        }}
                        bodyStyle={{ padding: "16px" }}
                        cover={
                          <div style={{ 
                            height: "4px", 
                            background: campaign.is_active ? 
                              "linear-gradient(90deg, #52c41a 0%, #73d13d 100%)" : 
                              "linear-gradient(90deg, #ff4d4f 0%, #ff7875 100%)" 
                          }} />
                        }
                        extra={
                          <Dropdown 
                            menu={{ items: menuItems(campaign) }} 
                            placement="bottomRight"
                            trigger={['click']}
                          >
                            <Button 
                              type="text" 
                              icon={<MoreOutlined />} 
                              size="small"
                            />
                          </Dropdown>
                        }
                        title={
                          <Space>
                            <Text strong style={{ fontSize: "16px" }}>
                              #{campaign.id}
                            </Text>
                            <Badge 
                              status={campaign.is_active ? "success" : "default"} 
                              text={campaign.is_active ? "Active" : "Inactive"}
                            />
                          </Space>
                        }
                        actions={[
                          <Tooltip title="View Details" key="view">
                            <EyeOutlined onClick={() => handleViewDetails(campaign)} />
                          </Tooltip>,
                          <Tooltip title={campaign.is_active ? "Pause" : "Activate"} key="status">
                            {campaign.is_active ? 
                              <PauseCircleOutlined onClick={() => handleToggleStatus(campaign.id, campaign.is_active)} /> : 
                              <PlayCircleOutlined onClick={() => handleToggleStatus(campaign.id, campaign.is_active)} />
                            }
                          </Tooltip>,
                          <Tooltip title="Analytics" key="analytics">
                            <BarChartOutlined />
                          </Tooltip>
                        ]}
                      >
                        <div style={{ marginBottom: "16px", cursor: "pointer" }} onClick={() => handleViewDetails(campaign)}>
                          <div
                            style={{
                              background: "#f9f9f9",
                              padding: "12px",
                              borderRadius: "8px",
                              border: "1px solid #f0f0f0",
                              fontSize: "14px",
                              lineHeight: "1.5",
                              minHeight: "120px",
                              maxHeight: "160px",
                              overflowY: "auto",
                            }}
                          >
                            {campaign.final_template}
                          </div>
                        </div>
                        
                        <Space direction="vertical" style={{ width: "100%" }} size="small">
                          <div style={{ display: "flex", alignItems: "center" }}>
                            <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                            <Text type="secondary" style={{ fontSize: "13px" }}>
                              {campaign.schedule_type === "now"
                                ? "Send immediately"
                                : `Scheduled: ${dayjs(campaign?.scheduled_date).format("MMM D, YYYY")}`}
                            </Text>
                          </div>
                          
                          <div style={{ display: "flex", alignItems: "center" }}>
                            <SendOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                            <Text type="secondary" style={{ fontSize: "13px" }}>
                              Sent: {campaign.last_sent_count || 0}
                            </Text>
                          </div>
                          
                          {campaign.last_visit && (
                            <div style={{ display: "flex", alignItems: "center" }}>
                              <EyeOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                              <Text type="secondary" style={{ fontSize: "13px" }}>
                                Last visit: {dayjs(campaign.last_visit).format("MMM D, YYYY")}
                              </Text>
                            </div>
                          )}
                          
                          {campaign?.categories?.length > 0 && (
                            <div style={{ marginTop: "12px" }}>
                              <Divider style={{ margin: "8px 0" }} />
                              <Text type="secondary" style={{ fontSize: "12px", display: "block", marginBottom: "6px" }}>
                                Categories:
                              </Text>
                              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                                {campaign.categories.map((tag, i) => (
                                  <Tag 
                                    key={i} 
                                    color="blue" 
                                    style={{ 
                                      margin: 0, 
                                      fontSize: "11px",
                                      borderRadius: "12px",
                                      padding: "0 8px"
                                    }}
                                  >
                                    {tag}
                                  </Tag>
                                ))}
                              </div>
                            </div>
                          )}
                        </Space>
                      </Card>
                    </motion.div>
                  </Col>
                ))}
              </AnimatePresence>
            </Row>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Campaign Detail Modal */}
      <Modal
        title="Campaign Details"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            Close
          </Button>,
          <Button 
            key="edit" 
            type="primary" 
            icon={<EditOutlined />}
          >
            Edit Campaign
          </Button>
        ]}
        width={700}
        style={{ top: 20 }}
      >
        {selectedCampaign && (
          <div>
            <Space direction="vertical" style={{ width: "100%" }} size="middle">
              <Card size="small">
                <Statistic
                  title="Status"
                  value={selectedCampaign.is_active ? "Active" : "Inactive"}
                  prefix={getStatusIcon(selectedCampaign.is_active)}
                  valueStyle={{ color: getStatusColor(selectedCampaign.is_active) }}
                />
              </Card>
              
              <div>
                <Title level={5}>Message Content</Title>
                <div style={{ 
                  padding: "16px", 
                  background: "#f9f9f9", 
                  borderRadius: "8px",
                  border: "1px solid #f0f0f0"
                }}>
                  {selectedCampaign.final_template}
                </div>
              </div>
              
              <Row gutter={16}>
                <Col span={12}>
                  <Statistic
                    title="Total Sent"
                    value={selectedCampaign.last_sent_count || 0}
                    prefix={<SendOutlined />}
                  />
                </Col>
                <Col span={12}>
                  <Statistic
                    title="Schedule Type"
                    value={selectedCampaign.schedule_type === "now" ? "Immediate" : "Scheduled"}
                    prefix={<CalendarOutlined />}
                  />
                </Col>
              </Row>
              
              {selectedCampaign.schedule_type !== "now" && selectedCampaign.scheduled_date && (
                <div>
                  <Text strong>Scheduled Date: </Text>
                  <Text>{dayjs(selectedCampaign.scheduled_date).format("MMMM D, YYYY h:mm A")}</Text>
                </div>
              )}
              
              {selectedCampaign.last_visit && (
                <div>
                  <Text strong>Last Visit: </Text>
                  <Text>{dayjs(selectedCampaign.last_visit).format("MMMM D, YYYY")}</Text>
                </div>
              )}
              
              {selectedCampaign.categories && selectedCampaign.categories.length > 0 && (
                <div>
                  <Text strong>Categories: </Text>
                  <Space size={[0, 8]} wrap>
                    {selectedCampaign.categories.map((cat, index) => (
                      <Tag key={index} color="blue">{cat}</Tag>
                    ))}
                  </Space>
                </div>
              )}
            </Space>
          </div>
        )}
      </Modal>

      <style jsx>{`
        .stats-card {
          border-radius: 12px;
          box-shadow: 0 1px 2px rgba(0,0,0,0.03), 0 1px 6px rgba(0,0,0,0.02), 0 2px 4px rgba(0,0,0,0.02);
          transition: all 0.3s ease;
          background: white;
        }
        
        .stats-card:hover {
          box-shadow: 0 6px 16px rgba(0,0,0,0.08);
          transform: translateY(-2px);
        }
        
        .filters-card {
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }
        
        .campaign-card {
          box-shadow: 0 1px 2px rgba(0,0,0,0.03), 0 1px 6px rgba(0,0,0,0.02), 0 2px 4px rgba(0,0,0,0.02);
          transition: all 0.3s ease;
        }
        
        .campaign-card:hover {
          box-shadow: 0 6px 16px rgba(0,0,0,0.08);
        }
        
        .blinking-indicator {
          display: inline-block;
          width: 8px;
          height: 8px;
          background-color: #52c41a;
          border-radius: 50%;
          margin-right: 4px;
          animation: blink 1.5s infinite;
        }
        
        .blinking-indicator-wrapper {
          display: flex;
          align-items: center;
        }
        
        @keyframes blink {
          0% { opacity: 1; }
          50% { opacity: 0.3; }
          100% { opacity: 1; }
        }
      `}</style>
    </motion.div>
  );
};

export default Campaigns;