import React, { useEffect, useMemo, useState } from "react";
import { Button, Input, Space, Tag, Typography, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";

const { Text } = Typography;

const SERVICE_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9\s&()\-/,]*$/;

const parseServices = (value) =>
  String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const normalizeService = (value = "") =>
  value.trim().replace(/\s+/g, " ");

const areSameServices = (currentServices = [], nextServices = []) =>
  currentServices.length === nextServices.length &&
  currentServices.every((service, index) => service === nextServices[index]);

const updateParentServices = (setSharedData, nextServices) => {
  const nextValue = nextServices.join(",");
  setSharedData((prevData) =>
    prevData?.others === nextValue
      ? prevData
      : {
          ...prevData,
          others: nextValue,
        }
  );
};

const Other = ({ sharedData, setSharedData }) => {
  const [services, setServices] = useState([]);
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    const nextServices = parseServices(sharedData?.others);
    setServices((prevServices) =>
      areSameServices(prevServices, nextServices) ? prevServices : nextServices
    );
  }, [sharedData?.others]);

  const normalizedServices = useMemo(
    () => services.map((service) => service.toLowerCase()),
    [services]
  );

  const handleRemove = (serviceToRemove) => {
    setServices((prevServices) => {
      const nextServices = prevServices.filter(
        (service) => service !== serviceToRemove
      );
      updateParentServices(setSharedData, nextServices);
      return nextServices;
    });
  };

  const handleAddService = () => {
    const trimmedValue = normalizeService(inputValue);

    if (!trimmedValue) {
      message.warning("Please enter a service name.");
      return;
    }

    if (!SERVICE_NAME_PATTERN.test(trimmedValue)) {
      message.error(
        "Service name can only contain letters, numbers, spaces, and & ( ) - / ,"
      );
      return;
    }

    if (normalizedServices.includes(trimmedValue.toLowerCase())) {
      message.warning("This service has already been added.");
      return;
    }

    setServices((prevServices) => {
      const nextServices = [...prevServices, trimmedValue];
      updateParentServices(setSharedData, nextServices);
      return nextServices;
    });
    setInputValue("");
  };

  return (
    <Space direction="vertical" size={16} style={{ width: "100%" }}>
      <div>
        <Text strong>Custom Services</Text>
        <div style={{ marginTop: 4 }}>
          <Text type="secondary">
            Add any additional service area that is not listed in the predefined tabs.
          </Text>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
        <Input
          value={inputValue}
          placeholder="Enter service name"
          onChange={(e) => setInputValue(e.target.value)}
          onPressEnter={handleAddService}
          maxLength={80}
          style={{ flex: "1 1 280px", minWidth: 220 }}
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAddService}>
          Add Service
        </Button>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          minHeight: 44,
          padding: services.length ? 0 : "8px 0",
        }}
      >
        {services.length ? (
          services.map((service) => (
            <Tag
              key={service}
              closable
              onClose={(e) => {
                e.preventDefault();
                handleRemove(service);
              }}
              style={{
                margin: 0,
                padding: "6px 10px",
                borderRadius: 999,
                fontSize: 13,
                background: "#f5f7fb",
                border: "1px solid #dbe4f0",
              }}
            >
              {service}
            </Tag>
          ))
        ) : (
          <Text type="secondary">No custom services added yet.</Text>
        )}
      </div>
    </Space>
  );
};

export default Other;
