import React, { useEffect, useMemo, useState } from "react";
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

const DEFAULT_MEMBERSHIP_TYPES = [
  "National",
  "State",
  "Regional",
  "International",
  "Local",
];

const Membership = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { Title } = Typography;
  const { RangePicker } = DatePicker;
  const [loading, setLoading] = useState(false);
  const [membershipList, setMembershipList] = useState([]);
  const [currentCard, setCurrentCard] = useState();
  const [cityStateList, setCityStateList] = useState([]);
  const [cityStateLoading, setCityStateLoading] = useState(false);

  const sanitizeTextValue = (value = "") =>
    String(value).replace(/[^A-Za-z0-9\s.,-]/g, "");

  const handleTextInputChange = (fieldName, maxLength = 80) => (e) => {
    const sanitized = sanitizeTextValue(e?.target?.value).slice(0, maxLength);
    form.setFieldsValue({ [fieldName]: sanitized });
  };

  const validateCleanText = (fieldLabel) => (_, value) => {
    const trimmed = (value || "").trim();
    if (!trimmed) {
      return Promise.resolve();
    }
    if (!/[A-Za-z]/.test(trimmed)) {
      return Promise.reject(new Error(`${fieldLabel} must contain at least one letter`));
    }
    if (!/^[A-Za-z0-9\s.,-]+$/.test(trimmed)) {
      return Promise.reject(
        new Error(`${fieldLabel} can only contain letters, numbers, spaces, comma, dot and hyphen`)
      );
    }
    return Promise.resolve();
  };

  useEffect(() => {
    getMembershipData();
    getCityStateData();
  }, []);

  const membershipTypeOptions = useMemo(() => {
    return DEFAULT_MEMBERSHIP_TYPES.map((value) => ({
      label: value,
      value,
    }));
  }, []);

  const cityStateOptions = useMemo(() => {
    return [...new Set(cityStateList)].map((value) => ({
      label: value,
      value,
    }));
  }, [cityStateList]);

  const allowedMembershipTypes = useMemo(
    () => new Set(membershipTypeOptions.map((option) => option.value)),
    [membershipTypeOptions]
  );

  const allowedCityStates = useMemo(
    () => new Set(cityStateOptions.map((option) => option.value)),
    [cityStateOptions]
  );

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
      city,
      from_date: experience[0] ? dayjs(experience[0]).format("YYYY-MM-DD") : "",
      to_date: experience[1] ? dayjs(experience[1]).format("YYYY-MM-DD") : "",
    };

    if (!allowedMembershipTypes.has(membership_type)) {
      message.error("Please select a valid membership type from the dropdown.");
      return;
    }

    if (!allowedCityStates.has(city)) {
      message.error("Please select a valid city/state from the dropdown.");
      return;
    }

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

  const getCityStateData = async () => {
    setCityStateLoading(true);
    try {
      const res = await axios.get(`/apiV1/clinic-patient-city/`);
      const cityStateValues = (res?.data?.result ?? [])
        .map((item) => {
          if (typeof item === "string") return item;
          const cityName = item?.name ?? item?.city ?? item?.city_name ?? "";
          const stateName =
            item?.state?.name ?? item?.state_name ?? item?.state ?? "";
          if (cityName && stateName) return `${cityName}, ${stateName}`;
          return cityName || stateName || "";
        })
        .filter(Boolean);

      if (cityStateValues.length > 0) {
        setCityStateList([...new Set(cityStateValues)]);
        return;
      }

      throw new Error("No city data available");
    } catch (error) {
      try {
        const res = await axios.get(`/apiV1/state/`);
        const stateValues = (res?.data ?? [])
          .map((each) => each?.name ?? "")
          .filter(Boolean);
        setCityStateList([...new Set(stateValues)]);
      } catch (fallbackError) {
        setCityStateList([]);
      }
    } finally {
      setCityStateLoading(false);
    }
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
                  { validator: validateCleanText("Title") },
                ]}
              >
                <Input
                  placeholder="Title"
                  maxLength={80}
                  onChange={handleTextInputChange("title", 80)}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"membership_type"}
                label="Type"
                rules={[
                  { required: "true", message: "Please select membership type" },
                  {
                    validator: (_, value) => {
                      if (!value || allowedMembershipTypes.has(value)) {
                        return Promise.resolve();
                      }
                      return Promise.reject(
                        new Error("Select a valid type from dropdown only")
                      );
                    },
                  },
                ]}
              >
                <Select
                  placeholder="Select Type"
                  options={membershipTypeOptions}
                  showSearch
                  optionFilterProp="label"
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"specialty"}
                label="Specialty"
                rules={[
                  { required: "true", message: "Please enter specialty" },
                  { validator: validateCleanText("Specialty") },
                ]}
              >
                <Input
                  placeholder="Specialty"
                  maxLength={80}
                  onChange={handleTextInputChange("specialty", 80)}
                />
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
                  { required: "true", message: "Please select city/state" },
                  {
                    validator: (_, value) => {
                      if (!value || allowedCityStates.has(value)) {
                        return Promise.resolve();
                      }
                      return Promise.reject(
                        new Error("Select a valid city/state from dropdown only")
                      );
                    },
                  },
                ]}
              >
                <Select
                  placeholder="Select City with State"
                  options={cityStateOptions}
                  showSearch
                  optionFilterProp="label"
                  loading={cityStateLoading}
                />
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
                      currentCard === each?.id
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
