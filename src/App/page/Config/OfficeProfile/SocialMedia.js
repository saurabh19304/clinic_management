import React, { useEffect, useState } from "react";
import {
  ArrowLeftOutlined,
  ToTopOutlined,
  GlobalOutlined,
  GoogleOutlined,
  TwitterOutlined,
  YoutubeOutlined,
  FacebookOutlined,
  InstagramOutlined,
  LinkOutlined,
} from "@ant-design/icons";
import {
  Image,
  Tag,
  Form,
  Button,
  Card,
  Col,
  Row,
  Typography,
  Input,
} from "antd";
import { useForm } from "antd/es/form/Form";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import UploadImage from "../../../component/UploadImage";

const SocialMedia = () => {
  const [form] = useForm();
  const navigate = useNavigate();
  const [isPrefill, setIsPrefill] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [announcementImg, setAnnouncementImg] = useState(null);
  const [announcementImgUrl, setAnnouncementImgUrl] = useState("");
  const [id, setId] = useState();

  useEffect(() => {
    form.setFieldsValue({
      website: "https://welldonehealth.in/",
      facebook: "https://www.facebook.com/",
      youtube: "https://www.youtube.com/",
      twitter: "https://www.twitter.com/",
      instagram: "https://www.instagram.com/",
    });
    getPageSetUpData();
  }, []);

  const getPageSetUpData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/page-setup/`)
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
      website: data?.website,
      google_business: data?.google_business,
      facebook: data?.facebook,
      instagram: data?.instagram,
      youtube: data?.youtube,
      twitter: data?.twitter,
    });
    setAnnouncementImg(data?.announcement ?? "");
  };

  // const handleSubmit = () => {
  //   const { website, google_business, facebook, instagram, twitter, youtube } =
  //     form.getFieldsValue();
  //   let formData = new FormData();
  //   formData.append("website", website);
  //   if (typeof announcementImg == "object") {
  //     formData.append("announcement", announcementImg, announcementImg?.name);
  //   }
  //   formData.append("google_business", google_business);
  //   formData.append("facebook", facebook);
  //   formData.append("instagram", instagram);
  //   formData.append("youtube", youtube);
  //   formData.append("twitter", twitter);
  //   setSubmitLoading(true);
  //   if (isPrefill) {
  //     axios
  //       .put(`/apiV1/page-setup/${id}/`, formData)
  //       .then((res) => {
  //         getPageSetUpData();
  //       })
  //       .catch((error) => console.log(error))
  //       .finally(() => {
  //         setSubmitLoading(false);
  //       });
  //   } else {
  //     axios
  //       .post(`/apiV1/page-setup/`, formData)
  //       .then((res) => {
  //         getPageSetUpData();
  //       })
  //       .catch((error) => console.log(error))
  //       .finally(() => {
  //         setSubmitLoading(false);
  //       });
  //   }
  // };

  const handleSubmit = () => {
    const { website, google_business, facebook, instagram, twitter, youtube } =
      form.getFieldsValue();
    let formData = new FormData();
    formData.append("website", website);

    if (announcementImg && announcementImg instanceof File) {
      formData.append("announcement", announcementImg, announcementImg.name);
    } else if (announcementImg === null) {
      formData.append("announcement", "");
    }

    formData.append("google_business", google_business || "");
    formData.append("facebook", facebook || "");
    formData.append("instagram", instagram || "");
    formData.append("youtube", youtube || "");
    formData.append("twitter", twitter || "");

    setSubmitLoading(true);
    const apiCall = isPrefill
      ? axios.put(`/apiV1/page-setup/${id}/`, formData)
      : axios.post(`/apiV1/page-setup/`, formData);

    apiCall
      .then((res) => {
        getPageSetUpData();
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setSubmitLoading(false);
      });
  };
  return (
    <>
      <Row className="m-4">
        <Col xs={22} sm={22} md={18}>
          <Typography.Title level={4}>Social Media</Typography.Title>
        </Col>
        <Col xs={2} sm={2} md={6} className="d-flex justify-content-end">
          <Button
            className="ml-4 my-2"
            type={"primary"}
            onClick={() => {
              navigate(-1, { state: "3" });
            }}
          >
            <ArrowLeftOutlined />
          </Button>
        </Col>
      </Row>
      <Card style={{ backgroundColor: "#FAFAFA" }} loading={loading}>
        <Form form={form} id="form" layout="vertical" onFinish={handleSubmit}>
          <Row className="mb-4">
            <Col xs={24} sm={24} md={12} lg={12} xl={12}>
              <Card className="p-2 bg-light-subtle" title="Announcement">
                <Form.Item name="announcement" valuePropName="fileList">
                  <UploadImage
                    showDescription={false}
                    style={{
                      maxWidth: "250px",
                      margin: "auto",
                      padding: "auto",
                    }}
                    value={announcementImg}
                    handleDeleteImage={() => {
                      setAnnouncementImg(null);
                    }}
                    suffix={<ToTopOutlined />}
                    onChange={(e) => setAnnouncementImg(e.target.files[0])}
                  />
                  {/* <input type='file'
                                        suffix={<ToTopOutlined />} placeholder='Logo'
                                        onChange={(e) => setAnnouncementImg(e.target.files[0])} /> */}
                </Form.Item>
                {/* {announcementImgUrl ? <a href={announcementImgUrl}><Tag color="blue" icon={<LinkOutlined />}>View Image</Tag></a> : ''} */}
              </Card>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name={"website"} label="Website URL">
                <Input
                  type="link"
                  placeholder="Website URL"
                  style={{ borderRadius: "5px" }}
                  prefix={<GlobalOutlined style={{ color: "#2a42c9" }} />}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="google_business" label="Google Business">
                <Input
                  placeholder="Website URL"
                  style={{ borderRadius: "5px" }}
                  prefix={<GoogleOutlined style={{ color: "#EA4335" }} />}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="facebook" label="Facebook">
                <Input
                  placeholder="Website URL"
                  style={{ borderRadius: "5px" }}
                  prefix={<FacebookOutlined style={{ color: "#1877F2" }} />}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="instagram" label="Instagram">
                <Input
                  placeholder="Website URL"
                  style={{ borderRadius: "5px" }}
                  prefix={<InstagramOutlined style={{ color: "#E1306C" }} />}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="twitter" label="Twitter">
                <Input
                  placeholder="Website URL"
                  style={{ borderRadius: "5px" }}
                  prefix={<TwitterOutlined style={{ color: "#1DA1F2" }} />}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="youtube" label="Youtube">
                <Input
                  placeholder="Website URL"
                  style={{ borderRadius: "5px" }}
                  prefix={<YoutubeOutlined style={{ color: "#FF0000" }} />}
                />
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

export default SocialMedia;
