import React, { useEffect, useState } from "react";
import {
  Card,
  Typography,
  Row,
  Col,
  Button,
  Form,
  Input,
  DatePicker,
  Select,
  Segmented,
  Space,
} from "antd";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeftOutlined,
  CloseSquareFilled,
  PhoneOutlined,
  EnvironmentOutlined,
  HomeOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { useForm } from "antd/es/form/Form";
import axios from "axios";
import dayjs from "dayjs";
import styles from './clinicalRegistration.scss'

const ClinicalRegistration = () => {
  const { Title, Text } = Typography;
  const [loading, setLoading] = useState(false);
  const [form] = useForm();
  const navigate = useNavigate();
  const [isPrefill, setIsPrefill] = useState(false);
  const [stateList, setStateList] = useState([]);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [id, setId] = useState(null);
  const [selectedBranchDetails] = useState(
    JSON.parse(localStorage.getItem("selectedBranchDetails")) ?? {}
  );
  const [isPreview, setIsPreview] = useState(false);
  const [previewData, setPreviewData] = useState({});
  const [registrationTypes, setRegistrationTypes] = useState([]);

  useEffect(() => {
    getRegistrationData();
    getStateList();
    getRegistrationList();
    // form.setFieldsValue({ branch: selectedBranchDetails?.branch });
  }, []);

  const handlePreviewClick = () => {
    let value = form.getFieldsValue();
    setPreviewData(value);
    setIsPreview(true);
  };

  const getStateList = () => {
    axios
      .get(`/apiV1/state/`)
      .then((res) => {
        setStateList(res?.data);
      })
      .catch((error) => console.log(error));
  };

  const getRegistrationList = () => {
    axios
      .get(`/apiV1/registration-type/`)
      .then((res) => {
        setRegistrationTypes(res?.data);
      })
      .catch((error) => console.log(error));
  };

  const getRegistrationData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/government/`)
      .then((res) => {
        if (res.status === 200) {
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
    form.setFieldsValue({
      certificate_number: data?.certificate_number,
      expiry_date: dayjs(data?.expiry_date),
      establishment_name: data?.establishment_name,
      branch_name: data?.branch_name,
      address: data?.address,
      state: data?.state,
      district: data?.district,
      phone: data?.phone,
      city: data?.city,
      pincode: data?.pincode,
      std_code: data?.std_code,
      telephone: data?.telephone,
      email: data?.email,
      registration_type: data?.registration_type,
      working_area: data?.non_muncipal_corporation
        ? "Non-Municipal Corporation"
        : "Municipal Corporation",
    });
  };

  const handleSubmitDetails = () => {
    const {
      certificate_number,
      registration_type,
      expiry_date,
      working_area,
      establishment_name,
      branch_name,
      address,
      state,
      district,
      city,
      pincode,
      std_code,
      telephone,
      email,
      phone,
    } = form.getFieldsValue();

    let obj = {
      certificate_number,
      registration_type,
      expiry_date: dayjs(expiry_date).format("YYYY-MM-DD"),
      establishment_name,
      address,
      state,
      district,
      city,
      pincode,
      std_code,
      telephone,
      email,
      branch: selectedBranchDetails?.id,
      branch_name,
      phone,
    };
    if (working_area == "Municipal Corporation") {
      obj.muncipal_corporation = true;
      obj.non_muncipal_corporation = false;
    }
    if (working_area == "Non-Municipal Corporation") {
      obj.non_muncipal_corporation = true;
      obj.muncipal_corporation = false;
    }

    setSubmitLoading(true);
    if (isPrefill && id) {
      axios
        .put(`/apiV1/government/${id}/`, obj)
        .then((res) => {
          getRegistrationData();
        })
        .catch((error) => console.log(error))
        .finally(() => {
          setSubmitLoading(false);
        });
    } else {
      axios
        .post(`/apiV1/government/`, obj)
        .then((res) => {
          getRegistrationData();
        })
        .catch((error) => console.log(error))
        .finally(() => {
          setSubmitLoading(false);
        });
    }
  };

  const stateOptions = stateList?.map((each) => (
    <option id={each.id} value={each?.id}>
      {each?.name}
    </option>
  ));
  const registrationOptions = registrationTypes?.map((each) => (
    <option id={each.id} value={each?.id}>
      {each?.registration_type}
    </option>
  ));

  return (
    <>
      <Row className="text-center m-2">
        <Col span={24} className="d-flex justify-content-end">
          <Button
            className="ml-4 my-2"
            type={"primary"}
            onClick={() => {
              navigate(-1, { state: "4" });
            }}
          >
            <ArrowLeftOutlined />
          </Button>
        </Col>
        <Col span={24}>
          <Title level={4}>
            Clinical Establishments (Registration and Regulation) Act, 2010{" "}
          </Title>
        </Col>
        <Col span={24}>
          <Typography>
            (Ministry of Health and Family Welfare, Government of India){" "}
          </Typography>
        </Col>
        <Col span={24}>
          <Typography>And</Typography>
        </Col>
        <Col span={24}>
          <Title level={4}>
            Act under Clause (1) of Article 252 of the Constitution{" "}
          </Title>
        </Col>
        <Col span={24}>
          <Typography>(All states of India) (Follow This) </Typography>
        </Col>
      </Row>
      <Form
        form={form}
        id="form"
        layout="vertical"
        onFinish={handleSubmitDetails}
        loading={submitLoading}
      >
        <Card
          className="m-4"
          loading={loading}
          style={{ backgroundColor: "#FAFAFA" }}
          title="Clinical Registration"
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"certificate_number"}
                label="Certificate of Registration Number"
              >
                <Input placeholder="MMC Reg no." />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="registration_type" label="Type of Registration">
                <Select placeholder={"Selecet Type of Registration"}>
                  {registrationOptions}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="expiry_date" label="Expiry Date of Registration">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={18} lg={8} xl={8}>
              <Form.Item name="working_area" label="Working Area">
                <Segmented
                  layout={"vertical"}
                  options={[
                    "Municipal Corporation",
                    "Non-Municipal Corporation",
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>
        <Card
          className="m-4"
          loading={loading}
          style={{ backgroundColor: "#FAFAFA" }}
          title="Office Details"
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"establishment_name"}
                label="Establishment Name"
                rules={[
                  {
                    required: "true",
                    message: "Please enter establishment name",
                  },
                ]}
              >
                <Input placeholder="eg. Sai Hospital, Sai Clinic, Sai Nursing Home etc" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="branch_name"
                label="Branch"
                rules={[{ required: "true", message: "Please enter branch" }]}
              >
                <Input placeholder="Enter area name or city name" />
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
                <Select placeholder={"Selecet State"}>{stateOptions}</Select>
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
                <Input placeholder="District" />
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
                rules={[{ required: "true", message: "Please enter pincode" }]}
              >
                <Input placeholder="Enter pincode" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="std_code" label="STD code">
                <Input placeholder="Enter STD code" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="telephone" label="Telephone">
                <Input placeholder="Enter telephone" />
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
                name="phone"
                label="Mobile (Public Contact Number)"
                rules={[
                  { required: "true", message: "Please enter mobile number" },
                ]}
              >
                <Input placeholder="Enter mobile number" />
              </Form.Item>
            </Col>

            <Col
              xs={24}
              sm={12}
              md={12}
              lg={8}
              xl={8}
              style={{ display: "flex", alignItems: "center" }}
            >
              <Button type="primary" onClick={handlePreviewClick}>
                Preview
              </Button>
            </Col>
          </Row>
        </Card>
        {isPreview && (
          <Card
            className="preview-card"
            title={
              <Space>
                <Text strong>PREVIEW</Text>
                <CloseOutlined
                  onClick={() => setIsPreview(false)}
                  className="close-icon"
                />
              </Space>
            }
            loading={loading}
          >
            <Space direction="vertical" size="small" className="preview-content">
              <Title level={4} className="establishment-name">
                {previewData?.establishment_name || "Establishment Name"}{' '}
                {previewData?.branch || "Branch"}
              </Title>
              <Space className="address-line">
                <EnvironmentOutlined />
                <Text>
                  {previewData?.address || "Address"},{' '}
                  {previewData?.city || "City"},{' '}
                  {previewData?.district || "District"} - {' '}
                  {previewData?.pincode || "Pincode"}
                </Text>
              </Space>
              <Space className="phone-line">
                <PhoneOutlined />
                <Text>{previewData?.phone || "Mobile No."}</Text>
              </Space>
            </Space>
          </Card>
        )}
        <div className="d-flex justify-content-end m-4">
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
        <Typography>
          <span style={{ color: "red" }}>Important Note : </span>
          This information should be as per the Council Register as it cannot be
          changed once it is fully authorized. (Follow Registartion Authority
          Documents)
        </Typography>
      </Form>
    </>
  );
};

export default ClinicalRegistration;
