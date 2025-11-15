
// import React, { useEffect, useState } from "react";
// import {
//   ArrowLeftOutlined,
//   DesktopOutlined,
//   MobileOutlined,
//   UploadOutlined,
//   DeleteOutlined,
//   SaveOutlined,
//   EyeOutlined
// } from "@ant-design/icons";
// import {
//   Form,
//   Button,
//   Card,
//   Col,
//   Row,
//   Typography,
//   Input,
//   message,
//   Switch,
//   Space,
//   Divider,
//   Upload,
//   Segmented,
//   Avatar,
//   Image,
//   Modal
// } from "antd";
// import { useForm } from "antd/es/form/Form";
// import { useNavigate } from "react-router-dom";

// const { Title, Text } = Typography;
// const { Dragger } = Upload;

// const Branding = () => {
//   const [form] = useForm();
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(false);
//   const [submitLoading, setSubmitLoading] = useState(false);
//   const [logoFile, setLogoFile] = useState(null);
//   const [desktopBannerFile, setDesktopBannerFile] = useState(null);
//   const [mobileBannerFile, setMobileBannerFile] = useState(null);
//   const [desktopPreview, setDesktopPreview] = useState("https://images.unsplash.com/photo-1586773860418-d37222d8fce3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=400&q=80");
//   const [mobilePreview, setMobilePreview] = useState("https://images.unsplash.com/photo-1586773860418-d37222d8fce3?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300&q=80");
//   const [logoPreview, setLogoPreview] = useState("https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200&q=80");
//   const [viewMode, setViewMode] = useState('desktop');
//   const [activeTab, setActiveTab] = useState('logo');
//   const [previewVisible, setPreviewVisible] = useState(false);
//   const [previewImage, setPreviewImage] = useState('');
//   const [previewTitle, setPreviewTitle] = useState('');

//   // Simulate loading existing data
//   useEffect(() => {
//     const mockData = {
//       tagline: "Quality Healthcare For Everyone",
//     };
//     form.setFieldsValue(mockData);
//   }, []);

