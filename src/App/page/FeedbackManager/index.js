// "use client"
// import { useState, useEffect } from "react"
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
//   Spin,
//   Tooltip,
//   Modal,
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
//   DownloadOutlined,
//   EyeFilled,
//   EyeInvisibleFilled,
//   FilterOutlined,
// } from "@ant-design/icons"
// import axios from "axios"
// import { useAuth } from "../../../context/auth-context"

// const { Header, Content } = Layout
// const { Title, Text } = Typography
// const { TabPane } = Tabs

// const FeedbackManager = () => {
//   const [selectedRowKeys, setSelectedRowKeys] = useState([])
//   const [feedbackData, setFeedbackData] = useState([])
//   const [filteredData, setFilteredData] = useState([])
//   const [recentFeedbacks, setRecentFeedbacks] = useState([])
//   const [stats, setStats] = useState(null)
//   const [feedbackStats, setFeedbackStats] = useState(null)
//   const [loading, setLoading] = useState(true)
//   const [searchText, setSearchText] = useState("")
//   const [revealingCommentId, setRevealingCommentId] = useState(null)
//   const [activeTab, setActiveTab] = useState("all")
//   const [isHelpModalVisible, setIsHelpModalVisible] = useState(false)
//   const [apiAvailable, setApiAvailable] = useState(false)
//   const [downloading, setDownloading] = useState(false)
  
//   // Initialize selectedDoctor from localStorage with fallback to "195"
//   const [selectedDoctor, setSelectedDoctor] = useState(() => {
//     if (typeof window !== 'undefined') {
//       return localStorage.getItem('selectedDoctor') || "195"
//     }
//     return "195"
//   })
  
//   const auth = useAuth()

//   // Calculate recent ratings average from recent feedbacks
//   const calculateRecentRatingsAvg = (feedbacks) => {
//     if (!feedbacks || feedbacks.length === 0) return 0;
    
//     const sum = feedbacks.reduce((total, feedback) => total + feedback.overall_rating, 0);
//     return parseFloat((sum / feedbacks.length).toFixed(1));
//   };

//   // Download report function
//   const downloadReport = () => {
//     setDownloading(true);
    
//     try {
//       // Create CSV content
//       const headers = ['Date', 'Patient ID', 'Rating', 'Comment', 'Visibility', 'Masked Words'];
      
//       const csvContent = [
//         headers.join(','),
//         ...filteredData.map(item => {
//           const maskedWordsCount = item.maskedWords.length;
//           const maskedStatus = item.isMasked ? `${maskedWordsCount} words masked` : 'No masking';
          
//           return [
//             `"${item.date}"`,
//             `"${item.user.replace('Patient ', '')}"`,
//             item.rating,
//             `"${item.originalComment.replace(/"/g, '""')}"`,
//             item.public ? 'Public' : 'Private',
//             maskedStatus
//           ].join(',');
//         })
//       ].join('\n');
      
//       // Create blob and download link
//       const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
//       const link = document.createElement('a');
//       const url = URL.createObjectURL(blob);
      
//       link.setAttribute('href', url);
//       link.setAttribute('download', `feedback-report-${new Date().toISOString().split('T')[0]}.csv`);
//       link.style.visibility = 'hidden';
      
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
      
//       message.success('Report downloaded successfully');
//     } catch (error) {
//       console.error('Error downloading report:', error);
//       message.error('Failed to download report');
//     } finally {
//       setDownloading(false);
//     }
//   };

//   // Download comprehensive report with all data
//   const downloadComprehensiveReport = async () => {
//     setDownloading(true);
    
//     try {
//       // Try to fetch comprehensive data from API
//       let comprehensiveData = [];
      
//       if (apiAvailable) {
//         try {
//           const response = await axios.get(
//             `https://apidemo.welldonehealth.in/apiV1/feedback-manager/comprehensive/?doctor=${selectedDoctor}`,
//             {
//               headers: {
//                 Authorization: `Bearer ${auth?.token}`,
//               },
//             }
//           );
//           comprehensiveData = response.data.feedbacks || [];
//         } catch (apiError) {
//           console.warn("Comprehensive API not available, using current data", apiError);
//           comprehensiveData = feedbackData;
//         }
//       } else {
//         comprehensiveData = feedbackData;
//       }
      
//       // Create comprehensive CSV content
//       const headers = [
//         'ID', 'Date', 'Patient ID', 'Rating', 'Comment', 
//         'Visibility', 'Masked Words Count', 'Created Date', 'Appointment ID'
//       ];
      
//       const csvContent = [
//         headers.join(','),
//         ...comprehensiveData.map(item => {
//           const maskedWordsCount = item.maskedWords?.length || 0;
          
//           return [
//             item.key,
//             `"${item.date}"`,
//             `"${item.user.replace('Patient ', '')}"`,
//             item.rating,
//             `"${(item.originalComment || item.comment || '').replace(/"/g, '""')}"`,
//             item.public ? 'Public' : 'Private',
//             maskedWordsCount,
//             `"${new Date().toLocaleDateString()}"`,
//             item.appointment || 'N/A'
//           ].join(',');
//         })
//       ].join('\n');
      
//       // Create blob and download link
//       const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
//       const link = document.createElement('a');
//       const url = URL.createObjectURL(blob);
      
//       link.setAttribute('href', url);
//       link.setAttribute('download', `comprehensive-feedback-report-${new Date().toISOString().split('T')[0]}.csv`);
//       link.style.visibility = 'hidden';
      
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
      
//       message.success('Comprehensive report downloaded successfully');
//     } catch (error) {
//       console.error('Error downloading comprehensive report:', error);
//       message.error('Failed to download comprehensive report');
//     } finally {
//       setDownloading(false);
//     }
//   };

//   // Fetch data from API or use mock data
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         setLoading(true)
        
//         // Try to fetch data from API
//         try {
//           const response = await axios.get(
//             `https://apidemo.welldonehealth.in/apiV1/feedback-manager/?doctor=${selectedDoctor}`,
//             {
//               headers: {
//                 Authorization: `Bearer ${auth?.token}`,
//               },
//             }
//           )
          
//           if (response.data) {
//             setApiAvailable(true)
//             processApiData(response.data)
//           }
//         } catch (apiError) {
//           console.warn("API not available, using mock data", apiError)
//           setApiAvailable(false)
//           // Use mock data if API fails
//           await new Promise(resolve => setTimeout(resolve, 1000))
//           processApiData(getMockData())
//         }
//       } catch (error) {
//         console.error("Error fetching feedback manager data", error)
//         message.error("Failed to load feedback data")
//         // Fallback to mock data
//         processApiData(getMockData())
//       } finally {
//         setLoading(false)
//       }
//     }

//     fetchData()
//   }, [auth?.token, selectedDoctor])

//   // Process API data or mock data
//   const processApiData = (data) => {
//     // Recent feedback sidebar
//     setRecentFeedbacks(data.recent_feedbacks || [])
    
//     // Calculate recent ratings average
//     const recentRatingsAvg = calculateRecentRatingsAvg(data.recent_feedbacks);

//     // Feedback table - initialize with masked words
//     const formattedData = (data.feedbacks?.all || []).map(item => ({
//       key: item.id.toString(),
//       date: new Date(item.created_at).toLocaleDateString(),
//       rating: item.overall_rating,
//       user: `Patient ${item.patient}`,
//       comment: item.comment,
//       public: true,
//       stars: item.overall_rating,
//       originalComment: item.comment,
//       isMasked: false,
//       maskedWords: [],
//       isRevealing: false,
//       media: item.media || [],
//       appointment: item.appointment || `APP-${Math.floor(10000 + Math.random() * 90000)}`
//     }))
    
//     setFeedbackData(formattedData)
//     setFilteredData(formattedData)

//     // Stats
//     setStats({
//       overall_rating: data.overall_rating || 0,
//       positive_feedback_pct: data.positive_feedback_pct || 0,
//       positive_growth_pct: data.positive_growth_pct || 0,
//       recent_ratings_avg: recentRatingsAvg,
//       response_rate: data.response_rate || 0,
//       total_ratings: data.feedback_statistics?.lifetime?.total_reviews || 0,
//     })

//     // Feedback statistics
//     setFeedbackStats(data.feedback_statistics || {})
//   }

