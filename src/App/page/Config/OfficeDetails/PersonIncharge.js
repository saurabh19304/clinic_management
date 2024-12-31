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
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
import { ArrowLeftOutlined } from "@ant-design/icons";
import axios from "axios";

const PersonIncharge = () => {
  const { Title } = Typography;
  const [loading, setLoading] = useState(false);
  const [doctorsList, setDoctorsList] = useState([]);
  const [prefillData, setPrefillData] = useState(false);
  const [fieldStates, setFieldStates] = useState({
    isQualification: false,
    isRegistrationNo: false,
    isNameOfCouncil: false,
  });
  const navigate = useNavigate();
  const [form] = Form.useForm();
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
        axios.get("/apiV1/team", {
          params: {
            branch: selectedBranchDetails?.id,
            roles: [4, 7].toString(),
          },
        }),
        axios.get("/apiV1/person-in-charge/"),
      ]);

      setDoctorsList(doctorsResponse.data);

      if (personInChargeResponse.data.length) {
        const personInCharge = personInChargeResponse.data[0];
        setId(personInCharge?.id);
        setPrefillData(true);

        const matchingDoctor = doctorsResponse.data.find(
          (doctor) => doctor.user?.email === personInCharge.email
        );

        form.setFieldsValue({
          person_incharge: matchingDoctor?.id ?? "",
          registration_number: personInCharge.registration_number,
          name_of_council: personInCharge.name_of_council,
          qualification: personInCharge.qualification,
        });

        setFieldStates({
          isQualification: !!personInCharge?.qualification,
          isRegistrationNo: !!personInCharge?.registration_number,
          isNameOfCouncil: !!personInCharge?.name_of_council,
        });
      } else {
        setPrefillData(false);
      }
    } catch (error) {
      console.error(error);
      message.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (id) => {
    const selectedDoctor = doctorsList.find((doctor) => doctor.id === id);

    if (selectedDoctor) {
      const { registration } = selectedDoctor;
      form.setFieldsValue({
        qualification:
          registration?.qualification || selectedDoctor?.qualification || "",
        name_of_council:
          registration?.name_of_council ||
          selectedDoctor?.name_of_council ||
          "",
        registration_number:
          registration?.registration_number ||
          selectedDoctor?.registration_number ||
          "",
      });

      setFieldStates({
        isQualification: !!(
          registration?.qualification || selectedDoctor?.qualification
        ),
        isNameOfCouncil: !!(
          registration?.name_of_council || selectedDoctor?.name_of_council
        ),
        isRegistrationNo: !!(
          registration?.registration_number ||
          selectedDoctor?.registration_number
        ),
      });
    }
  };

  const handleClear = () => {
    form.resetFields([
      "registration_number",
      "name_of_council",
      "qualification",
    ]);
    setFieldStates({
      isQualification: false,
      isRegistrationNo: false,
      isNameOfCouncil: false,
    });
  };

  const handleSubmit = () => {
    const formData = form.getFieldsValue();
    const selectedDoctor = doctorsList.find(
      (doctor) => doctor.id === formData.person_incharge
    );

    if (selectedDoctor) {
      const payload = {
        name: selectedDoctor.user?.name,
        phone: selectedDoctor.user?.contact,
        email: selectedDoctor.user?.email,
        branch: selectedDoctor.branch,
        registration_number: formData.registration_number,
        name_of_council: formData.name_of_council,
        qualification: formData.qualification,
      };

      submitData(payload);
    }
  };

  const submitData = (data) => {
    setLoading(true);
    const apiCall = prefillData
      ? axios.put(`/apiV1/person-in-charge/${id}/`, data)
      : axios.post("/apiV1/person-in-charge/", data);

    apiCall
      .then(() => {
        message.success("Successfully Submitted");
        fetchData();
        navigate("/config/office-details", { state: "4" });
      })
      .catch((error) => {
        console.error(error);
        message.error("Submission failed");
      })
      .finally(() => setLoading(false));
  };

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
            onClick={() => navigate("/config/office-details", { state: "4" })}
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
            <Col xs={24} sm={24} md={12}>
              <Form.Item
                name="person_incharge"
                label="Choose any one Registered Medical Practitioner (RMP)"
                rules={[
                  {
                    required: true,
                    message:
                      "Please select a Registered Medical Practitioner (RMP)",
                  },
                ]}
              >
                <Select
                  placeholder="Search & add Registered Medical Practitioner (RMP)"
                  allowClear
                  onClear={handleClear}
                  onChange={handleChange}
                >
                  {doctorsList.map((doctor) => (
                    <Select.Option key={doctor.id} value={doctor.id}>
                      {doctor.user?.name} [ {doctor.user?.contact} ]
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12}>
              <Form.Item
                name="qualification"
                label="Qualification"
                rules={[
                  { required: true, message: "Please enter qualification" },
                ]}
              >
                <Input
                  disabled={fieldStates.isQualification}
                  placeholder="Enter qualification"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12}>
              <Form.Item
                name="registration_number"
                label="Registration Number"
                rules={[
                  {
                    required: true,
                    message: "Please enter Registration Number",
                  },
                ]}
              >
                <Input
                  disabled={fieldStates.isRegistrationNo}
                  placeholder="Enter Registration Number"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12}>
              <Form.Item
                name="name_of_council"
                label="Name of Council"
                rules={[
                  { required: true, message: "Please enter Name of Council" },
                ]}
              >
                <Input disabled={true} placeholder="Enter Name of Council" />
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
          <span style={{ color: "red" }}>Note:</span> The person responsible for
          overseeing and managing the day-to-day operations of the clinic. This
          person can change at any time.
        </Typography>
      </Card>
    </>
  );
};

export default PersonIncharge;
