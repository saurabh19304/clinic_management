// import React, { useEffect, useState, useCallback, useMemo } from "react";
// import { 
//   Card, Alert, Row, Col, Tag, Select, Switch, Typography, 
//   Space, Divider, Button, Input, Statistic, Modal, Tooltip,
//   Dropdown, Badge, Empty, 
//   message, Segmented, AutoComplete, Radio
// } from "antd";
// import axios from "axios";
// import dayjs from "dayjs";
// import relativeTime from "dayjs/plugin/relativeTime";
// import {
//   CalendarOutlined,
//   SendOutlined,
//   EyeOutlined,
//   FilterOutlined,
//   BulbOutlined,
//   MoreOutlined,
//   EditOutlined,
//   DeleteOutlined,
//   PlayCircleOutlined,
//   PauseCircleOutlined,
//   BarChartOutlined,
//   SearchOutlined,
//   SyncOutlined,
//   RocketOutlined,
//   ClockCircleOutlined,
//   FireOutlined,
//   TrophyOutlined,
//   ThunderboltOutlined,
//   MessageOutlined,
//   HistoryOutlined,
//   ClearOutlined
// } from "@ant-design/icons";
// import { motion, AnimatePresence } from "framer-motion";

// // Extend dayjs with relativeTime plugin
// dayjs.extend(relativeTime);

// const { Option } = Select;
// const { Title, Text } = Typography;
// const { Search } = Input;
// const { Meta } = Card;
// const { Group: RadioGroup } = Radio;

// const Campaigns = () => {
//   const [campaigns, setCampaigns] = useState([]);
//   const [filteredCampaigns, setFilteredCampaigns] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [selectedCampaign, setSelectedCampaign] = useState(null);
//   const [detailModalVisible, setDetailModalVisible] = useState(false);

//   const [searchQuery, setSearchQuery] = useState("");
//   const [recentSearches, setRecentSearches] = useState([]);

//   // Doctor and Branch state
//   const [selectedDoctor] = useState(() => {
//     if (typeof window !== 'undefined') {
//       return localStorage.getItem('selectedDoctor') || "195";
//     }
//     return "195";
//   });
  
//   const [selectedBranch] = useState(() => {
//     if (typeof window !== 'undefined') {
//       return localStorage.getItem('selectedBranch') || "212";
//     }
//     return "212";
//   });

//   // Stats state - updated to match API response
//   const [stats, setStats] = useState({
//     total_campaigns: 0,
//     active_campaigns_count: 0,
//     inactive_campaigns_count: 0,
//     scheduled_campaigns_count: 0
//   });

//   // Active campaigns state from API
//   const [activeCampaigns, setActiveCampaigns] = useState([]);

//   // Wrap functions with useCallback to stabilize them
//   const fetchCampaignStats = useCallback(() => {
//     if (!selectedDoctor || !selectedBranch) {
//       console.error('Authentication information missing');
//       console.log('selectedDoctor:', selectedDoctor, 'selectedBranch:', selectedBranch);
//       message.error('Authentication information missing. Please log in again.');
//       return;
//     }

//     setLoading(true);
//     axios
//       .get(`https://apidemo.welldonehealth.in/apiV1/campaign-stats/?language=en&doctor=${selectedDoctor}&branch=${selectedBranch}`)
//       .then((response) => {
//         const data = response.data;
//         setStats({
//           total_campaigns: data.total_campaigns,
//           active_campaigns_count: data.active_campaigns_count,
//           inactive_campaigns_count: data.inactive_campaigns_count,
//           scheduled_campaigns_count: data.scheduled_campaigns_count
//         });
//         setActiveCampaigns(data.active_campaigns || []);
//         setCampaigns(data.active_campaigns || []);
//         setFilteredCampaigns(data.active_campaigns || []);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.error("Error fetching campaign stats:", err);
//         setError(err);
//         setLoading(false);
//       });
//   }, [selectedDoctor, selectedBranch]);

//   useEffect(() => {
//     fetchCampaignStats();
    
//     // Load recent searches from localStorage
//     const savedSearches = localStorage.getItem('recentCampaignSearches');
//     if (savedSearches) {
//       setRecentSearches(JSON.parse(savedSearches));
//     }
//   }, [fetchCampaignStats]);

