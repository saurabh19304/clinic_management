// import React, { useEffect, useState, useCallback, useRef } from "react";
// import { useLocation } from "react-router-dom";
// import {
//   List,
//   Typography,
//   Row,
//   Col,
//   Card,
//   Image,
//   Alert,
//   Button,
//   message,
//   Spin,
//   Grid,
//   Tooltip,
//   Modal,
// } from "antd";
// import axios from "axios";
// import {
//   FileOutlined,
//   DownloadOutlined,
//   ZoomInOutlined,
//   ZoomOutOutlined,
//   RotateLeftOutlined,
//   RotateRightOutlined,
//   DeleteOutlined,
//   CloseOutlined,
//   FullscreenOutlined,
//   FullscreenExitOutlined,
//   UndoOutlined, // Icon for Reset
//   LeftOutlined, // Icon for Previous
//   RightOutlined, // Icon for Next
// } from "@ant-design/icons";
// import FileUploadModal from "../PatientProfile/FileUploadModal";
// import dayjs from "dayjs";
// import { format } from "../../utils/timeProvider";

// const { Title, Text } = Typography;
// const { useBreakpoint } = Grid;

// const PatientElectronicHealthRecord = () => {
//   const location = useLocation();
//   const screens = useBreakpoint();
//   const patientData = location.state?.patient;

//   const [ehrData, setEhrData] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [recordId, setRecordId] = useState(null);
//   const [showFileUploadModal, setShowFileUploadModal] = useState(false);
//   const [error, setError] = useState(null);
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [selectedIndex, setSelectedIndex] = useState(null);

//   // State for the enhanced image preview
//   const [previewState, setPreviewState] = useState({
//     visible: false,
//     url: '',
//     name: '',
//     zoomLevel: 1,
//     rotation: 0,
//     isFullscreen: false,
//     isDragging: false,
//     position: { x: 0, y: 0 },
//     dragStart: { x: 0, y: 0 },
//     currentImageIndex: 0, // Index of the image in the preview
//   });
  
//   const imageRef = useRef(null);

//   // Helper function to generate unique file identifier
//   const getFileIdentifier = (file, index) => {
//     if (typeof file?.file === 'string') {
//       return `${file.file}_${file.date || index}`;
//     }
//     return `file_${index}`;
//   };

//   // Helper function to mark file as viewed
//   const markFileAsViewed = (fileIdentifier) => {
//     setViewedFiles(prev => new Set([...prev, fileIdentifier]));
//   };
  
//   const [viewedFiles, setViewedFiles] = useState(new Set());

//   // Helper function to check if file has been viewed
//   const isFileViewed = (fileIdentifier) => {
//     return viewedFiles.has(fileIdentifier);
//   };

//   // Function to handle marking files as opened
//   const handleMarkFileAsOpened = async (fileIndex, fileIdentifier) => {
//     // ... (this function remains the same)
//     try {
//       const fileToUpdate = ehrData[fileIndex];
//       if (!fileToUpdate) return;
      
//       const updatedFiles = ehrData.map((file, index) => {
//         if (index === fileIndex) {
//           return { ...file, is_opened: true, highlight: true };
//         }
//         return file;
//       });
      
//       const putData = { files: updatedFiles };
//       await axios.put(`/apiV1/electronics-health-record/${recordId}/`, putData);
//       fetchEHRData();
//       setEhrData(updatedFiles);
//     } catch (error) {
//       console.error('Error marking file as opened:', error);
//       message.error('Failed to update file status');
//     }
//   };

//   const handleFileClick = async (file, index) => {
//     const fileIdentifier = getFileIdentifier({ file }, index);
//     markFileAsViewed(fileIdentifier);
//     await handleMarkFileAsOpened(index, fileIdentifier);
    
//     const fileExtension = file.split(".").pop().toLowerCase();
//     if (fileExtension === "pdf") {
//       window.open(file, "_blank");
//     } else {
//       // Open the enhanced preview
//       setPreviewState({
//         visible: true,
//         url: file,
//         name: extractFileName(file),
//         zoomLevel: 1,
//         rotation: 0,
//         isFullscreen: false,
//         isDragging: false,
//         position: { x: 0, y: 0 },
//         currentImageIndex: index, // Set the initial index
//       });
//     }
//   };

//   // --- Enhanced Preview Functions ---

//   const handleZoomIn = () => {
//     setPreviewState(prev => ({ ...prev, zoomLevel: Math.min(prev.zoomLevel + 0.25, 3) }));
//   };

//   const handleZoomOut = () => {
//     setPreviewState(prev => ({ ...prev, zoomLevel: Math.max(prev.zoomLevel - 0.25, 0.5) }));
//   };
  
//   const handleReset = () => {
//     setPreviewState(prev => ({ ...prev, zoomLevel: 1, rotation: 0, position: { x: 0, y: 0 } }));
//   };

//   const handleRotateLeft = () => {
//     setPreviewState(prev => ({ ...prev, rotation: prev.rotation - 90 }));
//   };

//   const handleRotateRight = () => {
//     setPreviewState(prev => ({ ...prev, rotation: prev.rotation + 90 }));
//   };

//   const handleDownload = () => {
//     const link = document.createElement('a');
//     link.href = previewState.url;
//     link.download = previewState.name;
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };

//   const handleDelete = () => {
//     Modal.confirm({
//       title: 'Are you sure you want to delete this file?',
//       content: `This action cannot be undone. The file "${previewState.name}" will be permanently deleted.`,
//       okText: 'Delete',
//       okType: 'danger',
//       cancelText: 'Cancel',
//       onOk() {
//         const fileIndex = ehrData.findIndex(file => file.file === previewState.url);
//         if (fileIndex === -1) return;
        
