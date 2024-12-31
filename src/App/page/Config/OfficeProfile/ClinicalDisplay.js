import React, { useEffect, useState } from "react";
import {
  ArrowLeftOutlined,
  DeleteTwoTone,
  EyeTwoTone,
  HomeOutlined,
  CloseSquareFilled,
  MessageOutlined,
  EyeInvisibleTwoTone,
} from "@ant-design/icons";
import { Form, Button, Card, Col, Row, Typography, Input, message } from "antd";
import { useForm } from "antd/es/form/Form";
import { useNavigate } from "react-router-dom";
import MyTinyEditor from "../../../component/UtilComponents/MyTinyMCE";
import axios from "axios";

const ClinicalDisplay = () => {
  const [form] = useForm();
  const { Title } = Typography;
  const navigate = useNavigate();
  const [selectedBranch] = useState(
    JSON.parse(localStorage.getItem("selectedBranchDetails"))
  );
  const [isPreview, setIsPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isPrefill, setIsPrefill] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [subject, setSubjct] = useState("");
  const [message, setMessage] = useState("");
  const [statement, setStatement] = useState("");
  const [id, setId] = useState("");

  useEffect(() => {
    getPageSetUpData();
  }, []);

  const handleSubmit = () => {
    let formData = new FormData();

    formData.append("display_message", message);
    formData.append("statement", statement);
    formData.append("subject", subject);
    setSubmitLoading(true);
    if (isPrefill) {
      axios
        .put(`/apiV1/page-setup/${id}/`, formData)
        .then((res) => {
          getPageSetUpData();
          // message.success("Submitted successfully");
          navigate('/config/office-profile', { state: "3" });
        })
        .catch((error) => console.log(error))
        .finally(() => {
          setSubmitLoading(false);
        });
    } else {
      axios
        .post(`/apiV1/page-setup/`, formData)
        .then((res) => {
          getPageSetUpData();
          // message.success("Submitted successfully");
          navigate('/config/office-profile', { state: "3" });
        })
        .catch((error) => console.log(error))
        .finally(() => {
          setSubmitLoading(false);
        });
    }
  };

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
      message: data?.display_message,
      statement: data?.statement,
    });
    setStatement(data?.statement ?? "");
    setMessage(data?.display_message ?? "");
    setSubjct(data?.subject ?? "")
  };

  const handlePreviewClick = () => {
    if (!isPreview) {
      let value = form.getFieldsValue();
      setIsPreview(true);
    } else {
      setIsPreview(false);
    }
  };

  const handleEditorChange = (content) => {
    setStatement(content);
  };

  return (
    <>
      <Row className="m-3">
        <Col xs={22} sm={22} md={18}>
          <Typography.Title level={4}>Clinical Display</Typography.Title>
        </Col>
        <Col xs={2} sm={2} md={6} className="d-flex justify-content-end">
          <Button
            className="ml-4 my-2"
            type={"primary"}
            onClick={() => {
              navigate('/config/office-profile', { state: "3" });
            }}
          >
            <ArrowLeftOutlined />
          </Button>
        </Col>
      </Row>
      <Card
        style={{ backgroundColor: "#FAFAFA" }}
        loading={loading}
        className="p-2"
      >
        <Form form={form} id="form" layout="vertical" onFinish={handleSubmit}>
          <Row gutter={12} className="ml-2">
            <Col span={24}>
              <Card
                title={
                  <Input
                    value={subject}
                    bordered={false}
                    className="m-0 p-0"
                    style={{ fontWeight: '500' }}
                    placeholder="Subject"
                    onChange={(e) => setSubjct(e.target.value)}
                  />
                }
                extra={[
                  <Button
                    icon={
                      isPreview ? (
                        <EyeInvisibleTwoTone twoToneColor="#5CB85C" />
                      ) : (
                        <EyeTwoTone twoToneColor="#5CB85C" />
                      )
                    }
                    onClick={handlePreviewClick}
                  >
                    Preview
                  </Button>,
                ]}
              >
                <Form.Item name="message">
                  <Input.TextArea
                    value={message}
                    rows={3}
                    placeholder="Message"
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </Form.Item>
                <Col className="text-right">
                  <Button
                    onClick={() => {
                      setMessage("");
                      setSubjct("");
                      form.resetFields();
                    }}
                    icon={<DeleteTwoTone twoToneColor="#FF0000" />}
                  />
                </Col>
              </Card>
            </Col>
            {isPreview && (
              <Col span={24} className="mt-3">
                <Card
                  title="Preview"
                  extra={[
                    <CloseSquareFilled
                      onClick={() => setIsPreview(false)}
                      style={{ fontSize: "20px", color: "red" }}
                    />,
                  ]}
                >
                  <Col style={{ margin: "0px", padding: "0px" }}>
                    <Title level={4}>{subject ? subject : "Subject"}</Title>
                    <Typography
                      style={{ margin: "0px", padding: "0px" }}
                      level={5}
                    >
                      <HomeOutlined style={{ color: 'red' }} />
                      &nbsp;&nbsp;
                      {`Message from the office of ${selectedBranch?.establishment_name} ${selectedBranch?.branch}`}
                    </Typography>
                    <Typography
                      style={{ margin: "0px", padding: "0px" }}
                      level={5}
                    >
                      <MessageOutlined style={{ color: 'green' }} />
                      &nbsp;&nbsp;{message ? message : "message"}
                    </Typography>
                  </Col>
                </Card>
              </Col>
            )}

            <Col span={24} className="mt-4">
              <Card className="p-2 bg-light-subtle" title={"Statement"}>
                <MyTinyEditor
                  id={"statement"}
                  content={statement}
                  handleEditorChange={handleEditorChange}
                  setOpenEditor={false}
                  placeholder={"Add statement"}
                />
              </Card>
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

export default ClinicalDisplay;