//   // Filter campaigns based on search
//   useEffect(() => {
//     const filtered = campaigns.filter((campaign) => {
//       let matchesSearch = true;
//       if (searchQuery.trim() !== '') {
//         const query = searchQuery.toLowerCase();
//         matchesSearch = campaign.message_template__template_name?.toLowerCase().includes(query);
//       }
//       return matchesSearch;
//     });
//     setFilteredCampaigns(filtered);
//   }, [campaigns, searchQuery]);

//   const handleSearch = (value) => {
//     setSearchQuery(value);
    
//     // Add to recent searches
//     if (value.trim() !== '') {
//       const updatedSearches = [
//         { query: value, timestamp: Date.now() },
//         ...recentSearches.filter(search => search.query !== value)
//       ].slice(0, 5); // Keep only 5 recent searches
      
//       setRecentSearches(updatedSearches);
//       localStorage.setItem('recentCampaignSearches', JSON.stringify(updatedSearches));
//     }
//   };

//   const handleClearSearch = () => {
//     setSearchQuery('');
//   };

//   const handleViewDetails = (campaign) => {
//     setSelectedCampaign(campaign);
//     setDetailModalVisible(true);
//   };

//   // Animation variants
//   const containerVariants = {
//     hidden: { opacity: 0 },
//     visible: {
//       opacity: 1,
//       transition: {
//         staggerChildren: 0.1
//       }
//     }
//   };

//   const itemVariants = {
//     hidden: { y: 20, opacity: 0 },
//     visible: {
//       y: 0,
//       opacity: 1,
//       transition: {
//         type: "spring",
//         stiffness: 100,
//         damping: 12
//       }
//     }
//   };

//   const statCardVariants = {
//     hidden: { scale: 0.8, opacity: 0 },
//     visible: {
//       scale: 1,
//       opacity: 1,
//       transition: {
//         type: "spring",
//         stiffness: 100,
//         damping: 15
//       }
//     },
//     hover: {
//       scale: 1.05,
//       boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
//       transition: { duration: 0.3 }
//     }
//   };

//   // Calculate stats for the summary cards
//   const statsData = useMemo(() => [
//     {
//       title: "Total Campaigns",
//       value: stats.total_campaigns,
//       icon: <RocketOutlined />,
//       color: "#1890ff",
//       gradient: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)"
//     },
//     {
//       title: "Active",
//       value: stats.active_campaigns_count,
//       icon: <PlayCircleOutlined />,
//       color: "#52c41a",
//       gradient: "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)"
//     },
//     {
//       title: "Inactive",
//       value: stats.inactive_campaigns_count,
//       icon: <PauseCircleOutlined />,
//       color: "#ff4d4f",
//       gradient: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)"
//     },
//     {
//       title: "Scheduled",
//       value: stats.scheduled_campaigns_count,
//       icon: <ClockCircleOutlined />,
//       color: "#faad14",
//       gradient: "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)"
//     }
//   ], [stats]);

//   if (loading) {
//     return (
//       <div style={{ 
//         display: "flex", 
//         justifyContent: "center", 
//         alignItems: "center", 
//         minHeight: "60vh",
//         flexDirection: "column",
//         gap: 16
//       }}>
//         <motion.div
//           animate={{ rotate: 360 }}
//           transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
//         >
//           <SyncOutlined style={{ fontSize: 48, color: "#1890ff" }} />
//         </motion.div>
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.5 }}
//         >
//           <Text style={{ fontSize: 18 }}>Loading campaigns...</Text>
//         </motion.div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <motion.div 
//         initial={{ opacity: 0, y: 10 }}
//         animate={{ opacity: 1, y: 0 }}
//         style={{ padding: "24px" }}
//       >
//         <Alert 
//           message="Error fetching campaigns" 
//           description="Please check your connection and try again." 
//           type="error" 
//           showIcon 
//           closable
//           action={
//             <Button size="small" type="primary" onClick={fetchCampaignStats}>
//               Retry
//             </Button>
//           }
//         />
//       </motion.div>
//     );
//   }

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       transition={{ duration: 0.5 }}
//       style={{ padding: "24px", maxWidth: "1600px", margin: "0 auto" }}
//     >
//       {/* Header Section */}
//       <motion.div 
//         initial={{ y: -20, opacity: 0 }}
//         animate={{ y: 0, opacity: 1 }}
//         transition={{ duration: 0.5 }}
//         style={{ marginBottom: "32px" }}
//       >
//         <div style={{ 
//           background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
//           borderRadius: "16px",
//           padding: "32px",
//           color: "white",
//           boxShadow: "0 10px 25px rgba(102, 126, 234, 0.3)"
//         }}>
//           <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
//             <div style={{ maxWidth: "70%" }}>
//               <motion.div
//                 initial={{ opacity: 0, x: -20 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 transition={{ delay: 0.2 }}
//               >
//                 <Title level={1} style={{ color: "white", margin: 0, fontSize: "32px" }}>
//                   Campaign Manager
//                 </Title>
//                 <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: "16px", display: "block", marginTop: "8px" }}>
//                   Manage and monitor your message campaigns with advanced analytics
//                 </Text>
//               </motion.div>
//             </div>
//           </div>
//         </div>
//       </motion.div>