//         const updatedFiles = ehrData.filter((_, index) => index !== fileIndex);
//         const putData = { files: updatedFiles };
        
//         axios.put(`/apiV1/electronics-health-record/${recordId}/`, putData)
//           .then(() => {
//             message.success('File deleted successfully');
//             setEhrData(updatedFiles);
            
//             // Close preview or navigate to the next image
//             if (updatedFiles.length === 0) {
//               setPreviewState(prev => ({ ...prev, visible: false }));
//               setSelectedFile(null);
//               setSelectedIndex(null);
//             } else {
//               // Navigate to the next available image
//               const nextIndex = Math.min(fileIndex, updatedFiles.length - 1);
//               const nextFile = updatedFiles[nextIndex];
//               setPreviewState(prev => ({
//                 ...prev,
//                 url: nextFile.file,
//                 name: extractFileName(nextFile.file),
//                 currentImageIndex: nextIndex,
//                 zoomLevel: 1,
//                 rotation: 0,
//                 position: { x: 0, y: 0 },
//               }));
//               setSelectedFile(nextFile.file);
//               setSelectedIndex(nextIndex);
//             }
//           })
//           .catch(err => {
//             message.error('Failed to delete file');
//           });
//       },
//     });
//   };

//   const handlePrevious = () => {
//     const newIndex = previewState.currentImageIndex - 1;
//     if (newIndex >= 0) {
//       const prevFile = ehrData[newIndex];
//       setPreviewState(prev => ({
//         ...prev,
//         url: prevFile.file,
//         name: extractFileName(prevFile.file),
//         currentImageIndex: newIndex,
//         zoomLevel: 1,
//         rotation: 0,
//         position: { x: 0, y: 0 },
//       }));
//     }
//   };

//   const handleNext = () => {
//     const newIndex = previewState.currentImageIndex + 1;
//     if (newIndex < ehrData.length) {
//       const nextFile = ehrData[newIndex];
//       setPreviewState(prev => ({
//         ...prev,
//         url: nextFile.file,
//         name: extractFileName(nextFile.file),
//         currentImageIndex: newIndex,
//         zoomLevel: 1,
//         rotation: 0,
//         position: { x: 0, y: 0 },
//       }));
//     }
//   };

//   const handleToggleFullscreen = () => {
//     // ... (this function remains the same)
//     if (!previewState.isFullscreen) {
//       if (document.documentElement.requestFullscreen) {
//         document.documentElement.requestFullscreen();
//       }
//     } else {
//       if (document.exitFullscreen) {
//         document.exitFullscreen();
//       }
//     }
//     setPreviewState(prev => ({ ...prev, isFullscreen: !prev.isFullscreen }));
//   };

//   const handleMouseDown = (e) => {
//     if (previewState.zoomLevel > 1) {
//       setPreviewState(prev => ({
//         ...prev,
//         isDragging: true,
//         dragStart: {
//           x: e.clientX - prev.position.x,
//           y: e.clientY - prev.position.y
//         }
//       }));
//     }
//   };

//   const handleMouseMove = useCallback((e) => {
//     if (previewState.isDragging) {
//       setPreviewState(prev => ({
//         ...prev,
//         position: {
//           x: e.clientX - prev.dragStart.x,
//           y: e.clientY - prev.dragStart.y
//         }
//       }));
//     }
//   }, [previewState.isDragging, previewState.dragStart]);

//   const handleMouseUp = useCallback(() => {
//     setPreviewState(prev => ({ ...prev, isDragging: false }));
//   }, []);

//   const handleWheel = (e) => {
//     e.preventDefault();
//     if (e.deltaY < 0) {
//       handleZoomIn();
//     } else {
//       handleZoomOut();
//     }
//   };

//   // Handle keyboard shortcuts
//   useEffect(() => {
//     const handleKeyDown = (e) => {
//       if (!previewState.visible) return;
      
//       switch (e.key) {
//         case 'Escape':
//           setPreviewState(prev => ({ ...prev, visible: false }));
//           break;
//         case '+':
//         case '=':
//           handleZoomIn();
//           break;
//         case '-':
//         case '_':
//           handleZoomOut();
//           break;
//         case 'ArrowLeft':
//           handlePrevious();
//           break;
//         case 'ArrowRight':
//           handleNext();
//           break;
//         case 'r':
//         case 'R':
//           handleReset();
//           break;
//         case 'Delete':
//           handleDelete();
//           break;
//         case 'd':
//           if (e.ctrlKey || e.metaKey) {
//             e.preventDefault();
//             handleDownload();
//           }
//           break;
//         case 'f':
//           handleToggleFullscreen();
//           break;
//         default:
//           break;
//       }
//     };

//     window.addEventListener('keydown', handleKeyDown);
//     return () => window.removeEventListener('keydown', handleKeyDown);
//   }, [previewState.visible, previewState.currentImageIndex]);

//   // Add event listeners for dragging
//   useEffect(() => {
//     if (previewState.isDragging) {
//       window.addEventListener('mousemove', handleMouseMove);
//       window.addEventListener('mouseup', handleMouseUp);
//       return () => {
//         window.removeEventListener('mousemove', handleMouseMove);
//         window.removeEventListener('mouseup', handleMouseUp);
//       };
//     }
//   }, [previewState.isDragging, handleMouseMove, handleMouseUp]);

//   useEffect(() => {
//     if (!patientData?.id) return;
//     fetchEHRData();
//   }, [patientData?.id]);

