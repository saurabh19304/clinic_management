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
//         localStorage.setItem("campaignSettings", JSON.stringify(payload))
//         window.dispatchEvent(new Event("whatsapp_language_change"));
//       } else {
//         const response = await axios.post(
//           "/apiV1/branch-message-settings/",
//           payload
//         );
//         if (response.data && response.data.id) {
//           setSettingsId(response.data.id);
//           localStorage.setItem("campaignSettings", JSON.stringify(response.data))
//           window.dispatchEvent(new Event("whatsapp_language_change"));
//         }
//       }
//     } catch (error) {
//       console.error("Error saving settings:", error);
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
//                         <Select.Option value="bn">Bengali</Select.Option>
//                         <Select.Option value="kn">Kannada</Select.Option>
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
//                         <Select.Option value="bn">Bengali</Select.Option>
//                         <Select.Option value="kn">Kannada</Select.Option>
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
} from "antd";
import CommunicationDetailsImage from "../../assest/images/Campaign/communitcation-details.png";
import { WarningOutlined } from "@ant-design/icons";

const { Text } = Typography;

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
            contactNumber: data.contact,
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
        contact: values.contactNumber,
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

  return (
    <div style={{ maxHeight: "100vh", overflow: "hidden" }}>
      {/* Info Card at the top */}
      <Card
        styles={{
          body: { padding: "8px", background: "rgba(198, 236, 255, 1)" }
        }}
        style={{ overflow: "hidden", marginBottom: 8, width: "100%" }}
      >
        <Row align="middle" gutter={[8, 0]}>
          <Col xs={6} sm={5} md={4}>
            <img
              src={CommunicationDetailsImage}
              style={{ maxHeight: 90, maxWidth: "100%" }}
              alt="communication"
            />
          </Col>
          <Col xs={18} sm={19} md={20}>
            <div style={{ fontSize: 14 }}>
              <p style={{ fontWeight: 600, color: "#1890ff", margin: 0 }}>
                Enhance Patient Engagement & Grow Your Practice with Seamless Communication!
              </p>
              <Row gutter={[8, 0]}>
                <Col xs={24} sm={8}>• Building Trust</Col>
                <Col xs={24} sm={8}>• Better Outcomes</Col>
                <Col xs={24} sm={8}>• Minimizing Errors</Col>
              </Row>
            </div>
          </Col>
        </Row>
      </Card>

      <Spin spinning={isLoading}>
        {/* Centered container */}
        <div style={{ maxWidth: 820, margin: "0 auto", padding: "0 12px" }}>
          {/* Notice above card, aligned to the right within centered column */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
            <Card
              styles={{
                body: {
                  background: "rgba(255, 251, 229, 1)",
                  padding: 16,
                }
              }}
              style={{ width: "100%" }}
            >
              <Space direction="vertical" size={16} style={{ width: "100%" }}>
                <Space size={8} align="start">
                  <WarningOutlined style={{ color: "#ff4d4f", fontSize: 24, marginTop: 3 }} />
                  <div>
                    <Text strong style={{ fontSize: 16 }}>TRAI Compliance Notice</Text>
                  </div>
                </Space>
                <p style={{ margin: 0, fontSize: 14, lineHeight: "1.6" }}>
                  SMS with custom texts have been disabled in accordance with certain TRAI guidelines.
                  To ensure compliance with TRAI regulations, you can customize the text using only the options provided.
                </p>
                <div style={{ marginTop: 'auto' }}>
                  <p style={{ fontSize: 14, fontStyle: "italic" }}>
                    For any questions regarding compliance requirements, please contact our support team.
                  </p>
                </div>
              </Space>
            </Card>
          </div>

          {/* Centered form card */}
          <Card
            styles={{
              body: { padding: 0 }
            }}
            style={{ border: "1px solid rgba(218, 218, 218, 1)" }}
          >
            <Form form={form} layout="vertical" onFinish={handleSave}>
              <div style={{ padding: "12px 16px" }}>
                {/* Contact Number */}
                <Form.Item
                  label="Contact Number"
                  name="contactNumber"
                  rules={[
                    {
                      required: true,
                      message: "Please enter your contact number",
                    },
                    { max: 15, message: "Maximum 15 characters allowed" },
                  ]}
                  extra={<span style={{ fontSize: 12 }}>Maximum 15 characters & represented as [Contact number].</span>}
                  style={{ marginBottom: 12 }}
                >
                  <Input placeholder="+91-XXXXXXXXXX" />
                </Form.Item>

                {/* Email Address */}
                <Form.Item
                  label="Email Address"
                  name="email"
                  rules={[
                    { type: "email", message: "Enter a valid email address" },
                    { required: true, message: "Please enter your email" },
                  ]}
                  extra={<span style={{ fontSize: 12 }}>All replies by Patients for emails will be sent to this address</span>}
                  style={{ marginBottom: 12 }}
                >
                  <Input placeholder="Email Address" />
                </Form.Item>

                {/* Two Select fields side by side */}
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      label="SMS Language"
                      name="smsLanguage"
                      initialValue="en"
                      extra={<span style={{ fontSize: 12 }}>SMS to Patients will be sent in this Language</span>}
                      style={{ marginBottom: 12 }}
                    >
                      <Select>
                        <Select.Option value="hi">Hindi</Select.Option>
                        <Select.Option value="en">English</Select.Option>
                        <Select.Option value="mr">Marathi</Select.Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      label="WhatsApp Language"
                      name="whatsappLanguage"
                      initialValue="en"
                      extra={<span style={{ fontSize: 12 }}>WhatsApp to Patients will be sent in this Language</span>}
                      style={{ marginBottom: 12 }}
                    >
                      <Select>
                        <Select.Option value="hi">Hindi</Select.Option>
                        <Select.Option value="en">English</Select.Option>
                        <Select.Option value="mr">Marathi</Select.Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
              </div>

              <Space
                style={{
                  width: "100%",
                  padding: "8px 16px",
                  borderTop: "1px solid rgba(202, 202, 202, 1)",
                  justifyContent: "space-between",
                }}
                align="middle"
              >
                <Text type="success" italic style={{ fontSize: 12 }}>
                  For patient communication
                </Text>
                <Button type="primary" htmlType="submit" loading={isSaving} size="middle">
                  Save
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