import React, { useEffect, useState } from "react";
import {
  Form,
  Button,
  Row,
  Col,
  Typography,
  Card,
  message,
  Space,
  Upload,
  Popconfirm,
} from "antd";
import { useNavigate } from "react-router-dom";
import {
  FilePdfOutlined,
  FileImageOutlined,
  UploadOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import axios from "axios";

const { Title } = Typography;

const ProfileDocuments = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [{ id }] = useState(
    JSON.parse(localStorage.getItem("selectedDoctorDetails"))
  );
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState({
    file: [],
    education: [],
    experience: [],
  });

  useEffect(() => {
    getProfileData();
  }, []);

  const getProfileData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/image-gallery/`)
      .then((res) => {
        setDocuments(res.data);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  const handleUpload = (fileType) => {
    const formData = new FormData();
    fileList[fileType].forEach((file) => {
      formData.append("file", file);
      formData.append("file_type", fileType);
      formData.append("registration", id);
    });

    setLoading(true);
    axios
      .post(`/apiV1/image-gallery/`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then(() => {
        message.success(`Files uploaded successfully`);
        setFileList({ ...fileList, [fileType]: [] });
        getProfileData();
      })
      .catch((error) => {
        console.error(error);
        message.error(`File upload failed.`);
      })
      .finally(() => setLoading(false));
  };

  const handleDelete = (docId) => {
    setLoading(true);
    axios
      .delete(`/apiV1/image-gallery/${docId}/`)
      .then(() => {
        message.success("Document deleted successfully");
        getProfileData();
      })
      .catch((error) => {
        console.log(error);
        message.error("Failed to delete document");
      })
      .finally(() => setLoading(false));
  };

  const renderDocumentPreviews = (fileType) => {
    const relevantDocs = documents.filter(doc => doc.file_type === fileType);
    return (
      <Space direction="vertical" size="small" className="mt-2" style={{ width: '100%' }}>
        {relevantDocs.map((doc, index) => (
          <div key={doc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <a
              href={doc.file || doc.image}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center' }}
            >
              {doc.file?.endsWith('.pdf') ? <FilePdfOutlined /> : <FileImageOutlined />}
              <span style={{ marginLeft: '8px', textTransform: 'capitalize' }}>
                {`${fileType} Document ${index + 1}: ${doc.file_name || `File ${index + 1}`}`}
              </span>
            </a>
            <Popconfirm
              title="Are you sure you want to delete this document?"
              onConfirm={() => handleDelete(doc.id)}
              okText="Yes"
              cancelText="No"
            >
              <Button
                icon={<DeleteOutlined />}
                size="small"
                danger
              />
            </Popconfirm>
          </div>
        ))
        }
      </Space >
    );
  };

  const uploadProps = (fileType) => ({
    beforeUpload: (file) => {
      setFileList({
        ...fileList,
        [fileType]: [...fileList[fileType], file],
      });
      return false;
    },
    fileList: fileList[fileType],
    onRemove: (file) => {
      const index = fileList[fileType].indexOf(file);
      const newFileList = fileList[fileType].slice();
      newFileList.splice(index, 1);
      setFileList({
        ...fileList,
        [fileType]: newFileList,
      });
    },
    multiple: true,
  });

  return (
    <>
      <Row
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "10px",
        }}
      >
        <Col className="d-flex align-items-center">
          <Title level={3} className="ml-4 my-2">
            Documentary Details Proof To Verify
          </Title>
        </Col>
        <Col>
          <Button
            className="ml-4 my-2"
            type="primary"
            onClick={() => navigate('/config/doctor-profile')}
          >
            Go Back
          </Button>
        </Col>
      </Row>
      <Card className="m-4" style={{ backgroundColor: "#FAFAFA" }}>
        <Form form={form} id="form" layout="vertical">
          <Row gutter={12}>
            <Col xs={24} sm={24} md={24} lg={12} xl={12}>
              <Card className="w-100 m-2">
                <Form.Item label="Proof of Register Medical Practitioner (RMP)">
                  <Upload {...uploadProps("file")} multiple>
                    <Button icon={<UploadOutlined />}>Select RMP Documents</Button>
                  </Upload>
                  <Button
                    type="primary"
                    onClick={() => handleUpload("file")}
                    disabled={fileList.file.length === 0}
                    style={{ marginTop: '10px' }}
                  >
                    Upload RMP Documents
                  </Button>
                  {renderDocumentPreviews("file")}
                </Form.Item>
              </Card>
            </Col>
            <Col xs={24} sm={24} md={24} lg={12} xl={12}>
              <Card className="w-100 m-2">
                <Form.Item label="Proof of Education and Background">
                  <Upload {...uploadProps("education")} multiple>
                    <Button icon={<UploadOutlined />}>Select Education Documents</Button>
                  </Upload>
                  <Button
                    type="primary"
                    onClick={() => handleUpload("education")}
                    disabled={fileList.education.length === 0}
                    style={{ marginTop: '10px' }}
                  >
                    Upload Education Documents
                  </Button>
                  {renderDocumentPreviews("education")}
                </Form.Item>
              </Card>
            </Col>
            <Col xs={24} sm={24} md={24} lg={12} xl={12}>
              <Card className="w-100 m-2">
                <Form.Item label="Proof of Training and Experience">
                  <Upload {...uploadProps("experience")} multiple>
                    <Button icon={<UploadOutlined />}>Select Experience Documents</Button>
                  </Upload>
                  <Button
                    onClick={() => handleUpload("experience")}
                    disabled={fileList.experience.length === 0}
                    style={{ marginTop: '10px' }}
                    type="primary"
                  >
                    Upload Experience Documents
                  </Button>
                  {renderDocumentPreviews("experience")}
                </Form.Item>
              </Card>
            </Col>
          </Row>
        </Form>
      </Card>
    </>
  );
};

export default ProfileDocuments;