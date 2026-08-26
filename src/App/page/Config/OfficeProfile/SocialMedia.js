import React, { useEffect, useState } from "react";
import {
  ToTopOutlined,
  GlobalOutlined,
  GoogleOutlined,
  TwitterOutlined,
  YoutubeOutlined,
  FacebookOutlined,
  InstagramOutlined,
  LinkedinOutlined,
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
  message,
} from "antd";
import { useForm } from "antd/es/form/Form";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import BackButton from "../../../component/BackButton/BackButton";
import UploadImage from "../../../component/UploadImage";
import { useAuth } from "../../../../context/auth-context";


const SocialMedia = () => {
  const [form] = useForm();
  const navigate = useNavigate();
  const [isPrefill, setIsPrefill] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [announcementImg, setAnnouncementImg] = useState(null);
  const [id, setId] = useState();
  const authData = useAuth();

console.log(announcementImg);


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
      website: `https://welldonehealth.in/hospital-page/${authData.currUser.current_branch.slug}`,
      google_business: data?.google_business,
      facebook: data?.facebook,
      instagram: data?.instagram,
      youtube: data?.youtube,
      twitter: data?.twitter,
      linkedin: data?.linkedin, //fixes
    });
    setAnnouncementImg(data?.announcement ?? null); //from "" to null
  };


  const handleSubmit = () => {
    // create linkedin var
    const { website, google_business, facebook, instagram, twitter, youtube, linkedin } =
      form.getFieldsValue();
    let formData = new FormData();
    formData.append("website", website);

    if (announcementImg instanceof File) {
      formData.append("announcement", announcementImg, announcementImg.name);
    } else if (announcementImg === null) {
      formData.append("announcement", "");
    }

    formData.append("google_business", google_business || "");
    formData.append("facebook", facebook || "");
    formData.append("instagram", instagram || "");
    formData.append("youtube", youtube || "");
    formData.append("twitter", twitter || "");
    formData.append("linkedin", linkedin || ""); //fixes 

    setSubmitLoading(true);
    const apiCall = isPrefill
      ? axios.put(`/apiV1/page-setup/${id}/`, formData)
      : axios.post(`/apiV1/page-setup/`, formData);

    apiCall
      .then((res) => {
        getPageSetUpData();
        message.success("Successfully Submitted");
        navigate('/config/office-profile', { state: "3" });
      })
      .catch((error) => {
        console.log(error)
        message.error(
        error?.response?.data?.detail || "Failed to save. Please check the form"
      );
      })
      .finally(() => {
        setSubmitLoading(false);
      });
  };

  const validateUrl = (_, value) => {
    const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    if (!value || urlPattern.test(value)) {
      return Promise.resolve();
    }
    return Promise.reject('Please enter a valid URL');
  };
  console.log(formData);
  

  return (
    <>
      <Row className="m-4">
        <Col xs={22} sm={22} md={18}>
          <Typography.Title level={4}>Social Media</Typography.Title>
        </Col>
        <Col xs={2} sm={2} md={6} className="d-flex justify-content-end">
          <BackButton
            className="ml-4 my-2"
            onClick={() => {
              navigate('/config/office-profile', { state: "3" });
            }}
          />
        </Col>
      </Row>
      <Card style={{ backgroundColor: "#FAFAFA" }} loading={loading}>
        <Form form={form} id="form" layout="vertical" onFinish={handleSubmit}>
          <Row className="mb-4">
            <Col xs={24} sm={24} md={24} lg={24} xl={24}>
              <Card className="p-2 bg-light-subtle" title="Announcement">
                <Form.Item name="announcement" valuePropName="fileList">
                  <UploadImage
                    showDescription={false}
                    style={{
                      maxWidth: "350px",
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
              <Form.Item name={"website"} label="Website URL"
                rules={[
                  { validator: validateUrl }
                ]}>
                <Input
                  type="link"
                  placeholder="Website URL"
                  style={{ borderRadius: "5px" }}
                  prefix={<GlobalOutlined style={{ color: "#2a42c9" }} />}
                  disabled

                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="linkedin" label="Linkedin" rules={[
                { validator: validateUrl }
              ]} >
                <Input
                  placeholder="Website URL" //  fixe
                  style={{ borderRadius: "5px" }}
                  prefix={<LinkedinOutlined style={{ color: "#EA4335" }} />}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="facebook" label="Facebook" rules={[
                { validator: validateUrl }
              ]}>
                <Input
                  placeholder="Website URL"
                  style={{ borderRadius: "5px" }}
                  prefix={<FacebookOutlined style={{ color: "#1877F2" }} />}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={12} lg={8} xl={8} rules={[
              { validator: validateUrl }
            ]}>
              <Form.Item name="instagram" label="Instagram"  rules={[
                { validator: validateUrl }
              ]}>
                <Input
                  placeholder="Website URL"
                  style={{ borderRadius: "5px" }}
                  prefix={<InstagramOutlined style={{ color: "#E1306C" }} />}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="twitter" label="Twitter" rules={[
                { validator: validateUrl }
              ]}>
                <Input
                  placeholder="Website URL"
                  style={{ borderRadius: "5px" }}
                  prefix={<TwitterOutlined style={{ color: "#1DA1F2" }} />}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="youtube" label="Youtube" rules={[
                { validator: validateUrl }
              ]}>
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
