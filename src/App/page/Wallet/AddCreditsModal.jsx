// import React, { useState } from "react";
// import { Modal, Button, Input, Space, Typography } from "antd";
// import usePayment from "../../../shared/hooks/usePayment";

// const { Text } = Typography;

// const AddCreditsModal = ({ visible, onClose }) => {
//   const [selectedAmount, setSelectedAmount] = useState(null);
//   const [customAmount, setCustomAmount] = useState("");
//   const presetAmounts = [500, 1000, 1500];

//   const { onPay, paymentLoading, statusLoading, paymentDetails, currentStep } =
//     usePayment(onClose);

//   const handlePresetClick = (amount) => {
//     setSelectedAmount(amount);

//     setCustomAmount(""); // clear any custom value when a preset is chosen
//   };

//   const handleCustomChange = (e) => {
//     setSelectedAmount(null); // clear preset selection when custom value is used
//     setCustomAmount(e.target.value);
//   };

//   const getAmount = () => {
//     if (selectedAmount !== null) return selectedAmount;
//     const parsed = parseFloat(customAmount);
//     return isNaN(parsed) ? 0 : parsed;
//   };

//   const isValidAmount = () => {
//     return getAmount() >= 500;
//   };

//   const handleProceed = (e) => {
//     e.preventDefault();
//     // if (isValidAmount()) {
//     onPay(getAmount());
//     // Reset state after closing
//     setSelectedAmount(null);
//     setCustomAmount("");
//     // }
//   };

//   return (
//     <Modal
//       visible={visible}
//       title="Add Credits"
//       onCancel={onClose}
//       footer={[
//         <Button key="cancel" onClick={onClose}>
//           Cancel
//         </Button>,
//         <Button
//           key="proceed"
//           type="primary"
//           onClick={handleProceed}
//           // disabled={!isValidAmount()}
//           loading={statusLoading || paymentLoading}
//         >
//           Proceed to add
//         </Button>,
//       ]}
//     >
//       <Space direction="vertical" style={{ width: "100%" }} size="middle">
//         <Text>Select a preset amount:</Text>
//         <Space>
//           {presetAmounts.map((amount) => (
//             <Button
//               key={amount}
//               type={selectedAmount === amount ? "primary" : "default"}
//               onClick={() => handlePresetClick(amount)}
//             >
//               + ₹{amount}
//             </Button>
//           ))}
//         </Space>
//         <Text>Or enter a custom amount (minimum 500):</Text>
//         <Input
//           placeholder="Enter amount"
//           value={customAmount}
//           onChange={handleCustomChange}
//           type="number"
//         />
//       </Space>
//     </Modal>
//   );
// };

// export default AddCreditsModal;



// import React, { useState, useEffect } from "react";
// import { Modal, Button, Input, Space, Typography, Divider, Alert, Spin, Form, Card, Row, Col, message, Tooltip } from "antd";
// import { EditOutlined, CheckOutlined, CloseOutlined, CopyOutlined } from "@ant-design/icons";
// import usePayment from "../../../shared/hooks/usePayment";
// import axios from "axios";

// const { Text, Title } = Typography;

// const AddCreditsModal = ({ visible, onClose }) => {
//   const [selectedAmount, setSelectedAmount] = useState(null);
//   const [customAmount, setCustomAmount] = useState("");
//   const [billingDetails, setBillingDetails] = useState(null);
//   const [bankDetails, setBankDetails] = useState(null);
//   const [loadingBillingDetails, setLoadingBillingDetails] = useState(false);
//   const [loadingBankDetails, setLoadingBankDetails] = useState(false);
//   const [bankDetailsError, setBankDetailsError] = useState(null);
//   const [editMode, setEditMode] = useState(false);
//   const [form] = Form.useForm();
//   const [bankForm] = Form.useForm();
//   const presetAmounts = [5000, 10000, 20000];

//   const { onPay, paymentLoading, statusLoading, paymentDetails, currentStep } =
//     usePayment(onClose);

//   useEffect(() => {
//     if (visible) {
//       fetchBillingDetails();
//       fetchBankDetails();
//     }
//   }, [visible]);

//   const fetchBillingDetails = async () => {
//     setLoadingBillingDetails(true);
//     try {
//       const { data } = await axios.get('https://apidemo.welldonehealth.in/apiV1/government/');
//       if (data && data.length > 0) {
//         setBillingDetails(data[0]);
//         form.setFieldsValue({
//           houseNo: data[0].address || "",
//           area: data[0].city || "",
//           landmark: "",
//           town: data[0].city || "",
//           pinCode: data[0].pincode || "",
//           state: data[0].district || ""
//         });
//       }
//     } catch (error) {
//       console.error("Error fetching billing details:", error);
//     } finally {
//       setLoadingBillingDetails(false);
//     }
//   };

//   const fetchBankDetails = async () => {
//     setLoadingBankDetails(true);
//     setBankDetailsError(null);
//     try {
//       const { data } = await axios.get('https://apidemo.welldonehealth.in/apiV1/bank-account/?branch=212');
//       if (data && data.length > 0) {
//         setBankDetails(data[0]);
//         setBankDetailsError(null);
//       } else {
//         setBankDetails(null);
//         setBankDetailsError("No bank details found. Please enter them manually to proceed.");
//       }
//     } catch (error) {
//       console.error("Error fetching bank details:", error);
//       setBankDetails(null);
//       setBankDetailsError("Failed to fetch bank details. Please enter them manually to proceed.");
//     } finally {
//       setLoadingBankDetails(false);
//     }
//   };

//   // MODIFIED: This function now only sets the preset amount.
//   const handlePresetClick = (amount) => {
//     setSelectedAmount(amount);
//     // setCustomAmount(""); // <-- REMOVED: No longer clears the custom amount
//   };

//   // MODIFIED: This function now only updates the custom amount and prevents negative values.
//   const handleCustomChange = (e) => {
//     const value = e.target.value;
//     // Allow empty string or a non-negative number to be entered
//     if (value === '' || parseFloat(value) >= 0) {
//       // setSelectedAmount(null); // <-- REMOVED: No longer clears the preset amount
//       setCustomAmount(value);
//     }
//   };

//   // MODIFIED: This function now returns the sum of the preset and custom amounts.
//   const getAmount = () => {
//     const preset = selectedAmount !== null ? selectedAmount : 0;
//     const custom = parseFloat(customAmount);
//     const customValue = isNaN(custom) ? 0 : custom;
//     return preset + customValue;
//   };

//   const calculateTax = () => {
//     const amount = getAmount();
//     return amount * 0.18;
//   };

//   const calculateNetAmount = () => {
//     const amount = getAmount();
//     const tax = calculateTax();
//     return amount + tax;
//   };

//   const isValidAmount = () => {
//     return getAmount() >= 500;
//   };

//   const handleEdit = () => {
//     setEditMode(true);
//   };

//   const handleSave = () => {
//     form.validateFields()
//       .then(values => {
//         setBillingDetails({
//           ...billingDetails,
//           address: values.houseNo,
//           city: values.area,
//           pincode: values.pinCode,
//           district: values.state
//         });
//         setEditMode(false);
//       })
//       .catch(errorInfo => {
//         console.log('Validation failed:', errorInfo);
//       });
//   };