//   const fetchEHRData = () => {
//     setLoading(true);
//     axios
//       .get(`apiV1/electronics-health-record/`, {
//         params: { patient: patientData.id },
//       })
//       .then((response) => {
//         const files = response.data[0]?.files || [];
//         setEhrData(files);
//         setRecordId(response.data[0]?.id);
//         if (files.length > 0) {
//           setSelectedFile(files[0].file);
//           setSelectedIndex(0);
//         }
//       })
//       .catch((err) => {
//         setError(err.response?.data?.message || "Failed to fetch health record");
//       })
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   const extractFileName = (url) => {
//     return url.split("/").pop();
//   };

//   const handleSubmitFiles = (files) => {
//     // ... (this function remains the same)
//     const fileList = files?.map((each) => ({ file: each, date: format("YYYY-MM-DD") }));
//     const formData = { files: [...fileList, ...(ehrData ?? [])] };

//     if (ehrData?.length > 0) {
//       axios.put(`/apiV1/electronics-health-record/${recordId}/`, formData)
//         .then(() => {
//           message.success("Files added successfully!");
//           setShowFileUploadModal(false);
//           fetchEHRData();
//         })
//         .catch((err) => {
//           message.error(err?.response?.data?.message ?? "Something went wrong!");
//         });
//     } else {
//       formData.patient = patientData?.id;
//       axios.post(`/apiV1/electronics-health-record/`, formData)
//         .then(() => {
//           message.success("Files added successfully!");
//           setShowFileUploadModal(false);
//           fetchEHRData();
//         })
//         .catch((err) => {
//           message.error(err?.response?.data?.message ?? "Something went wrong!");
//         });
//     }
//   };

//   if (!patientData) {
//     return <Alert message="No Patient Data" description="No patient data provided. Please navigate from the patient list." type="warning" showIcon />;
//   }

//   if (error) {
//     return <Alert message="Error" description={error} type="error" showIcon />;
//   }

//   return (
//     <>
//       <div style={{ padding: "20px" }}>
//         <div className="d-flex justify-content-between align-items-center">
//           <Title level={3}>Electronic Health Record for {patientData.first_name} {patientData.last_name}</Title>
//           <Button type="primary" icon={<FileOutlined />} onClick={() => setShowFileUploadModal(true)}>Add Files</Button>
//         </div>

//         <Spin spinning={loading}>
//           <Row gutter={[16, 16]}>
//             <Col xs={24} md={6}>
//               <Card styles={{ body: { padding: 0 } }} title="File List" style={{ height: "100%" }}>
//                 <List
//                   size="small"
//                   bordered
//                   dataSource={ehrData}
//                   style={{ height: "calc(100vh - 250px)", overflowY: "scroll" }}
//                   renderItem={(item, index) => {
//                     const fileIdentifier = getFileIdentifier(item, index);
//                     const isViewed = isFileViewed(fileIdentifier);
//                     return (
//                       <List.Item
//                         key={item.date + item.file}
//                         onClick={() => handleFileClick(item.file, index)}
//                         style={{
//                           cursor: "pointer",
//                           backgroundColor: selectedIndex === index ? "#e6f7ff" : item.highlight ? "#f0f8ff" : "transparent",
//                           borderLeft: selectedIndex === index ? "4px solid #1890ff" : item.highlight ? "3px solid #91d5ff" : "none",
//                           transition: 'all 0.3s ease'
//                         }}
//                       >
//                         <Text style={{ fontWeight: isViewed || item.is_opened ? 'normal' : 'bold', color: isViewed || item.is_opened ? '#666' : '#000' }}>
//                           {extractFileName(item.file)}
//                         </Text>
//                         <br />
//                         <Text type="secondary">{item.date}</Text>
//                       </List.Item>
//                     );
//                   }}
//                 />
//               </Card>
//             </Col>

//             <Col xs={0} md={18}>
//               {selectedFile ? (
//                 <Card title="Selected File">
//                   <Image
//                     src={selectedFile}
//                     alt="Selected File"
//                     style={{ maxWidth: "80%", maxHeight: "80vh", objectFit: "contain", margin: "0 auto", display: "block" }}
//                   />
//                 </Card>
//               ) : (
//                 <Card title="Selected File">
//                   <p>Select a file to view</p>
//                 </Card>
//               )}
//             </Col>
//           </Row>
//         </Spin>
//       </div>

//       {/* Enhanced Google Drive Style Image Preview */}
//       {previewState.visible && (
//         <div className="enhanced-preview-container" onWheel={handleWheel}>
//           <div className="preview-header">
//             <div className="preview-title">{previewState.name}</div>
//             <div className="preview-info">{`${previewState.currentImageIndex + 1} / ${ehrData.length}`}</div>
//             <Button type="text" icon={<CloseOutlined />} onClick={() => setPreviewState(prev => ({ ...prev, visible: false }))} className="close-button" />
//           </div>

//           <div className="preview-content">
//             {ehrData.length > 1 && (
//               <Button className="nav-button prev" icon={<LeftOutlined />} onClick={handlePrevious} disabled={previewState.currentImageIndex === 0} />
//             )}
//             <div className="image-container" onMouseDown={handleMouseDown} style={{ cursor: previewState.zoomLevel > 1 ? 'move' : 'default' }}>
//               <img
//                 ref={imageRef}
//                 src={previewState.url}
//                 alt={previewState.name}
//                 style={{
//                   transform: `scale(${previewState.zoomLevel}) rotate(${previewState.rotation}deg) translate(${previewState.position.x}px, ${previewState.position.y}px)`,
//                   transition: previewState.isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)'
//                 }}
//                 draggable={false}
//               />
//             </div>
//             {ehrData.length > 1 && (
//               <Button className="nav-button next" icon={<RightOutlined />} onClick={handleNext} disabled={previewState.currentImageIndex === ehrData.length - 1} />
//             )}
//           </div>

//           <div className="preview-toolbar">
//             <div className="toolbar-group">
//               <Tooltip title="Previous Image (Left Arrow)">
//                 <Button type="text" icon={<LeftOutlined />} onClick={handlePrevious} disabled={previewState.currentImageIndex === 0} />
//               </Tooltip>
//               <Tooltip title="Next Image (Right Arrow)">
//                 <Button type="text" icon={<RightOutlined />} onClick={handleNext} disabled={previewState.currentImageIndex === ehrData.length - 1} />
//               </Tooltip>
//             </div>

//             <div className="toolbar-group">
//               <Tooltip title="Zoom Out (-)">
//                 <Button type="text" icon={<ZoomOutOutlined />} onClick={handleZoomOut} />
//               </Tooltip>
//               <span className="zoom-indicator">{Math.round(previewState.zoomLevel * 100)}%</span>
//               <Tooltip title="Zoom In (+)">
//                 <Button type="text" icon={<ZoomInOutlined />} onClick={handleZoomIn} />
//               </Tooltip>
//               <Tooltip title="Reset View (R)">
//                 <Button type="text" icon={<UndoOutlined />} onClick={handleReset} />
//               </Tooltip>
//             </div>

//             <div className="toolbar-group">
//               <Tooltip title="Rotate Left (A)">
//                 <Button type="text" icon={<RotateLeftOutlined />} onClick={handleRotateLeft} />
//               </Tooltip>
//               <Tooltip title="Rotate Right (D)">
//                 <Button type="text" icon={<RotateRightOutlined />} onClick={handleRotateRight} />
//               </Tooltip>
//             </div>

//             <div className="toolbar-group">
//               <Tooltip title="Download (Ctrl+D)">
//                 <Button type="text" icon={<DownloadOutlined />} onClick={handleDownload} />
//               </Tooltip>
//               <Tooltip title="Fullscreen (F)">
//                 <Button type="text" icon={previewState.isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />} onClick={handleToggleFullscreen} />
//               </Tooltip>
//               <Tooltip title="Delete">
//                 <Button type="text" danger icon={<DeleteOutlined />} onClick={handleDelete} />
//               </Tooltip>
//             </div>
//           </div>
//         </div>
//       )}

//       {showFileUploadModal && (
//         <FileUploadModal
//           open={showFileUploadModal}
//           onClose={() => setShowFileUploadModal(false)}
//           handleSubmit={handleSubmitFiles}
//         />
//       )}

//       {/* Enhanced Inline Styles */}
//       <style jsx>{`
//         .enhanced-preview-container {
//           position: fixed;
//           top: 0;
//           left: 0;
//           width: 100%;
//           height: 100%;
//           background-color: rgba(24, 24, 24, 0.95);
//           z-index: 1000;
//           display: flex;
//           flex-direction: column;
//           color: white;
//           backdrop-filter: blur(5px);
//         }

//         .preview-header {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           padding: 12px 20px;
//           background-color: rgba(0, 0, 0, 0.4);
//           border-bottom: 1px solid rgba(255, 255, 255, 0.1);
//         }

//         .preview-title {
//           font-size: 16px;
//           font-weight: 500;
//           white-space: nowrap;
//           overflow: hidden;
//           text-overflow: ellipsis;
//           max-width: 40%;
//         }

//         .preview-info {
//           font-size: 14px;
//           color: rgba(255, 255, 255, 0.7);
//         }

//         .close-button {
//           color: white;
//           font-size: 18px;
//           padding: 4px 8px;
//           border-radius: 50%;
//           transition: background-color 0.2s;
//         }

//         .close-button:hover {
//           background-color: rgba(255, 255, 255, 0.1);
//         }

//         .preview-content {
//           flex: 1;
//           display: flex;
//           justify-content: center;
//           align-items: center;
//           position: relative;
//           overflow: hidden;
//         }

//         .nav-button {
//           position: absolute;
//           top: 50%;
//           transform: translateY(-50%);
//           z-index: 10;
//           width: 48px;
//           height: 48px;
//           border-radius: 50%;
//           background-color: rgba(0, 0, 0, 0.5);
//           color: white;
//           border: none;
//           font-size: 20px;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           transition: background-color 0.2s, opacity 0.2s;
//         }
        
//         .nav-button:hover {
//             background-color: rgba(0, 0, 0, 0.7);
//         }

//         .nav-button.prev {
//             left: 20px;
//         }

//         .nav-button.next {
//             right: 20px;
//         }

//         .image-container {
//           position: relative;
//           max-width: 90%;
//           max-height: 90%;
//           display: flex;
//           justify-content: center;
//           align-items: center;
//         }

//         .image-container img {
//           max-width: 100%;
//           max-height: 100%;
//           object-fit: contain;
//           user-select: none;
//           -webkit-user-drag: none;
//           box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
//           border-radius: 8px;
//         }

//         .preview-toolbar {
//           display: flex;
//           justify-content: center;
//           align-items: center;
//           padding: 12px 20px;
//           background-color: rgba(0, 0, 0, 0.4);
//           border-top: 1px solid rgba(255, 255, 255, 0.1);
//           gap: 16px;
//         }

//         .toolbar-group {
//           display: flex;
//           align-items: center;
//           gap: 4px;
//           padding: 0 8px;
//           border-right: 1px solid rgba(255, 255, 255, 0.2);
//         }

//         .toolbar-group:last-child {
//           border-right: none;
//         }

//         .preview-toolbar .ant-btn {
//           color: rgba(255, 255, 255, 0.85);
//           background-color: transparent;
//           border: none;
//           width: 36px;
//           height: 36px;
//           border-radius: 50%;
//           display: flex;
//           justify-content: center;
//           align-items: center;
//           font-size: 16px;
//           transition: all 0.2s;
//         }

//         .preview-toolbar .ant-btn:hover {
//           background-color: rgba(255, 255, 255, 0.1);
//           color: white;
//         }

//         .preview-toolbar .ant-btn:focus {
//           background-color: rgba(255, 255, 255, 0.2);
//         }

//         .preview-toolbar .ant-btn[disabled] {
//             color: rgba(255, 255, 255, 0.25);
//         }

//         .preview-toolbar .ant-btn-danger {
//           color: #ff7875;
//         }

//         .preview-toolbar .ant-btn-danger:hover {
//           background-color: rgba(255, 120, 117, 0.1);
//           color: #ff4d4f;
//         }
        
//         .zoom-indicator {
//             min-width: 45px;
//             text-align: center;
//             font-size: 13px;
//             color: rgba(255, 255, 255, 0.7);
//             font-weight: 500;
//         }

//         /* Responsive adjustments */
//         @media (max-width: 768px) {
//           .preview-toolbar {
//             flex-wrap: wrap;
//             gap: 8px;
//             padding: 8px;
//           }
          
//           .toolbar-group {
//             padding: 0 4px;
//           }
          
//           .preview-toolbar .ant-btn {
//             width: 32px;
//             height: 32px;
//             font-size: 14px;
//           }
          
//           .preview-title {
//             font-size: 14px;
//           }
          
//           .nav-button {
//               width: 40px;
//               height: 40px;
//               font-size: 18px;
//           }
//         }
//       `}</style>
//     </>
//   );
// };

// export default PatientElectronicHealthRecord;




import React, { useEffect, useState, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  List,
  Typography,
  Row,
  Col,
  Card,
  Image,
  Alert,
  Button,
  message,
  Spin,
  Grid,
  Tooltip,
  Modal,
  Tag,
} from "antd";
import axios from "axios";
import {
  FileOutlined,
  DownloadOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  RotateLeftOutlined,
  RotateRightOutlined,
  DeleteOutlined,
  CloseOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  UndoOutlined,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons";
import FileUploadModal from "../PatientProfile/FileUploadModal";
import { format } from "../../utils/timeProvider";

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const PatientElectronicHealthRecord = () => {
  const location = useLocation();
  const patientData = location.state?.patient;

  const [ehrData, setEhrData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recordId, setRecordId] = useState(null);
  const [showFileUploadModal, setShowFileUploadModal] = useState(false);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);

  const [previewState, setPreviewState] = useState({
    visible: false,
    url: '',
    name: '',
    zoomLevel: 1,
    rotation: 0,
    isFullscreen: false,
    isDragging: false,
    position: { x: 0, y: 0 },
    dragStart: { x: 0, y: 0 },
    currentImageIndex: 0,
  });
  
  const imageRef = useRef(null);

  const getFileUrl = (file) => {
    if (typeof file === 'string') return file;
    if (file && typeof file === 'object') {
      if (file.url) return file.url;
      if (file.file) return file.file;
      if (file.link) return file.link;
      if (file.src) return file.src;
    }
    return null;
  };

  const extractFileName = (fileItem) => {
    const url = getFileUrl(fileItem.file);
    if (url) {
      return url.split("/").pop().split("?")[0];
    }
    if (fileItem.file && typeof fileItem.file === 'object') {
      if (fileItem.file.name) return fileItem.file.name;
      if (fileItem.file.original_name) return fileItem.file.original_name;
    }
    return "Unknown File";
  };

  const getFileIdentifier = (file, index) => {
    const url = getFileUrl(file);
    if (url) {
      return `${url}_${file.date || index}`;
    }
    return `file_${index}`;
  };

  const [viewedFiles, setViewedFiles] = useState(new Set());

  const markFileAsViewed = (fileIdentifier) => {
    setViewedFiles(prev => new Set([...prev, fileIdentifier]));
  };
  
  const isFileViewed = (fileIdentifier) => {
    return viewedFiles.has(fileIdentifier);
  };

  const handleMarkFileAsOpened = async (fileIndex, fileIdentifier) => {
    try {
      const fileToUpdate = ehrData[fileIndex];
      if (!fileToUpdate) return;
      
      const updatedFiles = ehrData.map((file, index) => {
        if (index === fileIndex) {
          return { ...file, is_opened: true, highlight: true };
        }
        return file;
      });
      
      const putData = { files: updatedFiles };
      await axios.put(`/apiV1/electronics-health-record/${recordId}/`, putData);
      fetchEHRData();
      setEhrData(updatedFiles);
    } catch (error) {
      console.error('Error marking file as opened:', error);
      message.error('Failed to update file status');
    }
  };

  const handleFileClick = async (fileUrl, index) => {
    if (!fileUrl) {
      message.error("File data is not available.");
      return;
    }
    
    const fileIdentifier = getFileIdentifier(ehrData[index], index);
    markFileAsViewed(fileIdentifier);
    await handleMarkFileAsOpened(index, fileIdentifier);
    
    const fileExtension = fileUrl.split(".").pop().toLowerCase();
    if (fileExtension === "pdf") {
      window.open(fileUrl, "_blank");
    } else {
      setPreviewState({
        visible: true,
        url: fileUrl,
        name: extractFileName(ehrData[index]),
        zoomLevel: 1,
        rotation: 0,
        isFullscreen: false,
        isDragging: false,
        position: { x: 0, y: 0 },
        currentImageIndex: index,
      });
    }
  };

  const handleZoomIn = () => setPreviewState(prev => ({ ...prev, zoomLevel: Math.min(prev.zoomLevel + 0.25, 3) }));
  const handleZoomOut = () => setPreviewState(prev => ({ ...prev, zoomLevel: Math.max(prev.zoomLevel - 0.25, 0.5) }));
  const handleReset = () => setPreviewState(prev => ({ ...prev, zoomLevel: 1, rotation: 0, position: { x: 0, y: 0 } }));
  const handleRotateLeft = () => setPreviewState(prev => ({ ...prev, rotation: prev.rotation - 90 }));
  const handleRotateRight = () => setPreviewState(prev => ({ ...prev, rotation: prev.rotation + 90 }));
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = previewState.url;
    link.download = previewState.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = () => {
    const fileIndex = ehrData.findIndex(item => getFileUrl(item.file) === previewState.url);
    if (fileIndex === -1) return;
    
    const itemToDelete = ehrData[fileIndex];
    if (itemToDelete?.date !== format("YYYY-MM-DD")) {
      message.warning("Only files uploaded today can be deleted.");
      return;
    }

    Modal.confirm({
      title: 'Are you sure you want to delete this file?',
      content: `This action cannot be undone. The file "${previewState.name}" will be permanently deleted.`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk() {
        const fileIndexToDelete = ehrData.findIndex(item => getFileUrl(item.file) === previewState.url);
        if (fileIndexToDelete === -1) return;
        
        const updatedFiles = ehrData.filter((_, index) => index !== fileIndexToDelete);
        const putData = { files: updatedFiles };
        
        axios.put(`/apiV1/electronics-health-record/${recordId}/`, putData)
          .then(() => {
            message.success('File deleted successfully');
            setEhrData(updatedFiles);
            
            if (updatedFiles.length === 0) {
              setPreviewState(prev => ({ ...prev, visible: false }));
              setSelectedFile(null);
              setSelectedIndex(null);
            } else {
              const nextIndex = Math.min(fileIndex, updatedFiles.length - 1);
              const nextFile = updatedFiles[nextIndex];
              setPreviewState(prev => ({
                ...prev,
                url: getFileUrl(nextFile.file),
                name: extractFileName(nextFile),
                currentImageIndex: nextIndex,
                zoomLevel: 1,
                rotation: 0,
                position: { x: 0, y: 0 },
              }));
              setSelectedFile(nextFile);
              setSelectedIndex(nextIndex);
            }
          })
          .catch(err => message.error('Failed to delete file'));
      },
    });
  };

  const handlePrevious = () => {
    const newIndex = previewState.currentImageIndex - 1;
    if (newIndex >= 0) {
      const prevFile = ehrData[newIndex];
      setPreviewState(prev => ({
        ...prev,
        url: getFileUrl(prevFile.file),
        name: extractFileName(prevFile),
        currentImageIndex: newIndex,
        zoomLevel: 1,
        rotation: 0,
        position: { x: 0, y: 0 },
      }));
    }
  };

  const handleNext = () => {
    const newIndex = previewState.currentImageIndex + 1;
    if (newIndex < ehrData.length) {
      const nextFile = ehrData[newIndex];
      setPreviewState(prev => ({
        ...prev,
        url: getFileUrl(nextFile.file),
        name: extractFileName(nextFile),
        currentImageIndex: newIndex,
        zoomLevel: 1,
        rotation: 0,
        position: { x: 0, y: 0 },
      }));
    }
  };

  const handleToggleFullscreen = () => {
    if (!previewState.isFullscreen) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setPreviewState(prev => ({ ...prev, isFullscreen: !prev.isFullscreen }));
  };

  const handleMouseDown = (e) => {
    if (previewState.zoomLevel > 1) {
      setPreviewState(prev => ({
        ...prev,
        isDragging: true,
        dragStart: { x: e.clientX - prev.position.x, y: e.clientY - prev.position.y }
      }));
    }
  };

  const handleMouseMove = useCallback((e) => {
    if (previewState.isDragging) {
      setPreviewState(prev => ({
        ...prev,
        position: { x: e.clientX - prev.dragStart.x, y: e.clientY - prev.dragStart.y }
      }));
    }
  }, [previewState.isDragging, previewState.dragStart]);

  const handleMouseUp = useCallback(() => {
    setPreviewState(prev => ({ ...prev, isDragging: false }));
  }, []);

  const handleWheel = (e) => {
    e.preventDefault();
    if (e.deltaY < 0) handleZoomIn();
    else handleZoomOut();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!previewState.visible) return;
      switch (e.key) {
        case 'Escape': setPreviewState(prev => ({ ...prev, visible: false })); break;
        case '+': case '=': handleZoomIn(); break;
        case '-': case '_': handleZoomOut(); break;
        case 'ArrowLeft': handlePrevious(); break;
        case 'ArrowRight': handleNext(); break;
        case 'r': case 'R': handleReset(); break;
        case 'Delete': handleDelete(); break;
        case 'd': if (e.ctrlKey || e.metaKey) { e.preventDefault(); handleDownload(); } break;
        case 'f': handleToggleFullscreen(); break;
        default: break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewState.visible, previewState.currentImageIndex, ehrData]);

  useEffect(() => {
    if (previewState.isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [previewState.isDragging, handleMouseMove, handleMouseUp]);

  useEffect(() => {
    if (!patientData?.id) return;
    fetchEHRData();
  }, [patientData?.id]);

  const fetchEHRData = () => {
    setLoading(true);
    axios
      .get(`apiV1/electronics-health-record/`, {
        params: { patient: patientData.id },
      })
      .then((response) => {
        const files = response.data[0]?.files || [];
        const validFiles = files.filter(item => item && getFileUrl(item.file));
        setEhrData(validFiles);
        setRecordId(response.data[0]?.id);
        if (validFiles.length > 0) {
          setSelectedFile(validFiles[0]);
          setSelectedIndex(0);
        } else {
          setSelectedFile(null);
          setSelectedIndex(null);
        }
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Failed to fetch health record");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleSubmitFiles = (uploadedFiles) => {
    const fileList = uploadedFiles?.map((each) => ({ 
      file: each.file_url,
      date: format("YYYY-MM-DD"),
      compression: each.compression 
    }));
    const formData = { files: [...fileList, ...(ehrData ?? [])] };

    if (ehrData?.length > 0) {
      axios.put(`/apiV1/electronics-health-record/${recordId}/`, formData)
        .then(() => {
          message.success("Files added successfully!");
          setShowFileUploadModal(false);
          fetchEHRData();
        })
        .catch((err) => {
          message.error(err?.response?.data?.message ?? "Something went wrong!");
        });
    } else {
      formData.patient = patientData?.id;
      axios.post(`/apiV1/electronics-health-record/`, formData)
        .then(() => {
          message.success("Files added successfully!");
          setShowFileUploadModal(false);
          fetchEHRData();
        })
        .catch((err) => {
          message.error(err?.response?.data?.message ?? "Something went wrong!");
        });
    }
  };

  if (!patientData) {
    return <Alert message="No Patient Data" description="No patient data provided. Please navigate from the patient list." type="warning" showIcon />;
  }

  if (error) {
    return <Alert message="Error" description={error} type="error" showIcon />;
  }

  const currentPreviewFile = ehrData[previewState.currentImageIndex];
  const isUploadedToday = currentPreviewFile?.date === format("YYYY-MM-DD");

  return (
    <>
      <div style={{ padding: "20px" }}>
        <div className="d-flex justify-content-between align-items-center">
          <Title level={3}>Electronic Health Record for {patientData.first_name} {patientData.last_name}</Title>
          <Button type="primary" icon={<FileOutlined />} onClick={() => setShowFileUploadModal(true)}>Add Files</Button>
        </div>

        <Spin spinning={loading}>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={6}>
              <Card styles={{ body: { padding: 0 } }} title="File List" style={{ height: "100%" }}>
                <List
                  size="small"
                  bordered
                  dataSource={ehrData}
                  style={{ height: "calc(100vh - 250px)", overflowY: "scroll" }}
                  renderItem={(item, index) => {
                    const fileUrl = getFileUrl(item.file);
                    const fileIdentifier = getFileIdentifier(item, index);
                    const isViewed = isFileViewed(fileIdentifier);
                    const fileName = extractFileName(item);
                    const isClickable = !!fileUrl;
                    
                    return (
                      <List.Item
                        key={item.date + (fileUrl || '')}
                        onClick={() => isClickable && handleFileClick(fileUrl, index)}
                        style={{
                          cursor: isClickable ? "pointer" : "not-allowed",
                          backgroundColor: selectedIndex === index ? "#e6f7ff" : item.highlight ? "#f0f8ff" : "transparent",
                          borderLeft: selectedIndex === index ? "4px solid #1890ff" : item.highlight ? "3px solid #91d5ff" : "none",
                          transition: 'all 0.3s ease'
                        }}
                      >
                        <Text style={{ fontWeight: isViewed || item.is_opened ? 'normal' : 'bold', color: isViewed || item.is_opened ? '#666' : '#000' }}>
                          {fileName}
                        </Text>
                        <br />
                        <Text type="secondary">{item.date}</Text>
                        {item.compression && (
                          <div style={{ marginTop: 4 }}>
                            <Tag color="green" size="small">
                              {item.compression.reduction_percent}% compressed
                            </Tag>
                          </div>
                        )}
                      </List.Item>
                    );
                  }}
                />
              </Card>
            </Col>

            <Col xs={0} md={18}>
              {selectedFile ? (
                <Card title="Selected File">
                  <Image
                    src={getFileUrl(selectedFile.file)}
                    alt="Selected File"
                    style={{ maxWidth: "80%", maxHeight: "80vh", objectFit: "contain", margin: "0 auto", display: "block" }}
                  />
                </Card>
              ) : (
                <Card title="Selected File">
                  <p>Select a file to view</p>
                </Card>
              )}
            </Col>
          </Row>
        </Spin>
      </div>

      {/* Enhanced Google Drive Style Image Preview */}
      {previewState.visible && (
        <div className="enhanced-preview-container" onWheel={handleWheel}>
          <div className="preview-header">
            <div className="preview-title">{previewState.name}</div>
            <div className="preview-info">{`${previewState.currentImageIndex + 1} / ${ehrData.length}`}</div>
            <Button type="text" icon={<CloseOutlined />} onClick={() => setPreviewState(prev => ({ ...prev, visible: false }))} className="close-button" />
          </div>

          <div className="preview-content">
            {ehrData.length > 1 && (
              <Button className="nav-button prev" icon={<LeftOutlined />} onClick={handlePrevious} disabled={previewState.currentImageIndex === 0} />
            )}
            <div className="image-container" onMouseDown={handleMouseDown} style={{ cursor: previewState.zoomLevel > 1 ? 'move' : 'default' }}>
              <img
                ref={imageRef}
                src={previewState.url}
                alt={previewState.name}
                style={{
                  transform: `scale(${previewState.zoomLevel}) rotate(${previewState.rotation}deg) translate(${previewState.position.x}px, ${previewState.position.y}px)`,
                  transition: previewState.isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)'
                }}
                draggable={false}
              />
            </div>
            {ehrData.length > 1 && (
              <Button className="nav-button next" icon={<RightOutlined />} onClick={handleNext} disabled={previewState.currentImageIndex === ehrData.length - 1} />
            )}
          </div>

          <div className="preview-toolbar">
            <div className="toolbar-group">
              <Tooltip title="Previous Image (Left Arrow)"><Button type="text" icon={<LeftOutlined />} onClick={handlePrevious} disabled={previewState.currentImageIndex === 0} /></Tooltip>
              <Tooltip title="Next Image (Right Arrow)"><Button type="text" icon={<RightOutlined />} onClick={handleNext} disabled={previewState.currentImageIndex === ehrData.length - 1} /></Tooltip>
            </div>
            <div className="toolbar-group">
              <Tooltip title="Zoom Out (-)"><Button type="text" icon={<ZoomOutOutlined />} onClick={handleZoomOut} /></Tooltip>
              <span className="zoom-indicator">{Math.round(previewState.zoomLevel * 100)}%</span>
              <Tooltip title="Zoom In (+)"><Button type="text" icon={<ZoomInOutlined />} onClick={handleZoomIn} /></Tooltip>
              <Tooltip title="Reset View (R)"><Button type="text" icon={<UndoOutlined />} onClick={handleReset} /></Tooltip>
            </div>
            <div className="toolbar-group">
              <Tooltip title="Rotate Left (A)"><Button type="text" icon={<RotateLeftOutlined />} onClick={handleRotateLeft} /></Tooltip>
              <Tooltip title="Rotate Right (D)"><Button type="text" icon={<RotateRightOutlined />} onClick={handleRotateRight} /></Tooltip>
            </div>
            <div className="toolbar-group">
              <Tooltip title="Download (Ctrl+D)"><Button type="text" icon={<DownloadOutlined />} onClick={handleDownload} /></Tooltip>
              <Tooltip title="Fullscreen (F)"><Button type="text" icon={previewState.isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />} onClick={handleToggleFullscreen} /></Tooltip>
              <Tooltip title={isUploadedToday ? "Delete" : "Only files uploaded today can be deleted"}>
                <Button type="text" danger disabled={!isUploadedToday} icon={<DeleteOutlined />} onClick={handleDelete} />
              </Tooltip>
            </div>
          </div>
        </div>
      )}

      {showFileUploadModal && (
        <FileUploadModal
          open={showFileUploadModal}
          onClose={() => setShowFileUploadModal(false)}
          handleSubmit={handleSubmitFiles}
        />
      )}

      <style jsx>{`
        .enhanced-preview-container { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(24, 24, 24, 0.95); z-index: 1000; display: flex; flex-direction: column; color: white; backdrop-filter: blur(5px); }
        .preview-header { display: flex; justify-content: space-between; align-items: center; padding: 12px 20px; background-color: rgba(0, 0, 0, 0.4); border-bottom: 1px solid rgba(255, 255, 255, 0.1); }
        .preview-title { font-size: 16px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 40%; }
        .preview-info { font-size: 14px; color: rgba(255, 255, 255, 0.7); }
        .close-button { color: white; font-size: 18px; padding: 4px 8px; border-radius: 50%; transition: background-color 0.2s; }
        .close-button:hover { background-color: rgba(255, 255, 255, 0.1); }
        .preview-content { flex: 1; display: flex; justify-content: center; align-items: center; position: relative; overflow: hidden; }
        .nav-button { position: absolute; top: 50%; transform: translateY(-50%); z-index: 10; width: 48px; height: 48px; border-radius: 50%; background-color: rgba(0, 0, 0, 0.5); color: white; border: none; font-size: 20px; display: flex; align-items: center; justify-content: center; transition: background-color 0.2s, opacity 0.2s; }
        .nav-button:hover { background-color: rgba(0, 0, 0, 0.7); }
        .nav-button.prev { left: 20px; }
        .nav-button.next { right: 20px; }
        .image-container { position: relative; max-width: 90%; max-height: 90%; display: flex; justify-content: center; align-items: center; }
        .image-container img { max-width: 100%; max-height: 100%; object-fit: contain; user-select: none; -webkit-user-drag: none; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3); border-radius: 8px; }
        .preview-toolbar { display: flex; justify-content: center; align-items: center; padding: 12px 20px; background-color: rgba(0, 0, 0, 0.4); border-top: 1px solid rgba(255, 255, 255, 0.1); gap: 16px; }
        .toolbar-group { display: flex; align-items: center; gap: 4px; padding: 0 8px; border-right: 1px solid rgba(255, 255, 255, 0.2); }
        .toolbar-group:last-child { border-right: none; }
        .preview-toolbar .ant-btn { color: rgba(255, 255, 255, 0.85); background-color: transparent; border: none; width: 36px; height: 36px; border-radius: 50%; display: flex; justify-content: center; align-items: center; font-size: 16px; transition: all 0.2s; }
        .preview-toolbar .ant-btn:hover { background-color: rgba(255, 255, 255, 0.1); color: white; }
        .preview-toolbar .ant-btn:focus { background-color: rgba(255, 255, 255, 0.2); }
        .preview-toolbar .ant-btn[disabled] { color: rgba(255, 255, 255, 0.25); }
        .preview-toolbar .ant-btn-danger { color: #ff7875; }
        .preview-toolbar .ant-btn-danger:hover { background-color: rgba(255, 120, 117, 0.1); color: #ff4d4f; }
        .zoom-indicator { min-width: 45px; text-align: center; font-size: 13px; color: rgba(255, 255, 255, 0.7); font-weight: 500; }
        @media (max-width: 768px) { .preview-toolbar { flex-wrap: wrap; gap: 8px; padding: 8px; } .toolbar-group { padding: 0 4px; } .preview-toolbar .ant-btn { width: 32px; height: 32px; font-size: 14px; } .preview-title { font-size: 14px; } .nav-button { width: 40px; height: 40px; font-size: 18px; } }
      `}</style>
    </>
  );
};

export default PatientElectronicHealthRecord;
