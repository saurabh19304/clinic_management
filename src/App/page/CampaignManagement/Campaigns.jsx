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
  
//   // Scheduled campaigns state from API
//   const [scheduledCampaigns, setScheduledCampaigns] = useState([]);
//   const [filteredScheduledCampaigns, setFilteredScheduledCampaigns] = useState([]);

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
        
//         // Set scheduled campaigns
//         setScheduledCampaigns(data.scheduled_campaigns || []);
//         setFilteredScheduledCampaigns(data.scheduled_campaigns || []);
        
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
    
//     // Also filter scheduled campaigns
//     const filteredScheduled = scheduledCampaigns.filter((campaign) => {
//       let matchesSearch = true;
//       if (searchQuery.trim() !== '') {
//         const query = searchQuery.toLowerCase();
//         matchesSearch = campaign.message_template__template_name?.toLowerCase().includes(query);
//       }
//       return matchesSearch;
//     });
//     setFilteredScheduledCampaigns(filteredScheduled);
//   }, [campaigns, scheduledCampaigns, searchQuery]);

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

//       {/* Scheduled Campaigns Section - Using API data */}
//       <motion.div
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         transition={{ delay: 0.4 }}
//         style={{ marginBottom: "32px" }}
//       >
//         <Card 
//           className="scheduled-campaigns-card"
//           style={{ 
//             borderRadius: "16px", 
//             background: "white",
//             boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
//             border: "none"
//           }}
//           title={
//             <div style={{ display: "flex", alignItems: "center" }}>
//               <ClockCircleOutlined style={{ marginRight: "12px", color: "#faad14", fontSize: "20px" }} />
//               <Title level={4} style={{ margin: 0 }}>Scheduled Campaigns</Title>
//               <Badge 
//                 count={stats.scheduled_campaigns_count} 
//                 showZero 
//                 overflowCount={999}
//                 style={{ backgroundColor: '#faad14', marginLeft: "12px" }}
//               />
//             </div>
//           }
//         >
//           {filteredScheduledCampaigns.length > 0 ? (
//             <Row gutter={[16, 16]}>
//               {filteredScheduledCampaigns.map((campaign, index) => (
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
//                         <Badge status="warning" text="Scheduled" />
//                       </div>
                      
//                       <Meta
//                         title={campaign.message_template__template_name}
//                         description={
//                           <div style={{ marginTop: "12px" }}>
//                             <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                               <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                               <Text type="secondary">
//                                 Scheduled: {campaign.schedule_date ? dayjs(campaign.schedule_date).format('MMM DD, YYYY') : 'Not set'}
//                               </Text>
//                             </div>
//                             <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                               <SendOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                               <Text type="secondary">
//                                 Recipients: {campaign.recipients_count || 0}
//                               </Text>
//                             </div>
//                             {campaign.schedule_time && (
//                               <div style={{ display: "flex", alignItems: "center" }}>
//                                 <ClockCircleOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                                 <Text type="secondary">
//                                   Time: {campaign.schedule_time}
//                                 </Text>
//                               </div>
//                             )}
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
//               description="No scheduled campaigns found" 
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
//                     background: selectedCampaign.status === 'active' 
//                       ? "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)"
//                       : "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
//                     height: "100%"
//                   }}
//                 >
//                   <Statistic
//                     title="Status"
//                     value={selectedCampaign.status === 'active' ? 'Active' : 'Scheduled'}
//                     prefix={selectedCampaign.status === 'active' ? <PlayCircleOutlined /> : <ClockCircleOutlined />}
//                     valueStyle={{ 
//                       color: selectedCampaign.status === 'active' ? "#52c41a" : "#faad14", 
//                       fontSize: "24px" 
//                     }}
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
//                     title={selectedCampaign.status === 'active' ? "Total Sent" : "Recipients"}
//                     value={selectedCampaign.total_sent || selectedCampaign.recipients_count || 0}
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
//                 {selectedCampaign.status === 'active' && (
//                   <p><strong>Total Sent:</strong> {selectedCampaign.total_sent}</p>
//                 )}
//                 {selectedCampaign.status === 'scheduled' && (
//                   <>
//                     <p><strong>Scheduled Date:</strong> {selectedCampaign.schedule_date ? dayjs(selectedCampaign.schedule_date).format('MMMM DD, YYYY') : 'Not set'}</p>
//                     {selectedCampaign.schedule_time && (
//                       <p><strong>Scheduled Time:</strong> {selectedCampaign.schedule_time}</p>
//                     )}
//                     <p><strong>Recipients:</strong> {selectedCampaign.recipients_count || 0}</p>
//                   </>
//                 )}
//                 {selectedCampaign.message_template__message && (
//                   <p><strong>Message:</strong> {selectedCampaign.message_template__message}</p>
//                 )}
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


// import React, { useEffect, useState, useCallback, useMemo } from "react";
// import {
//   Card, Alert, Row, Col, Tag, Select, Switch, Typography,
//   Space, Divider, Button, Input, Statistic, Modal, Tooltip,
//   Dropdown, Badge, Empty, Form, DatePicker, InputNumber, TimePicker,
//   message, Segmented, AutoComplete, Radio, Popconfirm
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
//   ClearOutlined,
//   SaveOutlined,
//   CloseOutlined,
//   InfoCircleOutlined,
//   EnvironmentOutlined,
//   ClockCircleOutlined as TimeIcon,
//   CheckCircleOutlined,
//   DollarOutlined
// } from "@ant-design/icons";
// import { motion, AnimatePresence } from "framer-motion";

// // Extend dayjs with relativeTime plugin
// dayjs.extend(relativeTime);

// const { Option } = Select;
// const { Title, Text } = Typography;
// const { Search } = Input;
// const { Meta } = Card;
// const { Group: RadioGroup } = Radio;
// const { TextArea } = Input;

// const Campaigns = () => {
//   const [campaigns, setCampaigns] = useState([]);
//   const [filteredCampaigns, setFilteredCampaigns] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [selectedCampaign, setSelectedCampaign] = useState(null);
//   const [detailModalVisible, setDetailModalVisible] = useState(false);
//   const [isEditing, setIsEditing] = useState(false);
//   const [form] = Form.useForm();
//   const [updateLoading, setUpdateLoading] = useState(false);
//   const [deleteLoading, setDeleteLoading] = useState(false);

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

//   // Scheduled campaigns state from API
//   const [scheduledCampaigns, setScheduledCampaigns] = useState([]);
//   const [filteredScheduledCampaigns, setFilteredScheduledCampaigns] = useState([]);

//   // Sent campaigns state from API - NEW
//   const [sentCampaigns, setSentCampaigns] = useState([]);
//   const [filteredSentCampaigns, setFilteredSentCampaigns] = useState([]);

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
//         console.log('API Response:', data); // Debug log

//         setStats({
//           total_campaigns: data.total_campaigns,
//           active_campaigns_count: data.active_campaigns_count,
//           inactive_campaigns_count: data.inactive_campaigns_count,
//           scheduled_campaigns_count: data.scheduled_campaigns_count
//         });
//         setActiveCampaigns(data.active_campaigns || []);
//         setCampaigns(data.active_campaigns || []);
//         setFilteredCampaigns(data.active_campaigns || []);

//         // Set scheduled campaigns with proper IDs
//         const scheduled = data.scheduled_campaigns || [];
//         console.log('Scheduled campaigns:', scheduled); // Debug log
//         setScheduledCampaigns(scheduled);
//         setFilteredScheduledCampaigns(scheduled);

//         // Set sent campaigns - NEW
//         const sent = data.sent_campaigns || [];
//         console.log('Sent campaigns:', sent); // Debug log
//         setSentCampaigns(sent);
//         setFilteredSentCampaigns(sent);

//         setLoading(false);
//       })
//       .catch((err) => {
//         console.error("Error fetching campaign stats:", err);
//         setError(err);
//         setLoading(false);
//       });
//   }, [selectedDoctor, selectedBranch]);

//   // Function to update a campaign via API
//   const updateCampaign = useCallback((campaignId, inputFields) => {
//     setUpdateLoading(true);

//     const payload = {
//       input_fields: inputFields.map(field => ({
//         key: field.key,
//         type: field.type,
//         value: field.value
//       }))
//     };

//     console.log('Updating campaign:', campaignId, payload); // Debug log

//     // Try different possible endpoints
//     const endpoints = [
//       `https://apidemo.welldonehealth.in/apiV1/message-campaign/${campaignId}/`,
//       `https://apidemo.welldonehealth.in/message-campaign/${campaignId}/`,
//       `https://apidemo.welldonehealth.in/apiV1/campaign/${campaignId}/`,
//       `https://apidemo.welldonehealth.in/campaign/${campaignId}/`
//     ];

//     // Try the first endpoint (most likely)
//     axios.put(endpoints[0], payload, {
//       headers: {
//         'Content-Type': 'application/json',
//       }
//     })
//       .then(response => {
//         console.log('Update response:', response.data); // Debug log
//         message.success('Campaign updated successfully!');
//         setUpdateLoading(false);
//         fetchCampaignStats(); // Refresh the data
//         return response.data;
//       })
//       .catch(err => {
//         console.error("Error updating campaign:", err);
//         if (err.response) {
//           console.error('Error response:', err.response.data);
//           console.error('Error status:', err.response.status);
//           console.error('Error headers:', err.response.headers);

//           if (err.response.status === 404) {
//             message.error('Campaign not found. The endpoint may be incorrect.');
//           } else if (err.response.status === 400) {
//             const errorData = err.response.data;
//             let errorMessage = 'Validation error:';
//             if (typeof errorData === 'object') {
//               Object.keys(errorData).forEach(key => {
//                 errorMessage += `\n${key}: ${Array.isArray(errorData[key]) ? errorData[key].join(', ') : errorData[key]}`;
//               });
//             } else {
//               errorMessage = errorData.detail || errorMessage;
//             }
//             message.error(errorMessage);
//           } else {
//             message.error(`Failed to update campaign: ${err.response.data.detail || 'Please try again.'}`);
//           }
//         } else {
//           message.error('Failed to update campaign. Please try again.');
//         }
//         setUpdateLoading(false);
//         throw err;
//       });
//   }, [fetchCampaignStats]);

//   // Function to delete a campaign via API
//   const deleteCampaign = useCallback((campaignId) => {
//     setDeleteLoading(true);

//     console.log('Deleting campaign:', campaignId); // Debug log

