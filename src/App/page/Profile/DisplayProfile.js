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
  Radio,
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
import { PlusOutlined } from "@ant-design/icons";

import dayjs from "dayjs";
import axios from "axios";

const DisplayProfile = () => {
  const [form] = Form.useForm();
  const [addressForm] = Form.useForm();
  const navigate = useNavigate();
  const { Title } = Typography;
  const [loading, setLoading] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);
  const [prefillData, setPrefillData] = useState(false);
  const [address, setAddress] = useState("");
  const [newAddress, setNewAddress] = useState({});
  const [isNewAddress, setIsNewAddress] = useState(false);
  const [professionList, setProfessionList] = useState([]);
  const [countryList, setCountryList] = useState([
    { id: 1, value: "india", label: "India" },
    { id: 2, value: "other", label: "Other" },
  ]);
  const [stateList, setStateList] = useState([]);
  const [suffixList] = useState([
    { id: 1, value: "dr.", label: "Dr." },
    { id: 2, value: "mr.", label: "Mr." },
    { id: 3, value: "ms.", label: "Ms." },
    { id: 4, value: "mrs.", label: "Mrs." },
  ]);
  const [genderList] = useState([
    { id: 1, value: "male", label: "Male" },
    { id: 2, value: "female", label: "Female" },
    { id: 3, value: "other", label: "Prefer not to say" },
  ]);
  const [bloodGroupList] = useState([
    { id: 1, value: "a+", label: "A+" },
    { id: 2, value: "a-", label: "A-" },
    { id: 3, value: "b+", label: "B+" },
    { id: 4, value: "b-", label: "B-" },
    { id: 5, value: "ab+", label: "AB+" },
    { id: 6, value: "ab-", label: "AB-" },
    { id: 7, value: "o+", label: "O+" },
    { id: 8, value: "o-", label: "O-" },
  ]);

  useEffect(() => {
    getProfileData();
    getStateList();
    getProfessionList();
  }, []);

  const getStateList = () => {
    axios
      .get(`/apiV1/state/`)
      .then((res) => {
        setStateList(res?.data);
      })
      .catch((error) => console.log(error));
  };

  const getProfessionList = () => {
    axios
      .get(`/apiV1/profession/`)
      .then((res) => {
        setProfessionList(res?.data);
      })
      .catch((error) => console.log(error));
  };

  const handleSubmitProfileDetails = () => {
    const {
      suffix,
      first_name,
      last_name,
      middle_name,
      birth_date,
      gender,
      blood_group,
    } = form.getFieldsValue();

    let obj = {
      suffix,
      first_name,
      last_name,
      middle_name,
      dob: dayjs(birth_date).format("YYYY-MM-DD"),
      gender,
      blood_group,
      is_completed: true,
    };
    submitData(obj);
  };

  const submitData = (data) => {
    if (prefillData) {
      setLoading(true);
      axios
        .put(`/apiV1/registration/141/`, data)
        .then((res) => {
          message.success("Successfully Submitted");
          getProfileData();
        })
        .catch((error) => console.log(error))
        .finally(() => setLoading(false));
    } else {
      setLoading(true);
      axios
        .post(`/apiV1/registration/`, data)
        .then((res) => {
          message.success("Successfully Submitted");
          getProfileData();
        })
        .catch((error) => console.log(error))
        .finally(() => setLoading(false));
    }
  };

  const getProfileData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/registration/`)
      .then((res) => {
        prefillFormData(res?.data[0]);
        res?.data ? setPrefillData(true) : setPrefillData(false);
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const prefillFormData = (profileData) => {
    setAddress(profileData?.address[profileData?.address?.length - 1] ?? null);
    form.setFieldsValue({
      suffix: profileData?.suffix ?? "",
      first_name: profileData?.first_name ?? "",
      last_name: profileData?.last_name ?? "",
      middle_name: profileData?.middle_name ?? "",
      birth_date: profileData?.dob ? dayjs(profileData?.dob) : "",
      gender: profileData?.gender ?? "",
      blood_group: profileData?.blood_group,
    });
  };

  const handleSubmitAddress = () => {
    const formData = addressForm.getFieldsValue();
    addNewAddressData(formData);
  };

  const addNewAddressData = (data = {}) => {
    setAddressLoading(true);
    axios
      .post(`/apiV1/registration-address/`, data)
      .then((res) => {
        message.success("Address added successfully");
        getProfileData();
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setAddressLoading(false);
        addressForm.resetFields();
        setIsNewAddress(false);
      });
  };

  const suffixOptions = suffixList.map((each) => (
    <option id={each.id} value={each?.value}>
      {each?.label}
    </option>
  ));

  const genderOptions = genderList.map((each) => (
    <option id={each.id} value={each?.value}>
      {each?.label}
    </option>
  ));
  const bloodGroupOptions = bloodGroupList.map((each) => (
    <option id={each.id} value={each?.value}>
      {each?.label}
    </option>
  ));
  const countryOptions = countryList?.map((each) => (
    <option id={each.id} value={each?.value}>
      {each?.label}
    </option>
  ));
  const stateOptions = stateList?.map((each) => (
    <option id={each.id} value={each?.id}>
      {each?.name}
    </option>
  ));
  const professionOptions = professionList?.map((each) => (
    <option id={each.id} value={each?.id}>
      {each?.profession}
    </option>
  ));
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
            Doctor Profile
          </Title>
        </Col>
        <Col>
          <Button
            className="ml-4 my-2"
            type={"primary"}
            onClick={() => {
              navigate(-1);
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
          onFinish={handleSubmitProfileDetails}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={8} lg={8} xl={8} className="d-flex">
              <Form.Item
                name={"suffix"}
                label="Suffix"
                className="w-[100] mr-2"
                rules={[{ required: "true", message: "Please select suffix" }]}
              >
                <Select>{suffixOptions}</Select>
              </Form.Item>
              <Form.Item
                name={"first_name"}
                label="First Name"
                style={{ width: "100%" }}
                rules={[
                  { required: "true", message: "Please enter first name" },
                ]}
              >
                <Input placeholder="First Name" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"last_name"}
                label="Last Name"
                rules={[
                  { required: "true", message: "Please enter last name" },
                ]}
              >
                <Input placeholder="Last Name" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name={"middle_name"} label="Middle Name(optional)">
                <Input placeholder="Middle Name" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name="birth_date"
                label="Date of Birth"
                rules={[
                  { required: "true", message: "Please enter birth date" },
                ]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"gender"}
                label="Gender"
                rules={[{ required: "true", message: "Please select gender" }]}
              >
                <Select placeholder={"Selecet Gender"}>{genderOptions}</Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"blood_group"}
                label="Blood Group"
                rules={[
                  { required: "true", message: "Please select blood group" },
                ]}
              >
                <Select placeholder={"Selecet Blood Group"}>
                  {bloodGroupOptions}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              {address ? (
                <Col className="d-block">
                  <Form.Item name={"address"} label="Address">
                    <Radio>
                      {address?.apartment} {address?.area} {address?.landmark}{" "}
                      {address?.city}, Pincode-{address?.pincode}
                    </Radio>
                  </Form.Item>
                  <Button
                    icon={<PlusOutlined />}
                    onClick={() => setIsNewAddress(true)}
                  >
                    Add New Address
                  </Button>
                </Col>
              ) : (
                <Button
                  icon={<PlusOutlined />}
                  onClick={() => setIsNewAddress(true)}
                >
                  Add New Address
                </Button>
              )}
            </Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8} className="d-block ">
              <Form.Item name={"profession"} label="Select Your Profession">
                <Radio.Group defaultValue={true}>
                  <Radio value={'register'}>
                    Register
                  </Radio>
                  <Radio value={'provisional'}>
                    Provisional / Student
                  </Radio>
                  <Radio value={'other'}>
                    Other
                  </Radio>
                </Radio.Group>
              </Form.Item>
              <Form.Item
                name={"profession"}
              >
                <Select placeholder={"Selecet Profession"}>{professionOptions}</Select>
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
        {isNewAddress ? (
          <Form
            form={addressForm}
            id="addressForm"
            layout="vertical"
            onFinish={handleSubmitAddress}
          >
            <Card
              className="mt-4"
              title={"New Address"}
              actions={[
                <Button onClick={() => setIsNewAddress(false)}>Close</Button>,
                <Button
                  type="primary"
                  loading={addressLoading}
                  className="ml-1"
                  htmlType="submit"
                  form="addressForm"
                >
                  Add
                </Button>,
              ]}
            >
              <Row gutter={18}>
                <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                  <Form.Item
                    name={"apartment"}
                    label="Apartment"
                    rules={[
                      { required: "true", message: "This field is required" },
                    ]}
                  >
                    <Input placeholder="Apartment" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                  <Form.Item
                    name={"area"}
                    label="Area"
                    rules={[
                      { required: "true", message: "This field is required" },
                    ]}
                  >
                    <Input placeholder="Area" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                  <Form.Item
                    name={"landmark"}
                    label="Landmark"
                    rules={[
                      { required: "true", message: "This field is required" },
                    ]}
                  >
                    <Input placeholder="Landmark" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                  <Form.Item
                    name={"city"}
                    label="City"
                    rules={[
                      { required: "true", message: "This field is required" },
                    ]}
                  >
                    <Input placeholder="City" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                  <Form.Item
                    name={"state"}
                    label="State"
                    rules={[
                      { required: "true", message: "This field is required" },
                    ]}
                  >
                    <Select placeholder={"Selecet State"} allowClear>
                      {stateOptions}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                  <Form.Item
                    name={"country"}
                    label="Country"
                    rules={[
                      { required: "true", message: "This field is required" },
                    ]}
                  >
                    <Select placeholder="Select Country">
                      {countryOptions}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                  <Form.Item
                    name={"pincode"}
                    label="Pincode"
                    rules={[
                      { required: true, message: "This field is required" },
                    ]}
                  >
                    <Input placeholder="Pincode" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                  <Form.Item
                    name={"is_current"}
                    label="Is current address same as permanent address?"
                    rules={[
                      { required: "true", message: "This field is required" },
                    ]}
                  >
                    <Radio.Group>
                      <Radio value={"true"}>Yes</Radio>
                      <Radio value={"false"}>No</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Form>
        ) : (
          <></>
        )}
      </Card>
    </>
  );
};

export default DisplayProfile;