//   const handleCancel = () => {
//     setEditMode(false);
//     if (billingDetails) {
//       form.setFieldsValue({
//         houseNo: billingDetails.address || "",
//         area: billingDetails.city || "",
//         landmark: "",
//         town: billingDetails.city || "",
//         pinCode: billingDetails.pincode || "",
//         state: billingDetails.district || ""
//       });
//     }
//   };

//   const copyToClipboard = (text, field) => {
//     navigator.clipboard.writeText(text).then(() => {
//       message.success(`${field} copied to clipboard!`);
//     }).catch(err => {
//       console.error('Failed to copy: ', err);
//       message.error('Failed to copy to clipboard');
//     });
//   };

//   const handleProceed = (e) => {
//     e.preventDefault();
//     if (!isValidAmount()) {
//       return;
//     }

//     const baseAmount = getAmount();
//     const netPayableAmount = calculateNetAmount();

//     if (baseAmount > 200000) {
//       if (bankDetailsError) {
//         bankForm.validateFields()
//           .then(values => {
//             console.log("Proceeding with manual bank details:", values);
//             onPay(netPayableAmount);
//             setSelectedAmount(null);
//             setCustomAmount("");
//             bankForm.resetFields();
//           })
//           .catch(errorInfo => {
//             console.log('Bank details validation failed:', errorInfo);
//           });
//       } else {
//         onPay(netPayableAmount);
//         setSelectedAmount(null);
//         setCustomAmount("");
//       }
//     } else {
//       onPay(netPayableAmount);
//       setSelectedAmount(null);
//       setCustomAmount("");
//     }
//   };

//   return (
//     <Modal
//       visible={visible}
//       title="Amount to be added in Wallet"
//       onCancel={onClose}
//       footer={null}
//       width={600}
//     >
//       <Space direction="vertical" style={{ width: "100%" }} size="middle">
//         {getAmount() > 200000 && (
//           <Alert
//             message="Payments exceeding INR 200000 should be made via bank transfer."
//             type="info"
//             showIcon
//             style={{ marginBottom: 16 }}
//           />
//         )}
        
//         <Text>Select a preset amount:</Text>
//         <Space>
//           {presetAmounts.map((amount) => (
//             <Button
//               key={amount}
//               type={selectedAmount === amount ? "primary" : "default"}
//               onClick={() => handlePresetClick(amount)}
//             >
//               +{amount}
//             </Button>
//           ))}
//         </Space>
        
//         {/* MODIFIED: Updated placeholder text for clarity */}
//         <Text>Or enter an additional custom amount:</Text>
//         <Input
//           placeholder="Enter additional amount"
//           value={customAmount}
//           onChange={handleCustomChange}
//           type="number"
//           prefix="₹"
//         />
        
//         <Divider />
        
//         <Space direction="vertical" style={{ width: "100%" }}>
//           <div style={{ display: "flex", justifyContent: "space-between" }}>
//             <Text>Tax (GST - 18%)</Text>
//             <Text>₹{calculateTax().toFixed(2)}</Text>
//           </div>
          
//           <div style={{ display: "flex", justifyContent: "space-between" }}>
//             <Text strong>Net Amount Payable (Including tax)</Text>
//             <Text strong>₹{calculateNetAmount().toFixed(2)}</Text>
//           </div>
//         </Space>
        
//         <Divider />
        
//         {getAmount() > 200000 && (
//           <Card 
//             title={<Title level={5} style={{ margin: 0 }}>Bank Details</Title>}
//             style={{ borderRadius: "8px", border: "1px solid #d9d9d9" }}
//           >
//             <Spin spinning={loadingBankDetails}>
//               {bankDetailsError ? (
//                 <Form
//                   form={bankForm}
//                   layout="vertical"
//                   style={{ width: "100%" }}
//                 >
//                   <Form.Item
//                     label="Bank Name"
//                     name="bank_name"
//                     rules={[{ required: true, message: 'Please input bank name!' }]}
//                   >
//                     <Input placeholder="e.g., Bank of India" />
//                   </Form.Item>
//                   <Form.Item
//                     label="Account Name"
//                     name="account_name"
//                     rules={[{ required: true, message: 'Please input account name!' }]}
//                   >
//                     <Input placeholder="e.g., Welldone Healthcare Private Limited" />
//                   </Form.Item>
//                   <Form.Item
//                     label="Account Number"
//                     name="account_number"
//                     rules={[{ required: true, message: 'Please input account number!' }]}
//                   >
//                     <Input placeholder="e.g., 082720110000288" />
//                   </Form.Item>
//                   <Form.Item
//                     label="IFSC/SWIFT Code"
//                     name="ifsc_code"
//                     rules={[{ required: true, message: 'Please input IFSC/SWIFT code!' }]}
//                   >
//                     <Input placeholder="e.g., BKID0000827" />
//                   </Form.Item>
//                   <Form.Item
//                     label="Branch Address"
//                     name="branch_address"
//                     rules={[{ required: true, message: 'Please input branch address!' }]}
//                   >
//                     <Input placeholder="e.g., Sakri, Dhule, Maharashtra - 424304" />
//                   </Form.Item>
//                 </Form>
//               ) : bankDetails ? (
//                 <Space direction="vertical" style={{ width: "100%" }}>
//                   <div style={{ display: "flex", alignItems: "center" }}>
//                     <Text strong style={{ width: "140px" }}>Bank Name:</Text>
//                     <Input value={bankDetails.bank_name} readOnly style={{ flex: 1 }} />
//                   </div>
//                   <div style={{ display: "flex", alignItems: "center" }}>
//                     <Text strong style={{ width: "140px" }}>Account Name:</Text>
//                     <Input 
//                       value={bankDetails.account_name} 
//                       readOnly 
//                       style={{ flex: 1 }} 
//                       suffix={
//                         <Tooltip title="Copy">
//                           <Button 
//                             type="text" 
//                             icon={<CopyOutlined />} 
//                             onClick={() => copyToClipboard(bankDetails.account_name, "Account Name")}
//                             style={{ color: "#1890ff" }}
//                           />
//                         </Tooltip>
//                       }
//                     />
//                   </div>
//                   <div style={{ display: "flex", alignItems: "center" }}>
//                     <Text strong style={{ width: "140px" }}>Account Number:</Text>
//                     <Input 
//                       value={bankDetails.account_number} 
//                       readOnly 
//                       style={{ flex: 1 }} 
//                       suffix={
//                         <Tooltip title="Copy">
//                           <Button 
//                             type="text" 
//                             icon={<CopyOutlined />} 
//                             onClick={() => copyToClipboard(bankDetails.account_number, "Account Number")}
//                             style={{ color: "#1890ff" }}
//                           />
//                         </Tooltip>
//                       }
//                     />
//                   </div>
//                   <div style={{ display: "flex", alignItems: "center" }}>
//                     <Text strong style={{ width: "140px" }}>IFSC/SWIFT Code:</Text>
//                     <Input 
//                       value={bankDetails.ifsc_code} 
//                       readOnly 
//                       style={{ flex: 1 }} 
//                       suffix={
//                         <Tooltip title="Copy">
//                           <Button 
//                             type="text" 
//                             icon={<CopyOutlined />} 
//                             onClick={() => copyToClipboard(bankDetails.ifsc_code, "IFSC/SWIFT Code")}
//                             style={{ color: "#1890ff" }}
//                           />
//                         </Tooltip>
//                       }
//                     />
//                   </div>
//                   <div style={{ display: "flex", alignItems: "center" }}>
//                     <Text strong style={{ width: "140px" }}>Branch Address:</Text>
//                     <Input value={bankDetails.branch_address} readOnly style={{ flex: 1 }} />
//                   </div>
//                 </Space>
//               ) : (
//                  <Text type="secondary">Loading bank details...</Text>
//               )}
//             </Spin>
//           </Card>
//         )}
        