//     // Try different possible endpoints
//     const endpoints = [
//       `https://apidemo.welldonehealth.in/apiV1/message-campaign/${campaignId}/`,
//       `https://apidemo.welldonehealth.in/message-campaign/${campaignId}/`,
//       `https://apidemo.welldonehealth.in/apiV1/campaign/${campaignId}/`,
//       `https://apidemo.welldonehealth.in/campaign/${campaignId}/`
//     ];

//     // Try the first endpoint (most likely)
//     axios.delete(endpoints[0])
//       .then(response => {
//         console.log('Delete response:', response); // Debug log
//         message.success('Campaign deleted successfully!');
//         setDeleteLoading(false);
//         fetchCampaignStats(); // Refresh the data
//         setDetailModalVisible(false); // Close the modal
//         return response.data;
//       })
//       .catch(err => {
//         console.error("Error deleting campaign:", err);
//         if (err.response) {
//           console.error('Error response:', err.response.data);
//           console.error('Error status:', err.response.status);

//           if (err.response.status === 404) {
//             message.error('Campaign not found. The endpoint may be incorrect.');
//           } else if (err.response.status === 400) {
//             const errorData = err.response.data;
//             let errorMessage = 'Cannot delete campaign:';
//             if (typeof errorData === 'object') {
//               Object.keys(errorData).forEach(key => {
//                 errorMessage += `\n${key}: ${Array.isArray(errorData[key]) ? errorData[key].join(', ') : errorData[key]}`;
//               });
//             } else {
//               errorMessage = errorData.detail || errorMessage;
//             }
//             message.error(errorMessage);
//           } else {
//             message.error(`Failed to delete campaign: ${err.response.data.detail || 'Please try again.'}`);
//           }
//         } else {
//           message.error('Failed to delete campaign. Please try again.');
//         }
//         setDeleteLoading(false);
//         throw err;
//       });
//   }, [fetchCampaignStats]);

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

//     // Also filter scheduled campaigns
//     const filteredScheduled = scheduledCampaigns.filter((campaign) => {
//       let matchesSearch = true;
//       if (searchQuery.trim() !== '') {
//         const query = searchQuery.toLowerCase();
//         matchesSearch = campaign.message_template__template_name?.toLowerCase().includes(query);
//       }
//       return matchesSearch;
//     });
//     setFilteredScheduledCampaigns(filteredScheduled);

//     // Also filter sent campaigns - NEW
//     const filteredSent = sentCampaigns.filter((campaign) => {
//       let matchesSearch = true;
//       if (searchQuery.trim() !== '') {
//         const query = searchQuery.toLowerCase();
//         matchesSearch = campaign.message_template__template_name?.toLowerCase().includes(query);
//       }
//       return matchesSearch;
//     });
//     setFilteredSentCampaigns(filteredSent);
//   }, [campaigns, scheduledCampaigns, sentCampaigns, searchQuery]);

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
//     setIsEditing(false);
//     setDetailModalVisible(true);
//   };

//   const handleEditClick = () => {
//     setIsEditing(true);
//     // Initialize form with current campaign data
//     if (selectedCampaign) {
//       const formData = {
//         templateName: selectedCampaign.message_template__template_name,
//         message: selectedCampaign.message_template__message || '',
//       };

//       // Add input fields to form data if they exist
//       if (selectedCampaign.input_fields && selectedCampaign.input_fields.length > 0) {
//         selectedCampaign.input_fields.forEach(field => {
//           if (field.type === 'date' && field.value) {
//             formData[field.key] = dayjs(field.value);
//           } else if (field.type === 'time' && field.value) {
//             formData[field.key] = dayjs(field.value, 'HH:mm');
//           } else {
//             formData[field.key] = field.value;
//           }
//         });
//       }

//       form.setFieldsValue(formData);
//     }
//   };

//   const handleSaveClick = () => {
//     form.validateFields().then(values => {
//       // Create updated campaign object
//       const updatedCampaign = { ...selectedCampaign };

//       // Update input fields if they exist
//       if (updatedCampaign.input_fields && updatedCampaign.input_fields.length > 0) {
//         updatedCampaign.input_fields = updatedCampaign.input_fields.map(field => {
//           const newValue = values[field.key];
//           return {
//             ...field,
//             value: field.type === 'date' && newValue
//               ? newValue.format('YYYY-MM-DD')
//               : field.type === 'time' && newValue
//               ? newValue.format('HH:mm')
//               : newValue
//           };
//         });
//       }

//       // For scheduled campaigns, make API call to update
//       if (updatedCampaign.id) {
//         updateCampaign(updatedCampaign.id, updatedCampaign.input_fields)
//           .then(() => {
//             setIsEditing(false);
//           });
//       } else {
//         // For active campaigns, just update local state
//         setSelectedCampaign(updatedCampaign);

//         // Update the campaign in the appropriate list
//         if (updatedCampaign.total_sent !== undefined) {
//           // Active campaign
//           const updatedActiveCampaigns = activeCampaigns.map(campaign =>
//             campaign.message_template__template_name === selectedCampaign.message_template__template_name
//               ? updatedCampaign
//               : campaign
//           );
//           setActiveCampaigns(updatedActiveCampaigns);
//           setCampaigns(updatedActiveCampaigns);
//           setFilteredCampaigns(updatedActiveCampaigns);
//         }

//         setIsEditing(false);
//         message.success('Campaign updated successfully!');
//       }
//     }).catch(error => {
//       console.error('Validation error:', error);
//       message.error('Please fix the errors in the form');
//     });
//   };

//   const handleDeleteClick = () => {
//     if (selectedCampaign && selectedCampaign.id) {
//       deleteCampaign(selectedCampaign.id);
//     } else {
//       message.error('Cannot delete this campaign');
//     }
//   };

//   const handleCancelEdit = () => {
//     setIsEditing(false);
//   };

//   // Helper function to get input field value
//   const getInputFieldValue = (campaign, key) => {
//     if (!campaign.input_fields) return null;
//     const field = campaign.input_fields.find(f => f.key === key);
//     return field ? field.value : null;
//   };

//   // Calculate closure days when closure dates change
//   const calculateClosureDays = (startDate, endDate) => {
//     if (!startDate || !endDate) return 0;
//     return dayjs(endDate).diff(dayjs(startDate), 'days') + 1; // +1 to include both start and end dates
//   };

//   // Handle date changes for closure dates
//   const handleClosureDateChange = (changedValues, allValues) => {
//     if (changedValues.closure_start_date || changedValues.closure_end_date) {
//       const startDate = allValues.closure_start_date || changedValues.closure_start_date;
//       const endDate = allValues.closure_end_date || changedValues.closure_end_date;

//       if (startDate && endDate) {
//         const days = calculateClosureDays(startDate, endDate);
//         form.setFieldsValue({ closure_days: days });
//       }
//     }
//   };

//   // Check if campaign is a clinic/hospital closure type
//   const isClinicClosureCampaign = (campaign) => {
//     if (!campaign || !campaign.message_template__template_name) return false;
//     return campaign.message_template__template_name.toLowerCase().includes('clinic') ||
//       campaign.message_template__template_name.toLowerCase().includes('hospital') ||
//       campaign.message_template__template_name.toLowerCase().includes('closure');
//   };

//   // Check if campaign is a medical camp type
//   const isMedicalCampCampaign = (campaign) => {
//     if (!campaign || !campaign.message_template__template_name) return false;
//     return campaign.message_template__template_name.toLowerCase().includes('medical camp');
//   };

//   // Check if custom dates are available for medical camp
//   const hasCustomDates = (campaign) => {
//     if (!campaign || !campaign.input_fields) return false;
//     const hasStartDate = campaign.input_fields.some(f => f.key === 'custom_date_start' && f.value);
//     const hasEndDate = campaign.input_fields.some(f => f.key === 'custom_date_end' && f.value);
//     return hasStartDate && hasEndDate;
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

//       {/* Scheduled Campaigns Section - Using API data */}
//       <motion.div
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         transition={{ delay: 0.4 }}
//         style={{ marginBottom: "32px" }}
//       >
//         <Card
//           className="scheduled-campaigns-card"
//           style={{
//             borderRadius: "16px",
//             background: "white",
//             boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
//             border: "none"
//           }}
//           title={
//             <div style={{ display: "flex", alignItems: "center" }}>
//               <ClockCircleOutlined style={{ marginRight: "12px", color: "#faad14", fontSize: "20px" }} />
//               <Title level={4} style={{ margin: 0 }}>Scheduled Campaigns</Title>
//               <Badge
//                 count={stats.scheduled_campaigns_count}
//                 showZero
//                 overflowCount={999}
//                 style={{ backgroundColor: '#faad14', marginLeft: "12px" }}
//               />
//             </div>
//           }
//         >
//           {filteredScheduledCampaigns.length > 0 ? (
//             <Row gutter={[16, 16]}>
//               {filteredScheduledCampaigns.map((campaign, index) => (
//                 <Col xs={24} sm={12} md={8} lg={6} key={campaign.id}>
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
//                         </Button>,
//                         <Popconfirm
//                           title="Are you sure you want to delete this campaign?"
//                           onConfirm={() => deleteCampaign(campaign.id)}
//                           okText="Yes"
//                           cancelText="No"
//                         >
//                           <Button
//                             danger
//                             size="small"
//                             icon={<DeleteOutlined />}
//                             loading={deleteLoading}
//                           >
//                             Delete
//                           </Button>
//                         </Popconfirm>
//                       ]}
//                     >
//                       <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
//                         <Text strong style={{ fontSize: "16px" }}>
//                           #{index + 1}
//                         </Text>
//                         <Badge status="warning" text="Scheduled" />
//                       </div>

//                       <Meta
//                         title={campaign.message_template__template_name}
//                         description={
//                           <div style={{ marginTop: "12px" }}>
//                             <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                               <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                               <Text type="secondary">
//                                 Scheduled: {getInputFieldValue(campaign, 'send_date') ? dayjs(getInputFieldValue(campaign, 'send_date')).format('MMM DD, YYYY') : 'Not set'}
//                               </Text>
//                             </div>

//                             {/* Display reserved amount */}
//                             {campaign.reserved_amount !== undefined && (
//                               <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                                 <DollarOutlined style={{ marginRight: "8px", color: "#52c41a" }} />
//                                 <Text type="secondary">
//                                   Reserved: {campaign.reserved_amount.toFixed(2)} credits
//                                 </Text>
//                               </div>
//                             )}