//   // Mock data for demonstration when API is not available
//   const getMockData = () => {
//     return {
//       recent_feedbacks: [
//         { id: 1, patient: 10601, created_at: "2025-09-09", overall_rating: 5, comment: "Dr. Mehta was very attentive and explained everything clearly. Highly recommended." },
//         { id: 2, patient: 10669, created_at: "2025-09-09", overall_rating: 5, comment: "Dr. Mehta was very attentive and explained everything clearly. Highly recommended." },
//         { id: 3, patient: 10725, created_at: "2025-09-08", overall_rating: 4, comment: "Good experience overall, but waiting time was a bit long." },
//         { id: 4, patient: 10789, created_at: "2025-09-07", overall_rating: 3, comment: "Average visit. Nothing special to mention." },
//         { id: 5, patient: 10842, created_at: "2025-09-06", overall_rating: 2, comment: "Didn't feel heard. Rushed appointment." },
//       ],
//       feedbacks: {
//         all: [
//           { id: 1, patient: 10601, created_at: "2025-09-09", overall_rating: 5, comment: "Dr. Mehta was very attentive and explained everything clearly. Highly recommended." },
//           { id: 2, patient: 10669, created_at: "2025-09-09", overall_rating: 5, comment: "Dr. Mehta was very attentive and explained everything clearly. Highly recommended." },
//           { id: 3, patient: 10725, created_at: "2025-09-08", overall_rating: 4, comment: "Good experience overall, but waiting time was a bit long." },
//           { id: 4, patient: 10789, created_at: "2025-09-07", overall_rating: 3, comment: "Average visit. Nothing special to mention." },
//           { id: 5, patient: 10842, created_at: "2025-09-06", overall_rating: 2, comment: "Didn't feel heard. Rushed appointment." },
//           { id: 6, patient: 10915, created_at: "2025-09-05", overall_rating: 1, comment: "Terrible experience. Will not return." },
//           { id: 7, patient: 10976, created_at: "2025-09-04", overall_rating: 5, comment: "Exceptional care and attention to detail." },
//           { id: 8, patient: 11023, created_at: "2025-09-03", overall_rating: 4, comment: "Professional and courteous staff." },
//         ]
//       },
//       overall_rating: 4.2,
//       positive_feedback_pct: 75,
//       positive_growth_pct: 5,
//       response_rate: 0.9,
//       feedback_statistics: {
//         lifetime: {
//           total_reviews: 150,
//           positive_pct: 70,
//           neutral_pct: 20,
//           negative_pct: 10
//         },
//         '365_days': {
//           total_reviews: 85,
//           positive_pct: 75,
//           neutral_pct: 15,
//           negative_pct: 10
//         },
//         '90_days': {
//           total_reviews: 30,
//           positive_pct: 80,
//           neutral_pct: 10,
//           negative_pct: 10
//         },
//         '30_days': {
//           total_reviews: 12,
//           positive_pct: 75,
//           neutral_pct: 15,
//           negative_pct: 10
//         }
//       }
//     }
//   }

//   // Filter data based on active tab and search text
//   useEffect(() => {
//     let result = feedbackData
    
//     // Filter by tab
//     if (activeTab === "positive") {
//       result = result.filter(item => item.stars >= 4)
//     } else if (activeTab === "neutral") {
//       result = result.filter(item => item.stars === 3)
//     } else if (activeTab === "negative") {
//       result = result.filter(item => item.stars <= 2)
//     }
    
//     // Filter by search text
//     if (searchText) {
//       const lowerSearch = searchText.toLowerCase()
//       result = result.filter(item => 
//         item.user.toLowerCase().includes(lowerSearch) || 
//         item.originalComment.toLowerCase().includes(lowerSearch)
//       )
//     }
    
//     setFilteredData(result)
//   }, [activeTab, searchText, feedbackData])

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
//     setSelectedRowKeys([])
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
//           const newMasked = !item.isMasked
//           return { 
//             ...item, 
//             isMasked: newMasked,
//             maskedWords: newMasked ? 
//               item.originalComment.split(' ').map((_, i) => i) : 
//               []
//           }
//         }
//         return item
//       })
//     )
//     message.info(`Comment ${!feedbackData.find(item => item.key === key).isMasked ? 'masked' : 'unmasked'}`)
//   }

//   // Toggle masking for individual word
//   const toggleWordMask = (key, wordIndex) => {
//     setFeedbackData(prevData => 
//       prevData.map(item => {
//         if (item.key === key) {
//           const newMaskedWords = item.maskedWords.includes(wordIndex)
//             ? item.maskedWords.filter(i => i !== wordIndex)
//             : [...item.maskedWords, wordIndex]
          
//           return {
//             ...item,
//             maskedWords: newMaskedWords,
//             isMasked: newMaskedWords.length > 0
//           }
//         }
//         return item
//       })
//     )
//   }

//   // Temporarily reveal masked content
//   const toggleTemporaryReveal = (key) => {
//     if (revealingCommentId === key) {
//       setRevealingCommentId(null)
//     } else {
//       setRevealingCommentId(key)
//       // Auto hide after 3 seconds
//       setTimeout(() => {
//         setRevealingCommentId(null)
//       }, 3000)
//     }
//   }

//   // Mask all selected comments
//   const maskSelectedComments = () => {
//     if (selectedRowKeys.length === 0) {
//       message.warning("Please select at least one feedback")
//       return
//     }
    
//     setFeedbackData(prevData => 
//       prevData.map(item => {
//         if (selectedRowKeys.includes(item.key)) {
//           return {
//             ...item,
//             isMasked: true,
//             maskedWords: item.originalComment.split(' ').map((_, i) => i)
//           }
//         }
//         return item
//       })
//     )
//     message.success(`${selectedRowKeys.length} comment(s) masked`)
//     setSelectedRowKeys([])
//   }

//   // Unmask all selected comments
//   const unmaskSelectedComments = () => {
//     if (selectedRowKeys.length === 0) {
//       message.warning("Please select at least one feedback")
//       return
//     }
    
//     setFeedbackData(prevData => 
//       prevData.map(item => {
//         if (selectedRowKeys.includes(item.key)) {
//           return {
//             ...item,
//             isMasked: false,
//             maskedWords: []
//           }
//         }
//         return item
//       })
//     )
//     message.success(`${selectedRowKeys.length} comment(s) unmasked`)
//     setSelectedRowKeys([])
//   }

//   // Handle search
//   const handleSearch = (value) => {
//     setSearchText(value)
//   }

//   // Handle row selection
//   const onSelectChange = (newSelectedRowKeys) => {
//     setSelectedRowKeys(newSelectedRowKeys)
//   }

//   // Select all rows
//   const selectAllRows = () => {
//     if (selectedRowKeys.length === filteredData.length) {
//       setSelectedRowKeys([])
//     } else {
//       setSelectedRowKeys(filteredData.map(item => item.key))
//     }
//   }

//   const getStarBadgeColor = (stars) => {
//     if (stars === 5) return "#52c41a"
//     if (stars === 4) return "#a0d911"
//     if (stars === 3) return "#faad14"
//     if (stars === 2) return "#fa8c16"
//     if (stars === 1) return "#ff4d4f"
//     return "#d9d9d9"
//   }

//   // Render comment with clickable words
//   const renderComment = (comment, record) => {
//     const words = record.originalComment.split(' ')
//     const isRevealing = revealingCommentId === record.key
    
//     return (
//       <Space direction="vertical" size="small" className="w-full">
//         <div className="flex flex-wrap gap-1">
//           {words.map((word, index) => {
//             const isMasked = record.maskedWords.includes(index) && !isRevealing
//             return (
//               <span
//                 key={index}
//                 className={`px-1 rounded cursor-pointer transition-all ${
//                   isMasked 
//                     ? 'bg-gray-200 text-transparent hover:bg-gray-300' 
//                     : 'hover:bg-blue-100'
//                 }`}
//                 onClick={() => toggleWordMask(record.key, index)}
//                 title={isMasked ? "Click to unmask" : "Click to mask"}
//               >
//                 {isMasked ? '•••••' : word}
//               </span>
//             )
//           })}
//         </div>
        
//         <div className="flex justify-between items-center mt-1">
//           <Tooltip title={isRevealing ? "Hiding masked content" : "Temporarily reveal masked content"}>
//             <Button
//               size="small"
//               type="text"
//               icon={isRevealing ? <EyeInvisibleFilled /> : <EyeFilled />}
//               onClick={() => toggleTemporaryReveal(record.key)}
//               className="text-gray-500"
//             >
//               {isRevealing ? "Hide" : "Reveal"}
//             </Button>
//           </Tooltip>
          
