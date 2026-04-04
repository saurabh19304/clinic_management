import { Row, Col, Button, Tabs, Typography, Card, message, Space } from "antd";
import React, { useEffect, useState } from "react";
import OutPatient from "./OutPatient";
import InPatient from "./InPatient";
import Laboratory from "./Laboratory";
import ImagingCenter from "./ImagingCenter";
import Other from "./Other";
import MedicalInfrastructure from "./MedicalInfrastructure";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import BackButton from "../../../../component/BackButton/BackButton";

const { Title, Text } = Typography;

const pageStyle = {
  padding: "24px 16px 40px",
};

const cardStyle = {
  maxWidth: 900,
  margin: "0 auto",
  borderRadius: 18,
  boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
  border: "1px solid #edf1f7",
};

const tabsStyle = {
  marginTop: 8,
};

const hasAnyServiceSelection = (sharedData = {}) => {
  const serviceFields = [
    sharedData.outpatient_type,
    sharedData.inpatient_type,
    sharedData.laboratory_type,
    sharedData.imaging_center_type,
    sharedData.others,
  ];

  return serviceFields.some((field) => {
    if (Array.isArray(field)) {
      return field.filter(Boolean).length > 0;
    }

    if (typeof field === "string") {
      return field
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean).length > 0;
    }

    return false;
  });
};

const ServiceAreas = () => {
  const navigate = useNavigate();
  const [isPrefill, setIsPrefill] = useState(false);
  const [id, setId] = useState();
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("1");
  const [sharedData, setSharedData] = useState({});

  useEffect(() => {
    getServiceAreaData();
  }, []);

  const getServiceAreaData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/type-of-establishment/`)
      .then((res) => {
        if (res.status === 200 && res?.data?.length > 0) {
          setIsPrefill(true);
          setId(res?.data[0]?.id);
          setSharedData(res?.data[0]);
        }
      })
      .catch(() => message.error("Something went wrong"))
      .finally(() => {
        setLoading(false);
      });
  };

  const handleSubmit = () => {
    if (!hasAnyServiceSelection(sharedData)) {
      message.warning("Please select or add at least one service area before submitting.");
      return;
    }

    setSubmitLoading(true);

    const request = isPrefill
      ? axios.put(`/apiV1/type-of-establishment/${id}/`, sharedData)
      : axios.post(`/apiV1/type-of-establishment/`, sharedData);

    request
      .then(() => {
        getServiceAreaData();
        message.success("Successfully submitted");
        navigate("/config/office-details");
      })
      .catch(() => {
        message.error("Failed to save service areas");
      })
      .finally(() => {
        setSubmitLoading(false);
      });
  };

  const items = [
    {
      key: "1",
      label: <span>Outpatient</span>,
      children: (
        <OutPatient sharedData={sharedData} setSharedData={setSharedData} />
      ),
    },
    {
      key: "2",
      label: <span>Inpatient</span>,
      children: (
        <InPatient sharedData={sharedData} setSharedData={setSharedData} />
      ),
    },
    {
      key: "3",
      label: <span>Laboratory</span>,
      children: (
        <Laboratory sharedData={sharedData} setSharedData={setSharedData} />
      ),
    },
    {
      key: "4",
      label: <span>Imaging Center</span>,
      children: (
        <ImagingCenter sharedData={sharedData} setSharedData={setSharedData} />
      ),
    },
    {
      key: "5",
      label: <span>Other</span>,
      children: <Other sharedData={sharedData} setSharedData={setSharedData} />,
    },
  ];

  return (
    <div style={pageStyle}>
      <Card loading={loading} style={cardStyle} bodyStyle={{ padding: 24 }}>
        <Row align="top" justify="space-between" gutter={[16, 16]}>
          <Col xs={24} md={20}>
            <Space direction="vertical" size={6} style={{ width: "100%" }}>
              <Title level={3} style={{ margin: 0 }}>
                Convenience Service Available
              </Title>
              <Text type="secondary">
                Please select whichever options are applicable. You can choose more than one service area.
              </Text>
            </Space>
          </Col>
          <Col xs={24} md={4} style={{ display: "flex", justifyContent: "flex-end" }}>
            <BackButton
              onClick={() => {
                navigate("/config/office-details");
              }}
            />
          </Col>
        </Row>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={items}
          type="card"
          size="large"
          destroyInactiveTabPane={false}
          style={tabsStyle}
          tabBarStyle={{ marginBottom: 20 }}
        />

        <MedicalInfrastructure sharedData={sharedData} setSharedData={setSharedData} />

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
          <Button type="primary" onClick={handleSubmit} loading={submitLoading}>
            Submit
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default ServiceAreas;