//                             {/* For clinic/hospital closure campaigns */}
//                             {isClinicClosureCampaign(campaign) && getInputFieldValue(campaign, 'closure_start_date') && (
//                               <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                                 <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                                 <Text type="secondary">
//                                   Closure: {dayjs(getInputFieldValue(campaign, 'closure_start_date')).format('MMM DD')} - {dayjs(getInputFieldValue(campaign, 'closure_end_date')).format('MMM DD, YYYY')}
//                                 </Text>
//                               </div>
//                             )}

//                             {/* For medical camp campaigns - show camp date and time */}
//                             {isMedicalCampCampaign(campaign) && getInputFieldValue(campaign, 'camp_date') && (
//                               <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                                 <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                                 <Text type="secondary">
//                                   Camp: {dayjs(getInputFieldValue(campaign, 'camp_date')).format('MMM DD, YYYY')}
//                                 </Text>
//                               </div>
//                             )}

//                             {/* Show camp time if available */}
//                             {isMedicalCampCampaign(campaign) && getInputFieldValue(campaign, 'camp_time_start') && (
//                               <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                                 <TimeIcon style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                                 <Text type="secondary">
//                                   Time: {getInputFieldValue(campaign, 'camp_time_start')} - {getInputFieldValue(campaign, 'camp_time_end')}
//                                 </Text>
//                               </div>
//                             )}

//                             {/* Show clinic name for medical camp */}
//                             {isMedicalCampCampaign(campaign) && getInputFieldValue(campaign, 'camp_clinic_name') && (
//                               <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                                 <EnvironmentOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                                 <Text type="secondary">
//                                   {getInputFieldValue(campaign, 'camp_clinic_name')}
//                                 </Text>
//                               </div>
//                             )}

//                             {/* For medical camp campaigns - only show custom dates if they exist */}
//                             {isMedicalCampCampaign(campaign) && hasCustomDates(campaign) && (
//                               <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                                 <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                                 <Text type="secondary">
//                                   Visit: {dayjs(getInputFieldValue(campaign, 'custom_date_start')).format('MMM DD')} - {dayjs(getInputFieldValue(campaign, 'custom_date_end')).format('MMM DD, YYYY')}
//                                 </Text>
//                               </div>
//                             )}

//                             {getInputFieldValue(campaign, 'closure_days') && (
//                               <div style={{ display: "flex", alignItems: "center" }}>
//                                 <ThunderboltOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                                 <Text type="secondary">
//                                   Duration: {getInputFieldValue(campaign, 'closure_days')} days
//                                 </Text>
//                               </div>
//                             )}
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
//               description="No scheduled campaigns found"
//               image={Empty.PRESENTED_IMAGE_SIMPLE}
//               style={{ padding: "40px 0" }}
//             />
//           )}
//         </Card>
//       </motion.div>

//       {/* Sent Campaigns Section - NEW */}
//       <motion.div
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         transition={{ delay: 0.5 }}
//         style={{ marginBottom: "32px" }}
//       >
//         <Card
//           className="sent-campaigns-card"
//           style={{
//             borderRadius: "16px",
//             background: "white",
//             boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
//             border: "none"
//           }}
//           title={
//             <div style={{ display: "flex", alignItems: "center" }}>
//               <CheckCircleOutlined style={{ marginRight: "12px", color: "#52c41a", fontSize: "20px" }} />
//               <Title level={4} style={{ margin: 0 }}>Sent Campaigns</Title>
//               <Badge
//                 count={sentCampaigns.length}
//                 showZero
//                 overflowCount={999}
//                 style={{ backgroundColor: '#52c41a', marginLeft: "12px" }}
//               />
//             </div>
//           }
//         >
//           {filteredSentCampaigns.length > 0 ? (
//             <Row gutter={[16, 16]}>
//               {filteredSentCampaigns.map((campaign, index) => (
//                 <Col xs={24} sm={12} md={8} lg={6} key={campaign.id}>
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
//                         <Badge status="success" text="Sent" />
//                       </div>

//                       <Meta
//                         title={campaign.message_template__template_name}
//                         description={
//                           <div style={{ marginTop: "12px" }}>
//                             <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                               <SendOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                               <Text type="secondary">
//                                 Sent: {campaign.last_sent_count}
//                               </Text>
//                             </div>

//                             {/* For clinic/hospital closure campaigns */}
//                             {isClinicClosureCampaign(campaign) && getInputFieldValue(campaign, 'closure_start_date') && (
//                               <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                                 <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                                 <Text type="secondary">
//                                   Closure: {dayjs(getInputFieldValue(campaign, 'closure_start_date')).format('MMM DD')} - {dayjs(getInputFieldValue(campaign, 'closure_end_date')).format('MMM DD, YYYY')}
//                                 </Text>
//                               </div>
//                             )}

//                             {/* For medical camp campaigns - show camp date and time */}
//                             {isMedicalCampCampaign(campaign) && getInputFieldValue(campaign, 'camp_date') && (
//                               <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                                 <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                                 <Text type="secondary">
//                                   Camp: {dayjs(getInputFieldValue(campaign, 'camp_date')).format('MMM DD, YYYY')}
//                                 </Text>
//                               </div>
//                             )}

//                             {/* Show camp time if available */}
//                             {isMedicalCampCampaign(campaign) && getInputFieldValue(campaign, 'camp_time_start') && (
//                               <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                                 <TimeIcon style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                                 <Text type="secondary">
//                                   Time: {getInputFieldValue(campaign, 'camp_time_start')} - {getInputFieldValue(campaign, 'camp_time_end')}
//                                 </Text>
//                               </div>
//                             )}

//                             {/* Show clinic name for medical camp */}
//                             {isMedicalCampCampaign(campaign) && getInputFieldValue(campaign, 'camp_clinic_name') && (
//                               <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
//                                 <EnvironmentOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                                 <Text type="secondary">
//                                   {getInputFieldValue(campaign, 'camp_clinic_name')}
//                                 </Text>
//                               </div>
//                             )}

//                             {getInputFieldValue(campaign, 'closure_days') && (
//                               <div style={{ display: "flex", alignItems: "center" }}>
//                                 <ThunderboltOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
//                                 <Text type="secondary">
//                                   Duration: {getInputFieldValue(campaign, 'closure_days')} days
//                                 </Text>
//                               </div>
//                             )}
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
//               description="No sent campaigns found"
//               image={Empty.PRESENTED_IMAGE_SIMPLE}
//               style={{ padding: "40px 0" }}
//             />
//           )}
//         </Card>
//       </motion.div>

//       {/* Campaign Detail Modal */}
//       <Modal
//         title={isEditing ? "Edit Campaign" : "Campaign Details"}
//         open={detailModalVisible}
//         onCancel={() => {
//           setDetailModalVisible(false);
//           setIsEditing(false);
//         }}
//         footer={
//           isEditing ? (
//             <>
//               <Button
//                 icon={<CloseOutlined />}
//                 onClick={handleCancelEdit}
//               >
//                 Cancel
//               </Button>
//               <Button
//                 type="primary"
//                 icon={<SaveOutlined />}
//                 onClick={handleSaveClick}
//                 loading={updateLoading}
//               >
//                 Save Changes
//               </Button>
//             </>
//           ) : (
//             <>
//               <Button
//                 icon={<CloseOutlined />}
//                 onClick={() => setDetailModalVisible(false)}
//               >
//                 Close
//               </Button>
//               <Button
//                 type="primary"
//                 icon={<EditOutlined />}
//                 onClick={handleEditClick}
//               >
//                 Edit Campaign
//               </Button>
//               {selectedCampaign && selectedCampaign.id && (
//                 <Popconfirm
//                   title="Are you sure you want to delete this campaign?"
//                   onConfirm={handleDeleteClick}
//                   okText="Yes"
//                   cancelText="No"
//                 >
//                   <Button
//                     danger
//                     icon={<DeleteOutlined />}
//                     loading={deleteLoading}
//                   >
//                     Delete Campaign
//                   </Button>
//                 </Popconfirm>
//               )}
//             </>
//           )
//         }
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
//                     background: selectedCampaign.total_sent !== undefined || selectedCampaign.last_sent_count !== undefined
//                       ? "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)"
//                       : "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
//                     height: "100%"
//                   }}
//                 >
//                   <Statistic
//                     title="Status"
//                     value={selectedCampaign.total_sent !== undefined ? 'Active' : 
//                            selectedCampaign.last_sent_count !== undefined ? 'Sent' : 'Scheduled'}
//                     prefix={selectedCampaign.total_sent !== undefined ? <PlayCircleOutlined /> : 
//                            selectedCampaign.last_sent_count !== undefined ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
//                     valueStyle={{
//                       color: selectedCampaign.total_sent !== undefined ? "#52c41a" : 
//                              selectedCampaign.last_sent_count !== undefined ? "#52c41a" : "#faad14",
//                       fontSize: "24px"
//                     }}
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
//                     title={selectedCampaign.total_sent !== undefined ? "Total Sent" : "Last Sent Count"}
//                     value={selectedCampaign.total_sent || selectedCampaign.last_sent_count || 0}
//                     prefix={<SendOutlined />}
//                     valueStyle={{ color: "#1890ff", fontSize: "24px" }}
//                   />
//                 </Card>
//               </Col>
//             </Row>

//             {/* Display reserved amount in modal for scheduled campaigns */}
//             {selectedCampaign.reserved_amount !== undefined && (
//               <Row gutter={[24, 24]} style={{ marginTop: "16px" }}>
//                 <Col span={12}>
//                   <Card
//                     size="small"
//                     bordered={false}
//                     style={{
//                       borderRadius: "12px",
//                       background: "linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%)",
//                       height: "100%"
//                     }}
//                   >
//                     <Statistic
//                       title="Reserved Amount"
//                       value={selectedCampaign.reserved_amount}
//                       precision={2}
//                       prefix={<DollarOutlined />}
//                       suffix="credits"
//                       valueStyle={{ color: "#52c41a", fontSize: "24px" }}
//                     />
//                   </Card>
//                 </Col>
//               </Row>
//             )}

//             <div style={{ marginTop: "24px" }}>
//               {isEditing ? (
//                 <Form
//                   form={form}
//                   layout="vertical"
//                   initialValues={{
//                     templateName: selectedCampaign.message_template__template_name,
//                     message: selectedCampaign.message_template__message || '',
//                   }}
//                   onValuesChange={isClinicClosureCampaign(selectedCampaign) ? handleClosureDateChange : undefined}
//                 >
//                   <Form.Item
//                     name="templateName"
//                     label="Template Name"
//                     rules={[{ required: true, message: 'Please enter template name' }]}
//                   >
//                     <Input
//                       placeholder="Enter template name"
//                       disabled={true} // Template name is now read-only
//                       style={{ backgroundColor: "#f5f5f5", cursor: "not-allowed" }}
//                     />
//                   </Form.Item>

