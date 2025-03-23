import React, { useState } from "react";
import { Modal, Button, Input, Space, Typography } from "antd";
import usePayment from "../../../shared/hooks/usePayment";

const { Text } = Typography;

const AddCreditsModal = ({ visible, onClose }) => {
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [customAmount, setCustomAmount] = useState("");
  const presetAmounts = [500, 1000, 1500];

  const { onPay, paymentLoading, statusLoading, paymentDetails, currentStep } =
    usePayment(onClose);

  const handlePresetClick = (amount) => {
    setSelectedAmount(amount);

    setCustomAmount(""); // clear any custom value when a preset is chosen
  };

  const handleCustomChange = (e) => {
    setSelectedAmount(null); // clear preset selection when custom value is used
    setCustomAmount(e.target.value);
  };

  const getAmount = () => {
    if (selectedAmount !== null) return selectedAmount;
    const parsed = parseFloat(customAmount);
    return isNaN(parsed) ? 0 : parsed;
  };

  const isValidAmount = () => {
    return getAmount() >= 500;
  };

  const handleProceed = (e) => {
    e.preventDefault();
    // if (isValidAmount()) {
    onPay(getAmount());
    // Reset state after closing
    setSelectedAmount(null);
    setCustomAmount("");
    // }
  };

  console.log({ statusLoading, paymentDetails, paymentLoading, currentStep });

  return (
    <Modal
      visible={visible}
      title="Add Credits"
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="proceed"
          type="primary"
          onClick={handleProceed}
          // disabled={!isValidAmount()}
          loading={statusLoading || paymentLoading}
        >
          Proceed to add
        </Button>,
      ]}
    >
      <Space direction="vertical" style={{ width: "100%" }} size="middle">
        <Text>Select a preset amount:</Text>
        <Space>
          {presetAmounts.map((amount) => (
            <Button
              key={amount}
              type={selectedAmount === amount ? "primary" : "default"}
              onClick={() => handlePresetClick(amount)}
            >
              + ₹{amount}
            </Button>
          ))}
        </Space>
        <Text>Or enter a custom amount (minimum 500):</Text>
        <Input
          placeholder="Enter amount"
          value={customAmount}
          onChange={handleCustomChange}
          type="number"
        />
      </Space>
    </Modal>
  );
};

export default AddCreditsModal;