//           <Tooltip title={record.isMasked ? "Unmask all" : "Mask all"}>
//             <Button
//               size="small"
//               type="text"
//               icon={<ReloadOutlined />}
//               onClick={() => toggleCommentMask(record.key)}
//               className="text-gray-500"
//             >
//               {record.isMasked ? "Unmask All" : "Mask All"}
//             </Button>
//           </Tooltip>
//         </div>
//       </Space>
//     )
//   }

//   const columns = [
//     {
//       title: (
//         <Checkbox 
//           indeterminate={selectedRowKeys.length > 0 && selectedRowKeys.length < filteredData.length}
//           checked={selectedRowKeys.length === filteredData.length && filteredData.length > 0}
//           onChange={selectAllRows}
//         />
//       ),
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
//       width: 100,
//     },
//     {
//       title: "Rating",
//       dataIndex: "rating",
//       key: "rating",
//       render: (rating, record) => (
//         <Space>
//           <Rate 
//             disabled 
//             defaultValue={rating} 
//             className="text-sm" 
//             style={{ color: '#ffcc00' }} // Yellow color for stars
//           />
//           <Badge color={getStarBadgeColor(record.stars)} text={`${record.stars} stars`} className="text-xs" />
//         </Space>
//       ),
//       width: 150,
//     },
//     {
//       title: "User",
//       dataIndex: "user",
//       key: "user",
//       className: "text-sm",
//       width: 120,
//     },
//     {
//       title: "Comments",
//       dataIndex: "comment",
//       key: "comment",
//       render: (_, record) => renderComment(record.comment, record),
//     },
//     {
//       title: "Visibility",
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
//       width: 120,
//     },
//   ]

//   // Calculate the count for each feedback type based on percentage and total reviews
//   const calculateFeedbackCount = (period, type) => {
//     if (!feedbackStats || !feedbackStats[period]) return 0;
    
//     const percentage = feedbackStats[period][`${type}_pct`] || 0;
//     const totalReviews = feedbackStats[period].total_reviews || 0;
    
//     return Math.round((percentage / 100) * totalReviews);
//   };

//   // Feedback statistics data in table format
//   const feedbackStatsTableData = [
//     {
//       key: '1',
//       type: 'Positive',
//       color: '#52c41a',
//       icon: <LikeOutlined />,
//       days30: `${feedbackStats?.['30_days']?.positive_pct || 0}% (${calculateFeedbackCount('30_days', 'positive')})`,
//       days90: `${feedbackStats?.['90_days']?.positive_pct || 0}% (${calculateFeedbackCount('90_days', 'positive')})`,
//       days365: `${feedbackStats?.['365_days']?.positive_pct || 0}% (${calculateFeedbackCount('365_days', 'positive')})`,
//       lifetime: `${feedbackStats?.lifetime?.positive_pct || 0}% (${calculateFeedbackCount('lifetime', 'positive')})`,
//     },
//     {
//       key: '2',
//       type: 'Neutral',
//       color: '#faad14',
//       icon: <MehOutlined />,
//       days30: `${feedbackStats?.['30_days']?.neutral_pct || 0}% (${calculateFeedbackCount('30_days', 'neutral')})`,
//       days90: `${feedbackStats?.['90_days']?.neutral_pct || 0}% (${calculateFeedbackCount('90_days', 'neutral')})`,
//       days365: `${feedbackStats?.['365_days']?.neutral_pct || 0}% (${calculateFeedbackCount('365_days', 'neutral')})`,
//       lifetime: `${feedbackStats?.lifetime?.neutral_pct || 0}% (${calculateFeedbackCount('lifetime', 'neutral')})`,
//     },
//     {
//       key: '3',
//       type: 'Negative',
//       color: '#ff4d4f',
//       icon: <DislikeOutlined />,
//       days30: `${feedbackStats?.['30_days']?.negative_pct || 0}% (${calculateFeedbackCount('30_days', 'negative')})`,
//       days90: `${feedbackStats?.['90_days']?.negative_pct || 0}% (${calculateFeedbackCount('90_days', 'negative')})`,
//       days365: `${feedbackStats?.['365_days']?.negative_pct || 0}% (${calculateFeedbackCount('365_days', 'negative')})`,
//       lifetime: `${feedbackStats?.lifetime?.negative_pct || 0}% (${calculateFeedbackCount('lifetime', 'negative')})`,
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

//   if (loading) {
//     return (
//       <Layout className="min-h-screen bg-gray-50 flex items-center justify-center">
//         <Spin size="large" />
//       </Layout>
//     )
//   }

//   return (
//     <Layout className="min-h-screen bg-gray-50">
      
//       <Header className="bg-white border-b border-gray-200 px-6 py-0 h-16 flex items-center justify-between">
//         <div className="flex items-center gap-4 w-full">
//           <div className="flex-1 flex justify-between items-center">
//             <div className="flex items-center gap-4">
//               <Input
//                 placeholder="Search feedback..."
//                 prefix={<SearchOutlined className="text-gray-400" />}
//                 className="w-64 bg-gray-50 border-gray-200" // Reduced width
//                 value={searchText}
//                 onChange={(e) => handleSearch(e.target.value)}
//               />
//               {!apiAvailable && (
//                 <Badge status="warning" text="Using Demo Data" />
//               )}
//             </div>
//           </div>
//         </div>
//       </Header>

//       <Content className="p-6">
//         {/* Title Section */}
//         <motion.div
//           initial={{ opacity: 0, y: -20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.6 }}
//           className="mb-8 flex justify-between items-start"
//         >
//           <div>
//             <Title level={2} className="text-gray-900 mb-2">
//               Feedback Manager
//             </Title>
//             <Text className="text-gray-600">
//               Manage and analyze patient feedback with advanced controls
//               {!apiAvailable && " (Demo Mode)"}
//             </Text>
//           </div>
//           <Button 
//             icon={<FilterOutlined />} 
//             onClick={() => setIsHelpModalVisible(true)}
//           >
//             Features Guide
//           </Button>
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
//                         <Statistic value={stats?.overall_rating || 0} precision={1} className="text-2xl font-semibold text-gray-800" />
//                         <StarFilled className="text-yellow-400 text-lg" style={{ color: '#ffcc00' }} /> {/* Yellow star */}
//                       </div>
//                       <Text type="secondary" className="text-sm text-gray-500">
//                         {stats?.total_ratings || 0} total ratings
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
//                         <Statistic value={stats?.positive_feedback_pct || 0} suffix="%" precision={1} className="text-2xl font-semibold text-green-600" />
//                         <Text className="text-sm text-green-600 font-medium">+{stats?.positive_growth_pct || 0}%</Text>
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
//                       <Statistic value={stats?.recent_ratings_avg || 0} precision={1} className="text-2xl font-semibold mt-1 text-gray-800" />
//                       <div className="flex items-center">
//                         <Rate 
//                           disabled 
//                           defaultValue={stats?.recent_ratings_avg || 0} 
//                           className="text-xs" 
//                           style={{ color: '#ffcc00' }} // Yellow stars
//                         />
//                         <Text className="text-xs ml-2 text-gray-500">avg.</Text>
//                       </div>
//                       <Text type="secondary" className="text-sm text-gray-500">
//                         Last {recentFeedbacks.length} reviews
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
//                       <Statistic value={(stats?.response_rate || 0) * 100} suffix="%" precision={0} className="text-2xl font-semibold mt-1 text-amber-600" />
//                       <Progress percent={(stats?.response_rate || 0) * 100} size="small" status="active" showInfo={false} className="mt-1" />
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
//               <div className="flex justify-between items-center">
//                 <Title level={4}>Recent Feedback</Title>
//                 <Space>
//                   <Button 
//                     icon={<DownloadOutlined />} 
//                     type="primary"
//                     onClick={downloadReport}
//                     loading={downloading}
//                   >
//                     Download Report
//                   </Button>
                
//                 </Space>
//               </div>

//               <Alert
//                 message="Displaying feedback from the last 365 days. For comprehensive reports and analysis, download the full feedback report"
//                 type="info"
//                 icon={<InfoCircleOutlined />}
//                 className="mb-4"
//               />

//               <Tabs defaultActiveKey="all" onChange={setActiveTab}>
//                 <TabPane tab="All Ratings" key="all" />
//                 <TabPane tab="Positive" key="positive" />
//                 <TabPane tab="Neutral" key="neutral" />
//                 <TabPane tab="Negative" key="negative" />
//               </Tabs>

