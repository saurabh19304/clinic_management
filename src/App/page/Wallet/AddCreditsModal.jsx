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


import React, { useState, useEffect } from "react";
import { Modal, Button, Input, Space, Typography, Divider, Alert, Spin, Form, Card, Row, Col, message, Tooltip } from "antd";
import { EditOutlined, CheckOutlined, CloseOutlined, CopyOutlined } from "@ant-design/icons";
import usePayment from "../../../shared/hooks/usePayment";
import axios from "axios";

const { Text, Title } = Typography;

const AddCreditsModal = ({ visible, onClose }) => {
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [customAmount, setCustomAmount] = useState("");
  const [billingDetails, setBillingDetails] = useState(null);
  const [bankDetails, setBankDetails] = useState(null);
  const [loadingBillingDetails, setLoadingBillingDetails] = useState(false);
  const [loadingBankDetails, setLoadingBankDetails] = useState(false);
  const [bankDetailsError, setBankDetailsError] = useState(null); // New state for API error
  const [editMode, setEditMode] = useState(false);
  const [form] = Form.useForm();
  const [bankForm] = Form.useForm(); // New form instance for bank details
  const presetAmounts = [5000, 10000, 20000];

  const { onPay, paymentLoading, statusLoading, paymentDetails, currentStep } =
    usePayment(onClose);

  // Fetch details when modal becomes visible
  useEffect(() => {
    if (visible) {
      fetchBillingDetails();
      fetchBankDetails();
    }
  }, [visible]);

  const fetchBillingDetails = async () => {
    setLoadingBillingDetails(true);
    try {
      const { data } = await axios.get('https://apidemo.welldonehealth.in/apiV1/government/');
      if (data && data.length > 0) {
        setBillingDetails(data[0]);
        form.setFieldsValue({
          houseNo: data[0].address || "",
          area: data[0].city || "",
          landmark: "",
          town: data[0].city || "",
          pinCode: data[0].pincode || "",
          state: data[0].district || ""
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
    setBankDetailsError(null); // Reset error state on new attempt
    try {
      const { data } = await axios.get('https://apidemo.welldonehealth.in/apiV1/bank-account/?branch=212');
      if (data && data.length > 0) {
        setBankDetails(data[0]);
        setBankDetailsError(null); // Ensure error is null on success
      } else {
        // Handle case where API returns empty array
        setBankDetails(null);
        setBankDetailsError("No bank details found. Please enter them manually to proceed.");
      }
    } catch (error) {
      console.error("Error fetching bank details:", error);
      setBankDetails(null);
      setBankDetailsError("Failed to fetch bank details. Please enter them manually to proceed.");
    } finally {
      setLoadingBankDetails(false);
    }
  };

  // ... (handlePresetClick, handleCustomChange, getAmount, calculateTax, calculateNetAmount, isValidAmount remain the same)
  const handlePresetClick = (amount) => {
    setSelectedAmount(amount);
    setCustomAmount("");
  };

  const handleCustomChange = (e) => {
    setSelectedAmount(null);
    setCustomAmount(e.target.value);
  };

  const getAmount = () => {
    if (selectedAmount !== null) return selectedAmount;
    const parsed = parseFloat(customAmount);
    return isNaN(parsed) ? 0 : parsed;
  };

  const calculateTax = () => {
    const amount = getAmount();
    return amount * 0.18;
  };

  const calculateNetAmount = () => {
    const amount = getAmount();
    const tax = calculateTax();
    return amount + tax;
  };

  const isValidAmount = () => {
    return getAmount() >= 500;
  };

  // ... (handleEdit, handleSave, handleCancel, copyToClipboard remain the same)
  const handleEdit = () => {
    setEditMode(true);
  };

  const handleSave = () => {
    form.validateFields()
      .then(values => {
        setBillingDetails({
          ...billingDetails,
          address: values.houseNo,
          city: values.area,
          pincode: values.pinCode,
          district: values.state
        });
        setEditMode(false);
      })
      .catch(errorInfo => {
        console.log('Validation failed:', errorInfo);
      });
  };

  const handleCancel = () => {
    setEditMode(false);
    if (billingDetails) {
      form.setFieldsValue({
        houseNo: billingDetails.address || "",
        area: billingDetails.city || "",
        landmark: "",
        town: billingDetails.city || "",
        pinCode: billingDetails.pincode || "",
        state: billingDetails.district || ""
      });
    }
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text).then(() => {
      message.success(`${field} copied to clipboard!`);
    }).catch(err => {
      console.error('Failed to copy: ', err);
      message.error('Failed to copy to clipboard');
    });
  };

  // MODIFIED handleProceed
  const handleProceed = (e) => {
    e.preventDefault();
    if (!isValidAmount()) {
      return;
    }

    const amount = getAmount();

    // If amount is for bank transfer
    if (amount > 200000) {
      // If API failed, validate the user-filled form
      if (bankDetailsError) {
        bankForm.validateFields()
          .then(values => {
            // Form is valid, proceed with payment
            // You might want to pass these bank details to the payment hook
            console.log("Proceeding with manual bank details:", values);
            onPay(amount);
            // Reset state after closing
            setSelectedAmount(null);
            setCustomAmount("");
            bankForm.resetFields();
          })
          .catch(errorInfo => {
            // Validation failed, Ant Design will show errors
            console.log('Bank details validation failed:', errorInfo);
          });
      } else {
        // API was successful, proceed directly
        onPay(amount);
        setSelectedAmount(null);
        setCustomAmount("");
      }
    } else {
      // Normal online payment
      onPay(amount);
      setSelectedAmount(null);
      setCustomAmount("");
    }
  };

  return (
    <Modal
      visible={visible}
      title="Amount to be added in Wallet"
      onCancel={onClose}
      footer={null}
      width={600}
    >
      <Space direction="vertical" style={{ width: "100%" }} size="middle">
        <Alert
          message="Payments exceeding INR 200000 should be made via bank transfer."
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        
        <Text>Select a preset amount:</Text>
        <Space>
          {presetAmounts.map((amount) => (
            <Button
              key={amount}
              type={selectedAmount === amount ? "primary" : "default"}
              onClick={() => handlePresetClick(amount)}
            >
              +{amount}
            </Button>
          ))}
        </Space>
        
        <Text>Or enter a custom amount (minimum 500):</Text>
        <Input
          placeholder="Enter amount"
          value={customAmount}
          onChange={handleCustomChange}
          type="number"
          prefix="₹"
        />
        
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
        
        {/* Bank Details Section - Conditionally Rendered */}
        {getAmount() > 200000 && (
          <Card 
            title={<Title level={5} style={{ margin: 0 }}>Bank Details</Title>}
            style={{ borderRadius: "8px", border: "1px solid #d9d9d9" }}
          >
            <Spin spinning={loadingBankDetails}>
              {bankDetailsError ? (
                // Show editable form if API failed
                <Form
                  form={bankForm}
                  layout="vertical"
                  style={{ width: "100%" }}
                >
                  <Form.Item
                    label="Bank Name"
                    name="bank_name"
                    rules={[{ required: true, message: 'Please input bank name!' }]}
                  >
                    <Input placeholder="e.g., Bank of India" />
                  </Form.Item>
                  <Form.Item
                    label="Account Name"
                    name="account_name"
                    rules={[{ required: true, message: 'Please input account name!' }]}
                  >
                    <Input placeholder="e.g., Welldone Healthcare Private Limited" />
                  </Form.Item>
                  <Form.Item
                    label="Account Number"
                    name="account_number"
                    rules={[{ required: true, message: 'Please input account number!' }]}
                  >
                    <Input placeholder="e.g., 082720110000288" />
                  </Form.Item>
                  <Form.Item
                    label="IFSC/SWIFT Code"
                    name="ifsc_code"
                    rules={[{ required: true, message: 'Please input IFSC/SWIFT code!' }]}
                  >
                    <Input placeholder="e.g., BKID0000827" />
                  </Form.Item>
                  <Form.Item
                    label="Branch Address"
                    name="branch_address"
                    rules={[{ required: true, message: 'Please input branch address!' }]}
                  >
                    <Input placeholder="e.g., Sakri, Dhule, Maharashtra - 424304" />
                  </Form.Item>
                </Form>
              ) : bankDetails ? (
                // Show read-only details if API succeeded
                <Space direction="vertical" style={{ width: "100%" }}>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <Text strong style={{ width: "140px" }}>Bank Name:</Text>
                    <Input value={bankDetails.bank_name} readOnly style={{ flex: 1 }} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <Text strong style={{ width: "140px" }}>Account Name:</Text>
                    <Input 
                      value={bankDetails.account_name} 
                      readOnly 
                      style={{ flex: 1 }} 
                      suffix={
                        <Tooltip title="Copy">
                          <Button 
                            type="text" 
                            icon={<CopyOutlined />} 
                            onClick={() => copyToClipboard(bankDetails.account_name, "Account Name")}
                            style={{ color: "#1890ff" }}
                          />
                        </Tooltip>
                      }
                    />
                  </div>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <Text strong style={{ width: "140px" }}>Account Number:</Text>
                    <Input 
                      value={bankDetails.account_number} 
                      readOnly 
                      style={{ flex: 1 }} 
                      suffix={
                        <Tooltip title="Copy">
                          <Button 
                            type="text" 
                            icon={<CopyOutlined />} 
                            onClick={() => copyToClipboard(bankDetails.account_number, "Account Number")}
                            style={{ color: "#1890ff" }}
                          />
                        </Tooltip>
                      }
                    />
                  </div>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <Text strong style={{ width: "140px" }}>IFSC/SWIFT Code:</Text>
                    <Input 
                      value={bankDetails.ifsc_code} 
                      readOnly 
                      style={{ flex: 1 }} 
                      suffix={
                        <Tooltip title="Copy">
                          <Button 
                            type="text" 
                            icon={<CopyOutlined />} 
                            onClick={() => copyToClipboard(bankDetails.ifsc_code, "IFSC/SWIFT Code")}
                            style={{ color: "#1890ff" }}
                          />
                        </Tooltip>
                      }
                    />
                  </div>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <Text strong style={{ width: "140px" }}>Branch Address:</Text>
                    <Input value={bankDetails.branch_address} readOnly style={{ flex: 1 }} />
                  </div>
                </Space>
              ) : (
                 // Initial state or if data is null without an explicit error
                 <Text type="secondary">Loading bank details...</Text>
              )}
            </Spin>
          </Card>
        )}
        
        {/* Billing Details Section - Unchanged */}
        <Card 
          title={
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Title level={5} style={{ margin: 0 }}>Billing Details</Title>
              {!editMode ? (
                <Button 
                  type="text" 
                  icon={<EditOutlined />} 
                  onClick={handleEdit}
                  style={{ color: "#1890ff" }}
                />
              ) : (
                <Space>
                  <Button 
                    type="text" 
                    icon={<CheckOutlined />} 
                    onClick={handleSave}
                    style={{ color: "#52c41a" }}
                  />
                  <Button 
                    type="text" 
                    icon={<CloseOutlined />} 
                    onClick={handleCancel}
                    style={{ color: "#f5222d" }}
                  />
                </Space>
              )}
            </div>
          }
          style={{ borderRadius: "8px", border: "1px solid #d9d9d9" }}
        >
          <Spin spinning={loadingBillingDetails}>
            {!editMode ? (
              billingDetails ? (
                <Space direction="vertical" style={{ width: "100%" }}>
                  <Text><strong>Address:</strong> {billingDetails.address}</Text>
                  <Text><strong>City:</strong> {billingDetails.city}</Text>
                  <Text><strong>District:</strong> {billingDetails.district}</Text>
                  <Text><strong>Pincode:</strong> {billingDetails.pincode}</Text>
                  <Text><strong>Phone:</strong> {billingDetails.phone}</Text>
                  <Text><strong>Email:</strong> {billingDetails.email}</Text>
                </Space>
              ) : (
                <Text type="secondary">No billing details available</Text>
              )
            ) : (
              <Form
                form={form}
                layout="vertical"
                style={{ width: "100%" }}
              >
                <Row gutter={[16, 0]}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label={<span>House No./Building/Apartment<span style={{ color: "red" }}> *</span></span>}
                      name="houseNo"
                      rules={[{ required: true, message: "This field is required" }]}
                    >
                      <Input placeholder="Enter house/building number" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label={<span>Area/Colony/Street/Sector/Village<span style={{ color: "red" }}> *</span></span>}
                      name="area"
                      rules={[{ required: true, message: "This field is required" }]}
                    >
                      <Input placeholder="Enter area/colony/street" />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={[16, 0]}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label="Landmark"
                      name="landmark"
                    >
                      <Input placeholder="Enter landmark (optional)" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label={<span>Town/City<span style={{ color: "red" }}> *</span></span>}
                      name="town"
                      rules={[{ required: true, message: "This field is required" }]}
                    >
                      <Input placeholder="Enter town/city" />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={[16, 0]}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label={<span>Pin Code<span style={{ color: "red" }}> *</span></span>}
                      name="pinCode"
                      rules={[
                        { required: true, message: "This field is required" },
                        { pattern: /^[0-9]{6}$/, message: "Please enter a valid 6-digit pin code" }
                      ]}
                    >
                      <Input placeholder="Enter 6-digit pin code" maxLength={6} />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label="State/Province/Region"
                      name="state"
                    >
                      <Input placeholder="Enter state/province (optional)" />
                    </Form.Item>
                  </Col>
                </Row>
              </Form>
            )}
          </Spin>
        </Card>
        
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
          <Space>
            <Button onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="primary"
              onClick={handleProceed}
              disabled={!isValidAmount()}
              loading={statusLoading || paymentLoading}
            >
              Proceed to Pay
            </Button>
          </Space>
        </div>
      </Space>
    </Modal>
  );
};

export default AddCreditsModal;