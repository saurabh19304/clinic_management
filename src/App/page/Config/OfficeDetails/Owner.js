import React, { useEffect, useState } from "react";
import {
  Card,
  Typography,
  Row,
  Col,
  Button,
  Form,
  Input,
  Select,
  Checkbox,
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useForm } from "antd/es/form/Form";
import axios from "axios";
import dayjs from "dayjs";

const Owner = () => {
  const { Title } = Typography;
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form] = useForm();
  const [checkboxForm] = useForm();
  const [stateList, setStateList] = useState([]);
  const [registrationData, setRegistrationData] = useState("");
  const [ownerDetails, setOwnerDetails] = useState("");
  const [isPrefill, setIsPrefill] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [idProofOptionsList, setIdProofOptionsList] = useState([
    { name: "Aadhar Card", value: "aadhar_card" },
    { name: "Pan Card", value: "pan_card" },
    { name: "Voter Id", value: "voter_id" },
    { name: "Passport", value: "Passport" },
    { name: "Driving License", value: "driving_license" },
  ]);
  const [isSameAsClinicalEstablishment, setIsSameAsClinicalEstablishment] =
    useState(false);
  const [id, setId] = useState("");

  const getDigitsFromEvent = (e) => (e?.target?.value || "").replace(/\D/g, "");
  const getProofNumberFromEvent = (e) =>
    (e?.target?.value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const digitsOnly = (value = "") => String(value).replace(/\D/g, "");
  const alphaNumericUpper = (value = "") =>
    String(value).toUpperCase().replace(/[^A-Z0-9]/g, "");

  const handleDigitsInputChange = (fieldName, maxLength) => (e) => {
    const sanitizedValue = digitsOnly(e?.target?.value).slice(0, maxLength);
    form.setFieldsValue({ [fieldName]: sanitizedValue });
  };

  const handleProofInputChange = (e) => {
    const sanitizedValue = alphaNumericUpper(e?.target?.value).slice(0, 20);
    form.setFieldsValue({ id_number: sanitizedValue });
  };

  const validateIdProofNumber = (_, value) => {
    const selectedIdProof = form.getFieldValue("id_proff");
    if (!value) {
      return Promise.reject(new Error("Please enter proof no."));
    }
    if (!selectedIdProof) {
      return Promise.reject(new Error("Please select ID proof type first."));
    }

    const normalizedValue = value.toUpperCase().trim();

    const validationMap = {
      aadhar_card: {
        regex: /^\d{12}$/,
        message: "Aadhaar number must be 12 digits",
      },
      pan_card: {
        regex: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
        message: "PAN must be in format AAAAA9999A",
      },
      voter_id: {
        regex: /^[A-Z]{3}[0-9]{7}$/,
        message: "Voter ID must be in format AAA9999999",
      },
      Passport: {
        regex: /^[A-Z]{1}[0-9]{7}$/,
        message: "Passport number must be in format A1234567",
      },
      driving_license: {
        regex: /^[A-Z0-9]{8,20}$/,
        message: "Driving license must be 8 to 20 alphanumeric characters",
      },
    };

    const selectedValidation = validationMap[selectedIdProof];
    if (!selectedValidation) {
      return Promise.resolve();
    }

    if (!selectedValidation.regex.test(normalizedValue)) {
      return Promise.reject(new Error(selectedValidation.message));
    }

    return Promise.resolve();
  };

  const handleSubmit = (values) => {
    setSubmitLoading(true);
    if (isPrefill) {
      axios
        .put(`/apiV1/owner-details/${id}/`, values)
        .then((res) => {
          getRegistrationData();
          navigate("/config/office-details", { state: "4" });
              message.success("Successfully Submitted");
        })
        .catch((error) => console.log(error))
        .finally(() => {
          setSubmitLoading(false);
        });
    } else {
      axios
        .post(`/apiV1/owner-details/`, values)
        .then((res) => {
          getRegistrationData();
              message.success("Successfully Submitted");
          navigate("/config/office-details", { state: "4" });
        })
        .catch((error) => console.log(error))
        .finally(() => {
          setSubmitLoading(false);
        });
    }
  };

  useEffect(() => {
    getStateList();
    getRegistrationData();
    getOwnersDetails();
  }, []);

  useEffect(() => {
    if (isSameAsClinicalEstablishment) {
      prefillData(registrationData);
    } else {
      form.resetFields();
    }
  }, [isSameAsClinicalEstablishment]);

  const prefillData = (data) => {
    form.setFieldsValue({
      name: data?.establishment_name,
      address: data?.address,
      state: data?.state,
      district: data?.district,
      city: data?.city,
      pincode: digitsOnly(data?.pincode).slice(0, 6),
      std_code: digitsOnly(data?.std_code).slice(0, 6),
      telephone: digitsOnly(data?.telephone).slice(0, 12),
      email: data?.email,
    });
  };

  const prefillOwnerData = (data) => {
    form.setFieldsValue({
      name: data?.name,
      address: data?.address,
      state: data?.state,
      district: data?.district,
      city: data?.city,
      pincode: digitsOnly(data?.pincode).slice(0, 6),
      phone: digitsOnly(data?.phone).slice(0, 10),
      std_code: digitsOnly(data?.std_code).slice(0, 6),
      telephone: digitsOnly(data?.telephone).slice(0, 12),
      email: data?.email,
      id_proff: data?.id_proff,
      id_number: alphaNumericUpper(data?.id_number).slice(0, 20),
    });
  };

  const getRegistrationData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/government/`)
      .then((res) => {
        if (res.status === 200 && res?.data?.length > 0) {
          setRegistrationData(res?.data[0]);
        }
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const getOwnersDetails = () => {
    setLoading(true);
    axios
      .get(`/apiV1/owner-details/`)
      .then((res) => {
        if (res.status === 200 && res?.data?.length > 0) {
          setOwnerDetails(res?.data[0]);
          setIsPrefill(true);
          prefillOwnerData(res?.data[0]);
          setId(res?.data[0]?.id);
        }
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const getStateList = () => {
    axios
      .get(`/apiV1/state/`)
      .then((res) => {
        setStateList(res?.data);
      })
      .catch((error) => console.log(error));
  };

  const stateOptions = stateList?.map((each) => (
    <option id={each.id} value={each?.id}>
      {each?.name}
    </option>
  ));
  const idProofOptions = idProofOptionsList?.map((each) => (
    <option id={each.id} value={each?.value}>
      {each?.name}
    </option>
  ));

  return (
    <>
      <Row className="m-3">
        <Col xs={22} sm={22} md={18}>
          <Title level={3}>Owner Details</Title>
        </Col>
        <Col xs={2} sm={2} md={6} className="d-flex justify-content-end">
          <Button
            className="ml-4 my-2"
            type={"primary"}
            onClick={() => {
              navigate("/config/office-details", { state: "4" });
            }}
          >
            <ArrowLeftOutlined />
          </Button>
        </Col>
      </Row>
      <Col span={24} className="ml-4">
        <Form
          form={checkboxForm}
          id="checkboxForm"
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item name="same_as_clinical" valuePropName="checked">
            <Checkbox
              onChange={(e) =>
                setIsSameAsClinicalEstablishment(e.target.checked)
              }
            >
              Same as Clinical Establishment
            </Checkbox>
          </Form.Item>
        </Form>
      </Col>
      <Card
        className="m-4"
        loading={loading}
        style={{ backgroundColor: "#FAFAFA" }}
      >
        <Form form={form} id="form" layout="vertical" onFinish={handleSubmit}>
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"name"}
                label="Name of the Owner"
                rules={[
                  { required: "true", message: "Please enter owner name" },
                ]}
              >
                <Input placeholder="Name of the owner" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="address"
                label="Address"
                rules={[{ required: "true", message: "Please enter address" }]}
              >
                <Input placeholder="Enter address" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
  name={"state"}
  label="State"
  rules={[{ required: "true", message: "Please select state" }]}
>
  <Select
    placeholder="Select State"
    showSearch
    filterOption={(input, option) =>
      option.children.toLowerCase().includes(input.toLowerCase())
    }
  >
    {stateList?.map((each) => (
      <Select.Option key={each.id} value={each.id}>
        {each.name}
      </Select.Option>
    ))}
  </Select>
</Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"district"}
                label="District"
                rules={[
                  { required: "true", message: "Please select district" },
                ]}
              >
                <Input placeholder="Enter district" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="city"
                label="Village / Town / City"
                rules={[{ required: "true", message: "Please enter city" }]}
              >
                <Input placeholder="Enter city" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="pincode"
                label="Pin code"
                validateTrigger={["onChange", "onBlur"]}
                rules={[
                  { required: true, message: "Please enter pincode" },
                  {
                    pattern: /^\d{6}$/,
                    message: "Pin code must be exactly 6 digits",
                  },
                ]}
                getValueFromEvent={getDigitsFromEvent}
              >
                <Input
                  placeholder="Enter pincode"
                  maxLength={6}
                  inputMode="numeric"
                  onChange={handleDigitsInputChange("pincode", 6)}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="phone"
                label="Mobile Number"
                validateTrigger={["onChange", "onBlur"]}
                rules={[
                  { required: true, message: "Please enter mobile number" },
                  {
                    pattern: /^\d{10}$/,
                    message: "Mobile number must be exactly 10 digits",
                  },
                ]}
                getValueFromEvent={getDigitsFromEvent}
              >
                <Input
                  placeholder="Enter Mobile Number"
                  maxLength={10}
                  inputMode="numeric"
                  onChange={handleDigitsInputChange("phone", 10)}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="std_code"
                label="STD code"
                validateTrigger={["onChange", "onBlur"]}
                rules={[
                  {
                    pattern: /^\d*$/,
                    message: "STD code must contain numbers only",
                  },
                  {
                    validator: (_, value) => {
                      if (!value || value.length === 0 || value.length >= 2) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error("STD code must be at least 2 digits"));
                    },
                  },
                ]}
                getValueFromEvent={getDigitsFromEvent}
              >
                <Input
                  placeholder="Enter STD code"
                  inputMode="numeric"
                  maxLength={6}
                  onChange={handleDigitsInputChange("std_code", 6)}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="telephone"
                label="Telephone"
                validateTrigger={["onChange", "onBlur"]}
                rules={[
                  {
                    pattern: /^\d*$/,
                    message: "Telephone must contain numbers only",
                  },
                  {
                    validator: (_, value) => {
                      if (!value || value.length === 0 || value.length >= 5) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error("Telephone must be at least 5 digits"));
                    },
                  },
                ]}
                getValueFromEvent={getDigitsFromEvent}
              >
                <Input
                  placeholder="Enter telephone"
                  inputMode="numeric"
                  maxLength={12}
                  onChange={handleDigitsInputChange("telephone", 12)}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="email"
                label="Email"
                rules={[{ required: "true", message: "Please enter email" }]}
              >
                <Input type="email" placeholder="Enter email" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"id_proff"}
                label="ID Proof"
                rules={[
                  {
                    required: "true",
                    message: "Please select id-proof option",
                  },
                ]}
              >
                <Select
                  placeholder={"Selecet ID Proof"}
                  onChange={() => {
                    form.setFieldsValue({ id_number: "" });
                    form.validateFields(["id_number"]);
                  }}
                >
                  {idProofOptions}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="id_number"
                label="Proof No."
                dependencies={["id_proff"]}
                validateTrigger={["onChange", "onBlur"]}
                rules={[
                  { validator: validateIdProofNumber },
                ]}
                getValueFromEvent={getProofNumberFromEvent}
              >
                <Input
                  placeholder="Enter Proof No."
                  maxLength={20}
                  onChange={handleProofInputChange}
                />
              </Form.Item>
            </Col>
          </Row>

          <div className="d-flex justify-content-end mt-4">
            <Form.Item>
              <Button type="primary" htmlType="submit" form={"form"}>
                Submit
              </Button>
            </Form.Item>
          </div>
        </Form>
        <Typography>
          <span style={{ color: "red" }}>Important Note : </span>A person or
          organization that has legal authority or control over something
        </Typography>
      </Card>
    </>
  );
};
export default Owner;
