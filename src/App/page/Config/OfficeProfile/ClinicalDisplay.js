import React, { useEffect, useState } from "react";
import {
  DeleteTwoTone,
  EyeTwoTone,
  HomeOutlined,
  CloseSquareFilled,
  MessageOutlined,
  EyeInvisibleTwoTone,
} from "@ant-design/icons";
import { Form, Button, Card, Col, Row, Typography, Input,message } from "antd";
import { useForm } from "antd/es/form/Form";
import { useNavigate } from "react-router-dom";
import MyTinyEditor from "../../../component/UtilComponents/MyTinyMCE";
import axios from "axios";
import BackButton from "../../../component/BackButton/BackButton";

const SUBJECT_PATTERN = /^(?=.*[A-Za-z])[A-Za-z0-9][A-Za-z0-9\s.,&()'/-]{1,99}$/;
const sanitizeSubjectInput = (value = "") =>
  value.replace(/[^A-Za-z0-9\s.,&()'/-]/g, "");

const ClinicalDisplay = () => {
  const [form] = useForm();
  const { Title, Text } = Typography;
  const navigate = useNavigate();
  const [selectedBranch] = useState(
    JSON.parse(localStorage.getItem("selectedBranchDetails"))
  );
  const [isPreview, setIsPreview] = useState(true);
  const [loading, setLoading] = useState(false);
  const [isPrefill, setIsPrefill] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [subject, setSubjct] = useState("");
  const [ismessage, setIsMessage] = useState(""); //  fixes
  const [statement, setStatement] = useState("");
  const [id, setId] = useState("");
  const [subjectError, setSubjectError] = useState("");

  useEffect(() => {
    getPageSetUpData();
  }, []);

  const validateSubject = (value) => {
    const trimmedValue = value?.trim().replace(/\s+/g, " ");

    if (!trimmedValue) {
      return "Please enter a subject";
    }

    if (!SUBJECT_PATTERN.test(trimmedValue)) {
      return "Subject must contain meaningful text and can only use letters, numbers, spaces, and . , & ( ) ' / -";
    }

    if (/^\d+$/.test(trimmedValue)) {
      return "Subject cannot contain only numbers";
    }

    if (/\d{4,}/.test(trimmedValue)) {
      return "Subject cannot contain long numeric sequences";
    }

    if (/[.,&()'/-]\d{2,}$/.test(trimmedValue) || /\d{2,}$/.test(trimmedValue)) {
      return "Subject should not end with random numbers";
    }

    const lettersOnly = trimmedValue.replace(/[^A-Za-z]/g, "");
    if (lettersOnly.length < 3) {
      return "Subject must contain meaningful text";
    }

    return null;
  };

  const handleSubjectChange = (value) => {
    const sanitizedValue = sanitizeSubjectInput(value);
    setSubjct(sanitizedValue);

    if (!sanitizedValue.trim()) {
      setSubjectError("");
      return;
    }

    setSubjectError(validateSubject(sanitizedValue) || "");
  };

  const handleSubmit = () => {
    const normalizedSubject = subject?.trim().replace(/\s+/g, " ");
    const subjectError = validateSubject(normalizedSubject);

    if (subjectError) {
      setSubjectError(subjectError);
      message.error(subjectError);
      return;
    }

    let formData = new FormData();

    formData.append("display_message",ismessage); //fix
    formData.append("statement", statement);
    formData.append("subject", normalizedSubject);
    setSubmitLoading(true);
    if (isPrefill) {
      axios
        .put(`/apiV1/page-setup/${id}/`, formData)
        .then((res) => {
          getPageSetUpData();
          message.success("Submitted successfully");
          navigate('/config/office-profile', { state: "3" });
        })
        .catch((error) => {
          console.log(error)
          message.error(error)
         
        })
        .finally(() => {
          setSubmitLoading(false);
        });
    } else {
      axios
        .post(`/apiV1/page-setup/`, formData)
        .then((res) => {
          getPageSetUpData();
          message.success("Submitted successfully");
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
      ismessage: data?.display_message, //fix
      statement: data?.statement,
    });
    setStatement(data?.statement ?? "");
    setIsMessage(data?.display_message ?? "");
    setSubjct(sanitizeSubjectInput(data?.subject ?? ""));
  };

  const handlePreviewClick = () => {
    if (!isPreview) {
      const subjectError = validateSubject(subject);
      if (subjectError) {
        setSubjectError(subjectError);
        message.error(subjectError);
        return;
      }
      setIsPreview(true);
    }
    
     else {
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
          <BackButton
            className="ml-4 my-2"
            onClick={() => {
              navigate('/config/office-profile', { state: "3" });
            }}
          />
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
                  <div>
                    <Input
                      value={subject}
                      bordered={false}
                      className="m-0 p-0"
                      style={{ fontWeight: '500' }}
                      placeholder="Subject"
                      maxLength={100}
                      onChange={(e) => handleSubjectChange(e.target.value)}
                      onBlur={() => setSubjectError(validateSubject(subject) || "")}
                    />
                    {subjectError ? (
                      <Text type="danger" style={{ fontSize: 12 }}>
                        {subjectError}
                      </Text>
                    ) : null}
                  </div>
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
                <Form.Item name="ismessage">
                  <Input.TextArea
                    value={ismessage}
                    rows={3}
                    placeholder="Message"
                    onChange={(e) => setIsMessage(e.target.value)}
                  />
                </Form.Item>
                <Col className="text-right">
                  <Button
                    onClick={() => {
                     setIsMessage("");
                      setSubjct("");
                      setSubjectError("");
                      form.resetFields();
                    }}
                    icon={<DeleteTwoTone twoToneColor="#FF0000" />}
                  />
                </Col>
              </Card>
            </Col>
            {isPreview === true && (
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
                      &nbsp;&nbsp;{ismessage ? ismessage : "ismessage"}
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