//       {/* Stats Overview - Updated to use API stats */}
//       <motion.div
//         variants={containerVariants}
//         initial="hidden"
//         animate="visible"
//         style={{ marginBottom: "32px" }}
//       >
//         <Row gutter={[16, 16]}>
//           {statsData.map((stat, index) => (
//             <Col xs={12} sm={6} key={index}>
//               <motion.div variants={statCardVariants} whileHover="hover">
//                 <Card 
//                   size="small" 
//                   bordered={false} 
//                   className="stats-card"
//                   style={{
//                     borderRadius: "16px",
//                     background: stat.gradient,
//                     overflow: "hidden",
//                     position: "relative",
//                     height: "120px"
//                   }}
//                 >
//                   <div style={{ position: "absolute", top: "10px", right: "10px", opacity: 0.2 }}>
//                     {React.cloneElement(stat.icon, { style: { fontSize: "32px" } })}
//                   </div>
//                   <Statistic
//                     title={stat.title}
//                     value={stat.value}
//                     prefix={React.cloneElement(stat.icon, { style: { color: stat.color } })}
//                     valueStyle={{ color: stat.color, fontSize: "24px", fontWeight: "bold" }}
//                   />
//                 </Card>
//               </motion.div>
//             </Col>
//           ))}
//         </Row>
//       </motion.div>

//       {/* Search Section */}
//       <motion.div
//         initial={{ opacity: 0, y: 20 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ delay: 0.2 }}
//         style={{ marginBottom: "32px" }}
//       >
//         <Card 
//           className="filters-card"
//           style={{ 
//             borderRadius: "16px", 
//             background: "white",
//             boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
//             border: "none"
//           }}
//           bodyStyle={{ padding: "24px" }}
//         >
//           <div style={{ display: "flex", alignItems: "center", marginBottom: "20px" }}>
//             <FilterOutlined style={{ marginRight: "12px", color: "#1890ff", fontSize: "20px" }} />
//             <Title level={4} style={{ margin: 0 }}>Search Campaigns</Title>
//           </div>
          
//           <Row gutter={[16, 16]} align="middle">
//             <Col xs={24}>
//               <Space direction="vertical" style={{ width: "100%" }} size="small">
//                 <div style={{ position: 'relative' }}>
//                   <Search
//                     placeholder="Search campaigns by name..."
//                     allowClear
//                     enterButton={<SearchOutlined />}
//                     size="large"
//                     value={searchQuery}
//                     onChange={(e) => setSearchQuery(e.target.value)}
//                     onSearch={handleSearch}
//                     style={{ borderRadius: "12px" }}
//                   />
//                 </div>
                
//                 {recentSearches.length > 0 && (
//                   <div style={{ marginTop: "8px" }}>
//                     <div style={{ display: "flex", alignItems: "center", marginBottom: "4px" }}>
//                       <HistoryOutlined style={{ marginRight: "6px", color: "#8c8c8c", fontSize: "14px" }} />
//                       <Text type="secondary" style={{ fontSize: "12px" }}>Recent searches:</Text>
//                     </div>
//                     <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
//                       {recentSearches.map((search, index) => (
//                         <Tag 
//                           key={index} 
//                           style={{ cursor: "pointer", fontSize: "12px" }}
//                           onClick={() => setSearchQuery(search.query)}
//                         >
//                           {search.query}
//                         </Tag>
//                       ))}
//                     </div>
//                   </div>
//                 )}
//               </Space>
//             </Col>
//           </Row>
//         </Card>
//       </motion.div>

