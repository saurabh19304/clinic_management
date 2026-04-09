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

const getStoredValue = (key, fallback = null) => {
  const value = localStorage.getItem(key);
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    return value;
  }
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

const getErrorMessage = (error, fallback) => {
  const apiMessage =
    error?.response?.data?.message ||
    error?.response?.data?.detail ||
    (Array.isArray(error?.response?.data) ? error.response.data[0] : null);

  if (apiMessage) {
    return apiMessage;
  }

  if (typeof error?.response?.data === "string" && error.response.data.trim()) {
    return error.response.data;
  }

  return fallback;
};

const isNotFoundError = (error) => {
  if (axios.isAxiosError(error)) {
    return error.response?.status === 404;
  }
  return false;
};

const getMedicalInfrastructureEndpoints = (branchId) => [
  `/apiV1/hfr/medical-infrastructure/${branchId}/`,
  `/apiV1/abdm/hfr/medical-infrastructure/${branchId}/`,
];

const fetchMedicalInfrastructure = async (branchId) => {
  const endpoints = getMedicalInfrastructureEndpoints(branchId);

  for (const endpoint of endpoints) {
    try {
      return await axios.get(endpoint);
    } catch (error) {
      if (!isNotFoundError(error)) {
        throw error;
      }
    }
  }

  throw new Error("Medical infrastructure endpoint not found");
};

const saveMedicalInfrastructure = async (branchId, payload) => {
  const endpoints = getMedicalInfrastructureEndpoints(branchId);

  for (const endpoint of endpoints) {
    try {
      return await axios.post(endpoint, payload);
    } catch (error) {
      if (!isNotFoundError(error)) {
        throw error;
      }
    }
  }

  throw new Error("Medical infrastructure endpoint not found");
};

const ServiceAreas = () => {
  const navigate = useNavigate();
  const selectedBranchDetails = getStoredValue("selectedBranchDetails", {});
  const branchId =
    selectedBranchDetails?.id ||
    selectedBranchDetails?.branch_id ||
    selectedBranchDetails?.branch ||
    getStoredValue("selectedBranch", null);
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
    const serviceAreaRequest = axios.get(`/apiV1/type-of-establishment/`);
    const medicalInfrastructureRequest = branchId
      ? fetchMedicalInfrastructure(branchId)
      : Promise.resolve({ data: null });

    Promise.allSettled([serviceAreaRequest, medicalInfrastructureRequest])
      .then(([serviceAreaResult, medicalInfrastructureResult]) => {
        let nextSharedData = {};

        if (serviceAreaResult.status === "fulfilled") {
          const res = serviceAreaResult.value;
          if (res.status === 200 && res?.data?.length > 0) {
            setIsPrefill(true);
            setId(res?.data[0]?.id);
            nextSharedData = { ...res?.data[0] };
          }
        }

        if (medicalInfrastructureResult.status === "fulfilled") {
          const data = medicalInfrastructureResult.value?.data;
          if (data) {
            nextSharedData = {
              ...nextSharedData,
              ipdWithoutOxygen:
                data.ipdWithoutOxygen ??
                data.ipd_without_oxygen ??
                data.ipd_beds_without_oxygen ??
                nextSharedData.ipdWithoutOxygen,
              ipdWithOxygen:
                data.ipdWithOxygen ??
                data.ipd_with_oxygen ??
                data.ipd_beds_with_oxygen ??
                nextSharedData.ipdWithOxygen,
              icuWithVentilator:
                data.icuWithVentilator ??
                data.icu_with_ventilator ??
                nextSharedData.icuWithVentilator,
              icuWithoutVentilator:
                data.icuWithoutVentilator ??
                data.icu_without_ventilator ??
                nextSharedData.icuWithoutVentilator,
              hduWithVentilator:
                data.hduWithVentilator ??
                data.hdu_with_ventilator ??
                nextSharedData.hduWithVentilator,
              hduWithoutVentilator:
                data.hduWithoutVentilator ??
                data.hdu_without_ventilator ??
                nextSharedData.hduWithoutVentilator,
              totalBeds:
                data.totalBeds ??
                data.total_beds ??
                nextSharedData.totalBeds,
              totalVentilators:
                data.totalVentilators ??
                data.total_ventilators ??
                nextSharedData.totalVentilators,
            };
          }
        }

        setSharedData(nextSharedData);
      })
      .catch(() => message.error("Something went wrong"))
      .finally(() => {
        setLoading(false);
      });
  };

  const buildMedicalInfrastructurePayload = () => ({
    branch_id: branchId,
    ipd_without_oxygen: Number(sharedData?.ipdWithoutOxygen ?? 0),
    ipd_with_oxygen: Number(sharedData?.ipdWithOxygen ?? 0),
    icu_with_ventilator: Number(sharedData?.icuWithVentilator ?? 0),
    icu_without_ventilator: Number(sharedData?.icuWithoutVentilator ?? 0),
    hdu_with_ventilator: Number(sharedData?.hduWithVentilator ?? 0),
    hdu_without_ventilator: Number(sharedData?.hduWithoutVentilator ?? 0),
    total_beds: Number(sharedData?.totalBeds ?? 0),
    total_ventilators: Number(sharedData?.totalVentilators ?? 0),
    ipdWithoutOxygen: Number(sharedData?.ipdWithoutOxygen ?? 0),
    ipdWithOxygen: Number(sharedData?.ipdWithOxygen ?? 0),
    icuWithVentilator: Number(sharedData?.icuWithVentilator ?? 0),
    icuWithoutVentilator: Number(sharedData?.icuWithoutVentilator ?? 0),
    hduWithVentilator: Number(sharedData?.hduWithVentilator ?? 0),
    hduWithoutVentilator: Number(sharedData?.hduWithoutVentilator ?? 0),
    totalBeds: Number(sharedData?.totalBeds ?? 0),
    totalVentilators: Number(sharedData?.totalVentilators ?? 0),
  });

  const handleSubmit = () => {
    if (!hasAnyServiceSelection(sharedData)) {
      message.warning("Please select or add at least one service area before submitting.");
      return;
    }

    setSubmitLoading(true);

    const serviceAreaRequest = isPrefill
      ? axios.put(`/apiV1/type-of-establishment/${id}/`, sharedData)
      : axios.post(`/apiV1/type-of-establishment/`, sharedData);

    const medicalInfrastructureRequest = branchId
      ? saveMedicalInfrastructure(branchId, buildMedicalInfrastructurePayload())
      : Promise.resolve();

    Promise.allSettled([serviceAreaRequest, medicalInfrastructureRequest])
      .then(([serviceAreaResult, medicalInfrastructureResult]) => {
        if (serviceAreaResult.status === "rejected") {
          throw serviceAreaResult.reason;
        }

        getServiceAreaData();
        if (medicalInfrastructureResult.status === "rejected") {
          message.warning(
            getErrorMessage(
              medicalInfrastructureResult.reason,
              "Service areas saved, but medical infrastructure could not be saved."
            )
          );
        } else {
          message.success("Successfully submitted");
        }
        navigate("/config/office-details");
      })
      .catch((error) => {
        message.error(
          getErrorMessage(error, "Failed to save service areas")
        );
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
