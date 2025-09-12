// "use client"

// import { useState } from "react"
// import { motion } from "framer-motion"
// import {
//   Layout,
//   Input,
//   Button,
//   Card,
//   Avatar,
//   Badge,
//   Tabs,
//   Switch,
//   Table,
//   Checkbox,
//   Space,
//   Alert,
//   Row,
//   Col,
//   Typography,
//   Rate,
//   Statistic,
//   Progress,
//   message,
// } from "antd"
// import {
//   SearchOutlined,
//   StarFilled,
//   InfoCircleOutlined,
//   EyeOutlined,
//   EyeInvisibleOutlined,
//   ReloadOutlined,
//   UserOutlined,
//   LikeOutlined,
//   DislikeOutlined,
//   MehOutlined,
// } from "@ant-design/icons"

// const { Header, Content } = Layout
// const { Title, Text } = Typography
// const { TabPane } = Tabs

// const FeedbackManager = () => {
//   const [selectedRowKeys, setSelectedRowKeys] = useState([])
//   const [feedbackData, setFeedbackData] = useState([
//     {
//       key: "1",
//       date: "11/01/2025",
//       rating: 5,
//       user: "Esther Howard",
//       comment: "••••••••••••••",
//       public: true,
//       stars: 5,
//     },
//     {
//       key: "2",
//       date: "11/01/2025",
//       rating: 2,
//       user: "Jacob Jones",
//       comment: "Poor amenities",
//       public: true,
//       stars: 2,
//     },
//     {
//       key: "3",
//       date: "11/01/2025",
//       rating: 5,
//       user: "Marvin McKinney",
//       comment: "Very good. Loved the service",
//       public: false,
//       stars: 5,
//     },
//     {
//       key: "4",
//       date: "11/01/2025",
//       rating: 1,
//       user: "Devon Lane",
//       comment: "**** amenities",
//       public: true,
//       stars: 1,
//     },
//     {
//       key: "5",
//       date: "11/01/2025",
//       rating: 5,
//       user: "Guy Hawkins",
//       comment: "Very good. Loved the service",
//       public: true,
//       stars: 5,
//     },
//     {
//       key: "6",
//       date: "11/01/2025",
//       rating: 5,
//       user: "Wade Warren",
//       comment: "••••••••••••••••••••••",
//       public: false,
//       stars: 5,
//     },
//     {
//       key: "7",
//       date: "11/01/2025",
//       rating: 5,
//       user: "Kristin Watson",
//       comment: "Very good. **** the service",
//       public: true,
//       stars: 5,
//     },
//     {
//       key: "8",
//       date: "11/01/2025",
//       rating: 3,
//       user: "Robert Fox",
//       comment: "Very good. Loved the service",
//       public: true,
//       stars: 3,
//     },
//   ])

//   const recentFeedbacks = [
//     { name: "Jenny Wilson", email: "w.lawson@example.com", rating: 4.8 },
//     { name: "Jenny Wilson", email: "w.lawson@example.com", rating: 4.8 },
//     { name: "Jenny Wilson", email: "w.lawson@example.com", rating: 4.8 },
//     { name: "Jenny Wilson", email: "w.lawson@example.com", rating: 4.8 },
//     { name: "Jenny Wilson", email: "w.lawson@example.com", rating: 4.8 },
//   ]

//   // Toggle public/private status for a single feedback
//   const toggleFeedbackVisibility = (key) => {
//     setFeedbackData(prevData => 
//       prevData.map(item => 
//         item.key === key ? { ...item, public: !item.public } : item
//       )
//     )
//     message.success("Feedback visibility updated")
//   }

//   // Toggle public/private status for selected feedbacks
//   const toggleSelectedVisibility = (makePublic) => {
//     if (selectedRowKeys.length === 0) {
//       message.warning("Please select at least one feedback")
//       return
//     }
    
//     setFeedbackData(prevData => 
//       prevData.map(item => 
//         selectedRowKeys.includes(item.key) ? { ...item, public: makePublic } : item
//       )
//     )
//     message.success(`${selectedRowKeys.length} feedback(s) made ${makePublic ? 'public' : 'private'}`)
//   }

//   // Clear selection
//   const clearSelection = () => {
//     setSelectedRowKeys([])
//     message.info("Selection cleared")
//   }

//   // Mask/Unmask all comments for a feedback
//   const toggleCommentMask = (key) => {
//     setFeedbackData(prevData => 
//       prevData.map(item => {
//         if (item.key === key) {
//           const isMasked = item.comment.includes("•") || item.comment.includes("*")
//           return { 
//             ...item, 
//             comment: isMasked ? "Original comment revealed" : "••••••••••••••"
//           }
//         }
//         return item
//       })
//     )
//     message.info("Comment visibility toggled")
//   }

//   // Handle search
//   const handleSearch = (value) => {
//     message.info(`Searching for: ${value}`)
//     // In a real app, you would filter the feedbackData based on the search term
//   }

//   // Handle row selection
//   const onSelectChange = (newSelectedRowKeys) => {
//     setSelectedRowKeys(newSelectedRowKeys)
//   }

