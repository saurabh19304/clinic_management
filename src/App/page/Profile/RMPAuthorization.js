import React, { useEffect, useRef, useState } from "react";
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
  InputNumber,
} from "antd";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import axios from "axios";

const RMPAuthorization = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const [specialtyList, setSpecialtyList] = useState([]);
  const [registration] = useState(
    JSON.parse(localStorage.getItem("selectedDoctor"))
  );
  const [profileData, setProfileData] = useState([]);
  const [prefillData, setPrefillData] = useState(false);
  const { Title } = Typography;
  const [countryList, setCountryList] = useState([
    { id: 1, value: "india", label: "India" },
    { id: 2, value: "other", label: "Other" },
  ]);
  const [stateList, setStateList] = useState([]);
  const [registrationAuthorityList, setRegistrationAuthorityList] = useState(
    []
  );
  const [practiceSpecialtyList, setPracticeSpecialtyList] = useState([]);

  useEffect(() => {
    getStateList();
    getRegistrationAuthorityList();
    getPracticeSpecialtyListList();
    getProfileData();
  }, []);

  const getProfileData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/registration/`)
      .then((res) => {
        setProfileData(res?.data[0]);
        prefillFormData(res?.data[0]);
        res?.data ? setPrefillData(true) : setPrefillData(false);
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const prefillFormData = (profileData) => {
    form.setFieldsValue({
      registration_authority: profileData?.registration_authority,
      qualification: profileData?.qualification ?? "",
      name_as_per_registration: profileData?.name_as_per_registration ?? "",
      // last_name: profileData?.last_name ?? "",
      // middle_name: profileData?.middle_name ?? "",
      registration_date: profileData?.registration_date
        ? dayjs(profileData?.registration_date)
        : "",
      valid_upto: profileData?.valid_upto ? dayjs(profileData?.valid_upto) : "",
      registration_no: profileData?.registration_no ?? "",
      country: profileData?.country,
      state: profileData?.state,
      contact_address: profileData?.contact_address ?? "",
      practice_specialty: profileData?.practice_specialty,
      total_experience: profileData?.total_experience,
    });
    setSpecialtyList(
      profileData?.specialty_treatment
        ? profileData?.specialty_treatment?.split(",")
        : ""
    );
  };

  const getStateList = () => {
    axios
      .get(`/apiV1/state/`)
      .then((res) => {
        setStateList(res?.data);
      })
      .catch((error) => console.log(error));
  };
  const getRegistrationAuthorityList = () => {
    axios
      .get(`/apiV1/registration-authority/`)
      .then((res) => {
        setRegistrationAuthorityList(res?.data);
      })
      .catch((error) => console.log(error));
  };
  const getPracticeSpecialtyListList = () => {
    axios
      .get(`/apiV1/practice-specialty/`)
      .then((res) => {
        setPracticeSpecialtyList(res?.data);
      })
      .catch((error) => console.log(error));
  };

  const handleSubmitProfileDetails = () => {
    const {
      registration_authority,
      qualification,
      name_as_per_registration,
      // last_name,
      // middle_name,
      registration_date,
      valid_upto,
      registration_no,
      country,
      state,
      contact_address,
      practice_specialty,
      total_experience,
    } = form.getFieldsValue();

    let obj = {
      registration_authority,
      qualification,
      name_as_per_registration,
      registration_no,
      country,
      state,
      contact_address: contact_address?.trim(),
      registration_date: dayjs(registration_date).format("YYYY-MM-DD"),
      valid_upto: dayjs(valid_upto).format("YYYY-MM-DD"),
      practice_specialty,
      total_experience,
    };

    submitData(obj);
  };

  const submitData = (data) => {
    if (prefillData) {
      setLoading(true);
      axios
        .put(`/apiV1/registration/${registration}/`, data)
        .then((res) => {
          message.success("Successfully Submitted");
          getProfileData();
          navigate("/config/doctor-profile");
        })
        .catch((error) => console.log(error))
        .finally(() => setLoading(false));
    } else {
      setLoading(true);
      axios
        .post(`/apiV1/registration/${registration}/`, data)
        .then((res) => {
          message.success("Successfully Submitted");
          getProfileData();
          navigate("/config/doctor-profile");
        })
        .catch((error) => console.log(error))
        .finally(() => setLoading(false));
    }
  };

  const countryOptions = countryList?.map((each) => (
    <option id={each.id} value={each?.value}>
      {each?.label}
    </option>
  ));
  const stateOptions = stateList?.map((each) => (
    <option id={each.id} value={each?.name}>
      {each?.name}
    </option>
  ));
  const registrationAuthorityOptions = registrationAuthorityList?.map(
    (each) => (
      <option id={each.id} value={each?.id}>
        {each?.name}
      </option>
    )
  );
  const practiceSpecialtyOptions = practiceSpecialtyList?.map((each) => (
    <option id={each.id} value={each?.id}>
      {each?.specialty}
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
            Register Professional Profile
          </Title>
        </Col>
        <Col>
          <Button
            className="ml-4 my-2"
            type={"primary"}
            onClick={() => {
              navigate("/config/doctor-profile");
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
           <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"country"}
                label="Country"
                rules={[{ required: true, message: "Please select country" }]}
              >
                <Select
                  placeholder="Select Country"
                  showSearch
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {countryList?.map((each) => (
                    <Select.Option key={each.id} value={each.value}>
                      {each.label}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
  <Form.Item
    name={"state"}
    label="State / Province / Region"
    rules={[{ required: true, message: "Please select state" }]}
  >
    <Select
      placeholder="Select State"
      showSearch
      filterOption={(input, option) =>
        option.children.toLowerCase().includes(input.toLowerCase())
      }
    >
      {stateList?.map((each) => (
        <Select.Option key={each.id} value={each.name}>
          {each.name}
        </Select.Option>
      ))}
    </Select>
  </Form.Item>
</Col>

           <Col xs={24} sm={12} md={8} lg={8} xl={8}>
  <Form.Item
    name={"registration_authority"}
    label="Registration Authority"
    rules={[
      {
        required: true,
        message: "Please select registration authority",
      },
    ]}
  >
    <Select
      placeholder="Select Registration Authority"
      showSearch
      filterOption={(input, option) =>
        option.children.toLowerCase().includes(input.toLowerCase())
      }
    >
      {registrationAuthorityList?.map((each) => (
        <Select.Option key={each.id} value={each.id}>
          {each.name}
        </Select.Option>
      ))}
    </Select>
  </Form.Item>
</Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"registration_no"}
                label="Registration No."
                rules={[
                  {
                    required: "true",
                    message: "Please select registration number",
                  },
                ]}
              >
                <Input placeholder="MMC Reg no." />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name="registration_date"
                label="Registration Date"
                rules={[
                  {
                    required: "true",
                    message: "Please select registration date",
                  },
                ]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name="valid_upto"
                label="Valid UpTo"
                rules={[{ required: "true", message: "Please select date" }]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"qualification"}
                label="Qualification"
                rules={[
                  { required: "true", message: "Please enter qualification" },
                ]}
              >
                <Input placeholder="Qualification" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"name_as_per_registration"}
                label="Name (as per registration)"
              >
                <Input placeholder="Enter Name" />
              </Form.Item>
            </Col>

            {/* <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"last_name"}
                label="Last Name (as per registration)"
              >
                <Input placeholder="Last Name" />
              </Form.Item>
            </Col> */}

            {/* <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"middle_name"}
                label="Middle Name (as per registration)"
              >
                <Input placeholder="Middle Name" />
              </Form.Item>
            </Col> */}

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"contact_address"}
                label="Contact Address Details"
                rules={[
                  { required: true, message: "Please enter address" },
                  { whitespace: true, message: "Please enter address" },
                  {
                    max: 200,
                    message: "Address cannot exceed 200 characters",
                  },
                  {
                    pattern: /^[A-Za-z0-9\s,./#()&'-]+$/,
                    message: "Address contains invalid characters",
                  },
                  {
                    validator: (_, value) => {
                      if (!value) return Promise.resolve();
                      const trimmedValue = value.trim();
                      if (/^\d+$/.test(trimmedValue)) {
                        return Promise.reject(
                          new Error("Address cannot be only numbers")
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <Input
                  placeholder="Address as per council register"
                  maxLength={200}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
  <Form.Item
    name={"practice_specialty"}
    label="Practice Specialty"
    rules={[
      {
        required: true,
        message: "Please enter practice speciality",
      },
    ]}
  >
    <Select
      placeholder="Select Practice Specialty"
      showSearch
      filterOption={(input, option) =>
        option.children.toLowerCase().includes(input.toLowerCase())
      }
    >
      {practiceSpecialtyList?.map((each) => (
        <Select.Option key={each.id} value={each.id}>
          {each.specialty}
        </Select.Option>
      ))}
    </Select>
  </Form.Item>
</Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"total_experience"}
                label="Total Experience (Years)"
                rules={[
                  { required: "true", message: "" },
                  {
                    validator(_, value) {
                      if (isNaN(Number(value))) {
                        return Promise.reject("Enter numbers only");
                      }
                      if (!value) {
                        return Promise.reject("Please enter experience");
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <Input className="w-100" placeholder="Total Experience" />
              </Form.Item>
            </Col>
          </Row>
          <Typography>
            <span style={{ color: "red" }}>Important Note : </span>
            This information should be as per the Council Register as it cannot
            be changed once it is fully authorized. (Follow Registration
            Authority Documents)
          </Typography>

          <div className="d-flex justify-content-end mt-4">
            <Form.Item>
              <Button type="primary" htmlType="submit" form={"form"}>
                Submit
              </Button>
            </Form.Item>
          </div>
        </Form>
      </Card>
    </>
  );
};

export default RMPAuthorization;