//         <Card 
//           title={
//             <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//               <Title level={5} style={{ margin: 0 }}>Billing Details</Title>
//               {!editMode ? (
//                 <Button 
//                   type="text" 
//                   icon={<EditOutlined />} 
//                   onClick={handleEdit}
//                   style={{ color: "#1890ff" }}
//                 />
//               ) : (
//                 <Space>
//                   <Button 
//                     type="text" 
//                     icon={<CheckOutlined />} 
//                     onClick={handleSave}
//                     style={{ color: "#52c41a" }}
//                   />
//                   <Button 
//                     type="text" 
//                     icon={<CloseOutlined />} 
//                     onClick={handleCancel}
//                     style={{ color: "#f5222d" }}
//                   />
//                 </Space>
//               )}
//             </div>
//           }
//           style={{ borderRadius: "8px", border: "1px solid #d9d9d9" }}
//         >
//           <Spin spinning={loadingBillingDetails}>
//             {!editMode ? (
//               billingDetails ? (
//                 <Space direction="vertical" style={{ width: "100%" }}>
//                   <Text><strong>Address:</strong> {billingDetails.address}</Text>
//                   <Text><strong>City:</strong> {billingDetails.city}</Text>
//                   <Text><strong>District:</strong> {billingDetails.district}</Text>
//                   <Text><strong>Pincode:</strong> {billingDetails.pincode}</Text>
//                   <Text><strong>Phone:</strong> {billingDetails.phone}</Text>
//                   <Text><strong>Email:</strong> {billingDetails.email}</Text>
//                 </Space>
//               ) : (
//                 <Text type="secondary">No billing details available</Text>
//               )
//             ) : (
//               <Form
//                 form={form}
//                 layout="vertical"
//                 style={{ width: "100%" }}
//               >
//                 <Row gutter={[16, 0]}>
//                   <Col xs={24} sm={12}>
//                     <Form.Item
//                       label={<span>House No./Building/Apartment<span style={{ color: "red" }}> *</span></span>}
//                       name="houseNo"
//                       rules={[{ required: true, message: "This field is required" }]}
//                     >
//                       <Input placeholder="Enter house/building number" />
//                     </Form.Item>
//                   </Col>
//                   <Col xs={24} sm={12}>
//                     <Form.Item
//                       label={<span>Area/Colony/Street/Sector/Village<span style={{ color: "red" }}> *</span></span>}
//                       name="area"
//                       rules={[{ required: true, message: "This field is required" }]}
//                     >
//                       <Input placeholder="Enter area/colony/street" />
//                     </Form.Item>
//                   </Col>
//                 </Row>
//                 <Row gutter={[16, 0]}>
//                   <Col xs={24} sm={12}>
//                     <Form.Item
//                       label="Landmark"
//                       name="landmark"
//                     >
//                       <Input placeholder="Enter landmark (optional)" />
//                     </Form.Item>
//                   </Col>
//                   <Col xs={24} sm={12}>
//                     <Form.Item
//                       label={<span>Town/City<span style={{ color: "red" }}> *</span></span>}
//                       name="town"
//                       rules={[{ required: true, message: "This field is required" }]}
//                     >
//                       <Input placeholder="Enter town/city" />
//                     </Form.Item>
//                   </Col>
//                 </Row>
//                 <Row gutter={[16, 0]}>
//                   <Col xs={24} sm={12}>
//                     <Form.Item
//                       label={<span>Pin Code<span style={{ color: "red" }}> *</span></span>}
//                       name="pinCode"
//                       rules={[
//                         { required: true, message: "This field is required" },
//                         { pattern: /^[0-9]{6}$/, message: "Please enter a valid 6-digit pin code" }
//                       ]}
//                     >
//                       <Input placeholder="Enter 6-digit pin code" maxLength={6} />
//                     </Form.Item>
//                   </Col>
//                   <Col xs={24} sm={12}>
//                     <Form.Item
//                       label={<span>State/Province/Region<span style={{ color: "red" }}> *</span></span>}
//                       name="state"
//                       rules={[{ required: true, message: "This field is required" }]}
//                     >
//                       <Input placeholder="Enter state/province" />
//                     </Form.Item>
//                   </Col>
//                 </Row>
//               </Form>
//             )}
//           </Spin>
//         </Card>
        
//         <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
//           <Space>
//             <Button onClick={onClose}>
//               Cancel
//             </Button>
//             <Button
//               type="primary"
//               onClick={handleProceed}
//               disabled={!isValidAmount()}
//               loading={statusLoading || paymentLoading}
//             >
//               Proceed to Pay
//             </Button>
//           </Space>
//         </div>
//       </Space>
//     </Modal>
//   );
// };

// export default AddCreditsModal;



// import React, { useState, useEffect } from "react";
// import { Modal, Button, Input, Space, Typography, Divider, Alert, Spin, Form, Card, Row, Col, message, Tooltip, Select } from "antd";
// import { EditOutlined, CheckOutlined, CloseOutlined, CopyOutlined } from "@ant-design/icons";
// import usePayment from "../../../shared/hooks/usePayment";
// import axios from "axios";

// const { Text, Title } = Typography;

// const AddCreditsModal = ({ visible, onClose }) => {
//   const [selectedAmount, setSelectedAmount] = useState(null);
//   const [customAmount, setCustomAmount] = useState("");
//   const [billingDetails, setBillingDetails] = useState(null);
//   const [bankDetails, setBankDetails] = useState(null);
//   const [states, setStates] = useState([]);
//   const [allStates, setAllStates] = useState([]); // Store all states including inactive ones
//   const [loadingBillingDetails, setLoadingBillingDetails] = useState(false);
//   const [loadingBankDetails, setLoadingBankDetails] = useState(false);
//   const [bankDetailsError, setBankDetailsError] = useState(null);
//   const [editMode, setEditMode] = useState(false);
//   const [form] = Form.useForm();
//   const [bankForm] = Form.useForm();
//   const presetAmounts = [5000, 10000, 20000];

//   // Default bank details for watermark values
//   const defaultBankDetails = {
//     bank_name: "Bank of India",
//     account_name: "Welldone Healthcare Private Limited",
//     account_number: "0827270110000288",
//     ifsc_code: "BKID0000827",
//     branch_address: "Sakri, Dhule, Maharashtra - 424304"
//   };

//   const { onPay, paymentLoading, statusLoading } = usePayment(onClose);

//   useEffect(() => {
//     if (visible) {
//       fetchStates();
//     }
//   }, [visible]);

//   useEffect(() => {
//     if (visible && allStates.length > 0) {
//       fetchBillingDetails();
//       fetchBankDetails();
//     }
//   }, [visible, allStates.length]);