//       {/* Active Campaigns Section - Using API data */}
//       <motion.div
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         transition={{ delay: 0.3 }}
//         style={{ marginBottom: "32px" }}
//       >
//         <Card 
//           className="active-campaigns-card"
//           style={{ 
//             borderRadius: "16px", 
//             background: "white",
//             boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
//             border: "none"
//           }}
//           title={
//             <div style={{ display: "flex", alignItems: "center" }}>
//               <FireOutlined style={{ marginRight: "12px", color: "#ff4d4f", fontSize: "20px" }} />
//               <Title level={4} style={{ margin: 0 }}>Active Campaigns</Title>
//               <Badge 
//                 count={stats.active_campaigns_count} 
//                 showZero 
//                 overflowCount={999}
//                 style={{ backgroundColor: '#ff4d4f', marginLeft: "12px" }}
//               />
//             </div>
//           }
//         >
//           {filteredCampaigns.length > 0 ? (
//             <Row gutter={[16, 16]}>
//               {filteredCampaigns.map((campaign, index) => (
//                 <Col xs={24} sm={12} md={8} lg={6} key={index}>
//                   <motion.div
//                     whileHover={{ y: -5 }}
//                     transition={{ type: "spring", stiffness: 300 }}
//                   >
//                     <Card
//                       hoverable
//                       style={{
//                         borderRadius: "12px",
//                         height: "100%",
//                         overflow: "hidden",
//                         border: "1px solid #f0f0f0",
//                         background: "linear-gradient(135deg, #fff 0%, #f9f9f9 100%)"
//                       }}
//                       bodyStyle={{ padding: "16px" }}
//                       actions={[
//                         <Button 
//                           type="primary" 
//                           size="small" 
//                           icon={<EyeOutlined />}
//                           onClick={() => handleViewDetails(campaign)}
//                         >
//                           View Details
//                         </Button>
//                       ]}
//                     >
//                       <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
//                         <Text strong style={{ fontSize: "16px" }}>
//                           #{index + 1}
//                         </Text>
//                         <Badge status="success" text="Active" />
//                       </div>
                      
//                       <Meta
//                         title={campaign.message_template__template_name}
//                         description={
//                           <div style={{ marginTop: "12px" }}>
//                             <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                               <SendOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                               <Text type="secondary">
//                                 Sent: {campaign.total_sent}
//                               </Text>
//                             </div>
//                           </div>
//                         }
//                       />
//                     </Card>
//                   </motion.div>
//                 </Col>
//               ))}
//             </Row>
//           ) : (
//             <Empty 
//               description="No active campaigns found" 
//               image={Empty.PRESENTED_IMAGE_SIMPLE}
//               style={{ padding: "40px 0" }}
//             />
//           )}
//         </Card>
//       </motion.div>

//       {/* Campaign Detail Modal */}
//       <Modal
//         title="Campaign Details"
//         open={detailModalVisible}
//         onCancel={() => setDetailModalVisible(false)}
//         footer={[
//           <Button key="close" onClick={() => setDetailModalVisible(false)}>
//             Close
//           </Button>
//         ]}
//         width={800}
//         style={{ top: 20 }}
//         bodyStyle={{ padding: "24px" }}
//       >
//         {selectedCampaign && (
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.3 }}
//           >
//             <Row gutter={[24, 24]}>
//               <Col span={12}>
//                 <Card 
//                   size="small" 
//                   bordered={false} 
//                   style={{ 
//                     borderRadius: "12px", 
//                     background: "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)",
//                     height: "100%"
//                   }}
//                 >
//                   <Statistic
//                     title="Status"
//                     value="Active"
//                     prefix={<PlayCircleOutlined />}
//                     valueStyle={{ color: "#52c41a", fontSize: "24px" }}
//                   />
//                 </Card>
//               </Col>
//               <Col span={12}>
//                 <Card 
//                   size="small" 
//                   bordered={false} 
//                   style={{ 
//                     borderRadius: "12px", 
//                     background: "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)",
//                     height: "100%"
//                   }}
//                 >
//                   <Statistic
//                     title="Total Sent"
//                     value={selectedCampaign.total_sent}
//                     prefix={<SendOutlined />}
//                     valueStyle={{ color: "#1890ff", fontSize: "24px" }}
//                   />
//                 </Card>
//               </Col>
//             </Row>
            
//             <div style={{ marginTop: "24px" }}>
//               <Title level={4}>Campaign Information</Title>
//               <div style={{ 
//                 padding: "20px", 
//                 background: "#f9f9f9", 
//                 borderRadius: "12px",
//                 border: "1px solid #f0f0f0",
//                 fontSize: "16px",
//                 lineHeight: "1.6"
//               }}>
//                 <p><strong>Template Name:</strong> {selectedCampaign.message_template__template_name}</p>
//                 <p><strong>Total Sent:</strong> {selectedCampaign.total_sent}</p>
//               </div>
//             </div>
//           </motion.div>
//         )}
//       </Modal>