//                   {selectedCampaign.input_fields && selectedCampaign.input_fields.length > 0 && (
//                     <>
//                       <Title level={5} style={{ marginTop: "16px", marginBottom: "8px" }}>Campaign Parameters</Title>

//                       {selectedCampaign.input_fields.map((field, index) => {
//                         // Skip custom date fields for medical camp if they're empty
//                         if (isMedicalCampCampaign(selectedCampaign) &&
//                             (field.key === 'custom_date_start' || field.key === 'custom_date_end') &&
//                             !field.value) {
//                           return null;
//                         }

//                         return (
//                           <Form.Item
//                             key={index}
//                             name={field.key}
//                             label={field.key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
//                             rules={[{ required: true, message: `Please enter ${field.key.replace(/_/g, ' ')}` }]}
//                           >
//                             {field.type === 'date' ? (
//                               <DatePicker
//                                 style={{ width: '100%' }}
//                                 format="YYYY-MM-DD"
//                                 placeholder={`Select ${field.key.replace(/_/g, ' ')}`}
//                                 disabled={isClinicClosureCampaign(selectedCampaign) && field.key === 'closure_days'}
//                               />
//                             ) : field.type === 'time' ? (
//                               <TimePicker
//                                 style={{ width: '100%' }}
//                                 format="HH:mm"
//                                 placeholder={`Select ${field.key.replace(/_/g, ' ')}`}
//                               />
//                             ) : field.type === 'number' ? (
//                               <InputNumber
//                                 style={{ width: '100%' }}
//                                 placeholder={`Enter ${field.key.replace(/_/g, ' ')}`}
//                                 min={0}
//                                 disabled={isClinicClosureCampaign(selectedCampaign) && field.key === 'closure_days'}
//                               />
//                             ) : field.type === 'choice' || field.type === 'select' ? (
//                               <Select
//                                 placeholder={`Select ${field.key.replace(/_/g, ' ')}`}
//                               >
//                                 {field.key === 'send_type' && (
//                                   <>
//                                     <Option value="now">Now</Option>
//                                     <Option value="later">Later</Option>
//                                   </>
//                                 )}
//                                 {field.key === 'visit_range' && (
//                                   <>
//                                     <Option value="1m">1 Month</Option>
//                                     <Option value="3m">3 Months</Option>
//                                     <Option value="6m">6 Months</Option>
//                                     <Option value="1y">1 Year</Option>
//                                     <Option value="custom">Custom</Option>
//                                   </>
//                                 )}
//                                 {field.key === 'gender' && (
//                                   <>
//                                     <Option value="all">All</Option>
//                                     <Option value="male">Male</Option>
//                                     <Option value="female">Female</Option>
//                                   </>
//                                 )}
//                               </Select>
//                             ) : (
//                               <Input
//                                 placeholder={`Enter ${field.key.replace(/_/g, ' ')}`}
//                               />
//                             )}
//                           </Form.Item>
//                         );
//                       })}

//                       {/* Add note about auto-calculation for clinic closure campaigns */}
//                       {isClinicClosureCampaign(selectedCampaign) && (
//                         <div style={{
//                           padding: "10px",
//                           background: "#e6f7ff",
//                           borderRadius: "6px",
//                           marginBottom: "16px",
//                           fontSize: "12px",
//                           color: "#1890ff"
//                         }}>
//                           <InfoCircleOutlined style={{ marginRight: "6px" }} />
//                           Note: Closure days will be automatically calculated when you change the closure start and end dates.
//                         </div>
//                       )}
//                     </>
//                   )}
//                 </Form>
//               ) : (
//                 <div style={{
//                   padding: "20px",
//                   background: "#f9f9f9",
//                   borderRadius: "12px",
//                   border: "1px solid #f0f0f0",
//                   fontSize: "16px",
//                   lineHeight: "1.6"
//                 }}>
//                   <p><strong>Template Name:</strong> {selectedCampaign.message_template__template_name}</p>
//                   {selectedCampaign.total_sent !== undefined && (
//                     <p><strong>Total Sent:</strong> {selectedCampaign.total_sent}</p>
//                   )}
//                   {selectedCampaign.last_sent_count !== undefined && (
//                     <p><strong>Last Sent Count:</strong> {selectedCampaign.last_sent_count}</p>
//                   )}

//                   {/* Display reserved amount in modal details */}
//                   {selectedCampaign.reserved_amount !== undefined && (
//                     <p><strong>Reserved Amount:</strong> {selectedCampaign.reserved_amount.toFixed(2)} credits</p>
//                   )}

//                   {/* Display campaign ID for debugging */}
//                   {selectedCampaign.id && (
//                     <p><strong>Campaign ID:</strong> {selectedCampaign.id}</p>
//                   )}

//                   {/* Display scheduled campaign specific data */}
//                   {selectedCampaign.input_fields && selectedCampaign.input_fields.length > 0 && (
//                     <>
//                       <Title level={5} style={{ marginTop: "16px", marginBottom: "8px" }}>Campaign Parameters</Title>
//                       {selectedCampaign.input_fields.map((field, index) => {
//                         // Skip custom date fields for medical camp if they're empty
//                         if (isMedicalCampCampaign(selectedCampaign) &&
//                             (field.key === 'custom_date_start' || field.key === 'custom_date_end') &&
//                             !field.value) {
//                           return null;
//                         }

//                         return (
//                           <p key={index}>
//                             <strong>{field.key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:</strong> {
//                               field.type === 'date' && field.value
//                                 ? dayjs(field.value).format('MMMM DD, YYYY')
//                                 : field.type === 'time' && field.value
//                                 ? field.value
//                                 : field.value
//                             }
//                           </p>
//                         );
//                       })}
//                     </>
//                   )}

//                   {selectedCampaign.message_template__message && (
//                     <p style={{ marginTop: "16px" }}><strong>Message:</strong> {selectedCampaign.message_template__message}</p>
//                   )}
//                 </div>
//               )}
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

//         .ant-form-item-label > label {
//           font-weight: 500;
//         }delete
//       `}</style>
//     </motion.div>
//   );
// };

// export default Campaigns;






import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  Card, Alert, Row, Col, Tag, Select, Switch, Typography,
  Space, Divider, Button, Input, Statistic, Modal, Tooltip,
  Dropdown, Badge, Empty, Form, DatePicker, InputNumber, TimePicker,
  message, Segmented, AutoComplete, Radio, Popconfirm
} from "antd";
import axios from "axios";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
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
  ClearOutlined,
  SaveOutlined,
  CloseOutlined,
  InfoCircleOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined as TimeIcon,
  CheckCircleOutlined,
  DollarOutlined
} from "@ant-design/icons";
import { motion, AnimatePresence } from "framer-motion";

// Extend dayjs with plugins
dayjs.extend(relativeTime);
dayjs.extend(utc);
dayjs.extend(timezone);

