import React, { useState, useEffect } from "react";
import {
  Button,
  Input,
  Typography,
  Card,
  Space,
  message,
  Row,
  Col,
  Form,
  Spin,
} from "antd";
import { LeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const { TextArea } = Input;
const { Title, Text } = Typography;

const MapComponent = () => {
  const [form] = Form.useForm();
  const [embedLink, setEmbedLink] = useState("");
  const [iframeSrc, setIframeSrc] = useState("");
  const [iframeLoading, setIframeLoading] = useState(false);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [isPrefill, setIsPrefill] = useState(false);
  const [id, setId] = useState();

  useEffect(() => {
    getMapSettingsData();
  }, []);

  useEffect(() => {
    const extractSrcFromEmbed = (embedCode) => {
      const srcMatch = embedCode.match(/src\s*=\s*"([^"]+)"/);
      return srcMatch ? srcMatch[1] : "";
    };

    const newIframeSrc = extractSrcFromEmbed(embedLink);
    if (newIframeSrc && newIframeSrc !== iframeSrc) {
      setIframeLoading(true);
      setIframeSrc(newIframeSrc);
    }
  }, [embedLink]);

  const getMapSettingsData = () => {
    setLoading(true);
    const branch =
      JSON.parse(localStorage.getItem("selectedBranchDetails")) || {};
    axios
      .get(`/apiV1/map-setting/?branch=${branch.id}`)
      .then((res) => {
        if (res.status === 200 && res?.data?.length > 0) {
          prefillFormData(res?.data[0]);
          setIsPrefill(true);
          setId(res?.data[0]?.id);
        } else {
          setIsPrefill(false);
        }
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const prefillFormData = (data) => {
    form.setFieldsValue({
      embedLink: data?.iframe,
    });
    setEmbedLink(data?.iframe);
  };

  const handleLinkChange = (event) => {
    setEmbedLink(event.target.value);
  };

  const handleIframeLoad = () => {
    setIframeLoading(false);
  };

  const handleIframeError = () => {
    setIframeLoading(false);
    message.error("Failed to load the map. Please check the embed link.");
  };

  const handleSubmit = async () => {
    if (embedLink.trim() === "") {
      message.error("Please paste the embedded map link.");
      return;
    }

    setSubmitLoading(true);
    try {
      const branch =
        JSON.parse(localStorage.getItem("selectedBranchDetails")) || {};
      const data = {
        iframe: embedLink,
        branch: branch.id,
      };

      let response;
      if (isPrefill) {
        response = await axios.put(`/apiV1/map-setting/${id}/`, data);
      } else {
        response = await axios.post("/apiV1/map-setting/", data);
      }

      message.success("Map settings saved successfully");
      getMapSettingsData();
      navigate("/config/basic-details") 
    } catch (error) {
      console.error("Error submitting map settings:", error);
      message.error("Failed to save map settings");
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <>
      <Row
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "10px",
        }}
      >
        <Col>
          <Title level={3} className="ml-4 my-2">
            Establishment Location
          </Title>
        </Col>
        <Col>
          <Button
            className="ml-4 my-2"
            type="primary"
            icon={<LeftOutlined />}
            onClick={() => navigate("/config/basic-details")}
          >
            Back
          </Button>
        </Col>
      </Row>
      <Card
        style={{ backgroundColor: "#FAFAFA", margin: "30px" }}
        loading={loading}
      >
        <Form form={form} onFinish={handleSubmit}>
          <Row>
            <Col span={24}>
              <Text strong style={{ marginBottom: "10px", display: "block" }}>
                Where are you located?
              </Text>

              <Form.Item
                name="embedLink"
                rules={[
                  {
                    required: true,
                    message: "Please paste the embedded map link",
                  },
                ]}
              >
                <div style={{ position: "relative" }}>
                  <TextArea
                    placeholder="Paste your embedded map link"
                    value={embedLink}
                    onChange={handleLinkChange}
                    autoSize={{ minRows: 2, maxRows: 4 }}
                    style={{ marginBottom: "20px" }}
                    disabled={iframeLoading}
                  />
                  {iframeLoading && (
                    <div
                      style={{
                        position: "absolute",
                        top: "8px",
                        right: "8px",
                        zIndex: 2,
                      }}
                    >
                      <Spin size="small" />
                    </div>
                  )}
                </div>
              </Form.Item>

              {iframeSrc && (
                <Card style={{ marginBottom: "20px", position: "relative" }}>
                  {iframeLoading && (
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        backgroundColor: "rgba(255, 255, 255, 0.8)",
                        zIndex: 1,
                        minHeight: "400px",
                      }}
                    >
                      <Spin size="large" tip="Loading map..." />
                    </div>
                  )}
                  <iframe
                    src={iframeSrc}
                    title="Clinic Location Map"
                    width="100%"
                    height="400"
                    loading="eager"
                    style={{ 
                      border: 0,
                      opacity: iframeLoading ? 0.3 : 1,
                      transition: "opacity 0.3s ease"
                    }}
                    allowFullScreen=""
                    aria-hidden="false"
                    tabIndex="0"
                    onLoad={handleIframeLoad}
                    onError={handleIframeError}
                  ></iframe>
                </Card>
              )}

              <Card style={{ marginBottom: "20px", padding: "20px" }}>
                <Space direction="vertical" size="small">
                  <Row justify="space-between" align="middle" gutter={[12, 12]}>
                    <Col>
                      <Title
                        level={4}
                        style={{ margin: 0 }}
                      >
                        Instructions:
                      </Title>
                    </Col>
                    <Col>
                      <Button
                        type="primary"
                        size="middle"
                        style={{ minHeight: "38px", padding: "0 16px" }}
                        onClick={() =>
                          window.open("https://www.google.com/maps", "_blank")
                        }
                      >
                        Open Google Map
                      </Button>
                    </Col>
                  </Row>
                  <Space
                    direction="vertical"
                    size="small"
                    style={{ marginBottom: "20px", lineHeight: 1.7 }}
                  >
                    <Text style={{ lineHeight: 1.7 }}>
                      1. Click on the <strong>Open Google Map</strong> Button
                    </Text>
                    <Text style={{ lineHeight: 1.7 }}>
                      2. Select your Clinic/Hospital on the map.
                    </Text>
                    <Text style={{ lineHeight: 1.7 }}>
                      3. After selecting your hospital, click on the menu icon
                      (three lines) in the top-left corner of the sidebar.
                    </Text>
                    <Text style={{ lineHeight: 1.7 }}>
                      4. Select <strong>Share or embed link option</strong>.
                    </Text>
                    <Text style={{ lineHeight: 1.7 }}>
                      5. Click on <strong>Embed a map</strong> tab on it.
                    </Text>
                    <Text style={{ lineHeight: 1.7 }}>
                      6. Click on the <strong>Copy HTML</strong> option, then
                      paste it into the input field above.
                    </Text>
                  </Space>
                </Space>
              </Card>

              <Row justify="end">
                <Col>
                  <Form.Item style={{ marginBottom: 0 }}>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={submitLoading}
                      style={{ minHeight: "38px", minWidth: "112px", padding: "0 18px" }}
                    >
                      Submit
                    </Button>
                  </Form.Item>
                </Col>
              </Row>
            </Col>
          </Row>
        </Form>
      </Card>
    </>
  );
};

export default MapComponent;