//               {selectedRowKeys.length > 0 && (
//                 <Alert
//                   message={
//                     <div className="flex items-center justify-between flex-wrap gap-2">
//                       <Text strong className="text-blue-800">
//                         {selectedRowKeys.length} review{selectedRowKeys.length !== 1 ? 's' : ''} selected
//                       </Text>
//                       <Space wrap>
//                         <Button 
//                           size="small" 
//                           icon={<EyeOutlined />} 
//                           className="text-blue-600"
//                           onClick={() => toggleSelectedVisibility(true)}
//                         >
//                           Make Public
//                         </Button>
//                         <Button 
//                           size="small" 
//                           icon={<EyeInvisibleOutlined />} 
//                           className="text-blue-600"
//                           onClick={() => toggleSelectedVisibility(false)}
//                         >
//                           Make Private
//                         </Button>
//                         <Button 
//                           size="small" 
//                           icon={<EyeInvisibleFilled />}
//                           className="text-orange-600"
//                           onClick={maskSelectedComments}
//                         >
//                           Mask All
//                         </Button>
//                         <Button 
//                           size="small" 
//                           icon={<EyeFilled />}
//                           className="text-green-600"
//                           onClick={unmaskSelectedComments}
//                         >
//                           Unmask All
//                         </Button>
//                         <Button 
//                           size="small" 
//                           className="text-gray-600"
//                           onClick={clearSelection}
//                         >
//                           Clear Selection
//                         </Button>
//                       </Space>
//                     </div>
//                   }
//                   type="info"
//                   className="mb-4"
//                 />
//               )}

//               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.6 }}>
//                 <Table
//                   columns={columns}
//                   dataSource={filteredData}
//                   pagination={{ pageSize: 10 }}
//                   className="bg-white rounded-lg shadow-sm"
//                   rowSelection={{
//                     selectedRowKeys,
//                     onChange: onSelectChange,
//                   }}
//                   scroll={{ x: true }}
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
//               <Card className="border-0 shadow-md rounded-xl mb-6">
//                 <Title level={5}>Recent Feedbacks</Title>
//                 <Text type="secondary" className="block mb-4">
//                   Recent comments and feedbacks
//                 </Text>

//                 <div className="space-y-4">
//                   {recentFeedbacks.length > 0 ? (
//                     recentFeedbacks.map((feedback, index) => (
//                       <motion.div
//                         key={index}
//                         initial={{ opacity: 0, y: 10 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         transition={{ duration: 0.3, delay: index * 0.1 }}
//                         className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
//                       >
//                         <Avatar size="small" icon={<UserOutlined />} className="bg-blue-100 text-blue-600" />
//                         <div className="flex-1 min-w-0">
//                           <Text strong className="text-sm block">
//                             Patient {feedback.patient}
//                           </Text>
//                           <Text type="secondary" className="text-xs block truncate">
//                             {new Date(feedback.created_at).toLocaleDateString()}
//                           </Text>
//                         </div>
//                         <div className="flex items-center gap-1">
//                           <StarFilled className="text-xs" style={{ color: '#ffcc00' }} /> {/* Yellow star */}
//                           <Text className="text-sm font-medium">{feedback.overall_rating}</Text>
//                         </div>
//                       </motion.div>
//                     ))
//                   ) : (
//                     <Text type="secondary" className="text-center block py-4">
//                       No recent feedback
//                     </Text>
//                   )}
//                 </div>
//               </Card>
              
//               <Card className="border-0 shadow-md rounded-xl bg-blue-50">
//                 <Title level={5} className="text-blue-800">Quick Tips</Title>
//                 <div className="space-y-3 mt-4">
//                   <div className="flex items-start gap-2">
//                     <div className="bg-blue-100 p-1 rounded-full">
//                       <EyeFilled className="text-blue-600" />
//                     </div>
//                     <Text className="text-sm">Click on words to mask/unmask them</Text>
//                   </div>
//                   <div className="flex items-start gap-2">
//                     <div className="bg-blue-100 p-1 rounded-full">
//                       <EyeInvisibleFilled className="text-blue-600" />
//                     </div>
//                     <Text className="text-sm">Use "Mask All" to hide entire comments</Text>
//                   </div>
//                   <div className="flex items-start gap-2">
//                     <div className="bg-blue-100 p-1 rounded-full">
//                       <EyeOutlined className="text-blue-600" />
//                     </div>
//                     <Text className="text-sm">Click the eye icon to temporarily reveal content</Text>
//                   </div>
//                   <div className="flex items-start gap-2">
//                     <div className="bg-blue-100 p-1 rounded-full">
//                       <UserOutlined className="text-blue-600" />
//                     </div>
//                     <Text className="text-sm">Select multiple reviews to update visibility</Text>
//                   </div>
//                 </div>
//               </Card>
//             </motion.div>
//           </Col>
//         </Row>
//       </Content>
      
//       {/* Help Modal */}
//       <Modal
//         title="Feedback Manager Features Guide"
//         visible={isHelpModalVisible}
//         onCancel={() => setIsHelpModalVisible(false)}
//         footer={[
//           <Button key="close" onClick={() => setIsHelpModalVisible(false)}>
//             Got It
//           </Button>
//         ]}
//         width={600}
//       >
//         <div className="space-y-4 my-4">
//           <div className="p-3 bg-blue-50 rounded-lg">
//             <Title level={5} className="text-blue-700">Word Masking</Title>
//             <Text className="text-gray-700">
//               Click on individual words in comments to mask or unmask them. Masked words appear as "•••••" to protect sensitive information.
//             </Text>
//           </div>
          
//           <div className="p-3 bg-green-50 rounded-lg">
//             <Title level={5} className="text-green-700">Bulk Actions</Title>
//             <Text className="text-gray-700">
//               Use checkboxes to select individual reviews or "Select All" to perform actions on multiple reviews at once.
//               Make selected reviews public or private in bulk, or mask/unmask all comments simultaneously.
//             </Text>
//           </div>
          
//           <div className="p-3 bg-amber-50 rounded-lg">
//             <Title level={5} className="text-amber-700">Temporary Reveal</Title>
//             <Text className="text-gray-700">
//               Click the eye icon to temporarily reveal masked content for 3 seconds. This allows you to quickly view masked information without permanently unmasking it.
//             </Text>
//           </div>
          
//           <div className="p-3 bg-purple-50 rounded-lg">
//             <Title level={5} className="text-purple-700">Filtering</Title>
//             <Text className="text-gray-700">
//               Use the tabs to filter feedback by rating type (All, Positive, Neutral, Negative) and the search box to find specific feedback by patient or content.
//             </Text>
//           </div>
//         </div>
//       </Modal>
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
  Modal,
  List,
  Tag,
  Collapse,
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
  FilterOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  MinusOutlined,
} from "@ant-design/icons"
import axios from "axios"
import { useAuth } from "../../../context/auth-context"
import AccordionTriangleArrow from "../../assest/images/dashboard/accordion_triangle_arrow.svg"

const { Header, Content } = Layout
const { Title, Text } = Typography
const { TabPane } = Tabs
const { Panel } = Collapse