//   const getStarBadgeColor = (stars) => {
//     if (stars === 5) return "#52c41a"
//     if (stars === 3) return "#faad14"
//     if (stars === 2) return "#fa8c16"
//     if (stars === 1) return "#ff4d4f"
//     return "#d9d9d9"
//   }

//   const columns = [
//     {
//       title: "",
//       dataIndex: "checkbox",
//       width: 50,
//       render: (_, record) => (
//         <Checkbox 
//           checked={selectedRowKeys.includes(record.key)} 
//           onChange={(e) => {
//             if (e.target.checked) {
//               setSelectedRowKeys([...selectedRowKeys, record.key])
//             } else {
//               setSelectedRowKeys(selectedRowKeys.filter(key => key !== record.key))
//             }
//           }}
//         />
//       ),
//     },
//     {
//       title: "Date",
//       dataIndex: "date",
//       key: "date",
//       className: "text-sm",
//     },
//     {
//       title: "Rating",
//       dataIndex: "rating",
//       key: "rating",
//       render: (rating, record) => (
//         <Space>
//           <Rate disabled defaultValue={rating} className="text-sm" />
//           <Badge color={getStarBadgeColor(record.stars)} text={`${record.stars} stars`} className="text-xs" />
//         </Space>
//       ),
//     },
//     {
//       title: "User",
//       dataIndex: "user",
//       key: "user",
//       className: "text-sm",
//     },
//     {
//       title: "Comments",
//       dataIndex: "comment",
//       key: "comment",
//       render: (comment, record) => (
//         <Space>
//           <Text className="text-sm">{comment}</Text>
//           <ReloadOutlined 
//             className="text-gray-400 cursor-pointer" 
//             onClick={() => toggleCommentMask(record.key)}
//           />
//         </Space>
//       ),
//     },
//     {
//       title: "Action",
//       key: "action",
//       render: (_, record) => (
//         <Space>
//           <Text className="text-sm">{record.public ? "Public" : "Private"}</Text>
//           <Switch 
//             checked={record.public} 
//             size="small" 
//             onChange={() => toggleFeedbackVisibility(record.key)}
//           />
//         </Space>
//       ),
//     },
//     {
//       title: "Mask",
//       key: "mask",
//       render: (_, record) => (
//         <Button
//           size="small"
//           type={record.public ? "default" : "primary"}
//           className={record.public ? "text-red-500 border-red-300" : "text-blue-500 border-blue-300"}
//           onClick={() => toggleCommentMask(record.key)}
//         >
//           {record.public ? "Unmask All" : "Mask All"}
//         </Button>
//       ),
//     },
//   ]

//   const cardVariants = {
//     hidden: { opacity: 0, y: 20 },
//     visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
//   }

//   const staggerContainer = {
//     hidden: { opacity: 0 },
//     visible: {
//       opacity: 1,
//       transition: {
//         staggerChildren: 0.1,
//       },
//     },
//   }

//   // Feedback statistics data in table format
//   const feedbackStatsTableData = [
//     {
//       key: '1',
//       type: 'Positive',
//       color: '#52c41a',
//       icon: <LikeOutlined />,
//       days30: '100% (1)',
//       days90: '100% (2)',
//       days365: '100% (2)',
//       lifetime: '95% (2)',
//     },
//     {
//       key: '2',
//       type: 'Neutral',
//       color: '#faad14',
//       icon: <MehOutlined />,
//       days30: '0% (1)',
//       days90: '100% (2)',
//       days365: '100% (2)',
//       lifetime: '100% (2)',
//     },
//     {
//       key: '3',
//       type: 'Negative',
//       color: '#ff4d4f',
//       icon: <DislikeOutlined />,
//       days30: '0% (0)',
//       days90: '0% (0)',
//       days365: '0% (0)',
//       lifetime: '0% (0)',
//     },
//   ];

//   const feedbackStatsColumns = [
//     {
//       title: 'Feedback Type',
//       dataIndex: 'type',
//       key: 'type',
//       render: (text, record) => (
//         <div className="flex items-center gap-2">
//           <div 
//             className="p-2 rounded-full text-white flex items-center justify-center"
//             style={{ backgroundColor: record.color, width: 32, height: 32 }}
//           >
//             {record.icon}
//           </div>
//           <Text strong>{text}</Text>
//         </div>
//       ),
//     },
//     {
//       title: '30 Days',
//       dataIndex: 'days30',
//       key: 'days30',
//       align: 'center',
//     },
//     {
//       title: '90 Days',
//       dataIndex: 'days90',
//       key: 'days90',
//       align: 'center',
//     },
//     {
//       title: '365 Days',
//       dataIndex: 'days365',
//       key: 'days365',
//       align: 'center',
//     },
//     {
//       title: 'Lifetime',
//       dataIndex: 'lifetime',
//       key: 'lifetime',
//       align: 'center',
//     },
//   ];

//   return (
//     <Layout className="min-h-screen bg-gray-50">
//       {/* Header */}
//       <Header className="bg-white border-b border-gray-200 px-6 py-0 h-16 flex items-center justify-between">
//         <div className="flex items-center gap-4">
//           <Input
//             placeholder="Type to search"
//             prefix={<SearchOutlined className="text-gray-400" />}
//             className="w-80 bg-gray-50 border-gray-200"
//             onPressEnter={(e) => handleSearch(e.target.value)}
//           />
//         </div>
//       </Header>