//   const handleImageChange = (file, type) => {
//     if (file) {
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         if (type === 'desktop') {
//           setDesktopBannerFile(file);
//           setDesktopPreview(reader.result);
//         } else if (type === 'mobile') {
//           setMobileBannerFile(file);
//           setMobilePreview(reader.result);
//         } else if (type === 'logo') {
//           setLogoFile(file);
//           setLogoPreview(reader.result);
//         }
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const handleDeleteImage = (type) => {
//     if (type === 'desktop') {
//       setDesktopBannerFile(null);
//       setDesktopPreview(null);
//     } else if (type === 'mobile') {
//       setMobileBannerFile(null);
//       setMobilePreview(null);
//     } else if (type === 'logo') {
//       setLogoFile(null);
//       setLogoPreview(null);
//     }
//   };

//   const handleSubmit = () => {
//     setSubmitLoading(true);
//     setTimeout(() => {
//       message.success("Branding settings saved successfully!");
//       setSubmitLoading(false);
//     }, 1500);
//   };

//   const handlePreview = (image, title) => {
//     setPreviewImage(image);
//     setPreviewTitle(title);
//     setPreviewVisible(true);
//   };

//   const renderPreview = () => {
//     const bannerImage = viewMode === 'desktop' ? desktopPreview : mobilePreview;
//     const isMobileView = viewMode === 'mobile';
    
//     return (
//       <Card 
//         title={<span style={{ fontWeight: 600, fontSize: '18px' }}>Live Preview</span>} 
//         style={{ 
//           marginBottom: 24, 
//           borderRadius: '16px',
//           boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
//         }}
//         extra={
//           <Space>
//             <Segmented
//               value={viewMode}
//               onChange={setViewMode}
//               options={[
//                 { label: <span><MobileOutlined /> Mobile</span>, value: 'mobile' },
//                 { label: <span><DesktopOutlined /> Desktop</span>, value: 'desktop' },
//               ]}
//               style={{ fontWeight: 500 }}
//             />
//           </Space>
//         }
//       >
//         <div style={{ 
//           width: isMobileView ? '360px' : '100%', 
//           height: isMobileView ? '640px' : '400px',
//           margin: isMobileView ? '0 auto' : '0',
//           position: 'relative',
//           borderRadius: isMobileView ? '24px' : '12px',
//           overflow: 'hidden',
//           boxShadow: isMobileView ? '0 10px 30px rgba(0,0,0,0.2)' : '0 4px 12px rgba(0,0,0,0.1)',
//           border: isMobileView ? '12px solid #1a1a1a' : 'none',
//           background: isMobileView ? '#1a1a1a' : 'transparent'
//         }}>
//           {/* Mobile notch */}
//           {isMobileView && (
//             <div style={{
//               position: 'absolute',
//               top: 0,
//               left: '50%',
//               transform: 'translateX(-50%)',
//               width: '40%',
//               height: '20px',
//               background: '#1a1a1a',
//               borderBottomLeftRadius: '12px',
//               borderBottomRightRadius: '12px',
//               zIndex: 10
//             }} />
//           )}
          
//           {/* Banner image */}
//           {bannerImage ? (
//             <img 
//               src={bannerImage} 
//               alt="Banner preview" 
//               style={{ 
//                 width: '100%', 
//                 height: isMobileView ? '220px' : '200px',
//                 objectFit: 'cover',
//               }} 
//             />
//           ) : (
//             <div style={{ 
//               width: '100%', 
//               height: isMobileView ? '220px' : '200px', 
//               background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', 
//               display: 'flex', 
//               alignItems: 'center', 
//               justifyContent: 'center',
//             }}>
//               <Text type="secondary">No banner image uploaded</Text>
//             </div>
//           )}
          
//           {/* Logo and title section */}
//           <div style={{ 
//             position: 'absolute', 
//             top: isMobileView ? '180px' : '140px', 
//             left: isMobileView ? '24px' : '20px', 
//             display: 'flex', 
//             alignItems: 'center',
//             zIndex: 10
//           }}>
//             {logoPreview ? (
//               <Avatar 
//                 src={logoPreview} 
//                 size={isMobileView ? 80 : 64}
//                 style={{ 
//                   borderRadius: '12px',
//                   border: '3px solid rgba(255,255,255,0.9)',
//                   boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
//                   background: '#fff'
//                 }} 
//               />
//             ) : (
//               <div style={{ 
//                 width: isMobileView ? 80 : 64, 
//                 height: isMobileView ? 80 : 64, 
//                 borderRadius: '12px',
//                 background: 'rgba(255,255,255,0.9)',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 border: '2px dashed #d9d9d9'
//               }}>
//                 <Text type="secondary" style={{ fontSize: '10px' }}>Logo</Text>
//               </div>
//             )}
//             <div style={{ marginLeft: '16px', color: isMobileView ? '#fff' : '#fff', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
//               <div style={{ fontWeight: 'bold', fontSize: isMobileView ? '24px' : '20px' }}>Medical Center</div>
//               <div style={{ fontSize: isMobileView ? '16px' : '14px', opacity: 0.9 }}>{form.getFieldValue('tagline') || 'Your tagline here'}</div>
//             </div>
//           </div>
          
//           {/* Mobile content area */}
//           {isMobileView && (
//             <div style={{
//               position: 'absolute',
//               top: '280px',
//               left: 0,
//               right: 0,
//               bottom: 0,
//               background: '#fff',
//               borderRadius: '24px 24px 0 0',
//               padding: '24px'
//             }}>
//               <Title level={4} style={{ marginTop: 0 }}>Welcome to Our Clinic</Title>
//               <Text>
//                 We provide comprehensive healthcare services with a patient-centered approach. 
//                 Our team of experienced professionals is dedicated to your well-being.
//               </Text>
//               <div style={{ marginTop: 16 }}></div>
//             </div>
//           )}
//         </div>
        
//         <Divider />
        
//         <div style={{ padding: '8px' }}>
//           <Space direction="vertical" size="small">
//             <Text strong>How your branding will appear:</Text>
//             <div style={{ display: 'flex', alignItems: 'center' }}>
//               <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#52c41a', marginRight: 8 }}></div>
//               <Text type="secondary">The banner image will span the top of your page</Text>
//             </div>
//             <div style={{ display: 'flex', alignItems: 'center' }}>
//               <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#52c41a', marginRight: 8 }}></div>
//               <Text type="secondary">Your logo will appear in the top left corner</Text>
//             </div>
//             <div style={{ display: 'flex', alignItems: 'center' }}>
//               <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#52c41a', marginRight: 8 }}></div>
//               <Text type="secondary">Mobile and desktop views will use different banner images</Text>
//             </div>
//           </Space>
//         </div>
//       </Card>
//     );
//   };

//   const renderUploadSection = () => {
//     return (
//       <Card 
//         title={<span style={{ fontWeight: 600, fontSize: '18px' }}>Upload Brand Assets</span>} 
//         style={{ 
//           marginBottom: 24,
//           borderRadius: '16px',
//           boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
//         }}
//         extra={
//           <Segmented
//             value={activeTab}
//             onChange={setActiveTab}
//             options={[
//               { label: 'Logo', value: 'logo' },
//               { label: 'Desktop Banner', value: 'desktop' },
//               { label: 'Mobile Banner', value: 'mobile' },
//             ]}
//             style={{ fontWeight: 500 }}
//           />
//         }
//       >
//         {activeTab === 'logo' && (
//           <div>
//             <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
//               Your logo appears in the header of your practice profile and throughout the platform. 
//               Recommended size: 400×400 pixels (high resolution)
//             </Text>
            
//             <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
//               <div style={{ flex: 1, minWidth: 300 }}>
//                 <Dragger
//                   name="logo"
//                   multiple={false}
//                   accept="image/*"
//                   showUploadList={false}
//                   beforeUpload={(file) => {
//                     // Check file size (max 10MB)
//                     if (file.size > 10000000) {
//                       message.error('File must be smaller than 10MB');
//                       return false;
//                     }
//                     handleImageChange(file, 'logo');
//                     return false;
//                   }}
//                   style={{
//                     padding: 24,
//                     border: '2px dashed #1890ff',
//                     borderRadius: '12px',
//                     background: '#fafafa',
//                     cursor: 'pointer'
//                   }}
//                 >
//                   <div style={{ padding: 16, textAlign: 'center' }}>
//                     <p className="ant-upload-drag-icon" style={{ marginBottom: 16 }}>
//                       <UploadOutlined style={{ fontSize: 48, color: '#1890ff' }} />
//                     </p>
//                     <p style={{ margin: 0, fontWeight: 500 }}>Click to upload logo</p>
//                     <p style={{ color: '#8c8c8c' }}>or drag and drop</p>
//                     <p style={{ color: '#bfbfbf', fontSize: 12 }}>SVG, PNG, JPG or GIF (max. 10MB)</p>
//                   </div>
//                 </Dragger>
//               </div>
              
//               <div style={{ width: 200, textAlign: 'center' }}>
//                 <Text strong style={{ display: 'block', marginBottom: 12 }}>Logo Preview</Text>
//                 <Avatar 
//                   src={logoPreview} 
//                   size={120}
//                   style={{ 
//                     borderRadius: '12px',
//                     border: '2px solid #f0f0f0',
//                     marginBottom: 12
//                   }} 
//                 />
//                 <Space direction="vertical">
//                   <Button 
//                     icon={<EyeOutlined />} 
//                     onClick={() => handlePreview(logoPreview, 'Logo Preview')}
//                   >
//                     Preview
//                   </Button>
//                   <Button 
//                     icon={<DeleteOutlined />} 
//                     danger 
//                     onClick={() => handleDeleteImage('logo')}
//                   >
//                     Remove
//                   </Button>
//                 </Space>
//               </div>
//             </div>
//           </div>
//         )}
        
//         {activeTab === 'desktop' && (
//           <div>
//             <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
//               This banner will appear at the top of your practice profile on desktop devices. 
//               Recommended size: 2400×800 pixels (high resolution)
//             </Text>
            
//             <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
//               <div style={{ flex: 1, minWidth: 300 }}>
//                 <Dragger
//                   name="desktopBanner"
//                   multiple={false}
//                   accept="image/*"
//                   showUploadList={false}
//                   beforeUpload={(file) => {
//                     if (file.size > 10000000) {
//                       message.error('File must be smaller than 10MB');
//                       return false;
//                     }
//                     handleImageChange(file, 'desktop');
//                     return false;
//                   }}
//                   style={{
//                     padding: 24,
//                     border: '2px dashed #1890ff',
//                     borderRadius: '12px',
//                     background: '#fafafa',
//                     cursor: 'pointer'
//                   }}
//                 >
//                   <div style={{ padding: 16, textAlign: 'center' }}>
//                     <p className="ant-upload-drag-icon" style={{ marginBottom: 16 }}>
//                       <UploadOutlined style={{ fontSize: 48, color: '#1890ff' }} />
//                     </p>
//                     <p style={{ margin: 0, fontWeight: 500 }}>Click to upload desktop banner</p>
//                     <p style={{ color: '#8c8c8c' }}>or drag and drop</p>
//                     <p style={{ color: '#bfbfbf', fontSize: 12 }}>SVG, PNG, JPG or GIF (max. 10MB)</p>
//                   </div>
//                 </Dragger>
//               </div>
              
//               <div style={{ width: 200, textAlign: 'center' }}>
//                 <Text strong style={{ display: 'block', marginBottom: 12 }}>Desktop Preview</Text>
//                 <div 
//                   style={{ 
//                     width: 200, 
//                     height: 80, 
//                     borderRadius: '8px',
//                     overflow: 'hidden',
//                     marginBottom: 12
//                   }}
//                 >
//                   <img 
//                     src={desktopPreview} 
//                     alt="Desktop banner preview" 
//                     style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
//                   />
//                 </div>
//                 <Space direction="vertical">
//                   <Button 
//                     icon={<EyeOutlined />} 
//                     onClick={() => handlePreview(desktopPreview, 'Desktop Banner Preview')}
//                   >
//                     Preview
//                   </Button>
//                   <Button 
//                     icon={<DeleteOutlined />} 
//                     danger 
//                     onClick={() => handleDeleteImage('desktop')}
//                   >
//                     Remove
//                   </Button>
//                 </Space>
//               </div>
//             </div>
//           </div>
//         )}
        
//         {activeTab === 'mobile' && (
//           <div>
//             <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
//               This banner will appear at the top of your practice profile on mobile devices. 
//               Recommended size: 1200×600 pixels (high resolution)
//             </Text>
            
//             <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
//               <div style={{ flex: 1, minWidth: 300 }}>
//                 <Dragger
//                   name="mobileBanner"
//                   multiple={false}
//                   accept="image/*"
//                   showUploadList={false}
//                   beforeUpload={(file) => {
//                     if (file.size > 10000000) {
//                       message.error('File must be smaller than 10MB');
//                       return false;
//                     }
//                     handleImageChange(file, 'mobile');
//                     return false;
//                   }}
//                   style={{
//                     padding: 24,
//                     border: '2px dashed #1890ff',
//                     borderRadius: '12px',
//                     background: '#fafafa',
//                     cursor: 'pointer'
//                   }}
//                 >
//                   <div style={{ padding: 16, textAlign: 'center' }}>
//                     <p className="ant-upload-drag-icon" style={{ marginBottom: 16 }}>
//                       <UploadOutlined style={{ fontSize: 48, color: '#1890ff' }} />
//                     </p>
//                     <p style={{ margin: 0, fontWeight: 500 }}>Click to upload mobile banner</p>
//                     <p style={{ color: '#8c8c8c' }}>or drag and drop</p>
//                     <p style={{ color: '#bfbfbf', fontSize: 12 }}>SVG, PNG, JPG or GIF (max. 10MB)</p>
//                   </div>
//                 </Dragger>
//               </div>
              
//               <div style={{ width: 200, textAlign: 'center' }}>
//                 <Text strong style={{ display: 'block', marginBottom: 12 }}>Mobile Preview</Text>
//                 <div 
//                   style={{ 
//                     width: 120, 
//                     height: 60, 
//                     borderRadius: '8px',
//                     overflow: 'hidden',
//                     margin: '0 auto 12px'
//                   }}
//                 >
//                   <img 
//                     src={mobilePreview} 
//                     alt="Mobile banner preview" 
//                     style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
//                   />
//                 </div>
//                 <Space direction="vertical">
//                   <Button 
//                     icon={<EyeOutlined />} 
//                     onClick={() => handlePreview(mobilePreview, 'Mobile Banner Preview')}
//                   >
//                     Preview
//                   </Button>
//                   <Button 
//                     icon={<DeleteOutlined />} 
//                     danger 
//                     onClick={() => handleDeleteImage('mobile')}
//                   >
//                     Remove
//                   </Button>
//                 </Space>
//               </div>
//             </div>
//           </div>
//         )}
//       </Card>
//     );
//   };

//   return (
//     <div style={{ padding: '24px', background: '#f5f7fa', minHeight: '100vh' }}>
//       <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
//         <Col flex="auto">
//           <Title level={2} style={{ color: '#1f2937', margin: 0 }}>Branding Settings</Title>
//           <Text type="secondary" style={{ fontSize: '16px' }}>Customize how your practice appears to patients</Text>
//         </Col>
//         <Col>
//           <Button
//             onClick={() => navigate("/config/office-profile")}
//             icon={<ArrowLeftOutlined />}
//             size="large"
//             style={{ borderRadius: '8px' }}
//           >
//             Back to Profile
//           </Button>
//         </Col>
//       </Row>

//       <Row gutter={[24, 24]}>
//         <Col xs={24} xl={14}>
//           {renderPreview()}
//         </Col>
        
//         <Col xs={24} xl={10}>
//           <Card 
//             title={<span style={{ fontWeight: 600, fontSize: '18px' }}>Tagline</span>} 
//             style={{ 
//               marginBottom: 24,
//               borderRadius: '16px',
//               boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
//             }}
//           >
//             <Form form={form} layout="vertical">
//               <Form.Item 
//                 name="tagline" 
//                 label={<Text strong>Your practice tagline</Text>}
//                 extra="This will appear next to your logo in the header"
//               >
//                 <Input 
//                   placeholder="Enter a compelling tagline for your practice" 
//                   size="large"
//                   style={{ borderRadius: '8px' }}
//                 />
//               </Form.Item>
//             </Form>
//           </Card>
          
//           {renderUploadSection()}
//         </Col>
//       </Row>

//       <div style={{ 
//         position: 'sticky', 
//         bottom: 0, 
//         background: '#fff', 
//         padding: '16px 0', 
//         borderTop: '1px solid #f0f0f0',
//         textAlign: 'right',
//         zIndex: 10,
//         marginTop: 24,
//         borderRadius: '0 0 16px 16px',
//         boxShadow: '0 -4px 12px rgba(0,0,0,0.05)'
//       }}>
//         <Space>
//           <Button 
//             onClick={() => navigate("/config/office-profile")}
//             size="large"
//             style={{ borderRadius: '8px', padding: '0 24px' }}
//           >
//             Cancel
//           </Button>
//           <Button 
//             type="primary" 
//             loading={submitLoading}
//             onClick={handleSubmit}
//             size="large"
//             icon={<SaveOutlined />}
//             style={{ 
//               borderRadius: '8px', 
//               padding: '0 24px',
//               background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
//               border: 'none',
//               fontWeight: 500
//             }}
//           >
//             Save Changes
//           </Button>
//         </Space>
//       </div>

//       <Modal
//         visible={previewVisible}
//         title={previewTitle}
//         footer={null}
//         onCancel={() => setPreviewVisible(false)}
//         width="80%"
//         style={{ top: 20 }}
//       >
//         <img alt="Preview" style={{ width: '100%' }} src={previewImage} />
//       </Modal>
//     </div>
//   );
// };

// export default Branding;


import React, { useEffect, useState } from "react";
import {
  ArrowLeftOutlined,
  DesktopOutlined,
  MobileOutlined,
  UploadOutlined,
  DeleteOutlined,
  SaveOutlined,
  EyeOutlined
} from "@ant-design/icons";
import {
  Form,
  Button,
  Card,
  Col,
  Row,
  Typography,
  Input,
  message,
  Switch,
  Space,
  Divider,
  Upload,
  Segmented,
  Avatar,
  Image,
  Modal
} from "antd";
import { useForm } from "antd/es/form/Form";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;
const { Dragger } = Upload;

const Branding = () => {
  const [form] = useForm();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [desktopBannerFile, setDesktopBannerFile] = useState(null);
  const [mobileBannerFile, setMobileBannerFile] = useState(null);
  const [desktopPreview, setDesktopPreview] = useState("https://images.unsplash.com/photo-1586773860418-d37222d8fce3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=400&q=80");
  const [mobilePreview, setMobilePreview] = useState("https://images.unsplash.com/photo-1586773860418-d37222d8fce3?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300&q=80");
  const [logoPreview, setLogoPreview] = useState("https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200&q=80");
  const [viewMode, setViewMode] = useState('desktop');
  const [activeTab, setActiveTab] = useState('logo');
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [previewTitle, setPreviewTitle] = useState('');

  // Load saved data from localStorage on component mount
  useEffect(() => {
    const loadSavedData = () => {
      try {
        const savedData = localStorage.getItem('brandingSettings');
        if (savedData) {
          const parsedData = JSON.parse(savedData);
          
          // Set form values
          if (parsedData.tagline) {
            form.setFieldsValue({ tagline: parsedData.tagline });
          }
          
          // Set preview images if they exist
          if (parsedData.logoPreview) {
            setLogoPreview(parsedData.logoPreview);
          }
          if (parsedData.desktopPreview) {
            setDesktopPreview(parsedData.desktopPreview);
          }
          if (parsedData.mobilePreview) {
            setMobilePreview(parsedData.mobilePreview);
          }
        }
      } catch (error) {
        console.error('Error loading saved branding data:', error);
      }
    };

    loadSavedData();
  }, [form]);

  const handleImageChange = (file, type) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result;
        
        if (type === 'desktop') {
          setDesktopBannerFile(file);
          setDesktopPreview(result);
          saveToLocalStorage('desktopPreview', result);
        } else if (type === 'mobile') {
          setMobileBannerFile(file);
          setMobilePreview(result);
          saveToLocalStorage('mobilePreview', result);
        } else if (type === 'logo') {
          setLogoFile(file);
          setLogoPreview(result);
          saveToLocalStorage('logoPreview', result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const saveToLocalStorage = (key, value) => {
    try {
      const existingData = JSON.parse(localStorage.getItem('brandingSettings') || '{}');
      const updatedData = { ...existingData, [key]: value };
      localStorage.setItem('brandingSettings', JSON.stringify(updatedData));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  };

  const handleDeleteImage = (type) => {
    const defaultImages = {
      desktop: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=400&q=80",
      mobile: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300&q=80",
      logo: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&h=200&q=80"
    };

    if (type === 'desktop') {
      setDesktopBannerFile(null);
      setDesktopPreview(defaultImages.desktop);
      saveToLocalStorage('desktopPreview', defaultImages.desktop);
    } else if (type === 'mobile') {
      setMobileBannerFile(null);
      setMobilePreview(defaultImages.mobile);
      saveToLocalStorage('mobilePreview', defaultImages.mobile);
    } else if (type === 'logo') {
      setLogoFile(null);
      setLogoPreview(defaultImages.logo);
      saveToLocalStorage('logoPreview', defaultImages.logo);
    }
  };

  const handleSubmit = () => {
    setSubmitLoading(true);
    
    // Get current form values
    const formValues = form.getFieldsValue();
    
    // Save all data to localStorage
    try {
      const existingData = JSON.parse(localStorage.getItem('brandingSettings') || '{}');
      const updatedData = {
        ...existingData,
        tagline: formValues.tagline,
        // Images are already saved individually when uploaded
      };
      localStorage.setItem('brandingSettings', JSON.stringify(updatedData));
    } catch (error) {
      console.error('Error saving branding data:', error);
    }

    // Simulate API call
    setTimeout(() => {
      message.success("Branding settings saved successfully!");
      setSubmitLoading(false);
    }, 1500);
  };

  // Rest of your component remains the same...
  const handlePreview = (image, title) => {
    setPreviewImage(image);
    setPreviewTitle(title);
    setPreviewVisible(true);
  };

  const renderPreview = () => {
    const bannerImage = viewMode === 'desktop' ? desktopPreview : mobilePreview;
    const isMobileView = viewMode === 'mobile';
    
    return (
      <Card 
        title={<span style={{ fontWeight: 600, fontSize: '18px' }}>Live Preview</span>} 
        style={{ 
          marginBottom: 24, 
          borderRadius: '16px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
        }}
        extra={
          <Space>
            <Segmented
              value={viewMode}
              onChange={setViewMode}
              options={[
                { label: <span><MobileOutlined /> Mobile</span>, value: 'mobile' },
                { label: <span><DesktopOutlined /> Desktop</span>, value: 'desktop' },
              ]}
              style={{ fontWeight: 500 }}
            />
          </Space>
        }
      >
        {/* ... rest of your renderPreview function remains exactly the same */}
        <div style={{ 
          width: isMobileView ? '360px' : '100%', 
          height: isMobileView ? '640px' : '400px',
          margin: isMobileView ? '0 auto' : '0',
          position: 'relative',
          borderRadius: isMobileView ? '24px' : '12px',
          overflow: 'hidden',
          boxShadow: isMobileView ? '0 10px 30px rgba(0,0,0,0.2)' : '0 4px 12px rgba(0,0,0,0.1)',
          border: isMobileView ? '12px solid #1a1a1a' : 'none',
          background: isMobileView ? '#1a1a1a' : 'transparent'
        }}>
          {/* Mobile notch */}
          {isMobileView && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              width: '40%',
              height: '20px',
              background: '#1a1a1a',
              borderBottomLeftRadius: '12px',
              borderBottomRightRadius: '12px',
              zIndex: 10
            }} />
          )}
          
          {/* Banner image */}
          {bannerImage ? (
            <img 
              src={bannerImage} 
              alt="Banner preview" 
              style={{ 
                width: '100%', 
                height: isMobileView ? '220px' : '200px',
                objectFit: 'cover',
              }} 
            />
          ) : (
            <div style={{ 
              width: '100%', 
              height: isMobileView ? '220px' : '200px', 
              background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
            }}>
              <Text type="secondary">No banner image uploaded</Text>
            </div>
          )}
          
          {/* Logo and title section */}
          <div style={{ 
            position: 'absolute', 
            top: isMobileView ? '180px' : '140px', 
            left: isMobileView ? '24px' : '20px', 
            display: 'flex', 
            alignItems: 'center',
            zIndex: 10
          }}>
            {logoPreview ? (
              <Avatar 
                src={logoPreview} 
                size={isMobileView ? 80 : 64}
                style={{ 
                  borderRadius: '12px',
                  border: '3px solid rgba(255,255,255,0.9)',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                  background: '#fff'
                }} 
              />
            ) : (
              <div style={{ 
                width: isMobileView ? 80 : 64, 
                height: isMobileView ? 80 : 64, 
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.9)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '2px dashed #d9d9d9'
              }}>
                <Text type="secondary" style={{ fontSize: '10px' }}>Logo</Text>
              </div>
            )}
            <div style={{ marginLeft: '16px', color: isMobileView ? '#fff' : '#fff', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
              <div style={{ fontWeight: 'bold', fontSize: isMobileView ? '24px' : '20px' }}>Medical Center</div>
              <div style={{ fontSize: isMobileView ? '16px' : '14px', opacity: 0.9 }}>{form.getFieldValue('tagline') || 'Your tagline here'}</div>
            </div>
          </div>
          
          {/* Mobile content area */}
          {isMobileView && (
            <div style={{
              position: 'absolute',
              top: '280px',
              left: 0,
              right: 0,
              bottom: 0,
              background: '#fff',
              borderRadius: '24px 24px 0 0',
              padding: '24px'
            }}>
              <Title level={4} style={{ marginTop: 0 }}>Welcome to Our Clinic</Title>
              <Text>
                We provide comprehensive healthcare services with a patient-centered approach. 
                Our team of experienced professionals is dedicated to your well-being.
              </Text>
              <div style={{ marginTop: 16 }}></div>
            </div>
          )}
        </div>
        
        <Divider />
        
        <div style={{ padding: '8px' }}>
          <Space direction="vertical" size="small">
            <Text strong>How your branding will appear:</Text>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#52c41a', marginRight: 8 }}></div>
              <Text type="secondary">The banner image will span the top of your page</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#52c41a', marginRight: 8 }}></div>
              <Text type="secondary">Your logo will appear in the top left corner</Text>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#52c41a', marginRight: 8 }}></div>
              <Text type="secondary">Mobile and desktop views will use different banner images</Text>
            </div>
          </Space>
        </div>
      </Card>
    );
  };

  // ... rest of your component (renderUploadSection and return) remains exactly the same
  const renderUploadSection = () => {
    return (
      <Card 
        title={<span style={{ fontWeight: 600, fontSize: '18px' }}>Upload Brand Assets</span>} 
        style={{ 
          marginBottom: 24,
          borderRadius: '16px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
        }}
        extra={
          <Segmented
            value={activeTab}
            onChange={setActiveTab}
            options={[
              { label: 'Logo', value: 'logo' },
              { label: 'Desktop Banner', value: 'desktop' },
              { label: 'Mobile Banner', value: 'mobile' },
            ]}
            style={{ fontWeight: 500 }}
          />
        }
      >
        {activeTab === 'logo' && (
          <div>
            <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
              Your logo appears in the header of your practice profile and throughout the platform. 
              Recommended size: 400×400 pixels (high resolution)
            </Text>
            
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 300 }}>
                <Dragger
                  name="logo"
                  multiple={false}
                  accept="image/*"
                  showUploadList={false}
                  beforeUpload={(file) => {
                    // Check file size (max 10MB)
                    if (file.size > 10000000) {
                      message.error('File must be smaller than 10MB');
                      return false;
                    }
                    handleImageChange(file, 'logo');
                    return false;
                  }}
                  style={{
                    padding: 24,
                    border: '2px dashed #1890ff',
                    borderRadius: '12px',
                    background: '#fafafa',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ padding: 16, textAlign: 'center' }}>
                    <p className="ant-upload-drag-icon" style={{ marginBottom: 16 }}>
                      <UploadOutlined style={{ fontSize: 48, color: '#1890ff' }} />
                    </p>
                    <p style={{ margin: 0, fontWeight: 500 }}>Click to upload logo</p>
                    <p style={{ color: '#8c8c8c' }}>or drag and drop</p>
                    <p style={{ color: '#bfbfbf', fontSize: 12 }}>SVG, PNG, JPG or GIF (max. 10MB)</p>
                  </div>
                </Dragger>
              </div>
              
              <div style={{ width: 200, textAlign: 'center' }}>
                <Text strong style={{ display: 'block', marginBottom: 12 }}>Logo Preview</Text>
                <Avatar 
                  src={logoPreview} 
                  size={120}
                  style={{ 
                    borderRadius: '12px',
                    border: '2px solid #f0f0f0',
                    marginBottom: 12
                  }} 
                />
                <Space direction="vertical">
                  <Button 
                    icon={<EyeOutlined />} 
                    onClick={() => handlePreview(logoPreview, 'Logo Preview')}
                  >
                    Preview
                  </Button>
                  <Button 
                    icon={<DeleteOutlined />} 
                    danger 
                    onClick={() => handleDeleteImage('logo')}
                  >
                    Remove
                  </Button>
                </Space>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'desktop' && (
          <div>
            <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
              This banner will appear at the top of your practice profile on desktop devices. 
              Recommended size: 2400×800 pixels (high resolution)
            </Text>
            
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 300 }}>
                <Dragger
                  name="desktopBanner"
                  multiple={false}
                  accept="image/*"
                  showUploadList={false}
                  beforeUpload={(file) => {
                    if (file.size > 10000000) {
                      message.error('File must be smaller than 10MB');
                      return false;
                    }
                    handleImageChange(file, 'desktop');
                    return false;
                  }}
                  style={{
                    padding: 24,
                    border: '2px dashed #1890ff',
                    borderRadius: '12px',
                    background: '#fafafa',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ padding: 16, textAlign: 'center' }}>
                    <p className="ant-upload-drag-icon" style={{ marginBottom: 16 }}>
                      <UploadOutlined style={{ fontSize: 48, color: '#1890ff' }} />
                    </p>
                    <p style={{ margin: 0, fontWeight: 500 }}>Click to upload desktop banner</p>
                    <p style={{ color: '#8c8c8c' }}>or drag and drop</p>
                    <p style={{ color: '#bfbfbf', fontSize: 12 }}>SVG, PNG, JPG or GIF (max. 10MB)</p>
                  </div>
                </Dragger>
              </div>
              
              <div style={{ width: 200, textAlign: 'center' }}>
                <Text strong style={{ display: 'block', marginBottom: 12 }}>Desktop Preview</Text>
                <div 
                  style={{ 
                    width: 200, 
                    height: 80, 
                    borderRadius: '8px',
                    overflow: 'hidden',
                    marginBottom: 12
                  }}
                >
                  <img 
                    src={desktopPreview} 
                    alt="Desktop banner preview" 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                </div>
                <Space direction="vertical">
                  <Button 
                    icon={<EyeOutlined />} 
                    onClick={() => handlePreview(desktopPreview, 'Desktop Banner Preview')}
                  >
                    Preview
                  </Button>
                  <Button 
                    icon={<DeleteOutlined />} 
                    danger 
                    onClick={() => handleDeleteImage('desktop')}
                  >
                    Remove
                  </Button>
                </Space>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'mobile' && (
          <div>
            <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
              This banner will appear at the top of your practice profile on mobile devices. 
              Recommended size: 1200×600 pixels (high resolution)
            </Text>
            
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 300 }}>
                <Dragger
                  name="mobileBanner"
                  multiple={false}
                  accept="image/*"
                  showUploadList={false}
                  beforeUpload={(file) => {
                    if (file.size > 10000000) {
                      message.error('File must be smaller than 10MB');
                      return false;
                    }
                    handleImageChange(file, 'mobile');
                    return false;
                  }}
                  style={{
                    padding: 24,
                    border: '2px dashed #1890ff',
                    borderRadius: '12px',
                    background: '#fafafa',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ padding: 16, textAlign: 'center' }}>
                    <p className="ant-upload-drag-icon" style={{ marginBottom: 16 }}>
                      <UploadOutlined style={{ fontSize: 48, color: '#1890ff' }} />
                    </p>
                    <p style={{ margin: 0, fontWeight: 500 }}>Click to upload mobile banner</p>
                    <p style={{ color: '#8c8c8c' }}>or drag and drop</p>
                    <p style={{ color: '#bfbfbf', fontSize: 12 }}>SVG, PNG, JPG or GIF (max. 10MB)</p>
                  </div>
                </Dragger>
              </div>
              
              <div style={{ width: 200, textAlign: 'center' }}>
                <Text strong style={{ display: 'block', marginBottom: 12 }}>Mobile Preview</Text>
                <div 
                  style={{ 
                    width: 120, 
                    height: 60, 
                    borderRadius: '8px',
                    overflow: 'hidden',
                    margin: '0 auto 12px'
                  }}
                >
                  <img 
                    src={mobilePreview} 
                    alt="Mobile banner preview" 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                </div>
                <Space direction="vertical">
                  <Button 
                    icon={<EyeOutlined />} 
                    onClick={() => handlePreview(mobilePreview, 'Mobile Banner Preview')}
                  >
                    Preview
                  </Button>
                  <Button 
                    icon={<DeleteOutlined />} 
                    danger 
                    onClick={() => handleDeleteImage('mobile')}
                  >
                    Remove
                  </Button>
                </Space>
              </div>
            </div>
          </div>
        )}
      </Card>
    );
  };

  return (
    <div style={{ padding: '24px', background: '#f5f7fa', minHeight: '100vh' }}>
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col flex="auto">
          <Title level={2} style={{ color: '#1f2937', margin: 0 }}>Branding Settings</Title>
          <Text type="secondary" style={{ fontSize: '16px' }}>Customize how your practice appears to patients</Text>
        </Col>
        <Col>
          <Button
            onClick={() => navigate("/config/office-profile")}
            icon={<ArrowLeftOutlined />}
            size="large"
            style={{ borderRadius: '8px' }}
          >
            Back to Profile
          </Button>
        </Col>
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} xl={14}>
          {renderPreview()}
        </Col>
        
        <Col xs={24} xl={10}>
          <Card 
            title={<span style={{ fontWeight: 600, fontSize: '18px' }}>Tagline</span>} 
            style={{ 
              marginBottom: 24,
              borderRadius: '16px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}
          >
            <Form form={form} layout="vertical">
              <Form.Item 
                name="tagline" 
                label={<Text strong>Your practice tagline</Text>}
                extra="This will appear next to your logo in the header"
              >
                <Input 
                  placeholder="Enter a compelling tagline for your practice" 
                  size="large"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>
            </Form>
          </Card>
          
          {renderUploadSection()}
        </Col>
      </Row>

      <div style={{ 
        position: 'sticky', 
        bottom: 0, 
        background: '#fff', 
        padding: '16px 0', 
        borderTop: '1px solid #f0f0f0',
        textAlign: 'right',
        zIndex: 10,
        marginTop: 24,
        borderRadius: '0 0 16px 16px',
        boxShadow: '0 -4px 12px rgba(0,0,0,0.05)'
      }}>
        <Space>
          <Button 
            onClick={() => navigate("/config/office-profile")}
            size="large"
            style={{ borderRadius: '8px', padding: '0 24px' }}
          >
            Cancel
          </Button>
          <Button 
            type="primary" 
            loading={submitLoading}
            onClick={handleSubmit}
            size="large"
            icon={<SaveOutlined />}
            style={{ 
              borderRadius: '8px', 
              padding: '0 24px',
              background: 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
              border: 'none',
              fontWeight: 500
            }}
          >
            Save Changes
          </Button>
        </Space>
      </div>

      <Modal
        visible={previewVisible}
        title={previewTitle}
        footer={null}
        onCancel={() => setPreviewVisible(false)}
        width="80%"
        style={{ top: 20 }}
      >
        <img alt="Preview" style={{ width: '100%' }} src={previewImage} />
      </Modal>
    </div>
  );
};

export default Branding;
