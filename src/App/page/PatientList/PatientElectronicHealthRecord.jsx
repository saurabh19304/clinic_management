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
} from "antd";
import axios from "axios";
import { FileOutlined } from "@ant-design/icons";
import FileUploadModal from "../PatientProfile/FileUploadModal";
import dayjs from "dayjs";

const { Title, Text } = Typography;

const PatientElectronicHealthRecord = () => {
  const location = useLocation();
  const patientData = location.state?.patient;

  const [ehrData, setEhrData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recordId, setRecordId] = useState(null);
  const [showFileUploadModal, setShowFileUploadModal] = useState(false);
  const [error, setError] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null); // Track selected file index

  const handleFileClick = (file, index) => {
    const fileExtension = file.split(".").pop().toLowerCase(); // Extract file extension
    if (fileExtension === "pdf") {
      window.open(file, "_blank"); // Open PDF in a new tab
    } else {
      setSelectedFile(file); // Set the file as selected if not a PDF
      setSelectedIndex(index); // Set the selected file index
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
          setSelectedIndex(0); // Set default index to 0 (first file)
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

  // Function to extract the filename from the URL
  const extractFileName = (url) => {
    return url.split("/").pop(); // Extracts the file name from the URL
  };

  const handleSubmitFiles = (files) => {
    // setFileUploadLoading(true);
    const fileList = files?.map((each) => {
      let obj = {
        file: each,
        date: dayjs().format("YYYY-MM-DD"),
      };
      return obj;
    });
    const formData = { files: [...fileList, ...(ehrData ?? [])] };
    if (ehrData?.length > 0) {
      axios
        .put(`/apiV1/electronics-health-record/${recordId}/`, formData)
        .then((res) => {
          message.success("Files added successfully!");
          setShowFileUploadModal(false);
          fetchEHRData();
        })
        .catch((err) => {
          message.error(
            err?.response?.data?.message ?? "Something went wrong!"
          );
        })
        .finally(() => {
          //   setFileUploadLoading(false);
        });
    } else {
      formData.patient = patientData?.id;
      axios
        .post(`/apiV1/electronics-health-record/`, formData)
        .then((res) => {
          message.success("Files added successfully!");
          setShowFileUploadModal(false);
          fetchEHRData();
        })
        .catch((err) => {
          message.error(
            err?.response?.data?.message ?? "Something went wrong!"
          );
        })
        .finally(() => {
          //   setFileUploadLoading(false);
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
            <Col span={6} style={{ height: "400px" }}>
              <Card
                bodyStyle={{ padding: 0 }}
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
                          selectedIndex === index ? "#e6f7ff" : "transparent", // Highlight selected item
                        borderLeft:
                          selectedIndex === index
                            ? "4px solid #1890ff"
                            : "none", // Border for selected item
                        position: "relative",
                      }}
                    >
                      <Text>{extractFileName(item.file)}</Text>{" "}
                      {/* Show filename */}
                      <br />
                      <Text type="secondary">{item.date}</Text>{" "}
                      {/* Display date */}
                    </List.Item>
                  )}
                />
              </Card>
            </Col>

            {/* Right Column - File Display */}
            <Col span={18}>
              {selectedFile ? (
                <Card
                  title="Selected File"
                  style={{
                    height: "100%",
                  }}
                >
                  <Image
                    src={selectedFile}
                    alt="Selected File"
                    style={{
                      maxWidth: "80%", // Restrict the max width of the image
                      maxHeight: "80vh", // Restrict the max height to 80% of viewport height
                      objectFit: "contain", // Maintain aspect ratio
                      margin: "0 auto", // Center the image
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