//       <Content className="p-6">
//         {/* Title Section */}
//         <motion.div
//           initial={{ opacity: 0, y: -20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.6 }}
//           className="mb-8"
//         >
//           <Title level={2} className="text-gray-900 mb-2">
//             Feedback Manager
//           </Title>
//           <Text className="text-gray-600">
//             Detailed breakdown of your feedback performance over different time periods
//           </Text>
//         </motion.div>

//         <Row gutter={[24, 24]}>
//           {/* Main Content */}
//           <Col xs={24} lg={18}>
//             {/* Metrics Cards */}
//             <motion.div variants={staggerContainer} initial="hidden" animate="visible">
//               <Row gutter={[16, 16]} className="mb-6">
//                 <Col xs={24} sm={12} md={6}>
//                   <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }}>
//                     <Card className="h-full border-0 shadow-md rounded-xl bg-gradient-to-r from-blue-50 to-cyan-50">
//                       <Text type="secondary" className="text-xs uppercase tracking-wide text-gray-500">
//                         OVERALL RATING
//                       </Text>
//                       <div className="flex items-center gap-2 mt-1">
//                         <Statistic value={4.8} precision={1} className="text-2xl font-semibold text-gray-800" />
//                         <StarFilled className="text-yellow-400 text-lg" />
//                       </div>
//                       <Text type="secondary" className="text-sm text-gray-500">
//                         84 total ratings
//                       </Text>
//                     </Card>
//                   </motion.div>
//                 </Col>

//                 <Col xs={24} sm={12} md={6}>
//                   <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }}>
//                     <Card className="h-full border-0 shadow-md rounded-xl bg-gradient-to-r from-green-50 to-emerald-50">
//                       <Text type="secondary" className="text-xs uppercase tracking-wide text-gray-500">
//                         POSITIVE FEEDBACK
//                       </Text>
//                       <div className="flex items-center gap-2 mt-1">
//                         <Statistic value={95} suffix="%" className="text-2xl font-semibold text-green-600" />
//                         <Text className="text-sm text-green-600 font-medium">+36%</Text>
//                       </div>
//                       <Text type="secondary" className="text-sm text-gray-500">
//                         From last month
//                       </Text>
//                     </Card>
//                   </motion.div>
//                 </Col>

//                 <Col xs={24} sm={12} md={6}>
//                   <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }}>
//                     <Card className="h-full border-0 shadow-md rounded-xl bg-gradient-to-r from-purple-50 to-pink-50">
//                       <Text type="secondary" className="text-xs uppercase tracking-wide text-gray-500">
//                         RECENT RATINGS
//                       </Text>
//                       <Statistic value={4} className="text-2xl font-semibold mt-1 text-gray-800" />
//                       <div className="flex items-center">
//                         <Rate disabled defaultValue={4} className="text-xs" />
//                         <Text className="text-xs ml-2 text-gray-500">avg.</Text>
//                       </div>
//                       <Text type="secondary" className="text-sm text-gray-500">
//                         Last 3 days
//                       </Text>
//                     </Card>
//                   </motion.div>
//                 </Col>

//                 <Col xs={24} sm={12} md={6}>
//                   <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }}>
//                     <Card className="h-full border-0 shadow-md rounded-xl bg-gradient-to-r from-orange-50 to-amber-50">
//                       <Text type="secondary" className="text-xs uppercase tracking-wide text-gray-500">
//                         RESPONSE RATE
//                       </Text>
//                       <Statistic value={100} suffix="%" className="text-2xl font-semibold mt-1 text-amber-600" />
//                       <Progress percent={100} size="small" status="active" showInfo={false} className="mt-1" />
//                       <Text type="secondary" className="text-sm text-gray-500">
//                         All issues addressed
//                       </Text>
//                     </Card>
//                   </motion.div>
//                 </Col>
//               </Row>
//             </motion.div>

//             {/* Feedback Statistics */}
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ duration: 0.6, delay: 0.2 }}
//             >
//               <Card className="mb-6 border-0 shadow-md rounded-xl">
//                 <Title level={4} className="mb-4">Feedback Statistics</Title>
//                 <Text className="text-gray-600 block mb-6">
//                   Detailed breakdown of your feedback performance over different time periods
//                 </Text>

//                 <Table
//                   dataSource={feedbackStatsTableData}
//                   columns={feedbackStatsColumns}
//                   pagination={false}
//                   className="rounded-lg"
//                 />
//               </Card>
//             </motion.div>

//             {/* Recent Feedback Section */}
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ duration: 0.6, delay: 0.4 }}
//               className="space-y-4"
//             >
//               <Title level={4}>Recent Feedback</Title>

//               <Alert
//                 message="Displaying feedback from the last 365 days. For comprehensive reports and analysis, download the full feedback report"
//                 type="info"
//                 icon={<InfoCircleOutlined />}
//                 className="mb-4"
//               />

