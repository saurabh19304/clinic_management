
import React, { useEffect, useState } from "react";
import {
  ArrowLeftOutlined,
  LinkOutlined,
  ToTopOutlined,
  DesktopOutlined,
  MobileOutlined,
} from "@ant-design/icons";
import {
  Tag,
  Form,
  Button,
  Card,
  Col,
  Row,
  Typography,
  Input,
  message,
  Tabs,
} from "antd";
import { useForm } from "antd/es/form/Form";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import UploadImage from "../../../component/UploadImage";

const Branding = () => {
  const [form] = useForm();
  const navigate = useNavigate();
  const [isPrefill, setIsPrefill] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [desktopBannerFile, setDesktopBannerFile] = useState(null);
  const [mobileBannerFile, setMobileBannerFile] = useState(null);
  const [id, setId] = useState();

  useEffect(() => {
    getPageSetUpData();
  }, []);

  const getPageSetUpData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/page-setup/`)
      .then((res) => {
        if (res.status === 200 && res?.data?.length > 0) {
          prefillFormData(res?.data[0]);
          setId(res?.data[0]?.id);
          setIsPrefill(true);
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
    setDesktopBannerFile(data?.desktop_banner_image);
    setMobileBannerFile(data?.mobile_banner_image);
    setLogoFile(data?.page_logo);
    form.setFieldsValue({ tagline: data?.tagline });
  };

  const handleSubmit = () => {
    const { tagline } = form.getFieldsValue();
    let formData = new FormData();

    if (logoFile instanceof File) {
      formData.append("page_logo", logoFile, logoFile.name);
    } else if (logoFile === null) {
      formData.append("page_logo", "");
    }

    if (desktopBannerFile instanceof File) {
      formData.append(
        "desktop_banner_image",
        desktopBannerFile,
        desktopBannerFile.name
      );
    } else if (desktopBannerFile === null) {
      formData.append("desktop_banner_image", "");
    }

    if (mobileBannerFile instanceof File) {
      formData.append(
        "mobile_banner_image",
        mobileBannerFile,
        mobileBannerFile.name
      );
    } else if (mobileBannerFile === null) {
      formData.append("mobile_banner_image", "");
    }

    if (tagline) {
      formData.append("tagline", tagline);
    } else {
      formData.append("tagline", "");
    }

    setSubmitLoading(true);

    const request = isPrefill
      ? axios.put(`/apiV1/page-setup/${id}/`, formData)
      : axios.post(`/apiV1/page-setup/`, formData);

    request
      .then((res) => {
        getPageSetUpData();
        message.success("Successfully Submitted");
        navigate("/config/office-profile", { state: "3" });
      })
      .catch((error) => {
        console.error("Error submitting form:", error);
        message.error("Error submitting form");
      })
      .finally(() => {
        setSubmitLoading(false);
      });
  };

  return (
    <>
      <Row className="m-4">
        <Col xs={22} sm={22} md={18}>
          <Typography.Title level={4}>Branding</Typography.Title>
        </Col>
        <Col xs={2} sm={2} md={6} className="d-flex justify-content-end">
          <Button
            className="ml-4 my-2"
            type={"primary"}
            onClick={() => {
              navigate("/config/office-profile", { state: "3" });
            }}
          >
            <ArrowLeftOutlined />
          </Button>
        </Col>
      </Row>
      <Card style={{ backgroundColor: "#FAFAFA" }} loading={loading}>
        <Form form={form} id="form" layout="vertical" onFinish={handleSubmit}>
          <Row gutter={18}>
            <Col xs={24} sm={24} md={24} lg={12} xl={12}>
              <Card
                className="p-2 bg-light-subtle"
                title="Page Logo"
                style={{ textAlign: "center" }}
              >
                <Form.Item
                  name="page_logo"
                  valuePropName="fileList"
                  extra="Your profile picture will appear when your practice is presented on Welldone Health, as well as next to your prescription, invoice, picture, videos, blogs, and comments."
                >
                  <UploadImage
                    showDescription={false}
                    style={{
                      maxWidth: "350px",
                      height: "300px",
                      margin: "auto",
                      padding: "auto",
                    }}
                    value={logoFile}
                    handleDeleteImage={() => {
                      setLogoFile(null);
                    }}
                    suffix={<ToTopOutlined />}
                    onChange={(e) => {
                      setLogoFile(e.target.files[0]);
                    }}
                  />
                </Form.Item>
              </Card>
            </Col>

            <Col xs={24} sm={24} md={24} lg={12} xl={12}>
              <Card
                className="p-2 bg-light-subtle"
                title="Banner Images"
                style={{ textAlign: "center" }}
              >
                <Tabs
                  defaultActiveKey="desktop"
                  items={[
                    {
                      key: "desktop",
                      label: (
                        <span>
                          <DesktopOutlined />
                          Desktop
                        </span>
                      ),
                      children: (
                        <Form.Item
                          name="desktop_banner_image"
                          valuePropName="fileList"
                          extra="This image will appear across the top of your Practice Profile on desktop devices."
                        >
                          <UploadImage
                            showDescription={false}
                            style={{
                              maxWidth: "350px",
                              height: "300px",
                              margin: "auto",
                              padding: "auto",
                            }}
                            value={desktopBannerFile}
                            handleDeleteImage={() => {
                              setDesktopBannerFile(null);
                            }}
                            suffix={<ToTopOutlined />}
                            onChange={(e) =>
                              setDesktopBannerFile(e.target.files[0])
                            }
                          />
                        </Form.Item>
                      ),
                    },
                    {
                      key: "mobile",
                      label: (
                        <span>
                          <MobileOutlined />
                          Mobile
                        </span>
                      ),
                      children: (
                        <Form.Item
                          name="mobile_banner_image"
                          valuePropName="fileList"
                          extra="This image will appear across the top of your Practice Profile on mobile devices."
                        >
                          <UploadImage
                            showDescription={false}
                            style={{
                              maxWidth: "350px",
                              height: "300px",
                              margin: "auto",
                              padding: "auto",
                            }}
                            value={mobileBannerFile}
                            handleDeleteImage={() => {
                              setMobileBannerFile(null);
                            }}
                            suffix={<ToTopOutlined />}
                            onChange={(e) =>
                              setMobileBannerFile(e.target.files[0])
                            }
                          />
                        </Form.Item>
                      ),
                    },
                  ]}
                />
              </Card>
            </Col>
            <Col xs={24} sm={24} md={12} lg={12} xl={12} className="m-2">
              <Form.Item name={"tagline"} label="Tag Line">
                <Input placeholder="Tag Line" />
              </Form.Item>
            </Col>
          </Row>
          <div className="d-flex justify-content-end mt-4">
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                form={"form"}
                loading={submitLoading}
              >
                Submit
              </Button>
            </Form.Item>
          </div>
        </Form>
      </Card>
    </>
  );
};

export default Branding;