//   // Initialize bank form with default values when there's an error
//   useEffect(() => {
//     if (bankDetailsError) {
//       bankForm.setFieldsValue(defaultBankDetails);
//     }
//   }, [bankDetailsError, bankForm]);

//   const fetchBillingDetails = async () => {
//     setLoadingBillingDetails(true);
//     try {
//       const { data } = await axios.get('https://apidemo.welldonehealth.in/apiV1/government/');
//       if (data && data.length > 0) {
//         setBillingDetails(data[0]);
        
//         // Find state name by ID for display - use allStates to include inactive states
//         const stateId = data[0].state;
//         const stateObj = allStates.find(state => state.id === stateId);
//         const stateName = stateObj ? stateObj.name : "";
        
//         form.setFieldsValue({
//           houseNo: data[0].address || "",
//           area: data[0].city || "",
//           landmark: "",
//           town: data[0].city || "",
//           pinCode: data[0].pincode || "",
//           state: stateName, // Use state name instead of ID
//           district: data[0].district || ""
//         });
//       }
//     } catch (error) {
//       console.error("Error fetching billing details:", error);
//     } finally {
//       setLoadingBillingDetails(false);
//     }
//   };

//   const fetchBankDetails = async () => {
//     setLoadingBankDetails(true);
//     setBankDetailsError(null);
//     try {
//       const { data } = await axios.get('https://apidemo.welldonehealth.in/apiV1/bank-account/?branch=212');
//       if (data && data.length > 0) {
//         setBankDetails(data[0]);
//         setBankDetailsError(null);
//       } else {
//         setBankDetails(null);
//         setBankDetailsError("No bank details found. Please enter them manually to proceed.");
//       }
//     } catch (error) {
//       console.error("Error fetching bank details:", error);
//       setBankDetails(null);
//       setBankDetailsError("Failed to fetch bank details. Please enter them manually to proceed.");
//     } finally {
//       setLoadingBankDetails(false);
//     }
//   };

//   const fetchStates = async () => {
//     try {
//       const { data } = await axios.get("https://apidemo.welldonehealth.in/apiV1/state/");
//       setAllStates(data); // Store all states including inactive
//       setStates(data.filter(st => st.status)); // Store only active states for dropdown
//     } catch (err) {
//       console.error("Error fetching states", err);
//       setAllStates([]);
//       setStates([]);
//     }
//   };

//   const handlePresetClick = (amount) => {
//     setSelectedAmount(amount);
//   };

//   const handleCustomChange = (e) => {
//     const value = e.target.value;
//     if (value === '' || parseFloat(value) >= 0) {
//       setCustomAmount(value);
//     }
//   };

//   const getAmount = () => {
//     const preset = selectedAmount !== null ? selectedAmount : 0;
//     const custom = parseFloat(customAmount);
//     const customValue = isNaN(custom) ? 0 : custom;
//     return preset + customValue;
//   };

//   const calculateTax = () => getAmount() * 0.18;

//   const calculateNetAmount = () => getAmount() + calculateTax();

//   const isValidAmount = () => getAmount() >= 500;

//   const handleEdit = () => setEditMode(true);

//   const handleSave = () => {
//     form.validateFields()
//       .then(values => {
//         // Find state ID by name for storage - search in allStates
//         const stateObj = allStates.find(state => state.name === values.state);
//         const stateId = stateObj ? stateObj.id : values.state;
        
//         setBillingDetails({
//           ...billingDetails,
//           address: values.houseNo,
//           city: values.area,
//           pincode: values.pinCode,
//           state: stateId, // Store the ID for API compatibility
//           district: values.district
//         });
//         setEditMode(false);
//       })
//       .catch(errorInfo => {
//         console.log('Validation failed:', errorInfo);
//       });
//   };

//   const handleCancel = () => {
//     setEditMode(false);
//     if (billingDetails) {
//       // Find state name by ID for display - use allStates to include inactive states
//       const stateId = billingDetails.state;
//       const stateObj = allStates.find(state => state.id === stateId);
//       const stateName = stateObj ? stateObj.name : "";
      
//       form.setFieldsValue({
//         houseNo: billingDetails.address || "",
//         area: billingDetails.city || "",
//         landmark: "",
//         town: billingDetails.city || "",
//         pinCode: billingDetails.pincode || "",
//         state: stateName, // Use state name for display
//         district: billingDetails.district || ""
//       });
//     }
//   };

//   const copyToClipboard = (text, field) => {
//     navigator.clipboard.writeText(text)
//       .then(() => message.success(`${field} copied to clipboard!`))
//       .catch(() => message.error('Failed to copy to clipboard'));
//   };

//   const handleProceed = (e) => {
//     e.preventDefault();
//     if (!isValidAmount()) return;
//     const baseAmount = getAmount();
//     const netPayableAmount = calculateNetAmount();
//     // Changed from > 200000 to >= 200000
//     if (baseAmount >= 200000) {
//       if (bankDetailsError) {
//         bankForm.validateFields()
//           .then(() => {
//             onPay(netPayableAmount);
//             setSelectedAmount(null);
//             setCustomAmount("");
//             bankForm.resetFields();
//           })
//           .catch(console.log);
//       } else {
//         onPay(netPayableAmount);
//         setSelectedAmount(null);
//         setCustomAmount("");
//       }
//     } else {
//       onPay(netPayableAmount);
//       setSelectedAmount(null);
//       setCustomAmount("");
//     }
//   };

//   // Display State name by id or name in preview - use allStates to include inactive states
//   const getDisplayStateName = (stateValue) => {
//     if (!stateValue) return "";
//     if (typeof stateValue === "string" && isNaN(Number(stateValue))) {
//       // Already a name
//       return stateValue;
//     }
//     // Try find by id in allStates (including inactive)
//     const found = allStates.find(st => st.id === Number(stateValue));
//     return found ? found.name : String(stateValue);
//   };

//   return (
//     <Modal visible={visible} title="Amount to be added in Wallet" onCancel={onClose} footer={null} width={600}>
//       <Space direction="vertical" style={{ width: "100%" }} size="middle">
//         {getAmount() >= 200000 && <Alert message="Payments equal to or exceeding INR 200000 should be made via bank transfer." type="info" showIcon style={{ marginBottom: 16 }} />}

//         <Text>Select a preset amount:</Text>
//         <Space>
//           {presetAmounts.map(amount => (
//             <Button key={amount} type={selectedAmount === amount ? "primary" : "default"} onClick={() => handlePresetClick(amount)}>
//               +{amount}
//             </Button>
//           ))}
//         </Space>

//         <Text>Or enter an additional custom amount minimum ₹500:</Text>
//         <Input placeholder="Enter additional amount" value={customAmount} onChange={handleCustomChange} type="number" prefix="₹" />

//         <Divider />

//         <Space direction="vertical" style={{ width: "100%" }}>
//           <div style={{ display: "flex", justifyContent: "space-between" }}>
//             <Text>Tax (GST - 18%)</Text>
//             <Text>₹{calculateTax().toFixed(2)}</Text>
//           </div>
//           <div style={{ display: "flex", justifyContent: "space-between" }}>
//             <Text strong>Net Amount Payable (Including tax)</Text>
//             <Text strong>₹{calculateNetAmount().toFixed(2)}</Text>
//           </div>
//         </Space>