//       <style jsx global>{`
//         .stats-card {
//           transition: all 0.3s ease;
//           border: none;
//         }
        
//         .stats-card:hover {
//           transform: translateY(-5px);
//         }
        
//         .ant-card-body {
//           padding: 20px;
//         }
        
//         .ant-card-head {
//           border-bottom: none;
//         }
        
//         .ant-card-head-title {
//           font-weight: 600;
//         }
        
//         .ant-statistic-title {
//           font-size: 14px;
//           color: #8c8c8c;
//           font-weight: 500;
//         }
        
//         .ant-statistic-content {
//           font-weight: 600;
//         }
        
//         .ant-btn-primary {
//           background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
//           border: none;
//           border-radius: 8px;
//           font-weight: 600;
//           height: 40px;
//           box-shadow: 0 4px 10px rgba(102, 126, 234, 0.3);
//         }
        
//         .ant-btn-primary:hover {
//           background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
//         }
        
//         .ant-input-search .ant-input {
//           border-radius: 8px;
//         }
        
//         .ant-input-search-button {
//           border-radius: 0 8px 8px 0;
//         }
        
//         .ant-card-meta-title {
//           font-size: 16px;
//           font-weight: 600;
//         }
        
//         .ant-card-meta-description {
//           color: #8c8c8c;
//         }
        
//         .ant-card-actions {
//           background: #fafafa;
//           border-top: 1px solid #f0f0f0;
//         }
        
//         .ant-card-actions > li {
//           margin: 12px 0;
//         }
//       `}</style>
//     </motion.div>
//   );
// };

// export default Campaigns;


import React, { useEffect, useState, useCallback, useMemo } from "react";
import { 
  Card, Alert, Row, Col, Tag, Select, Switch, Typography, 
  Space, Divider, Button, Input, Statistic, Modal, Tooltip,
  Dropdown, Badge, Empty, 
  message, Segmented, AutoComplete, Radio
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
  ClockCircleOutlined,
  FireOutlined,
  TrophyOutlined,
  ThunderboltOutlined,
  MessageOutlined,
  HistoryOutlined,
  ClearOutlined
} from "@ant-design/icons";
import { motion, AnimatePresence } from "framer-motion";

// Extend dayjs with relativeTime plugin
dayjs.extend(relativeTime);