const FeedbackManager = () => {
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [feedbackData, setFeedbackData] = useState([])
  const [filteredData, setFilteredData] = useState([])
  const [recentFeedbacks, setRecentFeedbacks] = useState([])
  const [stats, setStats] = useState(null)
  const [feedbackStats, setFeedbackStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchText, setSearchText] = useState("")
  const [revealingCommentId, setRevealingCommentId] = useState(null)
  const [activeTab, setActiveTab] = useState("all")
  const [isHelpModalVisible, setIsHelpModalVisible] = useState(false)
  const [apiAvailable, setApiAvailable] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [isTablet, setIsTablet] = useState(false)
  
  // Initialize selectedDoctor from localStorage with fallback to "195"
  const [selectedDoctor, setSelectedDoctor] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('selectedDoctor') || "195"
    }
    return "195"
  })
  
  const auth = useAuth()
  const VISIBILITY_MESSAGE_KEY = "feedback-visibility-updated"

  // Number formatting utilities
  const formatNumber = (num, decimals = 1) => {
    if (num === null || num === undefined || isNaN(num)) return "0";
    return Number(num).toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  };

  const formatPercentage = (num) => {
    if (num === null || num === undefined || isNaN(num)) return "0%";
    return `${formatNumber(num)}%`;
  };

  const safeDivide = (numerator, denominator, defaultValue = 0) => {
    if (denominator === 0 || isNaN(denominator) || isNaN(numerator)) return defaultValue;
    return numerator / denominator;
  };

  const validateNumber = (value, min = 0, max = 5) => {
    const num = Number(value);
    if (isNaN(num)) return min;
    return Math.max(min, Math.min(max, num));
  };

  // Detect screen size
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth
      setIsMobile(width < 768)
      setIsTablet(width >= 768 && width < 1024)
    }
    
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Calculate recent ratings average from recent feedbacks
  const calculateRecentRatingsAvg = (feedbacks) => {
    if (!feedbacks || feedbacks.length === 0) return 0;
    
    const validFeedbacks = feedbacks.filter(f => 
      f && typeof f.overall_rating === 'number' && !isNaN(f.overall_rating)
    );
    
    if (validFeedbacks.length === 0) return 0;
    
    const sum = validFeedbacks.reduce((total, feedback) => total + feedback.overall_rating, 0);
    return parseFloat(safeDivide(sum, validFeedbacks.length, 0).toFixed(1));
  };

  // Download report function
  const downloadReport = () => {
    setDownloading(true);
    
    try {
      // Validate data before creating CSV
      if (!filteredData || filteredData.length === 0) {
        message.warning('No data available to download');
        setDownloading(false);
        return;
      }
      
      // Create CSV content
      const headers = ['Date', 'Patient ID', 'Rating', 'Comment', 'Visibility', 'Masked Words'];
      
      const csvContent = [
        headers.join(','),
        ...filteredData.map(item => {
          const maskedWordsCount = item.maskedWords ? item.maskedWords.length : 0;
          const maskedStatus = item.isMasked ? `${maskedWordsCount} words masked` : 'No masking';
          
          return [
            `"${item.date || 'N/A'}"`,
            `"${(item.user || 'N/A').replace('Patient ', '')}"`,
            validateNumber(item.rating, 0, 5),
            `"${(item.originalComment || item.comment || '').replace(/"/g, '""')}"`,
            item.public ? 'Public' : 'Private',
            maskedStatus
          ].join(',');
        })
      ].join('\n');
      
      // Create blob and download link
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `feedback-report-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      message.success('Report downloaded successfully');
    } catch (error) {
      console.error('Error downloading report:', error);
      message.error('Failed to download report');
    } finally {
      setDownloading(false);
    }
  };

  // Download comprehensive report with all data
  const downloadComprehensiveReport = async () => {
    setDownloading(true);
    
    try {
      // Try to fetch comprehensive data from API
      let comprehensiveData = [];
      
      if (apiAvailable) {
        try {
          const response = await axios.get(
            `/apiV1/feedback-manager/comprehensive/`,
            {
              params: { doctor: selectedDoctor },
            }
          );
          comprehensiveData = response.data.feedbacks || [];
        } catch (apiError) {
          console.warn("Comprehensive API not available, using current data", apiError);
          comprehensiveData = feedbackData;
        }
      } else {
        comprehensiveData = feedbackData;
      }
      
      // Validate data before creating CSV
      if (!comprehensiveData || comprehensiveData.length === 0) {
        message.warning('No data available to download');
        setDownloading(false);
        return;
      }
      
      // Create comprehensive CSV content
      const headers = [
        'ID', 'Date', 'Patient ID', 'Rating', 'Comment', 
        'Visibility', 'Masked Words Count', 'Created Date', 'Appointment ID'
      ];
      
      const csvContent = [
        headers.join(','),
        ...comprehensiveData.map(item => {
          const maskedWordsCount = item.maskedWords ? item.maskedWords.length : 0;
          
          return [
            item.key || 'N/A',
            `"${item.date || 'N/A'}"`,
            `"${(item.user || 'N/A').replace('Patient ', '')}"`,
            validateNumber(item.rating, 0, 5),
            `"${(item.originalComment || item.comment || '').replace(/"/g, '""')}"`,
            item.public ? 'Public' : 'Private',
            maskedWordsCount,
            `"${new Date().toLocaleDateString()}"`,
            item.appointment || 'N/A'
          ].join(',');
        })
      ].join('\n');
      
      // Create blob and download link
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `comprehensive-feedback-report-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      message.success('Comprehensive report downloaded successfully');
    } catch (error) {
      console.error('Error downloading comprehensive report:', error);
      message.error('Failed to download comprehensive report');
    } finally {
      setDownloading(false);
    }
  };

  // Fetch data from API or use mock data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        
        // Try to fetch data from API
        try {
          const response = await axios.get(
            `/apiV1/feedback-manager/`,
            {
              params: { doctor: selectedDoctor },
            }
          )
          
          if (response.data) {
            setApiAvailable(true)
            processApiData(response.data)
          }
        } catch (apiError) {
          console.warn("API not available, using mock data", apiError)
          setApiAvailable(false)
          // Use mock data if API fails
          await new Promise(resolve => setTimeout(resolve, 1000))
          processApiData(getMockData())
        }
      } catch (error) {
        console.error("Error fetching feedback manager data", error)
        message.error("Failed to load feedback data")
        // Fallback to mock data
        processApiData(getMockData())
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [auth?.token, selectedDoctor])

  // Process API data or mock data
  const processApiData = (data) => {
    // Validate data structure
    if (!data) {
      console.error("Invalid data structure received");
      message.error("Invalid data received from server");
      return;
    }
    
    // Recent feedback sidebar
    const validRecentFeedbacks = (data.recent_feedbacks || []).map(item => ({
      ...item,
      overall_rating: validateNumber(item.overall_rating, 0, 5)
    }));
    setRecentFeedbacks(validRecentFeedbacks)
    
    // Calculate recent ratings average
    const recentRatingsAvg = calculateRecentRatingsAvg(validRecentFeedbacks);

    // Feedback table - initialize with masked words
    const formattedData = (data.feedbacks?.all || []).map(item => ({
      key: item.id ? item.id.toString() : Math.random().toString(36).substring(2, 9),
      date: item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A',
      rating: validateNumber(item.overall_rating, 0, 5),
      user: item.patient ? `Patient ${item.patient}` : 'Unknown Patient',
      comment: item.comment || '',
      public: item.public !== undefined ? item.public : true,
      stars: validateNumber(item.overall_rating, 0, 5),
      originalComment: item.comment || '',
      isMasked: false,
      maskedWords: [],
      isRevealing: false,
      media: item.media || [],
      appointment: item.appointment || `APP-${Math.floor(10000 + Math.random() * 90000)}`
    }))
    
    setFeedbackData(formattedData)
    setFilteredData(formattedData)

    // Stats with validation
    const validStats = {
      overall_rating: validateNumber(data.overall_rating, 0, 5),
      positive_feedback_pct: validateNumber(data.positive_feedback_pct, 0, 100),
      positive_growth_pct: validateNumber(data.positive_growth_pct, -100, 100),
      recent_ratings_avg: recentRatingsAvg,
      response_rate: validateNumber(data.response_rate, 0, 1),
      total_ratings: Math.max(0, Math.floor(data.feedback_statistics?.lifetime?.total_reviews || 0)),
    };
    setStats(validStats)

    // Feedback statistics with validation
    const validFeedbackStats = {
      lifetime: {
        total_reviews: Math.max(0, Math.floor(data.feedback_statistics?.lifetime?.total_reviews || 0)),
        positive_pct: validateNumber(data.feedback_statistics?.lifetime?.positive_pct, 0, 100),
        neutral_pct: validateNumber(data.feedback_statistics?.lifetime?.neutral_pct, 0, 100),
        negative_pct: validateNumber(data.feedback_statistics?.lifetime?.negative_pct, 0, 100)
      },
      '365_days': {
        total_reviews: Math.max(0, Math.floor(data.feedback_statistics?.['365_days']?.total_reviews || 0)),
        positive_pct: validateNumber(data.feedback_statistics?.['365_days']?.positive_pct, 0, 100),
        neutral_pct: validateNumber(data.feedback_statistics?.['365_days']?.neutral_pct, 0, 100),
        negative_pct: validateNumber(data.feedback_statistics?.['365_days']?.negative_pct, 0, 100)
      },
      '90_days': {
        total_reviews: Math.max(0, Math.floor(data.feedback_statistics?.['90_days']?.total_reviews || 0)),
        positive_pct: validateNumber(data.feedback_statistics?.['90_days']?.positive_pct, 0, 100),
        neutral_pct: validateNumber(data.feedback_statistics?.['90_days']?.neutral_pct, 0, 100),
        negative_pct: validateNumber(data.feedback_statistics?.['90_days']?.negative_pct, 0, 100)
      },
      '30_days': {
        total_reviews: Math.max(0, Math.floor(data.feedback_statistics?.['30_days']?.total_reviews || 0)),
        positive_pct: validateNumber(data.feedback_statistics?.['30_days']?.positive_pct, 0, 100),
        neutral_pct: validateNumber(data.feedback_statistics?.['30_days']?.neutral_pct, 0, 100),
        negative_pct: validateNumber(data.feedback_statistics?.['30_days']?.negative_pct, 0, 100)
      }
    };
    setFeedbackStats(validFeedbackStats)
  }

  // Mock data for demonstration when API is not available
  const getMockData = () => {
    return {
      recent_feedbacks: [
        { id: 1, patient: 10601, created_at: "2025-09-09", overall_rating: 5, comment: "Dr. Mehta was very attentive and explained everything clearly. Highly recommended." },
        { id: 2, patient: 10669, created_at: "2025-09-09", overall_rating: 5, comment: "Dr. Mehta was very attentive and explained everything clearly. Highly recommended." },
        { id: 3, patient: 10725, created_at: "2025-09-08", overall_rating: 4, comment: "Good experience overall, but waiting time was a bit long." },
        { id: 4, patient: 10789, created_at: "2025-09-07", overall_rating: 3, comment: "Average visit. Nothing special to mention." },
        { id: 5, patient: 10842, created_at: "2025-09-06", overall_rating: 2, comment: "Didn't feel heard. Rushed appointment." },
      ],
      feedbacks: {
        all: [
          { id: 1, patient: 10601, created_at: "2025-09-09", overall_rating: 5, comment: "Dr. Mehta was very attentive and explained everything clearly. Highly recommended." },
          { id: 2, patient: 10669, created_at: "2025-09-09", overall_rating: 5, comment: "Dr. Mehta was very attentive and explained everything clearly. Highly recommended." },
          { id: 3, patient: 10725, created_at: "2025-09-08", overall_rating: 4, comment: "Good experience overall, but waiting time was a bit long." },
          { id: 4, patient: 10789, created_at: "2025-09-07", overall_rating: 3, comment: "Average visit. Nothing special to mention." },
          { id: 5, patient: 10842, created_at: "2025-09-06", overall_rating: 2, comment: "Didn't feel heard. Rushed appointment." },
          { id: 6, patient: 10915, created_at: "2025-09-05", overall_rating: 1, comment: "Terrible experience. Will not return." },
          { id: 7, patient: 10976, created_at: "2025-09-04", overall_rating: 5, comment: "Exceptional care and attention to detail." },
          { id: 8, patient: 11023, created_at: "2025-09-03", overall_rating: 4, comment: "Professional and courteous staff." },
        ]
      },
      overall_rating: 4.2,
      positive_feedback_pct: 75,
      positive_growth_pct: 5,
      response_rate: 0.9,
      feedback_statistics: {
        lifetime: {
          total_reviews: 150,
          positive_pct: 70,
          neutral_pct: 20,
          negative_pct: 10
        },
        '365_days': {
          total_reviews: 85,
          positive_pct: 75,
          neutral_pct: 15,
          negative_pct: 10
        },
        '90_days': {
          total_reviews: 30,
          positive_pct: 80,
          neutral_pct: 10,
          negative_pct: 10
        },
        '30_days': {
          total_reviews: 12,
          positive_pct: 75,
          neutral_pct: 15,
          negative_pct: 10
        }
      }
    }
  }

  // Filter data based on active tab and search text
  useEffect(() => {
    let result = feedbackData
    
    // Filter by tab
    if (activeTab === "positive") {
      result = result.filter(item => item.stars >= 4)
    } else if (activeTab === "neutral") {
      result = result.filter(item => item.stars === 3)
    } else if (activeTab === "negative") {
      result = result.filter(item => item.stars <= 2)
    }
    
    // Filter by search text
    if (searchText) {
      const lowerSearch = searchText.toLowerCase()
      result = result.filter(item => 
        item.user.toLowerCase().includes(lowerSearch) || 
        item.originalComment.toLowerCase().includes(lowerSearch)
      )
    }
    
    setFilteredData(result)
  }, [activeTab, searchText, feedbackData])

  // Toggle public/private status for a single feedback
  const toggleFeedbackVisibility = (key, nextPublic) => {
    setFeedbackData(prevData => 
      prevData.map(item => 
        item.key === key
          ? { ...item, public: typeof nextPublic === "boolean" ? nextPublic : !item.public }
          : item
      )
    )
    message.open({
      key: VISIBILITY_MESSAGE_KEY,
      type: "success",
      content: "Feedback visibility updated",
      duration: 1.5,
    })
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
    message.open({
      key: VISIBILITY_MESSAGE_KEY,
      type: "success",
      content: `${selectedRowKeys.length} feedback(s) made ${makePublic ? "public" : "private"}`,
      duration: 1.8,
    })
    setSelectedRowKeys([])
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
    setSelectedRowKeys([])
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
    setSelectedRowKeys([])
  }

  // Handle search
  const handleSearch = (value) => {
    setSearchText(value)
  }

  // Handle row selection
  const onSelectChange = (newSelectedRowKeys) => {
    setSelectedRowKeys(newSelectedRowKeys)
  }

  // Select all rows
  const selectAllRows = () => {
    if (selectedRowKeys.length === filteredData.length) {
      setSelectedRowKeys([])
    } else {
      setSelectedRowKeys(filteredData.map(item => item.key))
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

  // Get trend icon based on percentage change
  const getTrendIcon = (value) => {
    if (value > 0) return <ArrowUpOutlined className="text-green-500" />
    if (value < 0) return <ArrowDownOutlined className="text-red-500" />
    return <MinusOutlined className="text-gray-500" />
  }

  // Get color based on rating value
  const getRatingColor = (rating) => {
    if (rating >= 4.5) return "#52c41a"; // Excellent
    if (rating >= 3.5) return "#a0d911"; // Good
    if (rating >= 2.5) return "#faad14"; // Average
    if (rating >= 1.5) return "#fa8c16"; // Poor
    return "#ff4d4f"; // Very Poor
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

  // Mobile card view for feedback items
  const renderFeedbackCard = (record) => {
    const isSelected = selectedRowKeys.includes(record.key)
    
    return (
      <div 
        className={`bg-white p-4 mb-4 rounded-lg shadow-sm border ${isSelected ? 'border-blue-300' : 'border-gray-200'}`}
        onClick={() => {
          if (isSelected) {
            setSelectedRowKeys(selectedRowKeys.filter(key => key !== record.key))
          } else {
            setSelectedRowKeys([...selectedRowKeys, record.key])
          }
        }}
      >
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center">
            <Checkbox 
              checked={isSelected} 
              className="mr-2"
              onChange={(e) => {
                e.stopPropagation()
                if (e.target.checked) {
                  setSelectedRowKeys([...selectedRowKeys, record.key])
                } else {
                  setSelectedRowKeys(selectedRowKeys.filter(key => key !== record.key))
                }
              }}
            />
            <Text strong className="text-sm">{record.user}</Text>
          </div>
          <Text type="secondary" className="text-xs">{record.date}</Text>
        </div>
        
        <div className="flex items-center mb-2">
          <Rate 
            disabled 
            defaultValue={record.rating} 
            className="text-xs" 
            style={{ color: '#ffcc00' }} 
          />
          <Badge color={getStarBadgeColor(record.stars)} text={`${record.stars} stars`} className="text-xs ml-2" />
        </div>
        
        <div className="mb-3">
          {renderComment(record.comment, record)}
        </div>
        
        <div
          className="flex justify-end items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <Text className={`text-xs ${!record.public ? "font-semibold text-gray-800" : "text-gray-500"}`}>
            Private
          </Text>
          <Switch
            checked={record.public}
            size="small"
            onChange={(checked) => toggleFeedbackVisibility(record.key, checked)}
          />
          <Text className={`text-xs ${record.public ? "font-semibold text-green-700" : "text-gray-500"}`}>
            Public
          </Text>
        </div>
      </div>
    )
  }

  // Table columns for desktop view
  const columns = [
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      className: "text-sm",
      width: 100,
      responsive: ['md'],
    },
    {
      title: "Rating",
      dataIndex: "rating",
      key: "rating",
      render: (rating, record) => (
        <div className="flex items-center">
          <Rate 
            disabled 
            defaultValue={rating} 
            className="text-sm" 
            style={{ color: '#ffcc00' }} 
          />
          <Badge color={getStarBadgeColor(record.stars)} text={`${record.stars} stars`} className="text-xs ml-2" />
        </div>
      ),
      width: 180,
    },
    {
      title: "User",
      dataIndex: "user",
      key: "user",
      className: "text-sm",
      width: 120,
      responsive: ['lg'],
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
        <div className="flex items-center gap-2" style={{ minWidth: 150 }}>
          <Text className={`text-xs ${!record.public ? "font-semibold text-gray-800" : "text-gray-500"}`}>
            Private
          </Text>
          <Switch
            checked={record.public}
            size="small"
            onChange={(checked) => toggleFeedbackVisibility(record.key, checked)}
          />
          <Text className={`text-xs ${record.public ? "font-semibold text-green-700" : "text-gray-500"}`}>
            Public
          </Text>
        </div>
      ),
      width: 180,
      responsive: ['md'],
    },
  ]

  // Calculate the count for each feedback type based on percentage and total reviews
  const calculateFeedbackCount = (period, type) => {
    if (!feedbackStats || !feedbackStats[period]) return 0;
    
    const percentage = feedbackStats[period][`${type}_pct`] || 0;
    const totalReviews = feedbackStats[period].total_reviews || 0;
    
    return Math.round(safeDivide(percentage * totalReviews, 100, 0));
  };

  // Feedback statistics data in table format
  const feedbackStatsTableData = [
    {
      key: '1',
      type: 'Positive',
      color: '#52c41a',
      icon: <LikeOutlined />,
      days30: `${formatPercentage(feedbackStats?.['30_days']?.positive_pct)} (${calculateFeedbackCount('30_days', 'positive')})`,
      days90: `${formatPercentage(feedbackStats?.['90_days']?.positive_pct)} (${calculateFeedbackCount('90_days', 'positive')})`,
      days365: `${formatPercentage(feedbackStats?.['365_days']?.positive_pct)} (${calculateFeedbackCount('365_days', 'positive')})`,
      lifetime: `${formatPercentage(feedbackStats?.lifetime?.positive_pct)} (${calculateFeedbackCount('lifetime', 'positive')})`,
    },
    {
      key: '2',
      type: 'Neutral',
      color: '#faad14',
      icon: <MehOutlined />,
      days30: `${formatPercentage(feedbackStats?.['30_days']?.neutral_pct)} (${calculateFeedbackCount('30_days', 'neutral')})`,
      days90: `${formatPercentage(feedbackStats?.['90_days']?.neutral_pct)} (${calculateFeedbackCount('90_days', 'neutral')})`,
      days365: `${formatPercentage(feedbackStats?.['365_days']?.neutral_pct)} (${calculateFeedbackCount('365_days', 'neutral')})`,
      lifetime: `${formatPercentage(feedbackStats?.lifetime?.neutral_pct)} (${calculateFeedbackCount('lifetime', 'neutral')})`,
    },
    {
      key: '3',
      type: 'Negative',
      color: '#ff4d4f',
      icon: <DislikeOutlined />,
      days30: `${formatPercentage(feedbackStats?.['30_days']?.negative_pct)} (${calculateFeedbackCount('30_days', 'negative')})`,
      days90: `${formatPercentage(feedbackStats?.['90_days']?.negative_pct)} (${calculateFeedbackCount('90_days', 'negative')})`,
      days365: `${formatPercentage(feedbackStats?.['365_days']?.negative_pct)} (${calculateFeedbackCount('365_days', 'negative')})`,
      lifetime: `${formatPercentage(feedbackStats?.lifetime?.negative_pct)} (${calculateFeedbackCount('lifetime', 'negative')})`,
    },
  ];

  // Responsive table columns for feedback statistics
  const getFeedbackStatsColumns = () => {
    if (isMobile) {
      // Mobile view - simplified columns
      return [
        {
          title: 'Type',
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
          title: 'Lifetime',
          dataIndex: 'lifetime',
          key: 'lifetime',
          align: 'center',
        },
      ];
    } else if (isTablet) {
      // Tablet view - medium columns
      return [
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
    } else {
      // Desktop view - all columns
      return [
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
    }
  };

  // Mobile statistics view with collapsible sections
  const renderMobileStats = () => {
    return (
      <Collapse
        accordion
        className="mb-4"
        expandIcon={({ isActive }) => (
          <img
            src={AccordionTriangleArrow}
            alt="toggle"
            style={{
              width: 20,
              height: 20,
              transform: `rotate(${isActive ? 180 : 0}deg)`,
              transition: "transform 0.2s ease",
            }}
          />
        )}
      >
        {feedbackStatsTableData.map(item => (
          <Panel 
            header={
              <div className="flex items-center gap-2">
                <div 
                  className="p-2 rounded-full text-white flex items-center justify-center"
                  style={{ backgroundColor: item.color, width: 32, height: 32 }}
                >
                  {item.icon}
                </div>
                <Text strong>{item.type}</Text>
              </div>
            } 
            key={item.key}
          >
            <div className="space-y-2">
              <div className="flex justify-between">
                <Text type="secondary">30 Days:</Text>
                <Text className="font-medium">{item.days30}</Text>
              </div>
              <div className="flex justify-between">
                <Text type="secondary">90 Days:</Text>
                <Text className="font-medium">{item.days90}</Text>
              </div>
              <div className="flex justify-between">
                <Text type="secondary">365 Days:</Text>
                <Text className="font-medium">{item.days365}</Text>
              </div>
              <div className="flex justify-between">
                <Text type="secondary">Lifetime:</Text>
                <Text className="font-medium">{item.lifetime}</Text>
              </div>
            </div>
          </Panel>
        ))}
      </Collapse>
    )
  }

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
      
      <Header className="bg-white border-b border-gray-200 px-4 md:px-6 py-0 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4 w-full">
          <div className="flex-1 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Input
                placeholder="Search feedback..."
                prefix={<SearchOutlined className="text-gray-400" />}
                className="w-full md:w-64 bg-gray-50 border-gray-200"
                value={searchText}
                onChange={(e) => handleSearch(e.target.value)}
              />
              {!apiAvailable && (
                <Badge status="warning" text="Using Demo Data" />
              )}
            </div>
          </div>
        </div>
      </Header>

      <Content className="p-4 md:p-6">
        {/* Title Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 md:mb-8 flex flex-col md:flex-row justify-between items-start gap-4"
        >
          <div>
            <Title level={2} className="text-gray-900 mb-2">
              Feedback Manager
            </Title>
            <Text className="text-gray-600">
              Manage and analyze patient feedback with advanced controls
              {!apiAvailable && " (Demo Mode)"}
            </Text>
          </div>
          <Button 
            icon={<FilterOutlined />} 
            onClick={() => setIsHelpModalVisible(true)}
          >
            Features Guide
          </Button>
        </motion.div>

        <Row gutter={[16, 16]}>
          {/* Main Content */}
          <Col xs={24} lg={18}>
            {/* Metrics Cards */}
            <motion.div variants={staggerContainer} initial="hidden" animate="visible">
              <Row gutter={[16, 16]} className="mb-6">
                <Col xs={12} sm={6}>
                  <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }}>
                    <Card className="h-full border-0 shadow-md rounded-xl bg-gradient-to-r from-blue-50 to-cyan-50">
                      <Text type="secondary" className="text-xs uppercase tracking-wide text-gray-500">
                        OVERALL RATING
                      </Text>
                      <div className="flex items-center gap-2 mt-1">
                        <Statistic 
                          value={formatNumber(stats?.overall_rating, 1)} 
                          className="text-xl md:text-2xl font-semibold" 
                          style={{ color: getRatingColor(stats?.overall_rating) }}
                        />
                        <StarFilled className="text-lg" style={{ color: '#ffcc00' }} />
                      </div>
                      <Tooltip title="Total number of ratings received">
                        <Text type="secondary" className="text-xs md:text-sm text-gray-500">
                          {formatNumber(stats?.total_ratings, 0)} total ratings
                        </Text>
                      </Tooltip>
                    </Card>
                  </motion.div>
                </Col>

                <Col xs={12} sm={6}>
                  <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }}>
                    <Card className="h-full border-0 shadow-md rounded-xl bg-gradient-to-r from-green-50 to-emerald-50">
                      <Text type="secondary" className="text-xs uppercase tracking-wide text-gray-500">
                        POSITIVE FEEDBACK
                      </Text>
                      <div className="flex items-center gap-2 mt-1">
                        <Statistic 
                          value={formatNumber(stats?.positive_feedback_pct, 1)} 
                          suffix="%" 
                          className="text-xl md:text-2xl font-semibold text-green-600" 
                        />
                        <div className="flex items-center">
                          {getTrendIcon(stats?.positive_growth_pct)}
                          <Text className="text-xs md:text-sm text-green-600 font-medium ml-1">
                            {Math.abs(formatNumber(stats?.positive_growth_pct, 1))}%
                          </Text>
                        </div>
                      </div>
                      <Tooltip title="Change from last month">
                        <Text type="secondary" className="text-xs md:text-sm text-gray-500">
                          From last month
                        </Text>
                      </Tooltip>
                    </Card>
                  </motion.div>
                </Col>

                <Col xs={12} sm={6}>
                  <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }}>
                    <Card className="h-full border-0 shadow-md rounded-xl bg-gradient-to-r from-purple-50 to-pink-50">
                      <Text type="secondary" className="text-xs uppercase tracking-wide text-gray-500">
                        RECENT RATINGS
                      </Text>
                      <Statistic 
                        value={formatNumber(stats?.recent_ratings_avg, 1)} 
                        className="text-xl md:text-2xl font-semibold mt-1" 
                        style={{ color: getRatingColor(stats?.recent_ratings_avg) }}
                      />
                      <div className="flex items-center">
                        <Rate 
                          disabled 
                          defaultValue={stats?.recent_ratings_avg || 0} 
                          className="text-xs" 
                          style={{ color: '#ffcc00' }}
                        />
                        <Text className="text-xs ml-2 text-gray-500">avg.</Text>
                      </div>
                      <Tooltip title={`Average of the last ${recentFeedbacks.length} reviews`}>
                        <Text type="secondary" className="text-xs md:text-sm text-gray-500">
                          Last {formatNumber(recentFeedbacks.length, 0)} reviews
                        </Text>
                      </Tooltip>
                    </Card>
                  </motion.div>
                </Col>

                <Col xs={12} sm={6}>
                  <motion.div variants={cardVariants} whileHover={{ scale: 1.02 }}>
                    <Card className="h-full border-0 shadow-md rounded-xl bg-gradient-to-r from-orange-50 to-amber-50">
                      <Text type="secondary" className="text-xs uppercase tracking-wide text-gray-500">
                        RESPONSE RATE
                      </Text>
                      <Statistic 
                        value={formatNumber((stats?.response_rate || 0) * 100, 0)} 
                        suffix="%" 
                        className="text-xl md:text-2xl font-semibold mt-1 text-amber-600" 
                      />
                      <Progress 
                        percent={formatNumber((stats?.response_rate || 0) * 100, 0)} 
                        size="small" 
                        status="active" 
                        showInfo={false} 
                        className="mt-1" 
                      />
                      <Tooltip title="Percentage of issues that have been addressed">
                        <Text type="secondary" className="text-xs md:text-sm text-gray-500">
                          All issues addressed
                        </Text>
                      </Tooltip>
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

                {isMobile ? (
                  renderMobileStats()
                ) : (
                  <Table
                    dataSource={feedbackStatsTableData}
                    columns={getFeedbackStatsColumns()}
                    pagination={false}
                    className="rounded-lg"
                    scroll={{ x: isTablet ? true : undefined }}
                  />
                )}
              </Card>
            </motion.div>

            {/* Recent Feedback Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="space-y-4"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <Title level={4}>Recent Feedback</Title>
                <Space wrap>
                  <Button 
                    icon={<DownloadOutlined />} 
                    type="primary"
                    onClick={downloadReport}
                    loading={downloading}
                  >
                    Download Report
                  </Button>
                  {/* <Button 
                    icon={<DownloadOutlined />} 
                    onClick={downloadComprehensiveReport}
                    loading={downloading}
                  >
                    Comprehensive Report
                  </Button> */}
                </Space>
              </div>

              <Alert
                message="Displaying feedback from the last 365 days. For comprehensive reports and analysis, download the full feedback report"
                type="info"
                icon={<InfoCircleOutlined />}
                className="mb-4"
              />

              <Tabs defaultActiveKey="all" onChange={setActiveTab}>
                <TabPane tab="All Ratings" key="all" />
                <TabPane tab="Positive" key="positive" />
                <TabPane tab="Neutral" key="neutral" />
                <TabPane tab="Negative" key="negative" />
              </Tabs>

              {selectedRowKeys.length > 0 && (
                <Alert
                  message={
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                      <Text strong className="text-blue-800">
                        {formatNumber(selectedRowKeys.length, 0)} review{selectedRowKeys.length !== 1 ? 's' : ''} selected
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
                {isMobile ? (
                  <div>
                    {filteredData.map(item => renderFeedbackCard(item))}
                  </div>
                ) : (
                  <Table
                    columns={columns}
                    dataSource={filteredData}
                    pagination={{ pageSize: 10, responsive: true }}
                    className="bg-white rounded-lg shadow-sm"
                    rowSelection={{
                      selectedRowKeys,
                      onChange: onSelectChange,
                    }}
                    scroll={{ x: true }}
                  />
                )}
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
              <Card className="border-0 shadow-md rounded-xl mb-6">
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
                          <StarFilled className="text-xs" style={{ color: '#ffcc00' }} />
                          <Text className="text-sm font-medium">{formatNumber(feedback.overall_rating, 1)}</Text>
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
              
              <Card className="border-0 shadow-md rounded-xl bg-blue-50">
                <Title level={5} className="text-blue-800">Quick Tips</Title>
                <div className="space-y-3 mt-4">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-100 rounded-full flex-shrink-0 flex items-center justify-center" style={{ width: 28, height: 28 }}>
                      <EyeFilled className="text-blue-600" />
                    </div>
                    <Text className="text-sm" style={{ lineHeight: 1.6 }}>Click any word to hide or show it.</Text>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-100 rounded-full flex-shrink-0 flex items-center justify-center" style={{ width: 28, height: 28 }}>
                      <EyeInvisibleFilled className="text-blue-600" />
                    </div>
                    <Text className="text-sm" style={{ lineHeight: 1.6 }}>Use "Hide All" to cover the full comment at once.</Text>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-100 rounded-full flex-shrink-0 flex items-center justify-center" style={{ width: 28, height: 28 }}>
                      <EyeOutlined className="text-blue-600" />
                    </div>
                    <Text className="text-sm" style={{ lineHeight: 1.6 }}>Use the eye icon to briefly view hidden text.</Text>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-100 rounded-full flex-shrink-0 flex items-center justify-center" style={{ width: 28, height: 28 }}>
                      <UserOutlined className="text-blue-600" />
                    </div>
                    <Text className="text-sm" style={{ lineHeight: 1.6 }}>Select multiple reviews to update visibility together.</Text>
                  </div>
                </div>
              </Card>
            </motion.div>
          </Col>
        </Row>
      </Content>
      
      {/* Help Modal */}
      <Modal
        title="Feedback Manager Features Guide"
        visible={isHelpModalVisible}
        onCancel={() => setIsHelpModalVisible(false)}
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 8 }}>
            <Button type="primary" onClick={() => setIsHelpModalVisible(false)}>
              Got It
            </Button>
          </div>
        }
        width={600}
      >
        <div className="space-y-4 my-4">
          <div className="p-3 bg-blue-50 rounded-lg" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Title level={5} className="text-blue-700" style={{ margin: 0 }}>Hide Sensitive Words</Title>
            <Text className="text-gray-700" style={{ lineHeight: 1.7 }}>
              Click any word in a comment to hide or show it. Hidden words appear as "•••••" so sensitive details stay protected.
            </Text>
          </div>
          
          <div className="p-3 bg-green-50 rounded-lg" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Title level={5} className="text-green-700" style={{ margin: 0 }}>Bulk Actions</Title>
            <Text className="text-gray-700" style={{ lineHeight: 1.7 }}>
              Use checkboxes to select individual reviews or "Select All" to perform actions on multiple reviews at once.
              You can make selected reviews public or private, or hide or show full comments in one step.
            </Text>
          </div>
          
          <div className="p-3 bg-amber-50 rounded-lg" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Title level={5} className="text-amber-700" style={{ margin: 0 }}>Quick View</Title>
            <Text className="text-gray-700" style={{ lineHeight: 1.7 }}>
              Click the eye icon to briefly view hidden text for 3 seconds without changing the saved setting.
            </Text>
          </div>
          
          <div className="p-3 bg-purple-50 rounded-lg" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Title level={5} className="text-purple-700" style={{ margin: 0 }}>Filtering</Title>
            <Text className="text-gray-700" style={{ lineHeight: 1.7 }}>
              Use the tabs to filter feedback by rating type (All, Positive, Neutral, Negative) and the search box to find specific feedback by patient or content.
            </Text>
          </div>
        </div>
      </Modal>
    </Layout>
  )
}

export default FeedbackManager