//         <Divider />

//         {/* Changed from > 200000 to >= 200000 */}
//         {getAmount() >= 200000 && (
//           <Card title={<Title level={5} style={{ margin: 0 }}>Bank Details</Title>} style={{ borderRadius: 8, border: "1px solid #d9d9d9" }}>
//             <Spin spinning={loadingBankDetails}>
//               {bankDetailsError ? (
//                 <Form form={bankForm} layout="vertical" style={{ width: "100%" }} initialValues={defaultBankDetails}>
//                   <Form.Item label="Bank Name" name="bank_name" rules={[{ required: true, message: "Please input bank name!" }]}>
//                     <Input 
//                       placeholder="e.g., Bank of India"
//                       suffix={
//                         <Tooltip title="Copy">
//                           <Button type="text" icon={<CopyOutlined />} onClick={() => copyToClipboard(defaultBankDetails.bank_name, "Bank Name")} style={{ color: "#1890ff" }} />
//                         </Tooltip>
//                       }
//                     />
//                   </Form.Item>
//                   <Form.Item label="Account Name" name="account_name" rules={[{ required: true, message: "Please input account name!" }]}>
//                     <Input 
//                       placeholder="e.g., Welldone Healthcare Private Limited"
//                       suffix={
//                         <Tooltip title="Copy">
//                           <Button type="text" icon={<CopyOutlined />} onClick={() => copyToClipboard(defaultBankDetails.account_name, "Account Name")} style={{ color: "#1890ff" }} />
//                         </Tooltip>
//                       }
//                     />
//                   </Form.Item>
//                   <Form.Item label="Account Number" name="account_number" rules={[{ required: true, message: "Please input account number!" }]}>
//                     <Input 
//                       placeholder="e.g., 082720110000288"
//                       suffix={
//                         <Tooltip title="Copy">
//                           <Button type="text" icon={<CopyOutlined />} onClick={() => copyToClipboard(defaultBankDetails.account_number, "Account Number")} style={{ color: "#1890ff" }} />
//                         </Tooltip>
//                       }
//                     />
//                   </Form.Item>
//                   <Form.Item label="IFSC/SWIFT Code" name="ifsc_code" rules={[{ required: true, message: "Please input IFSC/SWIFT code!" }]}>
//                     <Input 
//                       placeholder="e.g., BKID0000827"
//                       suffix={
//                         <Tooltip title="Copy">
//                           <Button type="text" icon={<CopyOutlined />} onClick={() => copyToClipboard(defaultBankDetails.ifsc_code, "IFSC/SWIFT Code")} style={{ color: "#1890ff" }} />
//                         </Tooltip>
//                       }
//                     />
//                   </Form.Item>
//                   <Form.Item label="Branch Address" name="branch_address" rules={[{ required: true, message: "Please input branch address!" }]}>
//                     <Input 
//                       placeholder="e.g., Sakri, Dhule, Maharashtra - 424304"
//                       suffix={
//                         <Tooltip title="Copy">
//                           <Button type="text" icon={<CopyOutlined />} onClick={() => copyToClipboard(defaultBankDetails.branch_address, "Branch Address")} style={{ color: "#1890ff" }} />
//                         </Tooltip>
//                       }
//                     />
//                   </Form.Item>
//                 </Form>
//               ) : bankDetails ? (
//                 <Space direction="vertical" style={{ width: "100%" }}>
//                   <div style={{ display: "flex", alignItems: "center" }}>
//                     <Text strong style={{ width: 140 }}>Bank Name:</Text>
//                     <Input value={bankDetails.bank_name} readOnly style={{ flex: 1 }} />
//                   </div>
//                   <div style={{ display: "flex", alignItems: "center" }}>
//                     <Text strong style={{ width: 140 }}>Account Name:</Text>
//                     <Input
//                       value={bankDetails.account_name}
//                       readOnly
//                       style={{ flex: 1 }}
//                       suffix={
//                         <Tooltip title="Copy">
//                           <Button type="text" icon={<CopyOutlined />} onClick={() => copyToClipboard(bankDetails.account_name, "Account Name")} style={{ color: "#1890ff" }} />
//                         </Tooltip>
//                       }
//                     />
//                   </div>
//                   <div style={{ display: "flex", alignItems: "center" }}>
//                     <Text strong style={{ width: 140 }}>Account Number:</Text>
//                     <Input
//                       value={bankDetails.account_number}
//                       readOnly
//                       style={{ flex: 1 }}
//                       suffix={
//                         <Tooltip title="Copy">
//                           <Button type="text" icon={<CopyOutlined />} onClick={() => copyToClipboard(bankDetails.account_number, "Account Number")} style={{ color: "#1890ff" }} />
//                         </Tooltip>
//                       }
//                     />
//                   </div>
//                   <div style={{ display: "flex", alignItems: "center" }}>
//                     <Text strong style={{ width: 140 }}>IFSC/SWIFT Code:</Text>
//                     <Input
//                       value={bankDetails.ifsc_code}
//                       readOnly
//                       style={{ flex: 1 }}
//                       suffix={
//                         <Tooltip title="Copy">
//                           <Button type="text" icon={<CopyOutlined />} onClick={() => copyToClipboard(bankDetails.ifsc_code, "IFSC/SWIFT Code")} style={{ color: "#1890ff" }} />
//                         </Tooltip>
//                       }
//                     />
//                   </div>
//                   <div style={{ display: "flex", alignItems: "center" }}>
//                     <Text strong style={{ width: 140 }}>Branch Address:</Text>
//                     <Input value={bankDetails.branch_address} readOnly style={{ flex: 1 }} />
//                   </div>
//                 </Space>
//               ) : (
//                 <Text type="secondary">Loading bank details...</Text>
//               )}
//             </Spin>
//           </Card>
//         )}

