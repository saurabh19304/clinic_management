import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  List,
  Typography,
  Row,
  Col,
  Card,
  Image,
  Alert,
  Button,
  message,
  Spin,
  Grid,
} from "antd";
import axios from "axios";
import { FileOutlined } from "@ant-design/icons";
import FileUploadModal from "../PatientProfile/FileUploadModal";
import dayjs from "dayjs";
import { format } from "../../utils/timeProvider";

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const PatientElectronicHealthRecord = () => {
  const location = useLocation();
  const screens = useBreakpoint(); // Ant Design breakpoint hook
  const patientData = location.state?.patient;

  const [ehrData, setEhrData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recordId, setRecordId] = useState(null);
  const [showFileUploadModal, setShowFileUploadModal] = useState(false);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);

  const handleFileClick = (file, index) => {
    const fileExtension = file.split(".").pop().toLowerCase();
    if (fileExtension === "pdf") {
      window.open(file, "_blank");
    } else {
      setSelectedFile(file);
      setSelectedIndex(index);
    }
  };

  useEffect(() => {
    if (!patientData?.id) return;
    fetchEHRData();
  }, [patientData?.id]);

  const fetchEHRData = () => {
    setLoading(true);
    axios
      .get(`apiV1/electronics-health-record/`, {
        params: { patient: patientData.id },
      })
      .then((response) => {
        const files = response.data[0]?.files || [];
        setEhrData(files);
        setRecordId(response.data[0]?.id);
        if (files.length > 0) {
          setSelectedFile(files[0].file);
          setSelectedIndex(0);
        }
      })
      .catch((err) => {
        setError(
          err.response?.data?.message || "Failed to fetch health record"
        );
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const extractFileName = (url) => {
    return url.split("/").pop();
  };

  const handleSubmitFiles = (files) => {
    const fileList = files?.map((each) => ({
      file: each,
      date: format("YYYY-MM-DD"),
    }));
    const formData = { files: [...fileList, ...(ehrData ?? [])] };

    if (ehrData?.length > 0) {
      axios
        .put(`/apiV1/electronics-health-record/${recordId}/`, formData)
        .then(() => {
          message.success("Files added successfully!");
          setShowFileUploadModal(false);
          fetchEHRData();
        })
        .catch((err) => {
          message.error(
            err?.response?.data?.message ?? "Something went wrong!"
          );
        });
    } else {
      formData.patient = patientData?.id;
      axios
        .post(`/apiV1/electronics-health-record/`, formData)
        .then(() => {
          message.success("Files added successfully!");
          setShowFileUploadModal(false);
          fetchEHRData();
        })
        .catch((err) => {
          message.error(
            err?.response?.data?.message ?? "Something went wrong!"
          );
        });
    }
  };

  if (!patientData) {
    return (
      <Alert
        message="No Patient Data"
        description="No patient data provided. Please navigate from the patient list."
        type="warning"
        showIcon
      />
    );
  }

  if (error) {
    return <Alert message="Error" description={error} type="error" showIcon />;
  }

  return (
    <>
      <div style={{ padding: "20px" }}>
        <div className="d-flex justify-content-between align-items-center">
          <Title level={3}>
            Electronic Health Record for {patientData.first_name}{" "}
            {patientData.last_name}
          </Title>
          <Button
            type="primary"
            icon={<FileOutlined />}
            onClick={() => {
              setShowFileUploadModal(true);
            }}
          >
            Add Files
          </Button>
        </div>

        <Spin spinning={loading}>
          <Row gutter={[16, 16]}>
            {/* Left Column - List of Files */}
            <Col xs={24} md={6} style={{ height: "400px" }}>
              <Card
                styles={{
                  body:{ padding: 0 }
                }}
                title="File List"
                style={{ height: "100%" }}
              >
                <List
                  size="small"
                  bordered
                  dataSource={ehrData}
                  style={{ height: "calc(100vh - 250px)", overflowY: "scroll" }}
                  renderItem={(item, index) => (
                    <List.Item
                      key={item.date + item.file}
                      onClick={() => handleFileClick(item.file, index)}
                      style={{
                        cursor: "pointer",
                        backgroundColor:
                          selectedIndex === index ? "#e6f7ff" : "transparent",
                        borderLeft:
                          selectedIndex === index
                            ? "4px solid #1890ff"
                            : "none",
                      }}
                    >
                      <Text>{extractFileName(item.file)}</Text>
                      <br />
                      <Text type="secondary">{item.date}</Text>
                    </List.Item>
                  )}
                />
              </Card>
            </Col>

            {/* Right Column - File Display */}
            <Col xs={0} md={18}>
              {screens.xs && selectedFile ? (
                <Image
                  src={selectedFile}
                  alt="Selected File"
                  preview={{
                    visible: true, // Enable the preview
                    onVisibleChange: (visible) => {
                      if (!visible) {
                        setSelectedFile(null); // Clear selected file when the preview is closed
                      }
                    },
                  }}
                />
              ) : selectedFile ? (
                <Card title="Selected File">
                  <Image
                    src={selectedFile}
                    alt="Selected File"
                    style={{
                      maxWidth: "80%",
                      maxHeight: "80vh",
                      objectFit: "contain",
                      margin: "0 auto",
                      display: "block",
                    }}
                  />
                </Card>
              ) : (
                <Card title="Selected File">
                  <p>Select a file to view</p>
                </Card>
              )}
            </Col>
          </Row>
        </Spin>
      </div>
      {showFileUploadModal && (
        <FileUploadModal
          open={showFileUploadModal}
          onClose={() => setShowFileUploadModal(false)}
          handleSubmit={handleSubmitFiles}
        />
      )}
    </>
  );
};

export default PatientElectronicHealthRecord;
