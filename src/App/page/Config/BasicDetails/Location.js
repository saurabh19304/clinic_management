import React, { useState, useEffect } from "react";
import {
  Button,
  Input,
  Typography,
  Card,
  Space,
  Skeleton,
  message,
  Row,
  Col,
  Form,
  Spin,
} from "antd";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import BackButton from "../../../component/BackButton/BackButton";

const { TextArea } = Input;
const { Title, Text } = Typography;

// Validates that the embed code is a real iframe with a Google Maps src
const extractGoogleMapsSrc = (embedCode = "") => {
  if (!embedCode || typeof embedCode !== "string") return "";

  const iframeMatch = embedCode.match(/<iframe[^>]*src\s*=\s*"([^"]+)"[^>]*>/i);
  if (!iframeMatch) return "";

  const src = iframeMatch[1];

  // Must be an actual Google Maps embed URL
  const isValidGoogleMapsEmbed =
    /^https:\/\/www\.google\.com\/maps\/embed/i.test(src);

  return isValidGoogleMapsEmbed ? src : "";
};

const MapComponent = () => {
  const [form] = Form.useForm();
  const [embedLink, setEmbedLink] = useState("");
  const [iframeSrc, setIframeSrc] = useState("");
  const [iframeLoading, setIframeLoading] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [isPrefill, setIsPrefill] = useState(false);
  const [id, setId] = useState();

  useEffect(() => {
    getMapSettingsData();
  }, []);

  useEffect(() => {
    const newIframeSrc = extractGoogleMapsSrc(embedLink);

    if (newIframeSrc) {
      if (newIframeSrc !== iframeSrc) {
        setIframeLoading(true);
        setIframeError(false);
        setIframeSrc(newIframeSrc);
      }
    } else {
      // No valid src found — clear preview and stop any spinner
      setIframeSrc("");
      setIframeLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    setEmbedLink(data?.iframe || "");
  };

  const handleLinkChange = (event) => {
    const nextValue = event.target.value;
    setEmbedLink(nextValue);
    // re-trigger AntD validation live as the user types/pastes
    form.setFieldsValue({ embedLink: nextValue });
    form.validateFields(["embedLink"]);
  };

  const handleIframeLoad = () => {
    setIframeLoading(false);
    setIframeError(false);
  };

  const handleIframeError = () => {
    setIframeLoading(false);
    setIframeError(true);
    setIframeSrc("");
    message.error("Failed to load the map. Please check the embed link.");
  };

  // Validator: required AND must be a real Google Maps iframe embed
  const validateEmbedLink = (_, value) => {
    if (!value || value.trim() === "") {
      return Promise.reject(new Error("Please paste the embedded map link."));
    }

    const validSrc = extractGoogleMapsSrc(value);
    if (!validSrc) {
      return Promise.reject(
        new Error(
          "Invalid embed link. Please paste the full HTML <iframe> embed code copied from Google Maps.",
        ),
      );
    }

    return Promise.resolve();
  };

  const handleSubmit = async () => {
    const validSrc = extractGoogleMapsSrc(embedLink);
    if (!validSrc) {
      message.error(
        "Please paste a valid Google Maps embed link before submitting.",
      );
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

      if (isPrefill) {
        await axios.put(`/apiV1/map-setting/${id}/`, data);
      } else {
        await axios.post("/apiV1/map-setting/", data);
      }

      message.success("Map settings saved successfully");
      getMapSettingsData();
      navigate("/config/basic-details");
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
          <BackButton
            className="ml-4 my-2"
            onClick={() => navigate("/config/basic-details")}
          />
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
                validateTrigger={["onChange", "onBlur"]}
                rules={[{ validator: validateEmbedLink }]}
              >
                <div style={{ position: "relative" }}>
                  <TextArea
                    placeholder="Paste your embedded map link"
                    value={embedLink}
                    onChange={handleLinkChange}
                    autoSize={{ minRows: 2, maxRows: 4 }}
                    style={{ marginBottom: "20px" }}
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

              {(iframeSrc || iframeLoading) && (
                <Card style={{ marginBottom: "20px", position: "relative" }}>
                  {iframeLoading && (
                    <div style={{ minHeight: "400px", padding: "8px 0" }}>
                      <Skeleton active title={{ width: "40%" }} paragraph={{ rows: 8 }} />
                    </div>
                  )}
                  {iframeSrc ? (
                    <iframe
                      src={iframeSrc}
                      title="Clinic Location Map"
                      width="100%"
                      height="400"
                      loading="eager"
                      style={{
                        border: 0,
                        display: iframeLoading ? "none" : "block",
                      }}
                      allowFullScreen=""
                      aria-hidden="false"
                      tabIndex="0"
                      onLoad={handleIframeLoad}
                      onError={handleIframeError}
                    ></iframe>
                  ) : null}
                </Card>
              )}

              {!iframeSrc && !iframeLoading && embedLink?.trim() && (
                <Text type="danger" style={{ display: "block", marginBottom: "20px" }}>
                  No valid map preview could be generated from this link.
                </Text>
              )}

              <Card style={{ marginBottom: "20px", padding: "20px" }}>
                <Space direction="vertical" size="small">
                  <Row justify="space-between" align="middle" gutter={[12, 12]}>
                    <Col>
                      <Title level={4} style={{ margin: 0 }}>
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