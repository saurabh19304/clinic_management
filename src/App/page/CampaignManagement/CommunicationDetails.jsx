// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import {
//   Form,
//   Input,
//   Select,
//   Button,
//   Card,
//   Typography,
//   Row,
//   Col,
//   Space,
//   Spin,
//   message,
// } from "antd";
// import CommunicationDetailsImage from "../../assest/images/Campaign/communitcation-details.png";
// import { WarningOutlined } from "@ant-design/icons";

// const { Text } = Typography;

// const CommunicationDetails = () => {
//   const [form] = Form.useForm();
//   const [settingsId, setSettingsId] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);

//   useEffect(() => {
//     const fetchSettings = async () => {
//       try {
//         const response = await axios.get("/apiV1/branch-message-settings/");
//         const data = response.data;
//         if (data && data.id) {
//           setSettingsId(data.id);
//           form.setFieldsValue({
//             contactNumber: data.contact,
//             email: data.email,
//             smsLanguage: data.sms_language,
//             whatsappLanguage: data.whatsapp_language,
//           });
//         }
//       } catch (error) {
//         console.error("Error fetching settings:", error);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchSettings();
//   }, [form]);

//   const handleSave = async (values) => {
//     setIsSaving(true);
//     try {
//       const payload = {
//         contact: values.contactNumber,
//         email: values.email,
//         sms_language: values.smsLanguage,
//         whatsapp_language: values.whatsappLanguage,
//       };

//       if (settingsId) {
//         await axios.put(
//           `/apiV1/branch-message-settings/${settingsId}/`,
//           payload
//         );
//       } else {
//         const response = await axios.post(
//           "/apiV1/branch-message-settings/",
//           payload
//         );
//         if (response.data && response.data.id) {
//           setSettingsId(response.data.id);
//         }
//       }
      
//       // Save to localStorage and dispatch event
//       localStorage.setItem("campaignSettings", JSON.stringify(payload));
//       window.dispatchEvent(new Event("whatsapp_language_change"));
      