//               <Tabs defaultActiveKey="all">
//                 <TabPane tab="All Ratings" key="all" />
//                 <TabPane tab="Positive" key="positive" />
//                 <TabPane tab="Neutral" key="neutral" />
//                 <TabPane tab="Negative" key="negative" />
//               </Tabs>

//               <Alert
//                 message={
//                   <div className="flex items-center justify-between">
//                     <Text strong className="text-blue-800">
//                       {selectedRowKeys.length} review{selectedRowKeys.length !== 1 ? 's' : ''} selected
//                     </Text>
//                     <Space>
//                       <Button 
//                         size="small" 
//                         icon={<EyeOutlined />} 
//                         className="text-blue-600"
//                         onClick={() => toggleSelectedVisibility(true)}
//                       >
//                         Make Public
//                       </Button>
//                       <Button 
//                         size="small" 
//                         icon={<EyeInvisibleOutlined />} 
//                         className="text-blue-600"
//                         onClick={() => toggleSelectedVisibility(false)}
//                       >
//                         Make Private
//                       </Button>
//                       <Button 
//                         size="small" 
//                         className="text-gray-600"
//                         onClick={clearSelection}
//                       >
//                         Clear Selection
//                       </Button>
//                     </Space>
//                   </div>
//                 }
//                 type="info"
//                 className="mb-4"
//               />

//               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.6 }}>
//                 <Table
//                   columns={columns}
//                   dataSource={feedbackData}
//                   pagination={false}
//                   className="bg-white rounded-lg shadow-sm"
//                   rowSelection={{
//                     selectedRowKeys,
//                     onChange: onSelectChange,
//                   }}
//                 />
//               </motion.div>
//             </motion.div>
//           </Col>

//           {/* Sidebar */}
//           <Col xs={24} lg={6}>
//             <motion.div
//               initial={{ opacity: 0, x: 20 }}
//               animate={{ opacity: 1, x: 0 }}
//               transition={{ duration: 0.6, delay: 0.3 }}
//             >
//               <Card className="border-0 shadow-md rounded-xl">
//                 <Title level={5}>Recent Feedbacks</Title>
//                 <Text type="secondary" className="block mb-4">
//                   Recent comments and feedbacks
//                 </Text>

//                 <div className="space-y-4">
//                   {recentFeedbacks.map((feedback, index) => (
//                     <motion.div
//                       key={index}
//                       initial={{ opacity: 0, y: 10 }}
//                       animate={{ opacity: 1, y: 0 }}
//                       transition={{ duration: 0.3, delay: index * 0.1 }}
//                       className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
//                     >
//                       <Avatar size="small" icon={<UserOutlined />} className="bg-blue-100 text-blue-600" />
//                       <div className="flex-1 min-w-0">
//                         <Text strong className="text-sm block">
//                           {feedback.name}
//                         </Text>
//                         <Text type="secondary" className="text-xs block truncate">
//                           {feedback.email}
//                         </Text>
//                       </div>
//                       <div className="flex items-center gap-1">
//                         <StarFilled className="text-yellow-400 text-xs" />
//                         <Text className="text-sm font-medium">{feedback.rating}</Text>
//                       </div>
//                     </motion.div>
//                   ))}
//                 </div>
//               </Card>
//             </motion.div>
//           </Col>
//         </Row>
//       </Content>
//     </Layout>
//   )
// }

// export default FeedbackManager



"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
  Layout,
  Input,
  Button,
  Card,
  Avatar,
  Badge,
  Tabs,
  Switch,
  Table,
  Checkbox,
  Space,
  Alert,
  Row,
  Col,
  Typography,
  Rate,
  Statistic,
  Progress,
  message,
  Spin,
  Tooltip,
} from "antd"
import {
  SearchOutlined,
  StarFilled,
  InfoCircleOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  ReloadOutlined,
  UserOutlined,
  LikeOutlined,
  DislikeOutlined,
  MehOutlined,
  DownloadOutlined,
  EyeFilled,
  EyeInvisibleFilled,
} from "@ant-design/icons"
import axios from "axios"
import { useAuth } from "../../../context/auth-context"

const { Header, Content } = Layout
const { Title, Text } = Typography
const { TabPane } = Tabs

