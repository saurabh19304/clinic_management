import React, { useEffect, useMemo, useRef, useState } from "react";
import { Card, Col, Input, Row, Typography } from "antd";

const { Text } = Typography;

const FIELD_CONFIG = [
  { key: "ipdWithoutOxygen", label: "Number of IPD Beds without Oxygen" },
  { key: "ipdWithOxygen", label: "Number of IPD Beds with Oxygen" },
  { key: "icuWithVentilator", label: "Number of ICU beds with Ventilators" },
  { key: "icuWithoutVentilator", label: "Number of ICU beds without Ventilators" },
  { key: "hduWithVentilator", label: "Number of HDU beds with Ventilators" },
  { key: "hduWithoutVentilator", label: "Number of HDU beds without Ventilators" },
];

const inputCardStyle = {
  border: "1px solid #e5edf5",
  borderRadius: 12,
  padding: 16,
  background: "#f8fafc",
  height: "100%",
};

const cleanDigits = (value) => String(value ?? "").replace(/\D/g, "").slice(0, 5);

const toNumber = (value) => {
  const cleaned = cleanDigits(value);
  return cleaned === "" ? 0 : Number(cleaned);
};

const formatInitialValue = (value) => {
  if (value === undefined || value === null || value === "") {
    return "0";
  }
  return String(toNumber(value));
};

const MedicalInfrastructure = ({ sharedData, setSharedData }) => {
  const hydratedRef = useRef(false);
  const [inputs, setInputs] = useState({
    ipdWithoutOxygen: "0",
    ipdWithOxygen: "0",
    icuWithVentilator: "0",
    icuWithoutVentilator: "0",
    hduWithVentilator: "0",
    hduWithoutVentilator: "0",
    totalBeds: "0",
  });

  useEffect(() => {
    if (hydratedRef.current) {
      return;
    }

    const nextInputs = {
      ipdWithoutOxygen: formatInitialValue(sharedData?.ipdWithoutOxygen),
      ipdWithOxygen: formatInitialValue(sharedData?.ipdWithOxygen),
      icuWithVentilator: formatInitialValue(sharedData?.icuWithVentilator),
      icuWithoutVentilator: formatInitialValue(sharedData?.icuWithoutVentilator),
      hduWithVentilator: formatInitialValue(sharedData?.hduWithVentilator),
      hduWithoutVentilator: formatInitialValue(sharedData?.hduWithoutVentilator),
      totalBeds:
        sharedData?.totalBeds !== undefined && sharedData?.totalBeds !== null
          ? formatInitialValue(sharedData?.totalBeds)
          : "0",
    };

    setInputs(nextInputs);
    hydratedRef.current = true;
  }, [sharedData]);

  const numericValues = useMemo(
    () => ({
      ipdWithoutOxygen: toNumber(inputs.ipdWithoutOxygen),
      ipdWithOxygen: toNumber(inputs.ipdWithOxygen),
      icuWithVentilator: toNumber(inputs.icuWithVentilator),
      icuWithoutVentilator: toNumber(inputs.icuWithoutVentilator),
      hduWithVentilator: toNumber(inputs.hduWithVentilator),
      hduWithoutVentilator: toNumber(inputs.hduWithoutVentilator),
      totalBeds: toNumber(inputs.totalBeds),
    }),
    [inputs]
  );

  const suggestedTotalBeds = useMemo(
    () =>
      numericValues.ipdWithoutOxygen +
      numericValues.ipdWithOxygen +
      numericValues.icuWithVentilator +
      numericValues.icuWithoutVentilator +
      numericValues.hduWithVentilator +
      numericValues.hduWithoutVentilator,
    [numericValues]
  );

  const totalVentilators = useMemo(
    () => numericValues.icuWithVentilator + numericValues.hduWithVentilator,
    [numericValues]
  );

  useEffect(() => {
    setSharedData((prevData) => ({
      ...prevData,
      ipdWithoutOxygen: numericValues.ipdWithoutOxygen,
      ipdWithOxygen: numericValues.ipdWithOxygen,
      icuWithVentilator: numericValues.icuWithVentilator,
      icuWithoutVentilator: numericValues.icuWithoutVentilator,
      hduWithVentilator: numericValues.hduWithVentilator,
      hduWithoutVentilator: numericValues.hduWithoutVentilator,
      totalBeds: numericValues.totalBeds,
      totalVentilators,
    }));
  }, [numericValues, setSharedData, totalVentilators]);

  const handleInputChange = (key, value) => {
    setInputs((prev) => ({
      ...prev,
      [key]: cleanDigits(value),
    }));
  };

  const handleBlur = (key) => {
    setInputs((prev) => ({
      ...prev,
      [key]: prev[key] === "" ? "0" : prev[key],
    }));
  };

  return (
    <Card
      title="Medical Infrastructure"
      style={{ marginTop: 24, borderRadius: 18, border: "1px solid #edf1f7" }}
      bodyStyle={{ padding: 24 }}
    >
      <Row gutter={[16, 16]}>
        {FIELD_CONFIG.map((field) => (
          <Col xs={24} md={12} xl={8} key={field.key}>
            <div style={inputCardStyle}>
              <Text strong>{field.label}</Text>
              <Input
                value={inputs[field.key]}
                onChange={(event) => handleInputChange(field.key, event.target.value)}
                onBlur={() => handleBlur(field.key)}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={5}
                style={{ marginTop: 8 }}
              />
            </div>
          </Col>
        ))}

        <Col xs={24} md={12}>
          <div style={inputCardStyle}>
            <Text strong>Total Number of Beds</Text>
            <Input
              value={inputs.totalBeds}
              onChange={(event) => handleInputChange("totalBeds", event.target.value)}
              onBlur={() => handleBlur("totalBeds")}
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={5}
              style={{ marginTop: 8 }}
            />
            <Text type="secondary" style={{ display: "block", marginTop: 8 }}>
              Suggested from detailed counts: {suggestedTotalBeds}
            </Text>
          </div>
        </Col>

        <Col xs={24} md={12}>
          <div style={inputCardStyle}>
            <Text strong>Total Number of Ventilators</Text>
            <Input value={String(totalVentilators)} readOnly style={{ marginTop: 8 }} />
          </div>
        </Col>
      </Row>
    </Card>
  );
};

export default MedicalInfrastructure;
