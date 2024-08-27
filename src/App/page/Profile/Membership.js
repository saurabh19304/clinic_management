import React, { useEffect, useState } from "react";
import {
  Form,
  Input,
  DatePicker,
  Select,
  Button,
  Row,
  Col,
  Typography,
  Card,
  Tag,
  message,
  Image,
} from "antd";
import { useNavigate } from "react-router-dom";
import {
  BankOutlined,
  BookOutlined,
  EnvironmentOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import experienceImg from "../Profile/Images/experienceIcon.webp";
import axios from "axios";
import dayjs from "dayjs";

const Membership = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { Title } = Typography;
  const { RangePicker } = DatePicker;
  const [loading, setLoading] = useState(false);
  const [membershipList, setMembershipList] = useState([]);
  const [currentCard, setCurrentCard] = useState();

  useEffect(() => {
    getMembershipData();
  }, []);

  const handleRemoveMembership = (id) => {
    axios
      .delete(`/apiV1/membership/${id}/`)
      .then((res) => {
        message.success("Deleted Successfully");
        getMembershipData();
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setCurrentCard("");
        form.resetFields();
      });
  };

  const handleAddMembership = () => {
    const {
      title,
      membership_type,
      organisation,
      specialty,
      city,
      experience,
    } = form.getFieldsValue();

    let obj = {
      title,
      membership_type,
      organisation,
      specialty,
      organisation,
      city,
      from_date: experience[0] ? dayjs(experience[0]).format("YYYY-MM-DD") : "",
      to_date: experience[1] ? dayjs(experience[1]).format("YYYY-MM-DD") : "",
    };

    if (currentCard) {
      axios
        .put(`/apiV1/membership/${currentCard}/`, obj)
        .then((res) => {
          message.success("Updated Successfully");
          getMembershipData();
        })
        .catch((error) => console.log(error))
        .finally(() => {
          setCurrentCard("");
          form.resetFields();
        });
    } else {
      axios
        .post(`/apiV1/membership/`, obj)
        .then((res) => {
          message.success("Submitted Successfully");
          getMembershipData();
        })
        .catch((error) => console.log(error))
        .finally(() => form.resetFields());
    }
  };

  const getMembershipData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/membership/`)
      .then((res) => {
        setMembershipList(res?.data);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  const handleCardClick = (data) => {
    setCurrentCard(data?.id);
    form.setFieldsValue({
      title: data?.title ?? "",
      membership_type: data?.membership_type ?? "",
      specialty: data?.specialty ?? "",
      organisation: data?.organisation ?? "",
      city: data?.city ?? "",
      experience: [
        data?.from_date ? dayjs(data?.from_date) : "",
        data?.to_date ? dayjs(data?.to_date) : "",
      ],
    });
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
        <Col className="d-flex align-items-center">
          <Title level={3} className="ml-4 my-2">
            Membership
          </Title>
        </Col>
        <Col>
          <Button
            className="ml-4 my-2"
            type={"primary"}
            onClick={() => {
              navigate('/config/doctor-profile');
            }}
          >
            Go Back{" "}
          </Button>
        </Col>
      </Row>
      <Card
        className="m-4"
        loading={loading}
        style={{ backgroundColor: "#FAFAFA" }}
      >
        <Form
          form={form}
          id="form"
          layout="vertical"
          onFinish={handleAddMembership}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"title"}
                label="Title"
                rules={[
                  {
                    required: "true",
                    message: "Please enter membership title",
                  },
                ]}
              >
                <Input placeholder="Title" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"membership_type"}
                label="Type"
                rules={[
                  { required: "true", message: "Please enter membership type" },
                ]}
              >
                <Input placeholder="Type" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"specialty"}
                label="Specialty"
                rules={[
                  { required: "true", message: "Please enter specialty" },
                ]}
              >
                <Input placeholder="Specialty" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"organisation"}
                label="Name of Organization"
                rules={[
                  { required: "true", message: "Please enter organization" },
                ]}
              >
                <Input placeholder="Name of Organization" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"city"}
                label="City with State"
                rules={[
                  { required: "true", message: "Please enter city/state" },
                ]}
              >
                <Input placeholder="City with State" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name="experience"
                label="Duration of Experiecnce"
                rules={[
                  { required: "true", message: "Please enter experience" },
                ]}
              >
                <RangePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>

            <Col
              xs={24}
              sm={12}
              md={8}
              lg={8}
              xl={8}
              style={{ display: "flex", alignItems: "center" }}
            >
              <Button type="primary" htmlType="submit" form="form">
                ADD
              </Button>
            </Col>
          </Row>

          <Row className="mt-4" gutter={12}>
            {membershipList?.length > 0 &&
              membershipList?.map((each) => (
                <Col xs={24} sm={24} md={12} lg={8} xl={8}>
                  <Card
                    style={{ marginBottom: "10px" }}
                    className={`${
                      currentCard == each?.id
                        ? "border border-5 border-secondary"
                        : ""
                    }`}
                    onClick={() => handleCardClick(each)}
                  >
                    <Row>
                      <Col span={24} className="d-flex justify-content-end">
                        <DeleteOutlined
                          className="th-20 text-danger"
                          onClick={() => handleRemoveMembership(each?.id)}
                        />
                      </Col>
                      <Col span={24} className="d-flex">
                        <Image
                          width={"50px"}
                          src={experienceImg}
                          preview={false}
                        />
                        <div className="ml-4">
                          <Title level={4}>{each?.title}</Title>
                          <p>{each?.membership_type}</p>
                        </div>
                      </Col>
                      <Col span={24} className="d-flex mt-2">
                        <BankOutlined className="mr-3 th-24 text-secondary" />
                        <Title level={5}>{each?.organisation}</Title>
                      </Col>
                      <Col span={24} className="d-flex mt-2">
                        <BookOutlined className="mr-3 th-24 text-secondary" />
                        <Title level={5}>{each?.specialty}</Title>
                      </Col>
                      <Col span={24} className="d-flex mt-2">
                        <EnvironmentOutlined className="mr-3 th-24 text-secondary" />
                        <Title level={5}>{each?.city}</Title>
                      </Col>
                      <Col span={24} className="d-flex mt-2">
                        <BookOutlined className="mr-3 th-24 text-secondary" />
                        <Title level={5}>
                          {each?.from_date} to {each?.to_date}
                        </Title>
                      </Col>
                    </Row>
                  </Card>
                </Col>
              ))}
          </Row>
        </Form>
      </Card>
    </>
  );
};

export default Membership;