const FeedbackManager = () => {
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [feedbackData, setFeedbackData] = useState([])
  const [recentFeedbacks, setRecentFeedbacks] = useState([])
  const [stats, setStats] = useState(null)
  const [feedbackStats, setFeedbackStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchText, setSearchText] = useState("")
  const [revealingCommentId, setRevealingCommentId] = useState(null)
  const { token } = useAuth()

  // Fetch API Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const res = await axios.get(
          "https://apidemo.welldonehealth.in/apiV1/feedback-manager/?doctor=195",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        const data = res.data

        // Recent feedback sidebar
        setRecentFeedbacks(data.recent_feedbacks || [])

        // Feedback table - initialize with masked words
        setFeedbackData(
          (data.feedbacks?.all || []).map(item => ({
            key: item.id.toString(),
            date: new Date(item.created_at).toLocaleDateString(),
            rating: item.overall_rating,
            user: `Patient ${item.patient}`,
            comment: item.comment,
            public: true,
            stars: item.overall_rating,
            originalComment: item.comment,
            isMasked: false,
            maskedWords: [], // Track which words are masked
            isRevealing: false, // Track if temporarily revealing
          }))
        )

        // Stats
        setStats({
          overall_rating: data.overall_rating || 0,
          positive_feedback_pct: data.positive_feedback_pct || 0,
          positive_growth_pct: data.positive_growth_pct || 0,
          recent_ratings_avg: data.recent_ratings_avg || 0,
          response_rate: data.response_rate || 0,
          total_ratings: data.feedback_statistics?.lifetime?.total_reviews || 0,
        })

        // Feedback statistics
        setFeedbackStats(data.feedback_statistics || {})
      } catch (error) {
        console.error("Error fetching feedback manager data", error)
        message.error("Failed to load feedback data")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [token])

  // Toggle public/private status for a single feedback
  const toggleFeedbackVisibility = (key) => {
    setFeedbackData(prevData => 
      prevData.map(item => 
        item.key === key ? { ...item, public: !item.public } : item
      )
    )
    message.success("Feedback visibility updated")
  }

  // Toggle public/private status for selected feedbacks
  const toggleSelectedVisibility = (makePublic) => {
    if (selectedRowKeys.length === 0) {
      message.warning("Please select at least one feedback")
      return
    }
    
    setFeedbackData(prevData => 
      prevData.map(item => 
        selectedRowKeys.includes(item.key) ? { ...item, public: makePublic } : item
      )
    )
    message.success(`${selectedRowKeys.length} feedback(s) made ${makePublic ? 'public' : 'private'}`)
  }

  // Clear selection
  const clearSelection = () => {
    setSelectedRowKeys([])
    message.info("Selection cleared")
  }

  // Mask/Unmask all comments for a feedback
  const toggleCommentMask = (key) => {
    setFeedbackData(prevData => 
      prevData.map(item => {
        if (item.key === key) {
          const newMasked = !item.isMasked
          return { 
            ...item, 
            isMasked: newMasked,
            // If masking, mask all words; if unmasking, clear all masked words
            maskedWords: newMasked ? 
              item.originalComment.split(' ').map((_, i) => i) : 
              []
          }
        }
        return item
      })
    )
    message.info(`Comment ${!feedbackData.find(item => item.key === key).isMasked ? 'masked' : 'unmasked'}`)
  }

  // Toggle masking for individual word
  const toggleWordMask = (key, wordIndex) => {
    setFeedbackData(prevData => 
      prevData.map(item => {
        if (item.key === key) {
          const newMaskedWords = item.maskedWords.includes(wordIndex)
            ? item.maskedWords.filter(i => i !== wordIndex)
            : [...item.maskedWords, wordIndex]
          
          return {
            ...item,
            maskedWords: newMaskedWords,
            isMasked: newMaskedWords.length > 0
          }
        }
        return item
      })
    )
  }

  // Temporarily reveal masked content
  const toggleTemporaryReveal = (key) => {
    if (revealingCommentId === key) {
      setRevealingCommentId(null)
    } else {
      setRevealingCommentId(key)
      // Auto hide after 3 seconds
      setTimeout(() => {
        setRevealingCommentId(null)
      }, 3000)
    }
  }

  // Mask all selected comments
  const maskSelectedComments = () => {
    if (selectedRowKeys.length === 0) {
      message.warning("Please select at least one feedback")
      return
    }
    
    setFeedbackData(prevData => 
      prevData.map(item => {
        if (selectedRowKeys.includes(item.key)) {
          return {
            ...item,
            isMasked: true,
            maskedWords: item.originalComment.split(' ').map((_, i) => i)
          }
        }
        return item
      })
    )
    message.success(`${selectedRowKeys.length} comment(s) masked`)
  }

  // Unmask all selected comments
  const unmaskSelectedComments = () => {
    if (selectedRowKeys.length === 0) {
      message.warning("Please select at least one feedback")
      return
    }
    
    setFeedbackData(prevData => 
      prevData.map(item => {
        if (selectedRowKeys.includes(item.key)) {
          return {
            ...item,
            isMasked: false,
            maskedWords: []
          }
        }
        return item
      })
    )
    message.success(`${selectedRowKeys.length} comment(s) unmasked`)
  }

  // Handle search
  const handleSearch = (value) => {
    setSearchText(value)
    message.info(`Searching for: ${value}`)
    // In a real app, you would filter the feedbackData based on the search term
  }

  // Handle row selection
  const onSelectChange = (newSelectedRowKeys) => {
    setSelectedRowKeys(newSelectedRowKeys)
  }

  // Select all rows
  const selectAllRows = () => {
    if (selectedRowKeys.length === feedbackData.length) {
      setSelectedRowKeys([])
    } else {
      setSelectedRowKeys(feedbackData.map(item => item.key))
    }
  }

  const getStarBadgeColor = (stars) => {
    if (stars === 5) return "#52c41a"
    if (stars === 4) return "#a0d911"
    if (stars === 3) return "#faad14"
    if (stars === 2) return "#fa8c16"
    if (stars === 1) return "#ff4d4f"
    return "#d9d9d9"
  }

  // Render comment with clickable words
  const renderComment = (comment, record) => {
    const words = record.originalComment.split(' ')
    const isRevealing = revealingCommentId === record.key
    
    return (
      <Space direction="vertical" size="small" className="w-full">
        <div className="flex flex-wrap gap-1">
          {words.map((word, index) => {
            const isMasked = record.maskedWords.includes(index) && !isRevealing
            return (
              <span
                key={index}
                className={`px-1 rounded cursor-pointer transition-all ${
                  isMasked 
                    ? 'bg-gray-200 text-transparent hover:bg-gray-300' 
                    : 'hover:bg-blue-100'
                }`}
                onClick={() => toggleWordMask(record.key, index)}
                title={isMasked ? "Click to unmask" : "Click to mask"}
              >
                {isMasked ? '•••••' : word}
              </span>
            )
          })}
        </div>
        
        <div className="flex justify-between items-center mt-1">
          <Tooltip title={isRevealing ? "Hiding masked content" : "Temporarily reveal masked content"}>
            <Button
              size="small"
              type="text"
              icon={isRevealing ? <EyeInvisibleFilled /> : <EyeFilled />}
              onClick={() => toggleTemporaryReveal(record.key)}
              className="text-gray-500"
            >
              {isRevealing ? "Hide" : "Reveal"}
            </Button>
          </Tooltip>
          
          <Tooltip title={record.isMasked ? "Unmask all" : "Mask all"}>
            <Button
              size="small"
              type="text"
              icon={<ReloadOutlined />}
              onClick={() => toggleCommentMask(record.key)}
              className="text-gray-500"
            >
              {record.isMasked ? "Unmask All" : "Mask All"}
            </Button>
          </Tooltip>
        </div>
      </Space>
    )
  }

  const columns = [
    {
      title: (
        <Checkbox 
          indeterminate={selectedRowKeys.length > 0 && selectedRowKeys.length < feedbackData.length}
          checked={selectedRowKeys.length === feedbackData.length && feedbackData.length > 0}
          onChange={selectAllRows}
        />
      ),
      dataIndex: "checkbox",
      width: 50,
      render: (_, record) => (
        <Checkbox 
          checked={selectedRowKeys.includes(record.key)} 
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedRowKeys([...selectedRowKeys, record.key])
            } else {
              setSelectedRowKeys(selectedRowKeys.filter(key => key !== record.key))
            }
          }}
        />
      ),
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      className: "text-sm",
    },
    {
      title: "Rating",
      dataIndex: "rating",
      key: "rating",
      render: (rating, record) => (
        <Space>
          <Rate disabled defaultValue={rating} className="text-sm" />
          <Badge color={getStarBadgeColor(record.stars)} text={`${record.stars} stars`} className="text-xs" />
        </Space>
      ),
    },
    {
      title: "User",
      dataIndex: "user",
      key: "user",
      className: "text-sm",
    },
    {
      title: "Comments",
      dataIndex: "comment",
      key: "comment",
      render: (_, record) => renderComment(record.comment, record),
    },
    {
      title: "Visibility",
      key: "action",
      render: (_, record) => (
        <Space>
          <Text className="text-sm">{record.public ? "Public" : "Private"}</Text>
          <Switch 
            checked={record.public} 
            size="small" 
            onChange={() => toggleFeedbackVisibility(record.key)}
          />
        </Space>
      ),
    },
  ]

  // Calculate the count for each feedback type based on percentage and total reviews
  const calculateFeedbackCount = (period, type) => {
    if (!feedbackStats || !feedbackStats[period]) return 0;
    
    const percentage = feedbackStats[period][`${type}_pct`] || 0;
    const totalReviews = feedbackStats[period].total_reviews || 0;
    
    return Math.round((percentage / 100) * totalReviews);
  };

  // Feedback statistics data in table format
  const feedbackStatsTableData = [
    {
      key: '1',
      type: 'Positive',
      color: '#52c41a',
      icon: <LikeOutlined />,
      days30: `${feedbackStats?.['30_days']?.positive_pct || 0}% (${calculateFeedbackCount('30_days', 'positive')})`,
      days90: `${feedbackStats?.['90_days']?.positive_pct || 0}% (${calculateFeedbackCount('90_days', 'positive')})`,
      days365: `${feedbackStats?.['365_days']?.positive_pct || 0}% (${calculateFeedbackCount('365_days', 'positive')})`,
      lifetime: `${feedbackStats?.lifetime?.positive_pct || 0}% (${calculateFeedbackCount('lifetime', 'positive')})`,
    },
    {
      key: '2',
      type: 'Neutral',
      color: '#faad14',
      icon: <MehOutlined />,
      days30: `${feedbackStats?.['30_days']?.neutral_pct || 0}% (${calculateFeedbackCount('30_days', 'neutral')})`,
      days90: `${feedbackStats?.['90_days']?.neutral_pct || 0}% (${calculateFeedbackCount('90_days', 'neutral')})`,
      days365: `${feedbackStats?.['365_days']?.neutral_pct || 0}% (${calculateFeedbackCount('365_days', 'neutral')})`,
      lifetime: `${feedbackStats?.lifetime?.neutral_pct || 0}% (${calculateFeedbackCount('lifetime', 'neutral')})`,
    },
    {
      key: '3',
      type: 'Negative',
      color: '#ff4d4f',
      icon: <DislikeOutlined />,
      days30: `${feedbackStats?.['30_days']?.negative_pct || 0}% (${calculateFeedbackCount('30_days', 'negative')})`,
      days90: `${feedbackStats?.['90_days']?.negative_pct || 0}% (${calculateFeedbackCount('90_days', 'negative')})`,
      days365: `${feedbackStats?.['365_days']?.negative_pct || 0}% (${calculateFeedbackCount('365_days', 'negative')})`,
      lifetime: `${feedbackStats?.lifetime?.negative_pct || 0}% (${calculateFeedbackCount('lifetime', 'negative')})`,
    },
  ];

  const feedbackStatsColumns = [
    {
      title: 'Feedback Type',
      dataIndex: 'type',
      key: 'type',
      render: (text, record) => (
        <div className="flex items-center gap-2">
          <div 
            className="p-2 rounded-full text-white flex items-center justify-center"
            style={{ backgroundColor: record.color, width: 32, height: 32 }}
          >
            {record.icon}
          </div>
          <Text strong>{text}</Text>
        </div>
      ),
    },
    {
      title: '30 Days',
      dataIndex: 'days30',
      key: 'days30',
      align: 'center',
    },
    {
      title: '90 Days',
      dataIndex: 'days90',
      key: 'days90',
      align: 'center',
    },
    {
      title: '365 Days',
      dataIndex: 'days365',
      key: 'days365',
      align: 'center',
    },
    {
      title: 'Lifetime',
      dataIndex: 'lifetime',
      key: 'lifetime',
      align: 'center',
    },
  ];

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  }

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  if (loading) {
    return (
      <Layout className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Spin size="large" />
      </Layout>
    )
  }

  return (
    <Layout className="min-h-screen bg-gray-50">
      {/* Header */}
      <Header className="bg-white border-b border-gray-200 px-6 py-0 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Input
            placeholder="Type to search"
            prefix={<SearchOutlined className="text-gray-400" />}
            className="w-80 bg-gray-50 border-gray-200"
            onPressEnter={(e) => handleSearch(e.target.value)}
          />
        </div>
  
      </Header>

      <Content className="p-6">
        {/* Title Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <Title level={2} className="text-gray-900 mb-2">
            Feedback Manager
          </Title>
          <Text className="text-gray-600">
            Detailed breakdown of your feedback performance over different time periods
          </Text>
        </motion.div>

        <Row gutter={[24, 24]}>
          {/* Main Content */}
          <Col xs={24} lg={18}>
            {/* Metrics Cards */}
            <motion.div variants={staggerContainer} initial="hidden" animate="visible">
              <Row gutter={[16, 16]} className="mb-6">
                <Col xs={24} sm={12} md={6}>
                  <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }}>
                    <Card className="h-full border-0 shadow-md rounded-xl bg-gradient-to-r from-blue-50 to-cyan-50">
                      <Text type="secondary" className="text-xs uppercase tracking-wide text-gray-500">
                        OVERALL RATING
                      </Text>
                      <div className="flex items-center gap-2 mt-1">
                        <Statistic value={stats?.overall_rating || 0} precision={1} className="text-2xl font-semibold text-gray-800" />
                        <StarFilled className="text-yellow-400 text-lg" />
                      </div>
                      <Text type="secondary" className="text-sm text-gray-500">
                        {stats?.total_ratings || 0} total ratings
                      </Text>
                    </Card>
                  </motion.div>
                </Col>

                <Col xs={24} sm={12} md={6}>
                  <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }}>
                    <Card className="h-full border-0 shadow-md rounded-xl bg-gradient-to-r from-green-50 to-emerald-50">
                      <Text type="secondary" className="text-xs uppercase tracking-wide text-gray-500">
                        POSITIVE FEEDBACK
                      </Text>
                      <div className="flex items-center gap-2 mt-1">
                        <Statistic value={stats?.positive_feedback_pct || 0} suffix="%" precision={1} className="text-2xl font-semibold text-green-600" />
                        <Text className="text-sm text-green-600 font-medium">+{stats?.positive_growth_pct || 0}%</Text>
                      </div>
                      <Text type="secondary" className="text-sm text-gray-500">
                        From last month
                      </Text>
                    </Card>
                  </motion.div>
                </Col>

                <Col xs={24} sm={12} md={6}>
                  <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }}>
                    <Card className="h-full border-0 shadow-md rounded-xl bg-gradient-to-r from-purple-50 to-pink-50">
                      <Text type="secondary" className="text-xs uppercase tracking-wide text-gray-500">
                        RECENT RATINGS
                      </Text>
                      <Statistic value={stats?.recent_ratings_avg || 0} precision={1} className="text-2xl font-semibold mt-1 text-gray-800" />
                      <div className="flex items-center">
                        <Rate disabled defaultValue={stats?.recent_ratings_avg || 0} className="text-xs" />
                        <Text className="text-xs ml-2 text-gray-500">avg.</Text>
                      </div>
                      <Text type="secondary" className="text-sm text-gray-500">
                        Last 3 days
                      </Text>
                    </Card>
                  </motion.div>
                </Col>

                <Col xs={24} sm={12} md={6}>
                  <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }}>
                    <Card className="h-full border-0 shadow-md rounded-xl bg-gradient-to-r from-orange-50 to-amber-50">
                      <Text type="secondary" className="text-xs uppercase tracking-wide text-gray-500">
                        RESPONSE RATE
                      </Text>
                      <Statistic value={(stats?.response_rate || 0) * 100} suffix="%" precision={0} className="text-2xl font-semibold mt-1 text-amber-600" />
                      <Progress percent={(stats?.response_rate || 0) * 100} size="small" status="active" showInfo={false} className="mt-1" />
                      <Text type="secondary" className="text-sm text-gray-500">
                        All issues addressed
                      </Text>
                    </Card>
                  </motion.div>
                </Col>
              </Row>
            </motion.div>

            {/* Feedback Statistics */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Card className="mb-6 border-0 shadow-md rounded-xl">
                <Title level={4} className="mb-4">Feedback Statistics</Title>
                <Text className="text-gray-600 block mb-6">
                  Detailed breakdown of your feedback performance over different time periods
                </Text>

                <Table
                  dataSource={feedbackStatsTableData}
                  columns={feedbackStatsColumns}
                  pagination={false}
                  className="rounded-lg"
                />
              </Card>
            </motion.div>

            {/* Recent Feedback Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="space-y-4"
            >
              <Title level={4}>Recent Feedback</Title>

              <Alert
                message="Displaying feedback from the last 365 days. For comprehensive reports and analysis, download the full feedback report"
                type="info"
                icon={<InfoCircleOutlined />}
                className="mb-4"
              />

              <Tabs defaultActiveKey="all">
                <TabPane tab="All Ratings" key="all" />
                <TabPane tab="Positive" key="positive" />
                <TabPane tab="Neutral" key="neutral" />
                <TabPane tab="Negative" key="negative" />
              </Tabs>

              {selectedRowKeys.length > 0 && (
                <Alert
                  message={
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <Text strong className="text-blue-800">
                        {selectedRowKeys.length} review{selectedRowKeys.length !== 1 ? 's' : ''} selected
                      </Text>
                      <Space wrap>
                        <Button 
                          size="small" 
                          icon={<EyeOutlined />} 
                          className="text-blue-600"
                          onClick={() => toggleSelectedVisibility(true)}
                        >
                          Make Public
                        </Button>
                        <Button 
                          size="small" 
                          icon={<EyeInvisibleOutlined />} 
                          className="text-blue-600"
                          onClick={() => toggleSelectedVisibility(false)}
                        >
                          Make Private
                        </Button>
                        <Button 
                          size="small" 
                          icon={<EyeInvisibleFilled />}
                          className="text-orange-600"
                          onClick={maskSelectedComments}
                        >
                          Mask All
                        </Button>
                        <Button 
                          size="small" 
                          icon={<EyeFilled />}
                          className="text-green-600"
                          onClick={unmaskSelectedComments}
                        >
                          Unmask All
                        </Button>
                        <Button 
                          size="small" 
                          className="text-gray-600"
                          onClick={clearSelection}
                        >
                          Clear Selection
                        </Button>
                      </Space>
                    </div>
                  }
                  type="info"
                  className="mb-4"
                />
              )}

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.6 }}>
                <Table
                  columns={columns}
                  dataSource={feedbackData}
                  pagination={{ pageSize: 10 }}
                  className="bg-white rounded-lg shadow-sm"
                  rowSelection={{
                    selectedRowKeys,
                    onChange: onSelectChange,
                  }}
                />
              </motion.div>
            </motion.div>
          </Col>

          {/* Sidebar */}
          <Col xs={24} lg={6}>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Card className="border-0 shadow-md rounded-xl">
                <Title level={5}>Recent Feedbacks</Title>
                <Text type="secondary" className="block mb-4">
                  Recent comments and feedbacks
                </Text>

                <div className="space-y-4">
                  {recentFeedbacks.length > 0 ? (
                    recentFeedbacks.map((feedback, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <Avatar size="small" icon={<UserOutlined />} className="bg-blue-100 text-blue-600" />
                        <div className="flex-1 min-w-0">
                          <Text strong className="text-sm block">
                            Patient {feedback.patient}
                          </Text>
                          <Text type="secondary" className="text-xs block truncate">
                            {new Date(feedback.created_at).toLocaleDateString()}
                          </Text>
                        </div>
                        <div className="flex items-center gap-1">
                          <StarFilled className="text-yellow-400 text-xs" />
                          <Text className="text-sm font-medium">{feedback.overall_rating}</Text>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <Text type="secondary" className="text-center block py-4">
                      No recent feedback
                    </Text>
                  )}
                </div>
              </Card>
            </motion.div>
          </Col>
        </Row>
      </Content>
    </Layout>
  )
}

export default FeedbackManager