//         <Card
//           title={
//             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
//               <Title level={5} style={{ margin: 0 }}>Billing Details</Title>
//               {!editMode ? (
//                 <Button type="text" icon={<EditOutlined />} onClick={handleEdit} style={{ color: "#1890ff" }} />
//               ) : (
//                 <Space>
//                   <Button type="text" icon={<CheckOutlined />} onClick={handleSave} style={{ color: "#52c41a" }} />
//                   <Button type="text" icon={<CloseOutlined />} onClick={handleCancel} style={{ color: "#f5222d" }} />
//                 </Space>
//               )}
//             </div>
//           }
//           style={{ borderRadius: 8, border: "1px solid #d9d9d9" }}
//         >
//           <Spin spinning={loadingBillingDetails}>
//             {!editMode ? (
//               billingDetails ? (
//                 <Space direction="vertical" style={{ width: "100%" }}>
//                   <Text><strong>Address:</strong> {billingDetails.address}</Text>
//                   <Text><strong>City:</strong> {billingDetails.city}</Text>
//                   <Text><strong>District Name:</strong> {billingDetails.district}</Text>
//                   <Text><strong>Pincode:</strong> {billingDetails.pincode}</Text>
//                   <Text><strong>State:</strong> {getDisplayStateName(billingDetails.state)}</Text>
//                   <Text><strong>Phone:</strong> {billingDetails.phone}</Text>
//                   <Text><strong>Email:</strong> {billingDetails.email}</Text>
//                 </Space>
//               ) : (
//                 <Text type="secondary">No billing details available</Text>
//               )
//             ) : (
//               <Form form={form} layout="vertical" style={{ width: "100%" }}>
//                 <Row gutter={[16, 0]}>
//                   <Col xs={24} sm={12}>
//                     <Form.Item
//                       label={<span>House No./Building/Apartment<span style={{ color: "red" }}> *</span></span>}
//                       name="houseNo"
//                       rules={[{ required: true, message: "This field is required" }]}
//                     >
//                       <Input placeholder="Enter house/building number" />
//                     </Form.Item>
//                   </Col>
//                   <Col xs={24} sm={12}>
//                     <Form.Item
//                       label={<span>Area/Colony/Street/Sector/Village<span style={{ color: "red" }}> *</span></span>}
//                       name="area"
//                       rules={[{ required: true, message: "This field is required" }]}
//                     >
//                       <Input placeholder="Enter area/colony/street" />
//                     </Form.Item>
//                   </Col>
//                 </Row>
//                 <Row gutter={[16, 0]}>
//                   <Col xs={24} sm={12}>
//                     <Form.Item label="Landmark" name="landmark">
//                       <Input placeholder="Enter landmark (optional)" />
//                     </Form.Item>
//                   </Col>
//                   <Col xs={24} sm={12}>
//                     <Form.Item
//                       label={<span>Town/City<span style={{ color: "red" }}> *</span></span>}
//                       name="town"
//                       rules={[{ required: true, message: "This field is required" }]}
//                     >
//                       <Input placeholder="Enter town/city" />
//                     </Form.Item>
//                   </Col>
//                 </Row>
//                 <Row gutter={[16, 0]}>
//                   <Col xs={24} sm={8}>
//                     <Form.Item
//                       label={<span>Pin Code<span style={{ color: "red" }}> *</span></span>}
//                       name="pinCode"
//                       rules={[
//                         { required: true, message: "This field is required" },
//                         { pattern: /^[0-9]{6}$/, message: "Please enter a valid 6-digit pin code" }
//                       ]}
//                     >
//                       <Input placeholder="Enter 6-digit pin code" maxLength={6} />
//                     </Form.Item>
//                   </Col>
//                   <Col xs={24} sm={8}>
//                     <Form.Item
//                       label={<span>District Name<span style={{ color: "red" }}> *</span></span>}
//                       name="district"
//                       rules={[{ required: true, message: "This field is required" }]}
//                     >
//                       <Input placeholder="Enter district name" />
//                     </Form.Item>
//                   </Col>
//                   <Col xs={24} sm={8}>
//                     <Form.Item
//                       label={<span>State/Province/Region<span style={{ color: "red" }}> *</span></span>}
//                       name="state"
//                       rules={[{ required: true, message: "This field is required" }]}
//                     >
//                       <Select
//                         showSearch
//                         placeholder="Select state"
//                         optionFilterProp="children"
//                         filterOption={(input, option) =>
//                           option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
//                         }
//                       >
//                         {states.map(state => (
//                           <Select.Option key={state.id} value={state.name}>
//                             {state.name}
//                           </Select.Option>
//                         ))}
//                       </Select>
//                     </Form.Item>
//                   </Col>
//                 </Row>
//               </Form>
//             )}
//           </Spin>
//         </Card>

//         <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
//           <Space>
//             <Button onClick={onClose}>Cancel</Button>
//             <Button type="primary" onClick={handleProceed} disabled={!isValidAmount()} loading={statusLoading || paymentLoading}>
//               Proceed to Pay
//             </Button>
//           </Space>
//         </div>
//       </Space>
//     </Modal>
//   );
// };

// export default AddCreditsModal;


import React, { useState, useEffect } from "react";
import { Modal, Button, Input, Space, Typography, Divider, Alert, Spin, Form, Card, Row, Col, message, Tooltip, Select } from "antd";
import { EditOutlined, CloseOutlined, CopyOutlined } from "@ant-design/icons";
import usePayment from "../../../shared/hooks/usePayment";
import axios from "axios";

const { Text, Title } = Typography;

