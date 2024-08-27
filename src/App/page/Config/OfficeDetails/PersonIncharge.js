import React, { useEffect, useState } from "react";
import { Card, Typography, Row, Col, Button, Form, Input, Select, message } from "antd";
import { useNavigate } from "react-router-dom";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useForm } from "antd/es/form/Form";
import axios from "axios";

const PersonIncharge = () => {
  const { Title } = Typography;
  const [loading, setLoading] = useState(false);
  const [doctorsList, setDoctorsList] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [prefillData, setPrefillData] = useState(false);
  const [isQualification, setIsQualification] = useState(false);
  const [isRegistrationNo, setIsRegistrationNo] = useState(false);
  const [isNameOfCouncil, setIsNameOfCouncil] = useState(false);
  const navigate = useNavigate();
  const [form] = useForm();
  const [selectedBranchDetails] = useState(
    JSON.parse(localStorage.getItem("selectedBranchDetails")) ?? {}
  );
  const [id, setId] = useState(null);

  useEffect(() => {
    fetchData();
  }, [selectedBranchDetails, form]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [doctorsResponse, personInChargeResponse] = await Promise.all([
        axios.get('/apiV1/team', { params: { branch: selectedBranchDetails?.id, roles: [4, 7].toString() } }),
        axios.get('/apiV1/person-in-charge/')
      ]);

      setDoctorsList(doctorsResponse.data);

      if (personInChargeResponse.data.length) {
        const personInCharge = personInChargeResponse.data[0];
        setId(personInChargeResponse.data[0]?.id)
        setSelectedDoctor(personInCharge);
        setPrefillData(true);

        const matchingDoctor = doctorsResponse.data.find(
          doctor => doctor.user?.email === personInCharge.email
        );

        form.setFieldsValue({
          person_incharge: matchingDoctor?.id ?? "",
          registration_number: personInCharge.registration_number,
          name_of_counsil: personInCharge.name_of_counsil,
          qualification: personInCharge.qualification,
        });
        if (personInCharge?.qualification) {
          setIsQualification(true)
        } else {
          setIsQualification(false)
        }
        if (personInCharge?.name_of_counsil) {
          setIsNameOfCouncil(true)
        } else {
          setIsNameOfCouncil(false)
        }
        if (personInCharge?.registration_number) {
          setIsRegistrationNo(true)
        } else {
          setIsRegistrationNo(false)
        }

      } else {
        setPrefillData(false);
      }
    } catch (error) {
      console.log(error);
      message.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (id) => {
    let selectedDoc = doctorsList?.filter((each) => each?.id === id)
    if (selectedDoc?.length) {
      if (selectedDoc[0]?.registration?.qualification) {
        form.setFieldsValue({
          qualification: selectedDoc[0]?.registration?.qualification,
        })
      } else if (selectedDoctor?.qualification) {
        form.setFieldsValue({
          qualification: selectedDoctor?.qualification,
        })
      }
      if (selectedDoc[0]?.registration?.name_of_counsil) {
        form.setFieldsValue({
          name_of_counsil: selectedDoc[0]?.registration?.name_of_counsil,
        })
      } else if (selectedDoctor?.name_of_counsil) {
        form.setFieldsValue({
          name_of_counsil: selectedDoctor?.name_of_counsil,
        })
      }
      if (selectedDoc[0]?.registration?.registration_number) {
        form.setFieldsValue({
          registration_number: selectedDoc[0]?.registration?.registration_number,
        })
      } else if (selectedDoctor?.registration_number) {
        form.setFieldsValue({
          registration_number: selectedDoctor?.registration_number,
        })
      }
    }

    if (selectedDoc[0]?.registration?.qualification || selectedDoctor?.qualification) {
      setIsQualification(true)
    } else {
      setIsQualification(false)
    }
    if (selectedDoc[0]?.registration?.registration_authority || selectedDoctor?.name_of_counsil) {
      setIsNameOfCouncil(true)
    } else {
      setIsNameOfCouncil(false)
    }
    if (selectedDoc[0]?.registration?.registration_no || selectedDoctor?.registration_number) {
      setIsRegistrationNo(true)
    } else {
      setIsRegistrationNo(false)
    }
  }

  const handleClear = () => {
    form.resetFields(['registration_number', 'name_of_counsil', 'qualification']);
    setIsQualification(false);
    setIsRegistrationNo(false);
    setIsNameOfCouncil(false);
  };


  const handleSubmit = () => {
    let val = form.getFieldsValue()
    let selectedVal = doctorsList.find(item => item.id === val.person_incharge)
    if (selectedVal) {
      let obj = {
        name: selectedVal.user?.name,
        phone: selectedVal.user?.contact,
        email: selectedVal.user?.email,
        branch: selectedVal.branch,
        registration_number: val?.registration_number,
        name_of_counsil: val?.name_of_counsil,
        qualification: val?.qualification
      }
      onSubmit(obj)
    }
  }

  const onSubmit = (data) => {
    setLoading(true);
    const apiCall = prefillData
      ? axios.put(`/apiV1/person-in-charge/${id}/`, data)
      : axios.post('/apiV1/person-in-charge/', data);

    apiCall
      .then(() => {
        message.success("Successfully Submitted");
        fetchData();
      })
      .catch((error) => {
        console.log(error);
        message.error("Submission failed");
      })
      .finally(() => setLoading(false));
  };

  const doctorOptions = doctorsList.map((each) => (
    <option key={each.id} value={each.id}>
      {each.user?.name + " " + `[ ${each.user?.contact} ]`}
    </option>
  ));

  return (
    <>
      <Row className="m-4">
        <Col xs={22} sm={22} md={18}>
          <Title level={3}>Person In-charge Details</Title>
        </Col>
        <Col xs={2} sm={2} md={6} className="d-flex justify-content-end">
          <Button
            className="ml-4 my-2"
            type={"primary"}
            onClick={() => {
              navigate('/config/office-details', { state: "4" });
            }}
          >
            <ArrowLeftOutlined />
          </Button>
        </Col>
      </Row>
      <Card
        className="m-4"
        loading={loading}
        style={{ backgroundColor: "#FAFAFA" }}
      >
        <Form form={form} id="form" layout="vertical" onFinish={handleSubmit}>
          <Row gutter={12}>
            <Col xs={24} sm={24} md={24} lg={12} xl={8}>
              <Form.Item
                name="person_incharge"
                label="Choose any one Registered Medical Practitioner (RMP)"
                rules={[
                  { required: true, message: "Please select a Registered Medical Practitioner (RMP)" },
                ]}
              >
                <Select placeholder="Search & add Registered Medical Practitioner (RMP)"
                  allowClear
                  onClear={handleClear}
                  onChange={handleChange}>
                  {doctorOptions}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={24} lg={12} xl={8}>
              <Form.Item
                name="qualification"
                label="Qualification"
                rules={[
                  { required: true, message: "Please enter qualification" },
                ]}
              >
                <Input disabled={isQualification} placeholder="Enter qualification" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={24} lg={12} xl={8}>
              <Form.Item
                name="registration_number"
                label="Registration Number"
                rules={[
                  { required: true, message: "Please enter Registration Number" },
                ]}
              >
                <Input disabled={isRegistrationNo} placeholder="Enter Registration Number" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={24} lg={12} xl={8}>
              <Form.Item
                name="name_of_counsil"
                label="Name of Council"
                rules={[
                  { required: true, message: "Please enter Name of Council" },
                ]}
              >
                <Input disabled={isNameOfCouncil} placeholder="Enter Name of Council" />
              </Form.Item>
            </Col>
          </Row>
          <div className="d-flex justify-content-end mt-4">
            <Form.Item>
              <Button type="primary" htmlType="submit" form="form">
                Submit
              </Button>
            </Form.Item>
          </div>
        </Form>
        <Typography>
          <span style={{ color: "red" }}> Note : </span>
          The person responsible for overseeing and managing the day-to-day
          operations of the clinic. This person can change at any time.
        </Typography>
      </Card>
    </>
  );
};

export default PersonIncharge;