const { Option } = Select;
const { Title, Text } = Typography;
const { Search } = Input;
const { Meta } = Card;
const { Group: RadioGroup } = Radio;

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);

  // Doctor and Branch state
  const [selectedDoctor] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('selectedDoctor') || "195";
    }
    return "195";
  });
  
  const [selectedBranch] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('selectedBranch') || "212";
    }
    return "212";
  });

  // Stats state - updated to match API response
  const [stats, setStats] = useState({
    total_campaigns: 0,
    active_campaigns_count: 0,
    inactive_campaigns_count: 0,
    scheduled_campaigns_count: 0
  });

  // Active campaigns state from API
  const [activeCampaigns, setActiveCampaigns] = useState([]);
  
  // Scheduled campaigns state from API
  const [scheduledCampaigns, setScheduledCampaigns] = useState([]);
  const [filteredScheduledCampaigns, setFilteredScheduledCampaigns] = useState([]);

  // Wrap functions with useCallback to stabilize them
  const fetchCampaignStats = useCallback(() => {
    if (!selectedDoctor || !selectedBranch) {
      console.error('Authentication information missing');
      console.log('selectedDoctor:', selectedDoctor, 'selectedBranch:', selectedBranch);
      message.error('Authentication information missing. Please log in again.');
      return;
    }

    setLoading(true);
    axios
      .get(`https://apidemo.welldonehealth.in/apiV1/campaign-stats/?language=en&doctor=${selectedDoctor}&branch=${selectedBranch}`)
      .then((response) => {
        const data = response.data;
        setStats({
          total_campaigns: data.total_campaigns,
          active_campaigns_count: data.active_campaigns_count,
          inactive_campaigns_count: data.inactive_campaigns_count,
          scheduled_campaigns_count: data.scheduled_campaigns_count
        });
        setActiveCampaigns(data.active_campaigns || []);
        setCampaigns(data.active_campaigns || []);
        setFilteredCampaigns(data.active_campaigns || []);
        
        // Set scheduled campaigns
        setScheduledCampaigns(data.scheduled_campaigns || []);
        setFilteredScheduledCampaigns(data.scheduled_campaigns || []);
        
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching campaign stats:", err);
        setError(err);
        setLoading(false);
      });
  }, [selectedDoctor, selectedBranch]);

  useEffect(() => {
    fetchCampaignStats();
    
    // Load recent searches from localStorage
    const savedSearches = localStorage.getItem('recentCampaignSearches');
    if (savedSearches) {
      setRecentSearches(JSON.parse(savedSearches));
    }
  }, [fetchCampaignStats]);

  // Filter campaigns based on search
  useEffect(() => {
    const filtered = campaigns.filter((campaign) => {
      let matchesSearch = true;
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        matchesSearch = campaign.message_template__template_name?.toLowerCase().includes(query);
      }
      return matchesSearch;
    });
    setFilteredCampaigns(filtered);
    
    // Also filter scheduled campaigns
    const filteredScheduled = scheduledCampaigns.filter((campaign) => {
      let matchesSearch = true;
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        matchesSearch = campaign.message_template__template_name?.toLowerCase().includes(query);
      }
      return matchesSearch;
    });
    setFilteredScheduledCampaigns(filteredScheduled);
  }, [campaigns, scheduledCampaigns, searchQuery]);

  const handleSearch = (value) => {
    setSearchQuery(value);
    
    // Add to recent searches
    if (value.trim() !== '') {
      const updatedSearches = [
        { query: value, timestamp: Date.now() },
        ...recentSearches.filter(search => search.query !== value)
      ].slice(0, 5); // Keep only 5 recent searches
      
      setRecentSearches(updatedSearches);
      localStorage.setItem('recentCampaignSearches', JSON.stringify(updatedSearches));
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  const handleViewDetails = (campaign) => {
    setSelectedCampaign(campaign);
    setDetailModalVisible(true);
  };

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

  // Calculate stats for the summary cards
  const statsData = useMemo(() => [
    {
      title: "Total Campaigns",
      value: stats.total_campaigns,
      icon: <RocketOutlined />,
      color: "#1890ff",
      gradient: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)"
    },
    {
      title: "Active",
      value: stats.active_campaigns_count,
      icon: <PlayCircleOutlined />,
      color: "#52c41a",
      gradient: "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)"
    },
    {
      title: "Inactive",
      value: stats.inactive_campaigns_count,
      icon: <PauseCircleOutlined />,
      color: "#ff4d4f",
      gradient: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)"
    },
    {
      title: "Scheduled",
      value: stats.scheduled_campaigns_count,
      icon: <ClockCircleOutlined />,
      color: "#faad14",
      gradient: "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)"
    }
  ], [stats]);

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
            <Button size="small" type="primary" onClick={fetchCampaignStats}>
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
                  Manage and monitor your message campaigns with advanced analytics
                </Text>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Overview - Updated to use API stats */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={{ marginBottom: "32px" }}
      >
        <Row gutter={[16, 16]}>
          {statsData.map((stat, index) => (
            <Col xs={12} sm={6} key={index}>
              <motion.div variants={statCardVariants} whileHover="hover">
                <Card 
                  size="small" 
                  bordered={false} 
                  className="stats-card"
                  style={{
                    borderRadius: "16px",
                    background: stat.gradient,
                    overflow: "hidden",
                    position: "relative",
                    height: "120px"
                  }}
                >
                  <div style={{ position: "absolute", top: "10px", right: "10px", opacity: 0.2 }}>
                    {React.cloneElement(stat.icon, { style: { fontSize: "32px" } })}
                  </div>
                  <Statistic
                    title={stat.title}
                    value={stat.value}
                    prefix={React.cloneElement(stat.icon, { style: { color: stat.color } })}
                    valueStyle={{ color: stat.color, fontSize: "24px", fontWeight: "bold" }}
                  />
                </Card>
              </motion.div>
            </Col>
          ))}
        </Row>
      </motion.div>

      {/* Search Section */}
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
            <Title level={4} style={{ margin: 0 }}>Search Campaigns</Title>
          </div>
          
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24}>
              <Space direction="vertical" style={{ width: "100%" }} size="small">
                <div style={{ position: 'relative' }}>
                  <Search
                    placeholder="Search campaigns by name..."
                    allowClear
                    enterButton={<SearchOutlined />}
                    size="large"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onSearch={handleSearch}
                    style={{ borderRadius: "12px" }}
                  />
                </div>
                
                {recentSearches.length > 0 && (
                  <div style={{ marginTop: "8px" }}>
                    <div style={{ display: "flex", alignItems: "center", marginBottom: "4px" }}>
                      <HistoryOutlined style={{ marginRight: "6px", color: "#8c8c8c", fontSize: "14px" }} />
                      <Text type="secondary" style={{ fontSize: "12px" }}>Recent searches:</Text>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                      {recentSearches.map((search, index) => (
                        <Tag 
                          key={index} 
                          style={{ cursor: "pointer", fontSize: "12px" }}
                          onClick={() => setSearchQuery(search.query)}
                        >
                          {search.query}
                        </Tag>
                      ))}
                    </div>
                  </div>
                )}
              </Space>
            </Col>
          </Row>
        </Card>
      </motion.div>

      {/* Active Campaigns Section - Using API data */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        style={{ marginBottom: "32px" }}
      >
        <Card 
          className="active-campaigns-card"
          style={{ 
            borderRadius: "16px", 
            background: "white",
            boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
            border: "none"
          }}
          title={
            <div style={{ display: "flex", alignItems: "center" }}>
              <FireOutlined style={{ marginRight: "12px", color: "#ff4d4f", fontSize: "20px" }} />
              <Title level={4} style={{ margin: 0 }}>Active Campaigns</Title>
              <Badge 
                count={stats.active_campaigns_count} 
                showZero 
                overflowCount={999}
                style={{ backgroundColor: '#ff4d4f', marginLeft: "12px" }}
              />
            </div>
          }
        >
          {filteredCampaigns.length > 0 ? (
            <Row gutter={[16, 16]}>
              {filteredCampaigns.map((campaign, index) => (
                <Col xs={24} sm={12} md={8} lg={6} key={index}>
                  <motion.div
                    whileHover={{ y: -5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card
                      hoverable
                      style={{
                        borderRadius: "12px",
                        height: "100%",
                        overflow: "hidden",
                        border: "1px solid #f0f0f0",
                        background: "linear-gradient(135deg, #fff 0%, #f9f9f9 100%)"
                      }}
                      bodyStyle={{ padding: "16px" }}
                      actions={[
                        <Button 
                          type="primary" 
                          size="small" 
                          icon={<EyeOutlined />}
                          onClick={() => handleViewDetails(campaign)}
                        >
                          View Details
                        </Button>
                      ]}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                        <Text strong style={{ fontSize: "16px" }}>
                          #{index + 1}
                        </Text>
                        <Badge status="success" text="Active" />
                      </div>
                      
                      <Meta
                        title={campaign.message_template__template_name}
                        description={
                          <div style={{ marginTop: "12px" }}>
                            <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                              <SendOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                              <Text type="secondary">
                                Sent: {campaign.total_sent}
                              </Text>
                            </div>
                          </div>
                        }
                      />
                    </Card>
                  </motion.div>
                </Col>
              ))}
            </Row>
          ) : (
            <Empty 
              description="No active campaigns found" 
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              style={{ padding: "40px 0" }}
            />
          )}
        </Card>
      </motion.div>

      {/* Scheduled Campaigns Section - Using API data */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        style={{ marginBottom: "32px" }}
      >
        <Card 
          className="scheduled-campaigns-card"
          style={{ 
            borderRadius: "16px", 
            background: "white",
            boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
            border: "none"
          }}
          title={
            <div style={{ display: "flex", alignItems: "center" }}>
              <ClockCircleOutlined style={{ marginRight: "12px", color: "#faad14", fontSize: "20px" }} />
              <Title level={4} style={{ margin: 0 }}>Scheduled Campaigns</Title>
              <Badge 
                count={stats.scheduled_campaigns_count} 
                showZero 
                overflowCount={999}
                style={{ backgroundColor: '#faad14', marginLeft: "12px" }}
              />
            </div>
          }
        >
          {filteredScheduledCampaigns.length > 0 ? (
            <Row gutter={[16, 16]}>
              {filteredScheduledCampaigns.map((campaign, index) => (
                <Col xs={24} sm={12} md={8} lg={6} key={index}>
                  <motion.div
                    whileHover={{ y: -5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Card
                      hoverable
                      style={{
                        borderRadius: "12px",
                        height: "100%",
                        overflow: "hidden",
                        border: "1px solid #f0f0f0",
                        background: "linear-gradient(135deg, #fff 0%, #f9f9f9 100%)"
                      }}
                      bodyStyle={{ padding: "16px" }}
                      actions={[
                        <Button 
                          type="primary" 
                          size="small" 
                          icon={<EyeOutlined />}
                          onClick={() => handleViewDetails(campaign)}
                        >
                          View Details
                        </Button>
                      ]}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                        <Text strong style={{ fontSize: "16px" }}>
                          #{index + 1}
                        </Text>
                        <Badge status="warning" text="Scheduled" />
                      </div>
                      
                      <Meta
                        title={campaign.message_template__template_name}
                        description={
                          <div style={{ marginTop: "12px" }}>
                            <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                              <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                              <Text type="secondary">
                                Scheduled: {campaign.schedule_date ? dayjs(campaign.schedule_date).format('MMM DD, YYYY') : 'Not set'}
                              </Text>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                              <SendOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                              <Text type="secondary">
                                Recipients: {campaign.recipients_count || 0}
                              </Text>
                            </div>
                            {campaign.schedule_time && (
                              <div style={{ display: "flex", alignItems: "center" }}>
                                <ClockCircleOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Time: {campaign.schedule_time}
                                </Text>
                              </div>
                            )}
                          </div>
                        }
                      />
                    </Card>
                  </motion.div>
                </Col>
              ))}
            </Row>
          ) : (
            <Empty 
              description="No scheduled campaigns found" 
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              style={{ padding: "40px 0" }}
            />
          )}
        </Card>
      </motion.div>

      {/* Campaign Detail Modal */}
      <Modal
        title="Campaign Details"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            Close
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
                    background: selectedCampaign.status === 'active' 
                      ? "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)"
                      : "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
                    height: "100%"
                  }}
                >
                  <Statistic
                    title="Status"
                    value={selectedCampaign.status === 'active' ? 'Active' : 'Scheduled'}
                    prefix={selectedCampaign.status === 'active' ? <PlayCircleOutlined /> : <ClockCircleOutlined />}
                    valueStyle={{ 
                      color: selectedCampaign.status === 'active' ? "#52c41a" : "#faad14", 
                      fontSize: "24px" 
                    }}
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
                    title={selectedCampaign.status === 'active' ? "Total Sent" : "Recipients"}
                    value={selectedCampaign.total_sent || selectedCampaign.recipients_count || 0}
                    prefix={<SendOutlined />}
                    valueStyle={{ color: "#1890ff", fontSize: "24px" }}
                  />
                </Card>
              </Col>
            </Row>
            
            <div style={{ marginTop: "24px" }}>
              <Title level={4}>Campaign Information</Title>
              <div style={{ 
                padding: "20px", 
                background: "#f9f9f9", 
                borderRadius: "12px",
                border: "1px solid #f0f0f0",
                fontSize: "16px",
                lineHeight: "1.6"
              }}>
                <p><strong>Template Name:</strong> {selectedCampaign.message_template__template_name}</p>
                {selectedCampaign.status === 'active' && (
                  <p><strong>Total Sent:</strong> {selectedCampaign.total_sent}</p>
                )}
                {selectedCampaign.status === 'scheduled' && (
                  <>
                    <p><strong>Scheduled Date:</strong> {selectedCampaign.schedule_date ? dayjs(selectedCampaign.schedule_date).format('MMMM DD, YYYY') : 'Not set'}</p>
                    {selectedCampaign.schedule_time && (
                      <p><strong>Scheduled Time:</strong> {selectedCampaign.schedule_time}</p>
                    )}
                    <p><strong>Recipients:</strong> {selectedCampaign.recipients_count || 0}</p>
                  </>
                )}
                {selectedCampaign.message_template__message && (
                  <p><strong>Message:</strong> {selectedCampaign.message_template__message}</p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </Modal>

      <style jsx global>{`
        .stats-card {
          transition: all 0.3s ease;
          border: none;
        }
        
        .stats-card:hover {
          transform: translateY(-5px);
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
        
        .ant-input-search .ant-input {
          border-radius: 8px;
        }
        
        .ant-input-search-button {
          border-radius: 0 8px 8px 0;
        }
        
        .ant-card-meta-title {
          font-size: 16px;
          font-weight: 600;
        }
        
        .ant-card-meta-description {
          color: #8c8c8c;
        }
        
        .ant-card-actions {
          background: #fafafa;
          border-top: 1px solid #f0f0f0;
        }
        
        .ant-card-actions > li {
          margin: 12px 0;
        }
      `}</style>
    </motion.div>
  );
};

export default Campaigns;