const { Option } = Select;
const { Title, Text } = Typography;
const { Search } = Input;
const { Meta } = Card;
const { Group: RadioGroup } = Radio;
const { TextArea } = Input;

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [form] = Form.useForm();
  const [updateLoading, setUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [visitRangeValue, setVisitRangeValue] = useState(null); // Track visit range value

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

  // Sent campaigns state from API - NEW
  const [sentCampaigns, setSentCampaigns] = useState([]);
  const [filteredSentCampaigns, setFilteredSentCampaigns] = useState([]);

  // Helper function to convert visit range abbreviation to full text
  const formatVisitRange = (value) => {
    if (!value) return '';
    
    switch(value) {
      case '1m':
        return '1 Month';
      case '3m':
        return '3 Months';
      case '6m':
        return '6 Months';
      case '1y':
        return '1 Year';
      case 'custom':
        return 'Custom Range';
      default:
        return value;
    }
  };

  // Add this helper function to validate dates for custom date range (past and present only)
  const disabledCustomDate = (current) => {
    // Can not select days after today for custom date range
    return current && current > dayjs().endOf('day');
  };

  // Add this helper function to validate dates for other fields (present and future only)
  const disabledFutureDate = (current) => {
    // Can not select days before today
    return current && current < dayjs().startOf('day');
  };

  // Helper function to validate end time for medical camp campaigns
  const validateEndTime = (_, value) => {
    const startTime = form.getFieldValue('camp_time_start');
    
    if (!value) {
      return Promise.reject(new Error('Please select end time'));
    }
    
    if (!startTime) {
      return Promise.reject(new Error('Please select start time first'));
    }
    
    const start = dayjs(startTime);
    const end = dayjs(value);
    
    if (end.isBefore(start) || end.isSame(start)) {
      return Promise.reject(new Error('End time cannot be earlier than or equal to start time'));
    }
    
    return Promise.resolve();
  };

  // Helper function to validate send date for medical camp campaigns
  const validateSendDate = (_, value) => {
    const campDate = form.getFieldValue('camp_date');
    
    if (!value) {
      return Promise.reject(new Error('Please select send date'));
    }
    
    if (!campDate) {
      return Promise.reject(new Error('Please select camp date first'));
    }
    
    const send = dayjs(value);
    const camp = dayjs(campDate);
    const today = dayjs().startOf('day');
    
    if (send.isBefore(today)) {
      return Promise.reject(new Error('Send date cannot be in the past'));
    }
    
    if (send.isAfter(camp) || send.isSame(camp)) {
      return Promise.reject(new Error('Send date must be before camp date'));
    }
    
    return Promise.resolve();
  };

  // Helper function to validate send date for clinic closure campaigns
  const validateSendDateForClosure = (_, value) => {
    const closureStartDate = form.getFieldValue('closure_start_date');
    
    if (!value) {
      return Promise.reject(new Error('Please select send date'));
    }
    
    if (!closureStartDate) {
      return Promise.reject(new Error('Please select closure start date first'));
    }
    
    const send = dayjs(value);
    const closureStart = dayjs(closureStartDate);
    const today = dayjs().startOf('day');
    
    if (send.isBefore(today)) {
      return Promise.reject(new Error('Send date cannot be in the past'));
    }
    
    if (send.isAfter(closureStart) || send.isSame(closureStart)) {
      return Promise.reject(new Error('Send date must be before closure start date'));
    }
    
    return Promise.resolve();
  };

  // Helper function to disable send dates that are in the past or on/after camp date
  const disabledSendDate = (current) => {
    const campDate = form.getFieldValue('camp_date');
    const today = dayjs().startOf('day');
    
    if (!campDate) {
      // If no camp date selected, only allow dates from today onwards
      return current && current < today;
    }
    
    const camp = dayjs(campDate);
    // Disable dates before today or on/after camp date
    return current && (current < today || current.isAfter(camp) || current.isSame(camp));
  };

  // Helper function to disable send dates for clinic closure campaigns
  const disabledSendDateForClosure = (current) => {
    const closureStartDate = form.getFieldValue('closure_start_date');
    const today = dayjs().startOf('day');
    
    if (!closureStartDate) {
      // If no closure start date selected, only allow dates from today onwards
      return current && current < today;
    }
    
    const closureStart = dayjs(closureStartDate);
    // Disable dates before today or on/after closure start date
    return current && (current < today || current.isAfter(closureStart) || current.isSame(closureStart));
  };

  // Helper function to disable end times that are before start time
  const disabledEndTime = (current) => {
    const startTime = form.getFieldValue('camp_time_start');
    if (!startTime) {
      // If no start time selected, disable all times
      return true;
    }
    
    const start = dayjs(startTime);
    return current && (current.isBefore(start) || current.isSame(start));
  };

  // Helper function to check if campaign is sent - FIXED with null check
  const isSentCampaign = (campaign) => {
    if (!campaign || !campaign.id) return false;
    // Check if campaign exists in sentCampaigns array
    return sentCampaigns.some(sentCampaign => sentCampaign.id === campaign.id);
  };

  // Helper function to filter out age fields from input_fields
  const filterInputFields = (inputFields) => {
    if (!inputFields) return [];
    return inputFields.filter(field => 
      field.key !== 'age_min' && field.key !== 'age_max'
    );
  };

  // Helper function to format the sent date and time - UPDATED FORMAT
  const formatSentDateTime = (sentDateTime) => {
    if (!sentDateTime) return null;
    
    // Parse the ISO date string and format it in the requested format
    const date = dayjs(sentDateTime);
    
    // Format as "MMMM DD, YYYY at h:mm A" (e.g., "November 02, 2025 at 2:51 PM")
    return date.format('MMMM DD, YYYY [at] h:mm A');
  };

  // NEW: Helper function to filter input fields for display in Sent Campaigns
  const filterInputFieldsForSentCampaigns = (inputFields) => {
    if (!inputFields) return [];
    return inputFields.filter(field => 
      field.key !== 'age_min' && 
      field.key !== 'age_max' &&
      field.key !== 'send_date' 
    );
  };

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
        console.log('API Response:', data); // Debug log

        setStats({
          total_campaigns: data.total_campaigns,
          active_campaigns_count: data.active_campaigns_count,
          inactive_campaigns_count: data.inactive_campaigns_count,
          scheduled_campaigns_count: data.scheduled_campaigns_count
        });
        setActiveCampaigns(data.active_campaigns || []);
        setCampaigns(data.active_campaigns || []);
        setFilteredCampaigns(data.active_campaigns || []);

        // Set scheduled campaigns with proper IDs
        const scheduled = data.scheduled_campaigns || [];
        console.log('Scheduled campaigns:', scheduled); // Debug log
        setScheduledCampaigns(scheduled);
        setFilteredScheduledCampaigns(scheduled);

        // Set sent campaigns - NEW
        const sent = data.sent_campaigns || [];
        console.log('Sent campaigns:', sent); // Debug log
        setSentCampaigns(sent);
        setFilteredSentCampaigns(sent);

        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching campaign stats:", err);
        setError(err);
        setLoading(false);
      });
  }, [selectedDoctor, selectedBranch]);

  // Function to update a campaign via API
  const updateCampaign = useCallback((campaignId, inputFields) => {
    setUpdateLoading(true);

    const payload = {
      input_fields: inputFields.map(field => ({
        key: field.key,
        type: field.type,
        value: field.value
      }))
    };

    console.log('Updating campaign:', campaignId, payload); // Debug log

    // Try different possible endpoints
    const endpoints = [
      `https://apidemo.welldonehealth.in/apiV1/message-campaign/${campaignId}/`,
      `https://apidemo.welldonehealth.in/message-campaign/${campaignId}/`,
      `https://apidemo.welldonehealth.in/apiV1/campaign/${campaignId}/`,
      `https://apidemo.welldonehealth.in/campaign/${campaignId}/`
    ];

    // Try the first endpoint (most likely)
    axios.put(endpoints[0], payload, {
      headers: {
        'Content-Type': 'application/json',
      }
    })
      .then(response => {
        console.log('Update response:', response.data); // Debug log
        message.success('Campaign updated successfully!');
        setUpdateLoading(false);
        fetchCampaignStats(); // Refresh the data
        return response.data;
      })
      .catch(err => {
        console.error("Error updating campaign:", err);
        if (err.response) {
          console.error('Error response:', err.response.data);
          console.error('Error status:', err.response.status);
          console.error('Error headers:', err.response.headers);

          if (err.response.status === 404) {
            message.error('Campaign not found. The endpoint may be incorrect.');
          } else if (err.response.status === 400) {
            const errorData = err.response.data;
            let errorMessage = 'Validation error:';
            if (typeof errorData === 'object') {
              Object.keys(errorData).forEach(key => {
                errorMessage += `\n${key}: ${Array.isArray(errorData[key]) ? errorData[key].join(', ') : errorData[key]}`;
              });
            } else {
              errorMessage = errorData.detail || errorMessage;
            }
            message.error(errorMessage);
          } else {
            message.error(`Failed to update campaign: ${err.response.data.detail || 'Please try again.'}`);
          }
        } else {
          message.error('Failed to update campaign. Please try again.');
        }
        setUpdateLoading(false);
        throw err;
      });
  }, [fetchCampaignStats]);

  // Function to delete a campaign via API
  const deleteCampaign = useCallback((campaignId) => {
    setDeleteLoading(true);

    console.log('Deleting campaign:', campaignId); // Debug log

    // Try different possible endpoints
    const endpoints = [
      `https://apidemo.welldonehealth.in/apiV1/message-campaign/${campaignId}/`,
      `https://apidemo.welldonehealth.in/message-campaign/${campaignId}/`,
      `https://apidemo.welldonehealth.in/apiV1/campaign/${campaignId}/`,
      `https://apidemo.welldonehealth.in/campaign/${campaignId}/`
    ];

    // Try the first endpoint (most likely)
    axios.delete(endpoints[0])
      .then(response => {
        console.log('Delete response:', response); // Debug log
        message.success('Campaign deleted successfully!');
        setDeleteLoading(false);
        fetchCampaignStats(); // Refresh the data
        setDetailModalVisible(false); // Close the modal
        return response.data;
      })
      .catch(err => {
        console.error("Error deleting campaign:", err);
        if (err.response) {
          console.error('Error response:', err.response.data);
          console.error('Error status:', err.response.status);

          if (err.response.status === 404) {
            message.error('Campaign not found. The endpoint may be incorrect.');
          } else if (err.response.status === 400) {
            const errorData = err.response.data;
            let errorMessage = 'Cannot delete campaign:';
            if (typeof errorData === 'object') {
              Object.keys(errorData).forEach(key => {
                errorMessage += `\n${key}: ${Array.isArray(errorData[key]) ? errorData[key].join(', ') : errorData[key]}`;
              });
            } else {
              errorMessage = errorData.detail || errorMessage;
            }
            message.error(errorMessage);
          } else {
            message.error(`Failed to delete campaign: ${err.response.data.detail || 'Please try again.'}`);
          }
        } else {
          message.error('Failed to delete campaign. Please try again.');
        }
        setDeleteLoading(false);
        throw err;
      });
  }, [fetchCampaignStats]);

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

    // Also filter sent campaigns - NEW
    const filteredSent = sentCampaigns.filter((campaign) => {
      let matchesSearch = true;
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        matchesSearch = campaign.message_template__template_name?.toLowerCase().includes(query);
      }
      return matchesSearch;
    });
    setFilteredSentCampaigns(filteredSent);
  }, [campaigns, scheduledCampaigns, sentCampaigns, searchQuery]);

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
    setIsEditing(false);
    
    // Set visit range value when viewing details
    if (campaign.input_fields) {
      const visitRangeField = campaign.input_fields.find(f => f.key === 'visit_range');
      if (visitRangeField) {
        setVisitRangeValue(visitRangeField.value);
      }
    }
    
    setDetailModalVisible(true);
  };

  const handleEditClick = () => {
    // Don't allow editing for sent campaigns
    if (selectedCampaign && isSentCampaign(selectedCampaign)) {
      message.warning('Sent campaigns cannot be edited.');
      return;
    }
    
    setIsEditing(true);
    // Initialize form with current campaign data
    if (selectedCampaign) {
      const formData = {
        templateName: selectedCampaign.message_template__template_name,
        message: selectedCampaign.message_template__message || '',
      };

      // Add input fields to form data if they exist
      if (selectedCampaign.input_fields && selectedCampaign.input_fields.length > 0) {
        selectedCampaign.input_fields.forEach(field => {
          if (field.type === 'date' && field.value) {
            formData[field.key] = dayjs(field.value);
          } else if (field.type === 'time' && field.value) {
            // Parse time in 12-hour format if needed
            formData[field.key] = dayjs(field.value, ['h:mm A', 'HH:mm']);
          } else {
            formData[field.key] = field.value;
          }
          
          // Set visit range value when editing
          if (field.key === 'visit_range') {
            setVisitRangeValue(field.value);
          }
        });
      }

      form.setFieldsValue(formData);
    }
  };

  const handleSaveClick = () => {
    form.validateFields()
      .then(values => {
        // Create updated campaign object
        const updatedCampaign = { ...selectedCampaign };

        // Update input fields if they exist
        if (updatedCampaign.input_fields && updatedCampaign.input_fields.length > 0) {
          updatedCampaign.input_fields = updatedCampaign.input_fields.map(field => {
            const newValue = values[field.key];
            return {
              ...field,
              value: field.type === 'date' && newValue
                ? newValue.format('YYYY-MM-DD')
                : field.type === 'time' && newValue
                ? newValue.format('h:mm A') // Changed from 'HH:mm' to 'h:mm A' for 12-hour format
                : newValue
            };
          });
        }

        // For scheduled campaigns, make API call to update
        if (updatedCampaign.id) {
          updateCampaign(updatedCampaign.id, updatedCampaign.input_fields)
            .then(() => {
              setIsEditing(false);
            })
            .catch(error => {
              console.error('Error updating campaign:', error);
              // Error is already handled in updateCampaign function
            });
        } else {
          // For active campaigns, just update local state
          setSelectedCampaign(updatedCampaign);

          // Update the campaign in the appropriate list
          if (updatedCampaign.total_sent !== undefined) {
            // Active campaign
            const updatedActiveCampaigns = activeCampaigns.map(campaign =>
              campaign.message_template__template_name === selectedCampaign.message_template__template_name
                ? updatedCampaign
                : campaign
            );
            setActiveCampaigns(updatedActiveCampaigns);
            setCampaigns(updatedActiveCampaigns);
            setFilteredCampaigns(updatedActiveCampaigns);
          }

          setIsEditing(false);
          message.success('Campaign updated successfully!');
        }
      })
      .catch(error => {
        console.error('Validation error:', error);
        // Only show error message if there are actual validation errors
        if (error.errorFields && error.errorFields.length > 0) {
          message.error('Please fix the errors in the form');
        }
      });
  };

  const handleDeleteClick = () => {
    if (selectedCampaign && selectedCampaign.id) {
      deleteCampaign(selectedCampaign.id);
    } else {
      message.error('Cannot delete this campaign');
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  // Handle visit range change
  const handleVisitRangeChange = (value) => {
    setVisitRangeValue(value);
    
    // Clear custom date fields when not using custom range
    if (value !== 'custom') {
      form.setFieldsValue({
        custom_date_start: null,
        custom_date_end: null
      });
    }
  };

  // Handle start time change - clear end time if it becomes invalid
  const handleStartTimeChange = (time) => {
    const endTime = form.getFieldValue('camp_time_end');
    if (time && endTime) {
      const start = dayjs(time);
      const end = dayjs(endTime);
      if (end.isBefore(start) || end.isSame(start)) {
        form.setFieldsValue({ camp_time_end: null });
      }
    }
  };

  // Handle camp date change - clear send date if it becomes invalid
  const handleCampDateChange = (date) => {
    const sendDate = form.getFieldValue('send_date');
    if (date && sendDate) {
      const camp = dayjs(date);
      const send = dayjs(sendDate);
      const today = dayjs().startOf('day');
      
      if (send.isBefore(today) || send.isAfter(camp) || send.isSame(camp)) {
        form.setFieldsValue({ send_date: null });
      }
    }
  };

  // Handle closure start date change - clear send date if it becomes invalid
  const handleClosureStartDateChange = (date) => {
    const sendDate = form.getFieldValue('send_date');
    if (date && sendDate) {
      const closureStart = dayjs(date);
      const send = dayjs(sendDate);
      const today = dayjs().startOf('day');
      
      if (send.isBefore(today) || send.isAfter(closureStart) || send.isSame(closureStart)) {
        form.setFieldsValue({ send_date: null });
      }
    }
  };

  // Helper function to get input field value
  const getInputFieldValue = (campaign, key) => {
    if (!campaign.input_fields) return null;
    const field = campaign.input_fields.find(f => f.key === key);
    return field ? field.value : null;
  };

  // Calculate closure days when closure dates change
  const calculateClosureDays = (startDate, endDate) => {
    if (!startDate || !endDate) return 0;
    return dayjs(endDate).diff(dayjs(startDate), 'days') + 1; // +1 to include both start and end dates
  };

  // Handle date changes for closure dates
  const handleClosureDateChange = (changedValues, allValues) => {
    if (changedValues.closure_start_date || changedValues.closure_end_date) {
      const startDate = allValues.closure_start_date || changedValues.closure_start_date;
      const endDate = allValues.closure_end_date || changedValues.closure_end_date;

      if (startDate && endDate) {
        const days = calculateClosureDays(startDate, endDate);
        form.setFieldsValue({ closure_days: days });
      }
    }
  };

  // Check if campaign is a clinic/hospital closure type
  const isClinicClosureCampaign = (campaign) => {
    if (!campaign || !campaign.message_template__template_name) return false;
    return campaign.message_template__template_name.toLowerCase().includes('clinic') ||
      campaign.message_template__template_name.toLowerCase().includes('hospital') ||
      campaign.message_template__template_name.toLowerCase().includes('closure');
  };

  // Check if campaign is a medical camp type
  const isMedicalCampCampaign = (campaign) => {
    if (!campaign || !campaign.message_template__template_name) return false;
    return campaign.message_template__template_name.toLowerCase().includes('medical camp');
  };

  // Check if custom dates are available for medical camp
  const hasCustomDates = (campaign) => {
    if (!campaign || !campaign.input_fields) return false;
    const hasStartDate = campaign.input_fields.some(f => f.key === 'custom_date_start' && f.value);
    const hasEndDate = campaign.input_fields.some(f => f.key === 'custom_date_end' && f.value);
    return hasStartDate && hasEndDate;
  };

  // Check if visit range is custom
  const isVisitRangeCustom = (campaign) => {
    if (!campaign || !campaign.input_fields) return false;
    const visitRangeField = campaign.input_fields.find(f => f.key === 'visit_range');
    return visitRangeField && visitRangeField.value === 'custom';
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
                <Col xs={24} sm={12} md={8} lg={6} key={campaign.id}>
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
                        </Button>,
                        // <Popconfirm
                        //   title="Are you sure you want to delete this campaign?"
                        //   onConfirm={() => deleteCampaign(campaign.id)}
                        //   okText="Yes"
                        //   cancelText="No"
                        // >
                        //   <Button
                        //     danger
                        //     size="small"
                        //     icon={<DeleteOutlined />}
                        //     loading={deleteLoading}
                        //   >
                        //     Delete
                        //   </Button>
                        // </Popconfirm>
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
                                Scheduled: {getInputFieldValue(campaign, 'send_date') ? dayjs(getInputFieldValue(campaign, 'send_date')).format('MMM DD, YYYY') : 'Not set'}
                              </Text>
                            </div>

                            {/* Display scheduled_count from API */}
                            {campaign.scheduled_count !== undefined && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <SendOutlined style={{ marginRight: "8px", color: "#faad14" }} />
                                <Text type="secondary">
                                  Scheduled Count: {campaign.scheduled_count}
                                </Text>
                              </div>
                            )}

                            {/* Display reserved amount */}
                            {campaign.reserved_amount !== undefined && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <DollarOutlined style={{ marginRight: "8px", color: "#52c41a" }} />
                                <Text type="secondary">
                                  Reserved: {campaign.reserved_amount.toFixed(2)} credits
                                </Text>
                              </div>
                            )}

                            {/* For clinic/hospital closure campaigns */}
                            {isClinicClosureCampaign(campaign) && getInputFieldValue(campaign, 'closure_start_date') && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Closure: {dayjs(getInputFieldValue(campaign, 'closure_start_date')).format('MMM DD')} - {dayjs(getInputFieldValue(campaign, 'closure_end_date')).format('MMM DD, YYYY')}
                                </Text>
                              </div>
                            )}

                            {/* For medical camp campaigns - show camp date and time */}
                            {isMedicalCampCampaign(campaign) && getInputFieldValue(campaign, 'camp_date') && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Camp: {dayjs(getInputFieldValue(campaign, 'camp_date')).format('MMM DD, YYYY')}
                                </Text>
                              </div>
                            )}

                            {/* Show camp time if available */}
                            {isMedicalCampCampaign(campaign) && getInputFieldValue(campaign, 'camp_time_start') && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <TimeIcon style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Time: {getInputFieldValue(campaign, 'camp_time_start')} - {getInputFieldValue(campaign, 'camp_time_end')}
                                </Text>
                              </div>
                            )}

                            {/* Show clinic name for medical camp */}
                            {isMedicalCampCampaign(campaign) && getInputFieldValue(campaign, 'camp_clinic_name') && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <EnvironmentOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  {getInputFieldValue(campaign, 'camp_clinic_name')}
                                </Text>
                              </div>
                            )}

                            {/* For medical camp campaigns - only show custom dates if they exist and visit range is custom */}
                            {isMedicalCampCampaign(campaign) && hasCustomDates(campaign) && isVisitRangeCustom(campaign) && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Visit: {dayjs(getInputFieldValue(campaign, 'custom_date_start')).format('MMM DD')} - {dayjs(getInputFieldValue(campaign, 'custom_date_end')).format('MMM DD, YYYY')}
                                </Text>
                              </div>
                            )}

                            {/* Display visit range with full text */}
                            {getInputFieldValue(campaign, 'visit_range') && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <HistoryOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Patient Visit Range: {formatVisitRange(getInputFieldValue(campaign, 'visit_range'))}
                                </Text>
                              </div>
                            )}

                            {getInputFieldValue(campaign, 'closure_days') && (
                              <div style={{ display: "flex", alignItems: "center" }}>
                                <ThunderboltOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Duration: {getInputFieldValue(campaign, 'closure_days')} days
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

      {/* Sent Campaigns Section - NEW */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        style={{ marginBottom: "32px" }}
      >
        <Card
          className="sent-campaigns-card"
          style={{
            borderRadius: "16px",
            background: "white",
            boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
            border: "none"
          }}
          title={
            <div style={{ display: "flex", alignItems: "center" }}>
              <CheckCircleOutlined style={{ marginRight: "12px", color: "#52c41a", fontSize: "20px" }} />
              <Title level={4} style={{ margin: 0 }}>Sent Campaigns</Title>
              <Badge
                count={sentCampaigns.length}
                showZero
                overflowCount={999}
                style={{ backgroundColor: '#52c41a', marginLeft: "12px" }}
              />
            </div>
          }
        >
          {filteredSentCampaigns.length > 0 ? (
            <Row gutter={[16, 16]}>
              {filteredSentCampaigns.map((campaign, index) => (
                <Col xs={24} sm={12} md={8} lg={6} key={campaign.id}>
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
                        <Badge status="success" text="Sent" />
                      </div>

                      <Meta
                        title={campaign.message_template__template_name}
                        description={
                          <div style={{ marginTop: "12px" }}>
                            {/* Display sent date and time with new format - REMOVED "Send Date" field */}
                            {campaign.sent_time_and_date && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Sent: {formatSentDateTime(campaign.sent_time_and_date)}
                                </Text>
                              </div>
                            )}

                            {/* Only show sent count if it has a value */}
                            {campaign.last_sent_count !== undefined && campaign.last_sent_count !== null && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <SendOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Sent Count: {campaign.last_sent_count}
                                </Text>
                              </div>
                            )}

                            {/* For clinic/hospital closure campaigns - only show if dates have values */}
                            {isClinicClosureCampaign(campaign) && 
                             getInputFieldValue(campaign, 'closure_start_date') && 
                             getInputFieldValue(campaign, 'closure_end_date') && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Closure: {dayjs(getInputFieldValue(campaign, 'closure_start_date')).format('MMM DD')} - {dayjs(getInputFieldValue(campaign, 'closure_end_date')).format('MMM DD, YYYY')}
                                </Text>
                              </div>
                            )}

                            {/* For medical camp campaigns - only show camp date if it has a value */}
                            {isMedicalCampCampaign(campaign) && getInputFieldValue(campaign, 'camp_date') && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Camp: {dayjs(getInputFieldValue(campaign, 'camp_date')).format('MMM DD, YYYY')}
                                </Text>
                              </div>
                            )}

                            {/* Show camp time only if it has a value */}
                            {isMedicalCampCampaign(campaign) && 
                             getInputFieldValue(campaign, 'camp_time_start') && 
                             getInputFieldValue(campaign, 'camp_time_end') && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <TimeIcon style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Time: {getInputFieldValue(campaign, 'camp_time_start')} - {getInputFieldValue(campaign, 'camp_time_end')}
                                </Text>
                              </div>
                            )}

                            {/* Show clinic name only if it has a value */}
                            {isMedicalCampCampaign(campaign) && getInputFieldValue(campaign, 'camp_clinic_name') && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <EnvironmentOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  {getInputFieldValue(campaign, 'camp_clinic_name')}
                                </Text>
                              </div>
                            )}

                            {/* For medical camp campaigns - only show custom dates if they exist and visit range is custom */}
                            {isMedicalCampCampaign(campaign) && 
                             hasCustomDates(campaign) && 
                             isVisitRangeCustom(campaign) && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <CalendarOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Visit: {dayjs(getInputFieldValue(campaign, 'custom_date_start')).format('MMM DD')} - {dayjs(getInputFieldValue(campaign, 'custom_date_end')).format('MMM DD, YYYY')}
                                </Text>
                              </div>
                            )}

                            {/* Display visit range with full text */}
                            {getInputFieldValue(campaign, 'visit_range') && (
                              <div style={{ display: "flex", alignItems: "center", marginBottom: "8px" }}>
                                <HistoryOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Patient Visit Range: {formatVisitRange(getInputFieldValue(campaign, 'visit_range'))}
                                </Text>
                              </div>
                            )}

                            {/* Show duration only if it has a value */}
                            {getInputFieldValue(campaign, 'closure_days') && (
                              <div style={{ display: "flex", alignItems: "center" }}>
                                <ThunderboltOutlined style={{ marginRight: "8px", color: "#8c8c8c" }} />
                                <Text type="secondary">
                                  Duration: {getInputFieldValue(campaign, 'closure_days')} days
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
              description="No sent campaigns found"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              style={{ padding: "40px 0" }}
            />
          )}
        </Card>
      </motion.div>

      {/* Campaign Detail Modal */}
      <Modal
        title={isEditing ? "Edit Campaign" : "Campaign Details"}
        open={detailModalVisible}
        onCancel={() => {
          setDetailModalVisible(false);
          setIsEditing(false);
          setVisitRangeValue(null);
        }}
        footer={
          isEditing ? (
            // Edit mode footer - only show for non-sent campaigns
            selectedCampaign && !isSentCampaign(selectedCampaign) ? (
              <>
                <Button
                  icon={<CloseOutlined />}
                  onClick={handleCancelEdit}
                >
                  Cancel
                </Button>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  onClick={handleSaveClick}
                  loading={updateLoading}
                >
                  Save Changes
                </Button>
              </>
            ) : (
              // For sent campaigns in edit mode (shouldn't happen), just show close button
              <Button
                icon={<CloseOutlined />}
                onClick={handleCancelEdit}
              >
                Close
              </Button>
            )
          ) : (
            // View mode footer - conditionally show buttons based on campaign type
            <>
              <Button
                icon={<CloseOutlined />}
                onClick={() => {
                  setDetailModalVisible(false);
                  setVisitRangeValue(null);
                }}
              >
                Close
              </Button>
              
              {/* Show Edit button for ALL campaigns except sent campaigns */}
              {selectedCampaign && !isSentCampaign(selectedCampaign) && (
                <Button
                  type="primary"
                  icon={<EditOutlined />}
                  onClick={handleEditClick}
                >
                  Edit Campaign
                </Button>
              )}
              
              {/* Show Delete button for scheduled campaigns (with ID) that are not sent */}
              {selectedCampaign && selectedCampaign.id && !isSentCampaign(selectedCampaign) && (
                <Popconfirm
                  title="Are you sure you want to delete this campaign?"
                  onConfirm={handleDeleteClick}
                  okText="Yes"
                  cancelText="No"
                >
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    loading={deleteLoading}
                  >
                    Delete Campaign
                  </Button>
                </Popconfirm>
              )}
            </>
          )
        }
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
                    background: isSentCampaign(selectedCampaign) 
                      ? "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)"
                      : selectedCampaign.total_sent !== undefined 
                      ? "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)"
                      : "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
                    height: "100%"
                  }}
                >
                  <Statistic
                    title="Status"
                    value={isSentCampaign(selectedCampaign) ? 'Sent' : 
                           selectedCampaign.total_sent !== undefined ? 'Active' : 'Scheduled'}
                    prefix={isSentCampaign(selectedCampaign) ? <CheckCircleOutlined /> :
                           selectedCampaign.total_sent !== undefined ? <PlayCircleOutlined /> : <ClockCircleOutlined />}
                    valueStyle={{
                      color: isSentCampaign(selectedCampaign) ? "#52c41a" :
                             selectedCampaign.total_sent !== undefined ? "#52c41a" : "#faad14",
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
                    title={
                      isSentCampaign(selectedCampaign) ? "Sent Count" : 
                      selectedCampaign.total_sent !== undefined ? "Total Sent" : 
                      "Scheduled"
                    }
                    value={
                      isSentCampaign(selectedCampaign) ? selectedCampaign.last_sent_count :
                      selectedCampaign.total_sent !== undefined ? selectedCampaign.total_sent :
                      selectedCampaign.scheduled_count || 0  // Show the actual scheduled count as the main value
                    }
                    prefix={<SendOutlined />}
                    valueStyle={{ color: "#1890ff", fontSize: "24px" }}
                  />
                </Card>
              </Col>
            </Row>

            {/* Display sent date and time in modal for sent campaigns */}
            {isSentCampaign(selectedCampaign) && selectedCampaign.sent_time_and_date && (
              <Row gutter={[24, 24]} style={{ marginTop: "16px" }}>
                <Col span={12}>
                  <Card
                    size="small"
                    bordered={false}
                    style={{
                      borderRadius: "12px",
                      background: "linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%)",
                      height: "100%"
                    }}
                  >
                    <Statistic
                      title="Sent Date & Time"
                      value={formatSentDateTime(selectedCampaign.sent_time_and_date)}
                      prefix={<CalendarOutlined />}
                      valueStyle={{ color: "#1890ff", fontSize: "20px" }}
                    />
                  </Card>
                </Col>
              </Row>
            )}

            {/* Display reserved amount in modal for scheduled campaigns */}
            {selectedCampaign.reserved_amount !== undefined && (
              <Row gutter={[24, 24]} style={{ marginTop: "16px" }}>
                <Col span={12}>
                  <Card
                    size="small"
                    bordered={false}
                    style={{
                      borderRadius: "12px",
                      background: "linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%)",
                      height: "100%"
                    }}
                  >
                    <Statistic
                      title="Reserved Amount"
                      value={selectedCampaign.reserved_amount}
                      precision={2}
                      prefix={<DollarOutlined />}
                      suffix="credits"
                      valueStyle={{ color: "#52c41a", fontSize: "24px" }}
                    />
                  </Card>
                </Col>
              </Row>
            )}

            <div style={{ marginTop: "24px" }}>
              {isEditing ? (
                // Only allow editing for non-sent campaigns
                selectedCampaign && !isSentCampaign(selectedCampaign) ? (
                  <Form
                    form={form}
                    layout="vertical"
                    initialValues={{
                      templateName: selectedCampaign.message_template__template_name,
                      message: selectedCampaign.message_template__message || '',
                    }}
                    onValuesChange={(changedValues, allValues) => {
                      // Handle visit range change
                      if (changedValues.visit_range) {
                        handleVisitRangeChange(changedValues.visit_range);
                      }
                      
                      // Handle closure date changes for clinic closure campaigns
                      if (isClinicClosureCampaign(selectedCampaign)) {
                        handleClosureDateChange(changedValues, allValues);
                      }

                      // Handle start time change for medical camp campaigns
                      if (isMedicalCampCampaign(selectedCampaign) && changedValues.camp_time_start) {
                        handleStartTimeChange(changedValues.camp_time_start);
                      }

                      // Handle camp date change for medical camp campaigns
                      if (isMedicalCampCampaign(selectedCampaign) && changedValues.camp_date) {
                        handleCampDateChange(changedValues.camp_date);
                      }

                      // Handle closure start date change for clinic closure campaigns
                      if (isClinicClosureCampaign(selectedCampaign) && changedValues.closure_start_date) {
                        handleClosureStartDateChange(changedValues.closure_start_date);
                      }
                    }}
                  >
                    <Form.Item
                      name="templateName"
                      label="Template Name"
                      rules={[{ required: true, message: 'Please enter template name' }]}
                    >
                      <Input
                        placeholder="Enter template name"
                        disabled={true} // Template name is now read-only
                        style={{ backgroundColor: "#f5f5f5", cursor: "not-allowed" }}
                      />
                    </Form.Item>

                    {selectedCampaign.input_fields && selectedCampaign.input_fields.length > 0 && (
                      <>
                        <Title level={5} style={{ marginTop: "16px", marginBottom: "8px" }}>Campaign Parameters</Title>

                        {filterInputFields(selectedCampaign.input_fields).map((field, index) => {
                          // Skip custom date fields for ALL campaigns if visit range is not custom
                          if ((field.key === 'custom_date_start' || field.key === 'custom_date_end') &&
                              visitRangeValue !== 'custom') {
                            return null;
                          }

                          return (
                            <Form.Item
                              key={index}
                              name={field.key}
                              label={
                                field.key === 'visit_range' 
                                  ? 'Patient Visit Range' 
                                  : field.key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
                              }
                              rules={[
                                { required: true, message: `Please enter ${field.key.replace(/_/g, ' ')}` },
                                // Add custom validation for end time in medical camp campaigns
                                ...(isMedicalCampCampaign(selectedCampaign) && field.key === 'camp_time_end' 
                                  ? [{ validator: validateEndTime }] 
                                  : []),
                                // Add custom validation for send date in medical camp campaigns
                                ...(isMedicalCampCampaign(selectedCampaign) && field.key === 'send_date' 
                                  ? [{ validator: validateSendDate }] 
                                  : []),
                                // Add custom validation for send date in clinic closure campaigns
                                ...(isClinicClosureCampaign(selectedCampaign) && field.key === 'send_date' 
                                  ? [{ validator: validateSendDateForClosure }] 
                                  : [])
                              ]}
                            >
                              {field.type === 'date' ? (
                                <DatePicker
                                  style={{ width: '100%' }}
                                  format="YYYY-MM-DD"
                                  placeholder={`Select ${field.key === 'visit_range' ? 'Patient Visit Range' : field.key.replace(/_/g, ' ')}`}
                                  disabled={isClinicClosureCampaign(selectedCampaign) && field.key === 'closure_days'}
                                  // Apply different date validation based on field type
                                  disabledDate={
                                    field.key === 'custom_date_start' || field.key === 'custom_date_end' 
                                      ? disabledCustomDate // Past and present only for custom dates
                                      : field.key === 'send_date' && isMedicalCampCampaign(selectedCampaign)
                                      ? disabledSendDate // Send date must be between today and camp date
                                      : field.key === 'send_date' && isClinicClosureCampaign(selectedCampaign)
                                      ? disabledSendDateForClosure // Send date must be between today and closure start date
                                      : disabledFutureDate // Present and future only for other dates
                                  }
                                  onChange={
                                    field.key === 'camp_date' && isMedicalCampCampaign(selectedCampaign)
                                      ? handleCampDateChange
                                      : field.key === 'closure_start_date' && isClinicClosureCampaign(selectedCampaign)
                                      ? handleClosureStartDateChange
                                      : undefined
                                  }
                                />
                              ) : field.type === 'time' ? (
                                <TimePicker
                                  style={{ width: '100%' }}
                                  format="h:mm A" // Changed from "HH:mm" to "h:mm A" for 12-hour format
                                  placeholder={`Select ${field.key.replace(/_/g, ' ')}`}
                                  use12Hours={true} // Added to enable 12-hour format with AM/PM
                                  showNow={false} // Remove "Now" button
                                  needConfirm={false} // Remove "OK" button
                                  // Apply time restrictions for end time in medical camp campaigns
                                  disabledTime={
                                    isMedicalCampCampaign(selectedCampaign) && field.key === 'camp_time_end' 
                                      ? disabledEndTime 
                                      : undefined
                                  }
                                />
                              ) : field.type === 'number' ? (
                                <InputNumber
                                  style={{ width: '100%' }}
                                  placeholder={`Enter ${field.key.replace(/_/g, ' ')}`}
                                  min={0}
                                  disabled={isClinicClosureCampaign(selectedCampaign) && field.key === 'closure_days'}
                                />
                              ) : field.type === 'choice' || field.type === 'select' ? (
                                <Select
                                  placeholder={`Select ${field.key === 'visit_range' ? 'Patient Visit Range' : field.key.replace(/_/g, ' ')}`}
                                  onChange={field.key === 'visit_range' ? handleVisitRangeChange : undefined}
                                >
                                  {field.key === 'send_type' && (
                                    <>
                                      <Option value="later">Later</Option>
                                    </>
                                  )}
                                  {field.key === 'visit_range' && (
                                    <>
                                      <Option value="1m">1 Month</Option>
                                      <Option value="3m">3 Months</Option>
                                      <Option value="6m">6 Months</Option>
                                      <Option value="1y">1 Year</Option>
                                      <Option value="custom">Custom</Option>
                                    </>
                                  )}
                                  {field.key === 'gender' && (
                                    <>
                                      <Option value="all">All</Option>
                                      <Option value="male">Male</Option>
                                      <Option value="female">Female</Option>
                                    </>
                                  )}
                                </Select>
                              ) : (
                                <Input
                                  placeholder={`Enter ${field.key.replace(/_/g, ' ')}`}
                                />
                              )}
                            </Form.Item>
                          );
                        })}

                        {/* Add note about auto-calculation for clinic closure campaigns */}
                        {isClinicClosureCampaign(selectedCampaign) && (
                          <div style={{
                            padding: "10px",
                            background: "#e6f7ff",
                            borderRadius: "6px",
                            marginBottom: "16px",
                            fontSize: "12px",
                            color: "#1890ff"
                          }}>
                            <InfoCircleOutlined style={{ marginRight: "6px" }} />
                            Note: Closure days will be automatically calculated when you change the closure start and end dates.
                          </div>
                        )}

                        {/* Add note about time validation for medical camp campaigns */}
                        {isMedicalCampCampaign(selectedCampaign) && (
                          <div style={{
                            padding: "10px",
                            background: "#fff7e6",
                            borderRadius: "6px",
                            marginBottom: "16px",
                            fontSize: "12px",
                            color: "#fa8c16",
                            border: "1px solid #ffd591"
                          }}>
                            <InfoCircleOutlined style={{ marginRight: "6px" }} />
                            Note: End time must be after start time. Please select start time first, then choose an end time that comes after it.
                          </div>
                        )}

                        {/* Add note about send date validation for medical camp campaigns */}
                        {isMedicalCampCampaign(selectedCampaign) && (
                          <div style={{
                            padding: "10px",
                            background: "#fff7e6",
                            borderRadius: "6px",
                            marginBottom: "16px",
                            fontSize: "12px",
                            color: "#fa8c16",
                            border: "1px solid #ffd591"
                          }}>
                            <InfoCircleOutlined style={{ marginRight: "6px" }} />
                            Note: Send date must be between today and camp date (cannot be in the past or on/after camp date). If you change the camp date, the send date will be cleared if it becomes invalid.
                          </div>
                        )}

                        {/* Add note about send date validation for clinic closure campaigns */}
                        {isClinicClosureCampaign(selectedCampaign) && (
                          <div style={{
                            padding: "10px",
                            background: "#fff7e6",
                            borderRadius: "6px",
                            marginBottom: "16px",
                            fontSize: "12px",
                            color: "#fa8c16",
                            border: "1px solid #ffd591"
                          }}>
                            <InfoCircleOutlined style={{ marginRight: "6px" }} />
                            Note: Send date must be between today and closure start date (cannot be in the past or on/after closure start date). If you change the closure start date, the send date will be cleared if it becomes invalid.
                          </div>
                        )}
                      </>
                    )}
                  </Form>
                ) : (
                  // Show read-only view if trying to edit a sent campaign
                  <div style={{
                    padding: "20px",
                    background: "#f9f9f9",
                    borderRadius: "12px",
                    border: "1px solid #f0f0f0",
                    fontSize: "16px",
                    lineHeight: "1.6",
                    textAlign: "center",
                    color: "#8c8c8c"
                  }}>
                    <InfoCircleOutlined style={{ fontSize: "24px", marginBottom: "12px" }} />
                    <div>Sent campaigns cannot be edited.</div>
                  </div>
                )
              ) : (
                <div style={{
                  padding: "20px",
                  background: "#f9f9f9",
                  borderRadius: "12px",
                  border: "1px solid #f0f0f0",
                  fontSize: "16px",
                  lineHeight: "1.6"
                }}>
                  <p><strong>Template Name:</strong> {selectedCampaign.message_template__template_name}</p>
                  
                  {/* Display sent date and time for sent campaigns - REMOVED "Send Date" field */}
                  {isSentCampaign(selectedCampaign) && selectedCampaign.sent_time_and_date && (
                    <p><strong>Sent Date & Time:</strong> {formatSentDateTime(selectedCampaign.sent_time_and_date)}</p>
                  )}
                  
                  {isSentCampaign(selectedCampaign) ? (
                    <p><strong>Sent Count:</strong> {selectedCampaign.last_sent_count}</p>
                  ) : selectedCampaign.total_sent !== undefined && (
                    <p><strong>Total Sent:</strong> {selectedCampaign.total_sent}</p>
                  )}

                  {/* Display scheduled_count for scheduled campaigns */}
                  {selectedCampaign.scheduled_count !== undefined && (
                    <p><strong>Scheduled Count:</strong> {selectedCampaign.scheduled_count}</p>
                  )}

                  {/* Display reserved amount only if it exists */}
                  {selectedCampaign.reserved_amount !== undefined && (
                    <p><strong>Reserved Amount:</strong> {selectedCampaign.reserved_amount.toFixed(2)} credits</p>
                  )}

                  {/* Display campaign ID only if it exists */}
                  {selectedCampaign.id && (
                    <p><strong>Campaign ID:</strong> {selectedCampaign.id}</p>
                  )}

                  {/* Display campaign specific data only if input_fields exist - FILTERED for sent campaigns */}
                  {selectedCampaign.input_fields && selectedCampaign.input_fields.length > 0 && (
                    <>
                      <Title level={5} style={{ marginTop: "16px", marginBottom: "8px" }}>Campaign Parameters</Title>
                      {filterInputFieldsForSentCampaigns(selectedCampaign.input_fields).map((field, index) => {
                        // Skip custom date fields for ALL campaigns if visit range is not custom
                        if ((field.key === 'custom_date_start' || field.key === 'custom_date_end') &&
                            !isVisitRangeCustom(selectedCampaign)) {
                          return null;
                        }

                        // Only display fields that have values
                        if (!field.value) return null;

                        return (
                          <p key={index}>
                            <strong>
                              {field.key === 'visit_range' 
                                ? 'Patient Visit Range' 
                                : field.key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
                              }:
                            </strong> {
                              field.key === 'visit_range' 
                                ? formatVisitRange(field.value) // Use the helper function to format visit range
                                : field.type === 'date' && field.value
                                ? dayjs(field.value).format('MMMM DD, YYYY')
                                : field.type === 'time' && field.value
                                ? dayjs(field.value, ['h:mm A', 'HH:mm']).format('h:mm A') // Display in 12-hour format
                                : field.value
                            }
                          </p>
                        );
                      })}
                    </>
                  )}

                  {/* Display message only if it exists */}
                  {selectedCampaign.message_template__message && (
                    <p style={{ marginTop: "16px" }}><strong>Message:</strong> {selectedCampaign.message_template__message}</p>
                  )}
                </div>
              )}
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
          boxShadow: 0 4px 10px rgba(102, 126, 234, 0.3);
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

        .ant-form-item-label > label {
          font-weight: 500;
        }
      `}</style>
    </motion.div>
  );
};

export default Campaigns;