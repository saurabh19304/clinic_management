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
import experienceImg from "../Profile/Images/docProfile.png";
import axios from "axios";
import dayjs from "dayjs";
import BackButton from "../../component/BackButton/BackButton";

const Experience = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { Title } = Typography;
  const { RangePicker } = DatePicker;
  const [loading, setLoading] = useState(false);
  const [currentCard, setCurrentCard] = useState();
  const [experienceList, setExperienceList] = useState([]);
    const [statelist, setStatelist] = useState([]);
   const [searchValue, setSearchValue] = useState();

  useEffect(() => {
    getExperienceData();
    getStatelist();
  },[]);

  const getStatelist = async (value="Gorakhpur") => {
  if (!value) return;
  const location = await axios.get('/apiV1/location-search/', {
    params: { query: value },
  });
  const location_normalize = location.data.map((item) => ({
    id: item.id,
    state: item.state_name,
    district: item.district,
    pincode: item.pincode,
    office_name: item.office_name,
  }));
  setStatelist(location_normalize);
};

  const handleRemoveExperience = (id) => {
    axios
      .delete(`/apiV1/experience/${id}/`)
      .then((res) => {
        message.success("Deleted Successfully");
        getExperienceData();
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setCurrentCard("");
        form.resetFields();
      });
  };

  const handleAddExperience = () => {
    const {
      job_title,
      practice_type,
      practice_speciality,
      hospital_name,
      city,
      experience,
    } = form.getFieldsValue();

    let obj = {
      job_title,
      practice_type,
      practice_speciality,
      hospital_name,
      city,
      from_date: experience[0] ? dayjs(experience[0]).format("YYYY-MM-DD") : "",
      to_date: experience[1] ? dayjs(experience[1]).format("YYYY-MM-DD") : "",
    };

    if (currentCard) {
      axios
        .put(`/apiV1/experience/${currentCard}/`, obj)
        .then((res) => {
          message.success("Updated Successfully");
          getExperienceData();
        })
        .catch((error) => console.log(error))
        .finally(() => {
          setCurrentCard("");
          form.resetFields();
        });
    } else {
      axios
        .post(`/apiV1/experience/`, obj)
        .then((res) => {
          message.success("Submitted Successfully");
          getExperienceData();
        })
        .catch((error) => console.log(error))
        .finally(() => form.resetFields());
    }
  };

  const getExperienceData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/experience/`)
      .then((res) => {
        setExperienceList(res?.data);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  const handleCardClick = (data) => {
    setCurrentCard(data?.id);
    form.setFieldsValue({
      job_title: data?.job_title ?? "",
      practice_type: data?.practice_type ?? "",
      practice_speciality: data?.practice_speciality ?? "",
      hospital_name: data?.hospital_name ?? "",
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
            Training and Experience
          </Title>
        </Col>
        <Col>
          <BackButton
            className="ml-4 my-2"
            onClick={() => {
              navigate('/config/doctor-profile');
            }}
          />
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
          onFinish={handleAddExperience}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"job_title"}
                label="Job Title"
                rules={[
                  { required: "true", message: "Please enter job title" },
                ]}
              >
                <Input placeholder="Job Title" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"practice_type"}
                label="Practice Type"
                rules={[
                  { required: "true", message: "Please enter practice type" },
                ]}
              >
                <Input placeholder="Practice Type" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"practice_speciality"}
                label="Practice Specialty"
                rules={[
                  {
                    required: "true",
                    message: "Please enter practice specialty",
                  },
                ]}
              >
                <Input placeholder="Practice Specialty" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"hospital_name"}
                label="Hospital Name"
                rules={[
                  { required: "true", message: "Please enter hospital name" },
                ]}
              >
                <Input placeholder="Hospital Name" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"city"}
                label="City with State"
                rules={[
                  { required: "true", message: "Please enter state-city" },
                ]}
              >
               <Select
                           
                             style={{
                              width:"24rem",
                              height:"2.5rem"
                             }}
                   
                             placeholder= "Enter City / State Name"
                              
                                        onSearch={(value) => {
                                          
                            setSearchValue(value);
                            getStatelist(value);
                          }}
                          filterOption={false}
                          showSearch
                          optionFilterProp="children"
                          
                        >
                {statelist.map((item) => (
                  <Select.Option
                    key={item.id}
                      value={`${item.state},${item.district},${item.pincode}`}
                  >
                    <div style={{ whiteSpace: "normal", lineHeight: "20px" , paddingTop:"10px", paddingBottom:"10px"}}>
                      <div  style={{ fontWeight: 600 }}>
                        {item.office_name}, {item.district}
                      </div>
              
                      <div style={{ color: "#888", fontSize: 12 }}>
                        {item.state.toUpperCase()} • {item.pincode}
                      </div>
                    </div>
                  </Select.Option>
                ))}
              </Select>  
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name="experience"
                label="Duration of Experiecnce"
                rules={[
                  {
                    required: "true",
                    message: "Please enter duration of experience",
                  },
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
            {experienceList?.length > 0 &&
              experienceList?.map((each) => (
                <Col xs={24} sm={24} md={12} lg={8} xl={8}>
                  <Card
                    style={{ marginBottom: "10px" }}
                    className={`${currentCard == each?.id
                      ? "border border-5 border-secondary"
                      : ""
                      }`}
                    onClick={() => handleCardClick(each)}
                  >
                    <Row>
                      <Col span={24} className="d-flex justify-content-end">
                        <DeleteOutlined
                          className="th-20 text-danger"
                          onClick={() => handleRemoveExperience(each?.id)}
                        />
                      </Col>
                      <Col span={24} className="d-flex">
                        <Image
                          width={"50px"}
                          src={experienceImg}
                          preview={false}
                        />
                        <div className="ml-4">
                          <Title level={4}>{each?.job_title}</Title>
                          <p>{each?.practice_type}</p>
                        </div>
                      </Col>
                      <Col span={24} className="d-flex mt-2">
                        <BookOutlined className="mr-3 th-24 text-secondary" />
                        <Title level={5}>{each?.practice_speciality}</Title>
                      </Col>
                      <Col span={24} className="d-flex mt-2">
                        <BankOutlined className="mr-3 th-24 text-secondary" />
                        <Title level={5}>{each?.hospital_name}</Title>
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

export default Experience;