//       message.success("Settings saved successfully!");
//     } catch (error) {
//       console.error("Error saving settings:", error);
//       message.error("Failed to save settings");
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   return (
//     <div style={{ maxHeight: "100vh", overflow: "hidden" }}>
//       {/* Info Card at the top */}
//       <Card
//         styles={{
//           body: { padding: "8px", background: "rgba(198, 236, 255, 1)" }
//         }}
//         style={{ overflow: "hidden", marginBottom: 8, width: "100%" }}
//       >
//         <Row align="middle" gutter={[8, 0]}>
//           <Col xs={6} sm={5} md={4}>
//             <img
//               src={CommunicationDetailsImage}
//               style={{ maxHeight: 90, maxWidth: "100%" }}
//               alt="communication"
//             />
//           </Col>
//           <Col xs={18} sm={19} md={20}>
//             <div style={{ fontSize: 14 }}>
//               <p style={{ fontWeight: 600, color: "#1890ff", margin: 0 }}>
//                 Enhance Patient Engagement & Grow Your Practice with Seamless Communication!
//               </p>
//               <Row gutter={[8, 0]}>
//                 <Col xs={24} sm={8}>• Building Trust</Col>
//                 <Col xs={24} sm={8}>• Better Outcomes</Col>
//                 <Col xs={24} sm={8}>• Minimizing Errors</Col>
//               </Row>
//             </div>
//           </Col>
//         </Row>
//       </Card>

//       <Spin spinning={isLoading}>
//         {/* Centered container */}
//         <div style={{ maxWidth: 820, margin: "0 auto", padding: "0 12px" }}>
//           {/* Notice above card, aligned to the right within centered column */}
//           <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
//             <Card
//               styles={{
//                 body: {
//                   background: "rgba(255, 251, 229, 1)",
//                   padding: 16,
//                 }
//               }}
//               style={{ width: "100%" }}
//             >
//               <Space direction="vertical" size={16} style={{ width: "100%" }}>
//                 <Space size={8} align="start">
//                   <WarningOutlined style={{ color: "#ff4d4f", fontSize: 24, marginTop: 3 }} />
//                   <div>
//                     <Text strong style={{ fontSize: 16 }}>TRAI Compliance Notice</Text>
//                   </div>
//                 </Space>
//                 <p style={{ margin: 0, fontSize: 14, lineHeight: "1.6" }}>
//                   SMS with custom texts have been disabled in accordance with certain TRAI guidelines.
//                   To ensure compliance with TRAI regulations, you can customize the text using only the options provided.
//                 </p>
//                 <div style={{ marginTop: 'auto' }}>
//                   <p style={{ fontSize: 14, fontStyle: "italic" }}>
//                     For any questions regarding compliance requirements, please contact our support team.
//                   </p>
//                 </div>
//               </Space>
//             </Card>
//           </div>

//           {/* Centered form card */}
//           <Card
//             styles={{
//               body: { padding: 0 }
//             }}
//             style={{ border: "1px solid rgba(218, 218, 218, 1)" }}
//           >
//             <Form form={form} layout="vertical" onFinish={handleSave}>
//               <div style={{ padding: "12px 16px" }}>
//                 {/* Contact Number */}
//                 <Form.Item
//                   label="Contact Number"
//                   name="contactNumber"
//                   rules={[
//                     {
//                       required: true,
//                       message: "Please enter your contact number",
//                     },
//                     { max: 15, message: "Maximum 15 characters allowed" },
//                   ]}
//                   extra={<span style={{ fontSize: 12 }}>Maximum 15 characters & represented as [Contact number].</span>}
//                   style={{ marginBottom: 12 }}
//                 >
//                   <Input placeholder="+91-XXXXXXXXXX" />
//                 </Form.Item>

//                 {/* Email Address */}
//                 <Form.Item
//                   label="Email Address"
//                   name="email"
//                   rules={[
//                     { type: "email", message: "Enter a valid email address" },
//                     { required: true, message: "Please enter your email" },
//                   ]}
//                   extra={<span style={{ fontSize: 12 }}>All replies by Patients for emails will be sent to this address</span>}
//                   style={{ marginBottom: 12 }}
//                 >
//                   <Input placeholder="Email Address" />
//                 </Form.Item>

//                 {/* Two Select fields side by side */}
//                 <Row gutter={16}>
//                   <Col span={12}>
//                     <Form.Item
//                       label="SMS Language"
//                       name="smsLanguage"
//                       initialValue="en"
//                       extra={<span style={{ fontSize: 12 }}>SMS to Patients will be sent in this Language</span>}
//                       style={{ marginBottom: 12 }}
//                     >
//                       <Select>
//                         <Select.Option value="hi">Hindi</Select.Option>
//                         <Select.Option value="en">English</Select.Option>
//                         <Select.Option value="mr">Marathi</Select.Option>
//                       </Select>
//                     </Form.Item>
//                   </Col>
//                   <Col span={12}>
//                     <Form.Item
//                       label="WhatsApp Language"
//                       name="whatsappLanguage"
//                       initialValue="en"
//                       extra={<span style={{ fontSize: 12 }}>WhatsApp to Patients will be sent in this Language</span>}
//                       style={{ marginBottom: 12 }}
//                     >
//                       <Select>
//                         <Select.Option value="hi">Hindi</Select.Option>
//                         <Select.Option value="en">English</Select.Option>
//                         <Select.Option value="mr">Marathi</Select.Option>
//                       </Select>
//                     </Form.Item>
//                   </Col>
//                 </Row>
//               </div>

//               <Space
//                 style={{
//                   width: "100%",
//                   padding: "8px 16px",
//                   borderTop: "1px solid rgba(202, 202, 202, 1)",
//                   justifyContent: "space-between",
//                 }}
//                 align="middle"
//               >
//                 <Text type="success" italic style={{ fontSize: 12 }}>
//                   For patient communication
//                 </Text>
//                 <Button type="primary" htmlType="submit" loading={isSaving} size="middle">
//                   Save
//                 </Button>
//               </Space>
//             </Form>
//           </Card>
//         </div>
//       </Spin>
//     </div>
//   );
// };

// export default CommunicationDetails;






// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import {
//   Form,
//   Input,
//   Select,
//   Button,
//   Card,
//   Typography,
//   Row,
//   Col,
//   Space,
//   Spin,
//   message,
//   Divider,
//   Tag,
//   Tooltip
// } from "antd";
// import CommunicationDetailsImage from "../../assest/images/Campaign/communitcation-details.png";
// import { WarningOutlined, InfoCircleOutlined, SaveOutlined, MailOutlined, PhoneOutlined, GlobalOutlined } from "@ant-design/icons";

// const { Text, Title, Paragraph } = Typography;

// const CommunicationDetails = () => {
//   const [form] = Form.useForm();
//   const [settingsId, setSettingsId] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);

//   useEffect(() => {
//     const fetchSettings = async () => {
//       try {
//         const response = await axios.get("/apiV1/branch-message-settings/");
//         const data = response.data;
//         if (data && data.id) {
//           setSettingsId(data.id);
//           form.setFieldsValue({
//             contactNumber: data.contact,
//             email: data.email,
//             smsLanguage: data.sms_language,
//             whatsappLanguage: data.whatsapp_language,
//           });
//         }
//       } catch (error) {
//         console.error("Error fetching settings:", error);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     fetchSettings();
//   }, [form]);

//   const handleSave = async (values) => {
//     setIsSaving(true);
//     try {
//       const payload = {
//         contact: values.contactNumber,
//         email: values.email,
//         sms_language: values.smsLanguage,
//         whatsapp_language: values.whatsappLanguage,
//       };

//       if (settingsId) {
//         await axios.put(
//           `/apiV1/branch-message-settings/${settingsId}/`,
//           payload
//         );
//       } else {
//         const response = await axios.post(
//           "/apiV1/branch-message-settings/",
//           payload
//         );
//         if (response.data && response.data.id) {
//           setSettingsId(response.data.id);
//         }
//       }
      
//       // Save to localStorage and dispatch event
//       localStorage.setItem("campaignSettings", JSON.stringify(payload));
//       window.dispatchEvent(new Event("whatsapp_language_change"));
      
//       message.success("Settings saved successfully!");
//     } catch (error) {
//       console.error("Error saving settings:", error);
//       message.error("Failed to save settings");
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   return (
//     <div style={{ 
//       minHeight: "100vh", 
//       background: "linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)",
//       padding: "24px"
//     }}>
//       <Spin spinning={isLoading}>
//         <div style={{ maxWidth: 900, margin: "0 auto" }}>
//           {/* Header Section */}
//           <Card
//             style={{ 
//               borderRadius: "16px", 
//               marginBottom: "24px",
//               overflow: "hidden",
//               boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
//               border: "none"
//             }}
//             bodyStyle={{ padding: "0" }}
//           >
//             <div style={{ 
//               background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
//               padding: "24px",
//               color: "white"
//             }}>
//               <Row align="middle" gutter={[24, 0]}>
//                 <Col xs={24} md={6}>
//                   <img
//                     src={CommunicationDetailsImage}
//                     style={{ 
//                       maxHeight: 120, 
//                       maxWidth: "100%",
//                       borderRadius: "12px",
//                       boxShadow: "0 8px 16px rgba(0, 0, 0, 0.2)"
//                     }}
//                     alt="communication"
//                   />
//                 </Col>
//                 <Col xs={24} md={18}>
//                   <Title level={2} style={{ color: "white", margin: "0 0 16px 0" }}>
//                     Communication Settings
//                   </Title>
//                   <Paragraph style={{ color: "rgba(255, 255, 255, 0.9)", fontSize: "16px", margin: 0 }}>
//                     Enhance Patient Engagement & Grow Your Practice with Seamless Communication
//                   </Paragraph>
//                   <div style={{ marginTop: "16px" }}>
//                     <Row gutter={[16, 8]}>
//                       <Col>
//                         <Tag color="rgba(255, 255, 255, 0.3)" style={{ border: "none", color: "white", fontSize: "14px" }}>
//                           Building Trust
//                         </Tag>
//                       </Col>
//                       <Col>
//                         <Tag color="rgba(255, 255, 255, 0.3)" style={{ border: "none", color: "white", fontSize: "14px" }}>
//                           Better Outcomes
//                         </Tag>
//                       </Col>
//                       <Col>
//                         <Tag color="rgba(255, 255, 255, 0.3)" style={{ border: "none", color: "white", fontSize: "14px" }}>
//                           Minimizing Errors
//                         </Tag>
//                       </Col>
//                     </Row>
//                   </div>
//                 </Col>
//               </Row>
//             </div>
//           </Card>

//           {/* TRAI Compliance Notice */}
//           <Card
//             style={{ 
//               borderRadius: "16px", 
//               marginBottom: "24px",
//               borderLeft: "4px solid #faad14",
//               background: "#fffbe6",
//               boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)"
//             }}
//             bodyStyle={{ padding: "20px" }}
//           >
//             <Row align="top" gutter={16}>
//               <Col flex="none">
//                 <WarningOutlined style={{ color: "#faad14", fontSize: "24px" }} />
//               </Col>
//               <Col flex="auto">
//                 <Title level={4} style={{ margin: "0 0 8px 0", color: "#d48806" }}>
//                   TRAI Compliance Notice
//                 </Title>
//                 <Paragraph style={{ margin: 0, fontSize: "14px", color: "#595959" }}>
//                   SMS with custom texts have been disabled in accordance with certain TRAI guidelines. 
//                   To ensure compliance with TRAI regulations, you can customize the text using only the options provided.
//                 </Paragraph>
//                 <div style={{ marginTop: "12px" }}>
//                   <Text type="secondary" style={{ fontSize: "13px", fontStyle: "italic" }}>
//                     For any questions regarding compliance requirements, please contact our support team.
//                   </Text>
//                 </div>
//               </Col>
//             </Row>
//           </Card>

//           {/* Main Form Card */}
//           <Card
//             title={
//               <Space>
//                 <InfoCircleOutlined style={{ color: "#1890ff" }} />
//                 <span>Contact Information</span>
//               </Space>
//             }
//             style={{ 
//               borderRadius: "16px", 
//               boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
//               border: "none"
//             }}
//             bodyStyle={{ padding: "24px" }}
//           >
//             <Form form={form} layout="vertical" onFinish={handleSave}>
//               {/* Contact Number */}
//               <Form.Item
//                 label={
//                   <Space>
//                     <PhoneOutlined style={{ color: "#1890ff" }} />
//                     <span>Contact Number</span>
//                   </Space>
//                 }
//                 name="contactNumber"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please enter your contact number",
//                   },
//                   { max: 15, message: "Maximum 15 characters allowed" },
//                 ]}
//                 extra={
//                   <Text type="secondary" style={{ fontSize: "12px" }}>
//                     Maximum 15 characters & represented as [Contact number]
//                   </Text>
//                 }
//                 style={{ marginBottom: 20 }}
//               >
//                 <Input 
//                   placeholder="+91-XXXXXXXXXX" 
//                   size="large"
//                   style={{ borderRadius: "8px" }}
//                 />
//               </Form.Item>

//               {/* Email Address */}
//               <Form.Item
//                 label={
//                   <Space>
//                     <MailOutlined style={{ color: "#1890ff" }} />
//                     <span>Email Address</span>
//                   </Space>
//                 }
//                 name="email"
//                 rules={[
//                   { type: "email", message: "Enter a valid email address" },
//                   { required: true, message: "Please enter your email" },
//                 ]}
//                 extra={
//                   <Text type="secondary" style={{ fontSize: "12px" }}>
//                     All replies by Patients for emails will be sent to this address
//                   </Text>
//                 }
//                 style={{ marginBottom: 20 }}
//               >
//                 <Input 
//                   placeholder="Email Address" 
//                   size="large"
//                   style={{ borderRadius: "8px" }}
//                 />
//               </Form.Item>

//               <Divider style={{ margin: "16px 0" }} />

//               {/* Language Settings */}
//               <Title level={4} style={{ margin: "0 0 16px 0" }}>
//                 <GlobalOutlined style={{ marginRight: "8px", color: "#1890ff" }} />
//                 Language Preferences
//               </Title>

//               {/* Two Select fields side by side */}
//               <Row gutter={16}>
//                 <Col span={12}>
//                   <Form.Item
//                     label="SMS Language"
//                     name="smsLanguage"
//                     initialValue="en"
//                     extra={
//                       <Text type="secondary" style={{ fontSize: "12px" }}>
//                         SMS to Patients will be sent in this Language
//                       </Text>
//                     }
//                     style={{ marginBottom: 0 }}
//                   >
//                     <Select 
//                       size="large"
//                       style={{ borderRadius: "8px" }}
//                     >
//                       <Select.Option value="hi">
//                         <Space>
//                           <span>🇮🇳</span>
//                           <span>Hindi</span>
//                         </Space>
//                       </Select.Option>
//                       <Select.Option value="en">
//                         <Space>
//                           <span>🇺🇸</span>
//                           <span>English</span>
//                         </Space>
//                       </Select.Option>
//                       <Select.Option value="mr">
//                         <Space>
//                           <span>🇮🇳</span>
//                           <span>Marathi</span>
//                         </Space>
//                       </Select.Option>
//                     </Select>
//                   </Form.Item>
//                 </Col>
//                 <Col span={12}>
//                   <Form.Item
//                     label="WhatsApp Language"
//                     name="whatsappLanguage"
//                     initialValue="en"
//                     extra={
//                       <Text type="secondary" style={{ fontSize: "12px" }}>
//                         WhatsApp to Patients will be sent in this Language
//                       </Text>
//                     }
//                     style={{ marginBottom: 0 }}
//                   >
//                     <Select 
//                       size="large"
//                       style={{ borderRadius: "8px" }}
//                     >
//                       <Select.Option value="hi">
//                         <Space>
//                           <span>🇮🇳</span>
//                           <span>Hindi</span>
//                         </Space>
//                       </Select.Option>
//                       <Select.Option value="en">
//                         <Space>
//                           <span>🇺🇸</span>
//                           <span>English</span>
//                         </Space>
//                       </Select.Option>
//                       <Select.Option value="mr">
//                         <Space>
//                           <span>🇮🇳</span>
//                           <span>Marathi</span>
//                         </Space>
//                       </Select.Option>
//                     </Select>
//                   </Form.Item>
//                 </Col>
//               </Row>

//               <Divider style={{ margin: "24px 0 16px" }} />

//               <Space
//                 style={{
//                   width: "100%",
//                   justifyContent: "space-between",
//                 }}
//                 align="center"
//               >
//                 <Tooltip title="These settings will be used for all patient communications">
//                   <Text type="secondary" style={{ fontSize: "13px" }}>
//                     <InfoCircleOutlined /> For patient communication
//                   </Text>
//                 </Tooltip>
//                 <Button 
//                   type="primary" 
//                   htmlType="submit" 
//                   loading={isSaving} 
//                   size="large"
//                   icon={<SaveOutlined />}
//                   style={{ 
//                     borderRadius: "8px",
//                     fontWeight: "600",
//                     boxShadow: "0 4px 12px rgba(24, 144, 255, 0.3)"
//                   }}
//                 >
//                   Save Settings
//                 </Button>
//               </Space>
//             </Form>
//           </Card>
//         </div>
//       </Spin>
//     </div>
//   );
// };

// export default CommunicationDetails;



import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Form,
  Input,
  Select,
  Button,
  Card,
  Typography,
  Row,
  Col,
  Space,
  Spin,
  message,
  Divider,
  Tag,
  Tooltip
} from "antd";
import CommunicationDetailsImage from "../../assest/images/Campaign/communitcation-details.png";
import { WarningOutlined, InfoCircleOutlined, SaveOutlined, MailOutlined, PhoneOutlined, GlobalOutlined } from "@ant-design/icons";

const { Text, Title, Paragraph } = Typography;

const sanitizeContactNumber = (value = "") =>
  value.replace(/\D/g, "").slice(0, 10);

const CommunicationDetails = () => {
  const [form] = Form.useForm();
  const [settingsId, setSettingsId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get("/apiV1/branch-message-settings/");
        const data = response.data;
        if (data && data.id) {
          setSettingsId(data.id);
          form.setFieldsValue({
            contactNumber: sanitizeContactNumber(data.contact),
            email: data.email,
            smsLanguage: data.sms_language,
            whatsappLanguage: data.whatsapp_language,
          });
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, [form]);

  const handleSave = async (values) => {
    setIsSaving(true);
    try {
      const payload = {
        contact: sanitizeContactNumber(values.contactNumber),
        email: values.email,
        sms_language: values.smsLanguage,
        whatsapp_language: values.whatsappLanguage,
      };

      if (settingsId) {
        await axios.put(
          `/apiV1/branch-message-settings/${settingsId}/`,
          payload
        );
      } else {
        const response = await axios.post(
          "/apiV1/branch-message-settings/",
          payload
        );
        if (response.data && response.data.id) {
          setSettingsId(response.data.id);
        }
      }
      
      // Save to localStorage and dispatch event
      localStorage.setItem("campaignSettings", JSON.stringify(payload));
      window.dispatchEvent(new Event("whatsapp_language_change"));
      
      message.success("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      message.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  // Custom validator to check if SMS and WhatsApp languages are the same
  const validateLanguages = (_, value) => {
    const smsLanguage = form.getFieldValue('smsLanguage');
    if (smsLanguage !== value) {
      return Promise.reject(new Error('SMS and WhatsApp languages must be the same'));
    }
    return Promise.resolve();
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      background: "linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)",
      padding: "24px"
    }}>
      <Spin spinning={isLoading}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          {/* Header Section */}
          <Card
            style={{ 
              borderRadius: "16px", 
              marginBottom: "24px",
              overflow: "hidden",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
              border: "none"
            }}
            bodyStyle={{ padding: "0" }}
          >
            <div style={{ 
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              padding: "24px",
              color: "white"
            }}>
              <Row align="middle" gutter={[24, 0]}>
                <Col xs={24} md={6}>
                  <img
                    src={CommunicationDetailsImage}
                    style={{ 
                      maxHeight: 120, 
                      maxWidth: "100%",
                      borderRadius: "12px",
                      boxShadow: "0 8px 16px rgba(0, 0, 0, 0.2)"
                    }}
                    alt="communication"
                  />
                </Col>
                <Col xs={24} md={18}>
                  <Title level={2} style={{ color: "white", margin: "0 0 16px 0" }}>
                    Communication Settings
                  </Title>
                  <Paragraph style={{ color: "rgba(255, 255, 255, 0.9)", fontSize: "16px", margin: 0 }}>
                    Enhance Patient Engagement & Grow Your Practice with Seamless Communication
                  </Paragraph>
                  <div style={{ marginTop: "16px" }}>
                    <Row gutter={[16, 8]}>
                      <Col>
                        <Tag color="rgba(255, 255, 255, 0.3)" style={{ border: "none", color: "white", fontSize: "14px" }}>
                          Building Trust
                        </Tag>
                      </Col>
                      <Col>
                        <Tag color="rgba(255, 255, 255, 0.3)" style={{ border: "none", color: "white", fontSize: "14px" }}>
                          Better Outcomes
                        </Tag>
                      </Col>
                      <Col>
                        <Tag color="rgba(255, 255, 255, 0.3)" style={{ border: "none", color: "white", fontSize: "14px" }}>
                          Minimizing Errors
                        </Tag>
                      </Col>
                    </Row>
                  </div>
                </Col>
              </Row>
            </div>
          </Card>

          {/* TRAI Compliance Notice */}
          <Card
            style={{ 
              borderRadius: "16px", 
              marginBottom: "24px",
              borderLeft: "4px solid #faad14",
              background: "#fffbe6",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)"
            }}
            bodyStyle={{ padding: "20px" }}
          >
            <Row align="top" gutter={16}>
              <Col flex="none">
                <WarningOutlined style={{ color: "#faad14", fontSize: "24px" }} />
              </Col>
              <Col flex="auto">
                <Title level={4} style={{ margin: "0 0 8px 0", color: "#d48806" }}>
                  TRAI Compliance Notice
                </Title>
                <Paragraph style={{ margin: 0, fontSize: "14px", color: "#595959" }}>
                  SMS with custom texts have been disabled in accordance with certain TRAI guidelines. 
                  To ensure compliance with TRAI regulations, you can customize the text using only the options provided.
                </Paragraph>
                <div style={{ marginTop: "12px" }}>
                  <Text type="secondary" style={{ fontSize: "13px", fontStyle: "italic" }}>
                    For any questions regarding compliance requirements, please contact our support team.
                  </Text>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Main Form Card */}
          <Card
            title={
              <Space>
                <InfoCircleOutlined style={{ color: "#1890ff" }} />
                <span>Contact Information</span>
              </Space>
            }
            style={{ 
              borderRadius: "16px", 
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
              border: "none"
            }}
            bodyStyle={{ padding: "24px" }}
          >
            <Form form={form} layout="vertical" onFinish={handleSave}>
              {/* Contact Number */}
              <Form.Item
                label={
                  <Space>
                    <PhoneOutlined style={{ color: "#1890ff" }} />
                    <span>Contact Number</span>
                  </Space>
                }
                name="contactNumber"
                getValueFromEvent={(e) => sanitizeContactNumber(e?.target?.value)}
                rules={[
                  {
                    required: true,
                    message: "Please enter your contact number",
                  },
                  {
                    len: 10,
                    message: "Please enter a valid 10-digit mobile number",
                  },
                ]}
                extra={
                  <Text type="secondary" style={{ fontSize: "12px" }}>
                    Enter a valid 10-digit mobile number. It will be represented as [Contact number]
                  </Text>
                }
                style={{ marginBottom: 20 }}
              >
                <Input 
                  placeholder="XXXXXXXXXX"
                  maxLength={10}
                  inputMode="numeric"
                  size="large"
                  style={{ borderRadius: "8px" }}
                />
              </Form.Item>

              {/* Email Address */}
              <Form.Item
                label={
                  <Space>
                    <MailOutlined style={{ color: "#1890ff" }} />
                    <span>Email Address</span>
                  </Space>
                }
                name="email"
                rules={[
                  { type: "email", message: "Enter a valid email address" },
                  { required: true, message: "Please enter your email" },
                ]}
                extra={
                  <Text type="secondary" style={{ fontSize: "12px" }}>
                    All replies by Patients for emails will be sent to this address
                  </Text>
                }
                style={{ marginBottom: 20 }}
              >
                <Input 
                  placeholder="Email Address" 
                  size="large"
                  style={{ borderRadius: "8px" }}
                />
              </Form.Item>

              <Divider style={{ margin: "16px 0" }} />

              {/* Language Settings */}
              <Title level={4} style={{ margin: "0 0 16px 0" }}>
                <GlobalOutlined style={{ marginRight: "8px", color: "#1890ff" }} />
                Language Preferences
              </Title>

              {/* Two Select fields side by side */}
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    label="SMS Language"
                    name="smsLanguage"
                    initialValue="en"
                    extra={
                      <Text type="secondary" style={{ fontSize: "12px" }}>
                        SMS to Patients will be sent in this Language
                      </Text>
                    }
                    style={{ marginBottom: 0 }}
                  >
                    <Select 
                      size="large"
                      style={{ borderRadius: "8px" }}
                      onChange={() => {
                        // Trigger validation on WhatsApp field when SMS language changes
                        form.validateFields(['whatsappLanguage']);
                      }}
                    >
                      <Select.Option value="hi">
                        <Space>
                          <span>🇮🇳</span>
                          <span>Hindi</span>
                        </Space>
                      </Select.Option>
                      <Select.Option value="en">
                        <Space>
                          <span>🇺🇸</span>
                          <span>English</span>
                        </Space>
                      </Select.Option>
                      <Select.Option value="mr">
                        <Space>
                          <span>🇮🇳</span>
                          <span>Marathi</span>
                        </Space>
                      </Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    label="WhatsApp Language"
                    name="whatsappLanguage"
                    initialValue="en"
                    rules={[
                      {
                        required: true,
                        message: "Please select WhatsApp language",
                      },
                      { validator: validateLanguages }
                    ]}
                    extra={
                      <Text type="secondary" style={{ fontSize: "12px" }}>
                        WhatsApp to Patients will be sent in this Language
                      </Text>
                    }
                    style={{ marginBottom: 0 }}
                  >
                    <Select 
                      size="large"
                      style={{ borderRadius: "8px" }}
                    >
                      <Select.Option value="hi">
                        <Space>
                          <span>🇮🇳</span>
                          <span>Hindi</span>
                        </Space>
                      </Select.Option>
                      <Select.Option value="en">
                        <Space>
                          <span>🇺🇸</span>
                          <span>English</span>
                        </Space>
                      </Select.Option>
                      <Select.Option value="mr">
                        <Space>
                          <span>🇮🇳</span>
                          <span>Marathi</span>
                        </Space>
                      </Select.Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              <Divider style={{ margin: "24px 0 16px" }} />

              <Space
                style={{
                  width: "100%",
                  justifyContent: "space-between",
                }}
                align="center"
              >
                <Tooltip title="These settings will be used for all patient communications">
                  <Text type="secondary" style={{ fontSize: "13px" }}>
                    <InfoCircleOutlined /> For patient communication
                  </Text>
                </Tooltip>
                <Button 
                  type="primary" 
                  htmlType="submit" 
                  loading={isSaving} 
                  size="large"
                  icon={<SaveOutlined />}
                  style={{ 
                    borderRadius: "8px",
                    fontWeight: "600",
                    boxShadow: "0 4px 12px rgba(24, 144, 255, 0.3)"
                  }}
                >
                  Save Settings
                </Button>
              </Space>
            </Form>
          </Card>
        </div>
      </Spin>
    </div>
  );
};

export default CommunicationDetails;
