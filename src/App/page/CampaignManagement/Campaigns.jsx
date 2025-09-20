import React, { useEffect, useState } from "react";
import { 
  Card, Spin, Alert, Row, Col, Tag, Select, Switch, Typography, 
  Space, Divider, Button, Input, Statistic, Progress, Modal, Tooltip,
  Dropdown, Menu, Avatar, Badge, Timeline, Empty, Form, DatePicker, 
  message, TimePicker, Segmented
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
  ClockCircleOutlined,
  PlusOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  FireOutlined,
  TrophyOutlined,
  ThunderboltOutlined,
  StarOutlined,
  UserOutlined,
  MessageOutlined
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
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // grid or list

  const [selectedCategories, setSelectedCategories] = useState([]);
  const [showActiveOnly, setShowActiveOnly] = useState(true);
  const [allCategories, setAllCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [createForm] = Form.useForm();

  // Stats state
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    scheduled: 0
  });

  useEffect(() => {
    fetchCampaigns();
    fetchTemplates();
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

  const fetchTemplates = () => {
    setTemplatesLoading(true);
    axios
      .get("/apiV1/message-template/")
      .then((response) => {
        setTemplates(response.data.results);
        setTemplatesLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching templates:", err);
        setTemplatesLoading(false);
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
    const updatedCampaigns = campaigns.map(campaign => 
      campaign.id === campaignId 
        ? { ...campaign, is_active: !currentStatus } 
        : campaign
    );
    
    setCampaigns(updatedCampaigns);
    calculateStats(updatedCampaigns);
  };

  const handleCreateCampaign = async (values) => {
    try {
      const selectedTemplate = templates.find(t => t.id === values.template);
      
      if (!selectedTemplate) {
        message.error("Selected template not found");
        return;
      }
      
      let scheduledDate = null;
      if (values.schedule_type === "scheduled" && values.scheduled_date) {
        scheduledDate = values.scheduled_date.format('YYYY-MM-DDTHH:mm:ss');
      }
      
      const campaignData = {
        message_template: values.template,
        template_name: selectedTemplate.template_name,
        final_template: selectedTemplate.template || selectedTemplate.final_template,
        schedule_type: values.schedule_type,
        scheduled_date: scheduledDate,
        categories: values.categories || [],
        is_active: true,
        status: true
      };
      
      if (values.schedule_type !== "scheduled") {
        delete campaignData.scheduled_date;
      }
      
      const response = await axios.post("apiV1/branch-message-campaign/", campaignData);
      
      setCampaigns(prev => [response.data, ...prev]);
      calculateStats([...campaigns, response.data]);
      
      message.success("Campaign created successfully!");
      setCreateModalVisible(false);
      createForm.resetFields();
    } catch (error) {
      console.error("Error creating campaign:", error);
      
      if (error.response) {
        console.error("Error response data:", error.response.data);
        const errorMessage = error.response.data.detail || 
                           error.response.data.message || 
                           JSON.stringify(error.response.data);
        message.error(`Failed to create campaign: ${errorMessage}`);
      } else if (error.request) {
        message.error("Network error. Please check your connection.");
      } else {
        message.error("An unexpected error occurred. Please try again.");
      }
    }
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

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 12
      }
    }
  };

  const statCardVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15
      }
    },
    hover: {
      scale: 1.05,
      boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
      transition: { duration: 0.3 }
    }
  };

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
          <SyncOutlined style={{ fontSize: 48, color: "#1890ff" }} />
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <Text style={{ fontSize: 18 }}>Loading campaigns...</Text>
        </motion.div>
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
      {/* Header Section */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        style={{ marginBottom: "32px" }}
      >
        <div style={{ 
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          borderRadius: "16px",
          padding: "32px",
          color: "white",
          boxShadow: "0 10px 25px rgba(102, 126, 234, 0.3)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ maxWidth: "70%" }}>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Title level={1} style={{ color: "white", margin: 0, fontSize: "32px" }}>
                  Campaign Manager
                </Title>
                <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: "16px", display: "block", marginTop: "8px" }}>
                  Create, manage, and monitor your message campaigns with advanced analytics
                </Text>
              </motion.div>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, type: "spring" }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                size="large"
                onClick={() => setCreateModalVisible(true)}
                style={{
                  background: "white",
                  color: "#667eea",
                  border: "none",
                  borderRadius: "12px",
                  fontWeight: "600",
                  height: "48px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
                }}
              >
                Create Campaign
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Stats Overview */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={{ marginBottom: "32px" }}
      >
        <Row gutter={[16, 16]}>
          <Col xs={12} sm={6}>
            <motion.div variants={statCardVariants} whileHover="hover">
              <Card 
                size="small" 
                bordered={false} 
                className="stats-card"
                style={{
                  borderRadius: "16px",
                  background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
                  overflow: "hidden",
                  position: "relative"
                }}
              >
                <div style={{ position: "absolute", top: "10px", right: "10px", opacity: 0.2 }}>
                  <RocketOutlined style={{ fontSize: "32px" }} />
                </div>
                <Statistic
                  title="Total Campaigns"
                  value={stats.total}
                  prefix={<RocketOutlined style={{ color: "#1890ff" }} />}
                  valueStyle={{ color: "#1890ff", fontSize: "24px", fontWeight: "bold" }}
                />
              </Card>
            </motion.div>
          </Col>
          <Col xs={12} sm={6}>
            <motion.div variants={statCardVariants} whileHover="hover">
              <Card 
                size="small" 
                bordered={false} 
                className="stats-card"
                style={{
                  borderRadius: "16px",
                  background: "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)",
                  overflow: "hidden",
                  position: "relative"
                }}
              >
                <div style={{ position: "absolute", top: "10px", right: "10px", opacity: 0.2 }}>
                  <PlayCircleOutlined style={{ fontSize: "32px" }} />
                </div>
                <Statistic
                  title="Active"
                  value={stats.active}
                  prefix={<PlayCircleOutlined style={{ color: "#52c41a" }} />}
                  valueStyle={{ color: "#52c41a", fontSize: "24px", fontWeight: "bold" }}
                />
              </Card>
            </motion.div>
          </Col>
          <Col xs={12} sm={6}>
            <motion.div variants={statCardVariants} whileHover="hover">
              <Card 
                size="small" 
                bordered={false} 
                className="stats-card"
                style={{
                  borderRadius: "16px",
                  background: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
                  overflow: "hidden",
                  position: "relative"
                }}
              >
                <div style={{ position: "absolute", top: "10px", right: "10px", opacity: 0.2 }}>
                  <PauseCircleOutlined style={{ fontSize: "32px" }} />
                </div>
                <Statistic
                  title="Inactive"
                  value={stats.inactive}
                  prefix={<PauseCircleOutlined style={{ color: "#ff4d4f" }} />}
                  valueStyle={{ color: "#ff4d4f", fontSize: "24px", fontWeight: "bold" }}
                />
              </Card>
            </motion.div>
          </Col>
          <Col xs={12} sm={6}>
            <motion.div variants={statCardVariants} whileHover="hover">
              <Card 
                size="small" 
                bordered={false} 
                className="stats-card"
                style={{
                  borderRadius: "16px",
                  background: "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)",
                  overflow: "hidden",
                  position: "relative"
                }}
              >
                <div style={{ position: "absolute", top: "10px", right: "10px", opacity: 0.2 }}>
                  <ClockCircleOutlined style={{ fontSize: "32px" }} />
                </div>
                <Statistic
                  title="Scheduled"
                  value={stats.scheduled}
                  prefix={<ClockCircleOutlined style={{ color: "#faad14" }} />}
                  valueStyle={{ color: "#faad14", fontSize: "24px", fontWeight: "bold" }}
                />
              </Card>
            </motion.div>
          </Col>
        </Row>
      </motion.div>

      {/* Filters Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={{ marginBottom: "32px" }}
      >
        <Card 
          className="filters-card"
          style={{ 
            borderRadius: "16px", 
            background: "white",
            boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
            border: "none"
          }}
          bodyStyle={{ padding: "24px" }}
        >
          <div style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}>
            <FilterOutlined style={{ marginRight: "12px", color: "#1890ff", fontSize: "20px" }} />
            <Title level={4} style={{ margin: 0 }}>Filter Campaigns</Title>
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
                style={{ borderRadius: "12px" }}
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
                    style={{ marginRight: "8px" }}
                  />
                  <Badge 
                    count={filteredCampaigns.length} 
                    showZero 
                    overflowCount={999}
                    style={{ backgroundColor: '#1890ff', marginRight: "8px" }}
                  />
                  <Button 
                    icon={<SyncOutlined />} 
                    onClick={() => {
                      setSelectedCategories([]);
                      setShowActiveOnly(true);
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

      {/* View Mode Toggle */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}
      >
        <Title level={3} style={{ margin: 0, color: "#1a202c" }}>
          Active Campaigns
        </Title>
        <Segmented
          options={[
            { label: 'Grid View', value: 'grid', icon: <ThunderboltOutlined /> },
            { label: 'List View', value: 'list', icon: <MessageOutlined /> }
          ]}
          value={viewMode}
          onChange={setViewMode}
        />
      </motion.div>

      {/* Campaigns Grid/List */}
      <AnimatePresence mode="wait">
        {filteredCampaigns.length === 0 ? (
          <motion.div
            key="empty-state"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
          >
            <Card 
              style={{ 
                textAlign: "center", 
                borderRadius: "16px", 
                padding: "60px 20px",
                background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
                border: "none",
                boxShadow: "0 4px 20px rgba(0,0,0,0.05)"
              }}
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <BulbOutlined style={{ fontSize: "80px", color: "#ffd666", marginBottom: "24px" }} />
              </motion.div>
              <Title level={3} style={{ color: "#718096", marginBottom: "16px" }}>
                No active campaigns found
              </Title>
              <Text type="secondary" style={{ display: "block", marginBottom: "32px", fontSize: "16px" }}>
                Try adjusting your filters or create a new campaign
              </Text>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button 
                  type="primary" 
                  icon={<PlusOutlined />} 
                  onClick={() => setCreateModalVisible(true)}
                  size="large"
                  style={{
                    borderRadius: "12px",
                    height: "48px",
                    fontWeight: "600"
                  }}
                >
                  Create New Campaign
                </Button>
              </motion.div>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="campaigns-container"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {viewMode === 'grid' ? (
              <Row gutter={[24, 24]}>
                <AnimatePresence>
                  {filteredCampaigns.map((campaign, index) => (
                    <Col key={campaign.id} xs={24} sm={12} lg={8} xl={6}>
                      <motion.div
                        variants={itemVariants}
                        layout
                        whileHover={{ y: -10 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                      >
                        <Card
                          className="campaign-card"
                          style={{
                            borderRadius: "16px",
                            height: "100%",
                            overflow: "hidden",
                            position: "relative",
                            boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                            border: "none",
                            background: "white"
                          }}
                          bodyStyle={{ padding: "20px" }}
                          cover={
                            <div style={{ 
                              height: "6px", 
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
                                style={{ color: "#8c8c8c" }}
                              />
                            </Dropdown>
                          }
                          title={
                            <Space>
                              <Text strong style={{ fontSize: "18px", color: "#1a202c" }}>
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
                              <Button 
                                type="text" 
                                icon={<EyeOutlined />} 
                                onClick={() => handleViewDetails(campaign)}
                                style={{ color: "#1890ff" }}
                              />
                            </Tooltip>,
                            <Tooltip title={campaign.is_active ? "Pause" : "Activate"} key="status">
                              <Button 
                                type="text" 
                                icon={campaign.is_active ? <PauseCircleOutlined /> : <PlayCircleOutlined />} 
                                onClick={() => handleToggleStatus(campaign.id, campaign.is_active)}
                                style={{ color: campaign.is_active ? "#faad14" : "#52c41a" }}
                              />
                            </Tooltip>,
                            <Tooltip title="Analytics" key="analytics">
                              <Button 
                                type="text" 
                                icon={<BarChartOutlined />} 
                                style={{ color: "#722ed1" }}
                              />
                            </Tooltip>
                          ]}
                        >
                          <div style={{ marginBottom: "20px", cursor: "pointer" }} onClick={() => handleViewDetails(campaign)}>
                            <div
                              style={{
                                background: "#f9f9f9",
                                padding: "16px",
                                borderRadius: "12px",
                                border: "1px solid #f0f0f0",
                                fontSize: "14px",
                                lineHeight: "1.5",
                                minHeight: "120px",
                                maxHeight: "160px",
                                overflowY: "auto",
                                transition: "all 0.3s ease"
                              }}
                            >
                              {campaign.final_template}
                            </div>
                          </div>
                          
                          <Space direction="vertical" style={{ width: "100%" }} size="small">
                            <div style={{ display: "flex", alignItems: "center" }}>
                              <CalendarOutlined style={{ marginRight: "10px", color: "#8c8c8c" }} />
                              <Text type="secondary" style={{ fontSize: "14px" }}>
                                {campaign.schedule_type === "now"
                                  ? "Send immediately"
                                  : `Scheduled: ${dayjs(campaign?.scheduled_date).format("MMM D, YYYY")}`}
                              </Text>
                            </div>
                            
                            <div style={{ display: "flex", alignItems: "center" }}>
                              <SendOutlined style={{ marginRight: "10px", color: "#8c8c8c" }} />
                              <Text type="secondary" style={{ fontSize: "14px" }}>
                                Sent: {campaign.last_sent_count || 0}
                              </Text>
                            </div>
                            
                            {campaign.last_visit && (
                              <div style={{ display: "flex", alignItems: "center" }}>
                                <EyeOutlined style={{ marginRight: "10px", color: "#8c8c8c" }} />
                                <Text type="secondary" style={{ fontSize: "14px" }}>
                                  Last visit: {dayjs(campaign.last_visit).format("MMM D, YYYY")}
                                </Text>
                              </div>
                            )}
                            
                            {campaign?.categories?.length > 0 && (
                              <div style={{ marginTop: "16px" }}>
                                <Divider style={{ margin: "12px 0" }} />
                                <Text type="secondary" style={{ fontSize: "12px", display: "block", marginBottom: "8px" }}>
                                  Categories:
                                </Text>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                                  {campaign.categories.map((tag, i) => (
                                    <Tag 
                                      key={i} 
                                      color="blue" 
                                      style={{ 
                                        margin: 0, 
                                        fontSize: "12px",
                                        borderRadius: "12px",
                                        padding: "2px 10px"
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
            ) : (
              // List View
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                <AnimatePresence>
                  {filteredCampaigns.map((campaign, index) => (
                    <motion.div
                      key={campaign.id}
                      variants={itemVariants}
                      layout
                      exit={{ opacity: 0, height: 0 }}
                      style={{ marginBottom: "16px" }}
                    >
                      <Card
                        style={{
                          borderRadius: "12px",
                          overflow: "hidden",
                          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                          border: "none",
                          background: "white"
                        }}
                        bodyStyle={{ padding: "20px" }}
                      >
                        <Row gutter={16} align="middle">
                          <Col xs={24} sm={6} md={4}>
                            <div style={{ 
                              width: "60px", 
                              height: "60px", 
                              borderRadius: "50%",
                              background: campaign.is_active ? 
                                "linear-gradient(135deg, #52c41a 0%, #73d13d 100%)" : 
                                "linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              margin: "0 auto"
                            }}>
                              <Text style={{ color: "white", fontSize: "20px", fontWeight: "bold" }}>
                                #{campaign.id}
                              </Text>
                            </div>
                          </Col>
                          <Col xs={24} sm={18} md={12}>
                            <Title level={4} style={{ margin: 0, color: "#1a202c" }}>
                              {campaign.template_name || "Campaign"}
                            </Title>
                            <Text type="secondary" style={{ display: "block", marginTop: "4px" }}>
                              {campaign.schedule_type === "now"
                                ? "Send immediately"
                                : `Scheduled: ${dayjs(campaign?.scheduled_date).format("MMM D, YYYY")}`}
                            </Text>
                            <div style={{ marginTop: "8px" }}>
                              {campaign.categories?.map((tag, i) => (
                                <Tag 
                                  key={i} 
                                  color="blue" 
                                  style={{ 
                                    marginRight: "6px",
                                    fontSize: "12px",
                                    borderRadius: "12px",
                                    padding: "2px 10px"
                                  }}
                                >
                                  {tag}
                                </Tag>
                              ))}
                            </div>
                          </Col>
                          <Col xs={24} sm={24} md={8}>
                            <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "12px" }}>
                              <Badge 
                                status={campaign.is_active ? "success" : "default"} 
                                text={campaign.is_active ? "Active" : "Inactive"}
                              />
                              <Space>
                                <Tooltip title="View Details">
                                  <Button 
                                    type="primary" 
                                    shape="circle" 
                                    icon={<EyeOutlined />} 
                                    onClick={() => handleViewDetails(campaign)}
                                  />
                                </Tooltip>
                                <Tooltip title={campaign.is_active ? "Pause" : "Activate"}>
                                  <Button 
                                    shape="circle" 
                                    icon={campaign.is_active ? <PauseCircleOutlined /> : <PlayCircleOutlined />} 
                                    onClick={() => handleToggleStatus(campaign.id, campaign.is_active)}
                                  />
                                </Tooltip>
                                <Dropdown 
                                  menu={{ items: menuItems(campaign) }} 
                                  placement="bottomRight"
                                  trigger={['click']}
                                >
                                  <Button shape="circle" icon={<MoreOutlined />} />
                                </Dropdown>
                              </Space>
                            </div>
                          </Col>
                        </Row>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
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
        width={800}
        style={{ top: 20 }}
        bodyStyle={{ padding: "24px" }}
      >
        {selectedCampaign && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Row gutter={[24, 24]}>
              <Col span={12}>
                <Card 
                  size="small" 
                  bordered={false} 
                  style={{ 
                    borderRadius: "12px", 
                    background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
                    height: "100%"
                  }}
                >
                  <Statistic
                    title="Status"
                    value={selectedCampaign.is_active ? "Active" : "Inactive"}
                    prefix={getStatusIcon(selectedCampaign.is_active)}
                    valueStyle={{ color: getStatusColor(selectedCampaign.is_active), fontSize: "24px" }}
                  />
                </Card>
              </Col>
              <Col span={12}>
                <Card 
                  size="small" 
                  bordered={false} 
                  style={{ 
                    borderRadius: "12px", 
                    background: "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)",
                    height: "100%"
                  }}
                >
                  <Statistic
                    title="Total Sent"
                    value={selectedCampaign.last_sent_count || 0}
                    prefix={<SendOutlined />}
                    valueStyle={{ color: "#1890ff", fontSize: "24px" }}
                  />
                </Card>
              </Col>
            </Row>
            
            <div style={{ marginTop: "24px" }}>
              <Title level={4}>Message Content</Title>
              <div style={{ 
                padding: "20px", 
                background: "#f9f9f9", 
                borderRadius: "12px",
                border: "1px solid #f0f0f0",
                fontSize: "14px",
                lineHeight: "1.6"
              }}>
                {selectedCampaign.final_template}
              </div>
            </div>
            
            <Row gutter={16} style={{ marginTop: "24px" }}>
              <Col span={12}>
                <Card size="small" bordered={false}>
                  <Statistic
                    title="Schedule Type"
                    value={selectedCampaign.schedule_type === "now" ? "Immediate" : "Scheduled"}
                    prefix={<CalendarOutlined />}
                  />
                </Card>
              </Col>
              <Col span={12}>
                <Card size="small" bordered={false}>
                  <Statistic
                    title="Campaign ID"
                    value={selectedCampaign.id}
                    prefix={<TrophyOutlined />}
                  />
                </Card>
              </Col>
            </Row>
            
            {selectedCampaign.schedule_type !== "now" && selectedCampaign.scheduled_date && (
              <div style={{ marginTop: "16px" }}>
                <Text strong style={{ fontSize: "16px" }}>Scheduled Date: </Text>
                <Text style={{ fontSize: "16px" }}>
                  {dayjs(selectedCampaign.scheduled_date).format("MMMM D, YYYY h:mm A")}
                </Text>
              </div>
            )}
            
            {selectedCampaign.last_visit && (
              <div style={{ marginTop: "16px" }}>
                <Text strong style={{ fontSize: "16px" }}>Last Visit: </Text>
                <Text style={{ fontSize: "16px" }}>
                  {dayjs(selectedCampaign.last_visit).format("MMMM D, YYYY")}
                </Text>
              </div>
            )}
            
            {selectedCampaign.categories && selectedCampaign.categories.length > 0 && (
              <div style={{ marginTop: "24px" }}>
                <Text strong style={{ fontSize: "16px", display: "block", marginBottom: "12px" }}>
                  Categories:
                </Text>
                <Space size={[0, 8]} wrap>
                  {selectedCampaign.categories.map((cat, index) => (
                    <Tag key={index} color="blue" style={{ fontSize: "14px", padding: "4px 12px" }}>
                      {cat}
                    </Tag>
                  ))}
                </Space>
              </div>
            )}
          </motion.div>
        )}
      </Modal>

      {/* Create Campaign Modal */}
      <Modal
        title="Create New Campaign"
        open={createModalVisible}
        onCancel={() => {
          setCreateModalVisible(false);
          createForm.resetFields();
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setCreateModalVisible(false);
            createForm.resetFields();
          }}>
            Cancel
          </Button>,
          <Button 
            key="submit" 
            type="primary" 
            onClick={() => createForm.submit()}
            loading={templatesLoading}
            size="large"
            style={{ borderRadius: "8px" }}
          >
            Create Campaign
          </Button>
        ]}
        width={700}
        style={{ top: 20 }}
        bodyStyle={{ padding: "24px" }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Form
            form={createForm}
            layout="vertical"
            onFinish={handleCreateCampaign}
          >
            <Form.Item
              name="template"
              label="Message Template"
              rules={[{ required: true, message: 'Please select a message template!' }]}
            >
              <Select
                placeholder="Select a message template"
                loading={templatesLoading}
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                }
                size="large"
                style={{ borderRadius: "8px" }}
              >
                {templates.map(template => (
                  <Option key={template.id} value={template.id}>
                    {template.template_name}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="schedule_type"
              label="Schedule Type"
              initialValue="now"
              rules={[{ required: true, message: 'Please select a schedule type!' }]}
            >
              <Select placeholder="Select schedule type" size="large" style={{ borderRadius: "8px" }}>
                <Option value="now">Send Immediately</Option>
                <Option value="scheduled">Schedule for Later</Option>
              </Select>
            </Form.Item>

            <Form.Item
              noStyle
              shouldUpdate={(prevValues, currentValues) => prevValues.schedule_type !== currentValues.schedule_type}
            >
              {({ getFieldValue }) => 
                getFieldValue('schedule_type') === 'scheduled' ? (
                  <Form.Item
                    name="scheduled_date"
                    label="Schedule Date & Time"
                    rules={[{ required: true, message: 'Please select a date and time!' }]}
                  >
                    <DatePicker 
                      showTime 
                      format="YYYY-MM-DD HH:mm:ss"
                      style={{ width: '100%', borderRadius: "8px" }}
                      size="large"
                      disabledDate={(current) => current && current < dayjs().endOf('day')}
                    />
                  </Form.Item>
                ) : null
              }
            </Form.Item>

            <Form.Item
              name="categories"
              label="Categories"
            >
              <Select
                mode="tags"
                placeholder="Add categories (optional)"
                style={{ width: '100%', borderRadius: "8px" }}
                size="large"
              />
            </Form.Item>
          </Form>
        </motion.div>
      </Modal>

      <style jsx global>{`
        .stats-card {
          transition: all 0.3s ease;
          border: none;
        }
        
        .stats-card:hover {
          transform: translateY(-5px);
        }
        
        .campaign-card {
          transition: all 0.3s ease;
        }
        
        .campaign-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        
        .ant-card-body {
          padding: 20px;
        }
        
        .ant-card-head {
          border-bottom: none;
        }
        
        .ant-card-head-title {
          font-weight: 600;
        }
        
        .ant-statistic-title {
          font-size: 14px;
          color: #8c8c8c;
          font-weight: 500;
        }
        
        .ant-statistic-content {
          font-weight: 600;
        }
        
        .ant-btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 8px;
          font-weight: 600;
          height: 40px;
          box-shadow: 0 4px 10px rgba(102, 126, 234, 0.3);
        }
        
        .ant-btn-primary:hover {
          background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
        }
        
        .ant-segmented {
          background: #f5f5f5;
          border-radius: 8px;
          padding: 4px;
        }
        
        .ant-segmented-item-selected {
          background: white;
          border-radius: 6px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        
        .ant-select-selector {
          border-radius: 8px !important;
        }
        
        .ant-input-search .ant-input {
          border-radius: 8px;
        }
        
        .ant-input-search-button {
          border-radius: 0 8px 8px 0;
        }
      `}</style>
    </motion.div>
  );
};

export default Campaigns;