const ADDRESS_VALIDATION = {
  houseNo: /^(?=.*[A-Za-z0-9])[A-Za-z0-9][A-Za-z0-9\s,./#-]{1,79}$/,
  area: /^(?=.*[A-Za-z])[A-Za-z0-9][A-Za-z0-9\s,./#-]{2,99}$/,
  town: /^(?=.*[A-Za-z])[A-Za-z][A-Za-z\s.-]{1,59}$/,
  pincode: /^[1-9][0-9]{5}$/,
};

const getStoredValue = (key) => {
  const value = localStorage.getItem(key);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    return value;
  }
};

const AddCreditsModal = ({ visible, onClose }) => {
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [customAmount, setCustomAmount] = useState("");
  const [billingDetails, setBillingDetails] = useState(null);
  const [bankDetails, setBankDetails] = useState(null);
  const [states, setStates] = useState([]);
  const [allStates, setAllStates] = useState([]); // Store all states including inactive ones
  const [loadingBillingDetails, setLoadingBillingDetails] = useState(false);
  const [loadingBankDetails, setLoadingBankDetails] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form] = Form.useForm();
  const presetAmounts = [5000, 10000, 20000];
  const selectedBranchId = getStoredValue("selectedBranch");

  // Default bank details for watermark values
  const defaultBankDetails = {
    bank_name: "Bank of India",
    account_name: "Welldone Healthcare Private Limited",
    account_number: "0827270110000288",
    ifsc_code: "BKID0000827",
    branch_address: "Sakri, Dhule, Maharashtra - 424304"
  };

  const { onPay, paymentLoading, statusLoading } = usePayment(onClose);

  useEffect(() => {
    if (visible) {
      fetchStates();
    }
  }, [visible]);

  useEffect(() => {
    if (visible && allStates.length > 0) {
      fetchBillingDetails();
      fetchBankDetails();
    }
  }, [visible, allStates.length]);

  const fetchBillingDetails = async () => {
    setLoadingBillingDetails(true);
    try {
      const { data } = await axios.get("/apiV1/government/", {
        params: selectedBranchId ? { branch: selectedBranchId } : undefined,
      });
      if (data && data.length > 0) {
        setBillingDetails(data[0]);
        
        // Find state name by ID for display - use allStates to include inactive states
        const stateId = data[0].state;
        const stateObj = allStates.find(state => state.id === stateId);
        const stateName = stateObj ? stateObj.name : "";
        
        form.setFieldsValue({
          houseNo: data[0].address || "",
          area: data[0].city || "",
          landmark: "",
          town: data[0].city || "",
          pinCode: data[0].pincode || "",
          state: stateName, // Use state name instead of ID
          district: data[0].district || ""
        });
      }
    } catch (error) {
      console.error("Error fetching billing details:", error);
    } finally {
      setLoadingBillingDetails(false);
    }
  };

  const fetchBankDetails = async () => {
    setLoadingBankDetails(true);
    try {
      const { data } = await axios.get("/apiV1/bank-account/", {
        params: selectedBranchId ? { branch: selectedBranchId } : undefined,
      });
      if (data && data.length > 0) {
        setBankDetails(data[0]);
      } else {
        // Use default bank details if no data is found
        setBankDetails(defaultBankDetails);
      }
    } catch (error) {
      console.error("Error fetching bank details:", error);
      // Use default bank details if there's an error
      setBankDetails(defaultBankDetails);
    } finally {
      setLoadingBankDetails(false);
    }
  };

  const fetchStates = async () => {
    try {
      const { data } = await axios.get("/apiV1/state/");
      setAllStates(data); // Store all states including inactive
      setStates(data.filter(st => st.status)); // Store only active states for dropdown
    } catch (err) {
      console.error("Error fetching states", err);
      setAllStates([]);
      setStates([]);
    }
  };

  const handlePresetClick = (amount) => {
    setSelectedAmount(amount);
  };

  const handleCustomChange = (e) => {
    const value = e.target.value;
    if (value === '' || parseFloat(value) >= 0) {
      setCustomAmount(value);
    }
  };

  const getAmount = () => {
    // Calculate the total amount based on selected preset and custom amount
    const preset = selectedAmount || 0;
    const custom = parseFloat(customAmount) || 0;
    return preset + custom;
  };

  const calculateTax = () => getAmount() * 0.18;

  const calculateNetAmount = () => getAmount() + calculateTax();

  const isValidAmount = () => getAmount() >= 500;

  const handleEdit = () => setEditMode(true);

  const persistBillingDetails = (values) => {
    const stateObj = allStates.find((state) => state.name === values.state);
    const stateId = stateObj ? stateObj.id : values.state;

    setBillingDetails({
      ...billingDetails,
      address: values.houseNo.trim(),
      city: values.area.trim(),
      pincode: values.pinCode.trim(),
      state: stateId,
      district: values.district?.trim(),
    });
    setEditMode(false);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      persistBillingDetails(values);
    } catch (errorInfo) {
      console.log('Validation failed:', errorInfo);
    }
  };

  const handleCancel = () => {
    setEditMode(false);
    if (billingDetails) {
      // Find state name by ID for display - use allStates to include inactive states
      const stateId = billingDetails.state;
      const stateObj = allStates.find(state => state.id === stateId);
      const stateName = stateObj ? stateObj.name : "";
      
      form.setFieldsValue({
        houseNo: billingDetails.address || "",
        area: billingDetails.city || "",
        landmark: "",
        town: billingDetails.city || "",
        pinCode: billingDetails.pincode || "",
        state: stateName, // Use state name for display
        district: billingDetails.district || ""
      });
    }
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text)
      .then(() => message.success(`${field} copied to clipboard!`))
      .catch(() => message.error('Failed to copy to clipboard'));
  };

  const handleProceed = async (e) => {
    e.preventDefault();
    if (!isValidAmount()) return;

    if (editMode) {
      try {
        const values = await form.validateFields();
        persistBillingDetails(values);
      } catch (errorInfo) {
        console.log('Validation failed:', errorInfo);
        return;
      }
    }

    const baseAmount = getAmount();
    const netPayableAmount = calculateNetAmount();
    // Changed from > 200000 to >= 200000
    if (baseAmount >= 200000) {
      onPay(netPayableAmount);
      setSelectedAmount(null);
      setCustomAmount("");
    } else {
      onPay(netPayableAmount);
      setSelectedAmount(null);
      setCustomAmount("");
    }
  };

  // Display State name by id or name in preview - use allStates to include inactive states
  const getDisplayStateName = (stateValue) => {
    if (!stateValue) return "";
    if (typeof stateValue === "string" && isNaN(Number(stateValue))) {
      // Already a name
      return stateValue;
    }
    // Try find by id in allStates (including inactive)
    const found = allStates.find(st => st.id === Number(stateValue));
    return found ? found.name : String(stateValue);
  };

  return (
    <Modal visible={visible} title="Amount to be added in Wallet" onCancel={onClose} footer={null} width={600}>
      <Space direction="vertical" style={{ width: "100%" }} size="middle">
        {getAmount() >= 200000 && <Alert message="Payments equal to or exceeding INR 200000 should be made via bank transfer." type="info" showIcon style={{ marginBottom: 16 }} />}

        <Text>Select a preset amount:</Text>
        <Space>
          {presetAmounts.map(amount => (
            <Button key={amount} type={selectedAmount === amount ? "primary" : "default"} onClick={() => handlePresetClick(amount)}>
              Add {amount}
            </Button>
          ))}
        </Space>

        <Text>Or enter a custom amount (minimum ₹500):</Text>
        <Input 
          placeholder="Enter custom amount" 
          value={customAmount} 
          onChange={handleCustomChange} 
          type="number" 
          prefix="₹" 
        />

        {/* Display the total amount when both preset and custom are selected */}
        {selectedAmount && customAmount && (
          <div style={{ marginTop: 16, padding: 12, backgroundColor: "#f5f5f5", borderRadius: 4 }}>
            <Text strong>Total Amount: ₹{getAmount()}</Text>
          </div>
        )}

        <Divider />

        <Space direction="vertical" style={{ width: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Text>Tax (GST - 18%)</Text>
            <Text>₹{calculateTax().toFixed(2)}</Text>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <Text strong>Net Amount Payable (Including tax)</Text>
            <Text strong>₹{calculateNetAmount().toFixed(2)}</Text>
          </div>
        </Space>

        <Divider />

        {/* Changed from > 200000 to >= 200000 */}
        {getAmount() >= 200000 && (
          <Card title={<Title level={5} style={{ margin: 0 }}>Bank Details</Title>} style={{ borderRadius: 8, border: "1px solid #d9d9d9" }}>
            <Spin spinning={loadingBankDetails}>
              <Space direction="vertical" style={{ width: "100%" }}>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <Text strong style={{ width: 140 }}>Bank Name:</Text>
                  <Input
                    value={bankDetails?.bank_name || defaultBankDetails.bank_name}
                    readOnly
                    style={{ flex: 1 }}
                    suffix={
                      <Tooltip title="Copy">
                        <Button type="text" icon={<CopyOutlined />} onClick={() => copyToClipboard(bankDetails?.bank_name || defaultBankDetails.bank_name, "Bank Name")} style={{ color: "#1890ff" }} />
                      </Tooltip>
                    }
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <Text strong style={{ width: 140 }}>Account Name:</Text>
                  <Input
                    value={bankDetails?.account_name || defaultBankDetails.account_name}
                    readOnly
                    style={{ flex: 1 }}
                    suffix={
                      <Tooltip title="Copy">
                        <Button type="text" icon={<CopyOutlined />} onClick={() => copyToClipboard(bankDetails?.account_name || defaultBankDetails.account_name, "Account Name")} style={{ color: "#1890ff" }} />
                      </Tooltip>
                    }
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <Text strong style={{ width: 140 }}>Account Number:</Text>
                  <Input
                    value={bankDetails?.account_number || defaultBankDetails.account_number}
                    readOnly
                    style={{ flex: 1 }}
                    suffix={
                      <Tooltip title="Copy">
                        <Button type="text" icon={<CopyOutlined />} onClick={() => copyToClipboard(bankDetails?.account_number || defaultBankDetails.account_number, "Account Number")} style={{ color: "#1890ff" }} />
                      </Tooltip>
                    }
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <Text strong style={{ width: 140 }}>IFSC/SWIFT Code:</Text>
                  <Input
                    value={bankDetails?.ifsc_code || defaultBankDetails.ifsc_code}
                    readOnly
                    style={{ flex: 1 }}
                    suffix={
                      <Tooltip title="Copy">
                        <Button type="text" icon={<CopyOutlined />} onClick={() => copyToClipboard(bankDetails?.ifsc_code || defaultBankDetails.ifsc_code, "IFSC/SWIFT Code")} style={{ color: "#1890ff" }} />
                      </Tooltip>
                    }
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <Text strong style={{ width: 140 }}>Branch Address:</Text>
                  <Input
                    value={bankDetails?.branch_address || defaultBankDetails.branch_address}
                    readOnly
                    style={{ flex: 1 }}
                    suffix={
                      <Tooltip title="Copy">
                        <Button type="text" icon={<CopyOutlined />} onClick={() => copyToClipboard(bankDetails?.branch_address || defaultBankDetails.branch_address, "Branch Address")} style={{ color: "#1890ff" }} />
                      </Tooltip>
                    }
                  />
                </div>
              </Space>
            </Spin>
          </Card>
        )}

        <Card
          title={
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Title level={5} style={{ margin: 0 }}>Billing Details</Title>
              {!editMode ? (
                <Button type="text" icon={<EditOutlined />} onClick={handleEdit} style={{ color: "#1890ff" }} />
              ) : (
                <Button type="text" icon={<CloseOutlined />} onClick={handleCancel} style={{ color: "#f5222d" }} />
              )}
            </div>
          }
          style={{ borderRadius: 8, border: "1px solid #d9d9d9" }}
        >
          <Spin spinning={loadingBillingDetails}>
            {!editMode ? (
              billingDetails ? (
                <Space direction="vertical" style={{ width: "100%" }}>
                  <Text><strong>Address:</strong> {billingDetails.address}</Text>
                  <Text><strong>City:</strong> {billingDetails.city}</Text>
                  <Text><strong>District Name:</strong> {billingDetails.district}</Text>
                  <Text><strong>Pincode:</strong> {billingDetails.pincode}</Text>
                  <Text><strong>State:</strong> {getDisplayStateName(billingDetails.state)}</Text>
                  <Text><strong>Phone:</strong> {billingDetails.phone}</Text>
                  <Text><strong>Email:</strong> {billingDetails.email}</Text>
                </Space>
              ) : (
                <Text type="secondary">No billing details available</Text>
              )
            ) : (
              <Form form={form} layout="vertical" style={{ width: "100%" }}>
                <Row gutter={[16, 0]}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label={<span>House No./Building/Apartment<span style={{ color: "red" }}> *</span></span>}
                      name="houseNo"
                      rules={[
                        { required: true, message: "Please enter House No. / Building / Apartment" },
                        { whitespace: true, message: "House No. / Building / Apartment cannot be empty" },
                        { max: 80, message: "House No. / Building / Apartment cannot exceed 80 characters" },
                        {
                          transform: (value) => value?.trim(),
                          pattern: ADDRESS_VALIDATION.houseNo,
                          message: "Enter a valid house/building/apartment value using 2-80 characters.",
                        },
                      ]}
                    >
                      <Input placeholder="Enter house/building number" maxLength={80} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label={<span>Area/Colony/Street/Sector/Village<span style={{ color: "red" }}> *</span></span>}
                      name="area"
                      rules={[
                        { required: true, message: "Please enter Area / Colony / Street / Sector / Village" },
                        { whitespace: true, message: "Area / Colony / Street / Sector / Village cannot be empty" },
                        { max: 100, message: "Area / Colony / Street / Sector / Village cannot exceed 100 characters" },
                        {
                          transform: (value) => value?.trim(),
                          pattern: ADDRESS_VALIDATION.area,
                          message: "Enter a valid area using 3-100 characters with letters, numbers, spaces, or , . / # -",
                        },
                      ]}
                    >
                      <Input placeholder="Enter area/colony/street" maxLength={100} />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={[16, 0]}>
                  <Col xs={24} sm={12}>
                    <Form.Item label="Landmark" name="landmark">
                      <Input placeholder="Enter landmark (optional)" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label={<span>Town/City<span style={{ color: "red" }}> *</span></span>}
                      name="town"
                      rules={[
                        { required: true, message: "Please enter Town / City" },
                        { whitespace: true, message: "Town / City cannot be empty" },
                        {
                          transform: (value) => value?.trim(),
                          pattern: ADDRESS_VALIDATION.town,
                          message: "Enter a valid town/city name using 2-60 letters, spaces, dots, or hyphens.",
                        },
                      ]}
                    >
                      <Input placeholder="Enter town/city" maxLength={60} />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={[16, 0]}>
                  <Col xs={24} sm={8}>
                    <Form.Item
                      label={<span>Pin Code<span style={{ color: "red" }}> *</span></span>}
                      name="pinCode"
                      getValueFromEvent={(e) =>
                        e?.target?.value?.replace(/\D/g, "").slice(0, 6) ?? ""
                      }
                      rules={[
                        { required: true, message: "Please enter Pin Code" },
                        {
                          transform: (value) => value?.trim(),
                          pattern: ADDRESS_VALIDATION.pincode,
                          message: "Pin Code must be exactly 6 digits and cannot start with 0.",
                        }
                      ]}
                    >
                      <Input placeholder="Enter 6-digit pin code" maxLength={6} inputMode="numeric" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={8}>
                    <Form.Item
                      label={<span>District Name<span style={{ color: "red" }}> *</span></span>}
                      name="district"
                      rules={[
                        { required: true, message: "Please enter District Name" },
                        { whitespace: true, message: "District Name cannot be empty" },
                        {
                          transform: (value) => value?.trim(),
                          pattern: /^(?=.*[A-Za-z])[A-Za-z][A-Za-z\s.-]{1,59}$/,
                          message: "Enter a valid district name using 2-60 letters, spaces, dots, or hyphens.",
                        },
                      ]}
                    >
                      <Input placeholder="Enter district name" maxLength={60} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={8}>
                    <Form.Item
                      label={<span>State/Province/Region<span style={{ color: "red" }}> *</span></span>}
                      name="state"
                      rules={[{ required: true, message: "Please select State / Province / Region" }]}
                    >
                      <Select
                        showSearch
                        placeholder="Select state"
                        optionFilterProp="children"
                        filterOption={(input, option) =>
                          option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                        }
                      >
                        {states.map(state => (
                          <Select.Option key={state.id} value={state.name}>
                            {state.name}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                  <Space>
                    <Button onClick={handleCancel}>Cancel</Button>
                    <Button type="primary" onClick={handleSave}>
                      Save
                    </Button>
                  </Space>
                </div>
              </Form>
            )}
          </Spin>
        </Card>

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
          <Space>
            <Button onClick={onClose}>Cancel</Button>
            <Button type="primary" onClick={handleProceed} disabled={!isValidAmount()} loading={statusLoading || paymentLoading}>
              Proceed to Pay
            </Button>
          </Space>
        </div>
      </Space>
    </Modal>
  );
};

export default AddCreditsModal;
