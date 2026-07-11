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
import achievementsIcon from "../Profile/Images/achievements.png";
import axios from "axios";
import dayjs from "dayjs";
import BackButton from "../../component/BackButton/BackButton";

const Achievements = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { Title } = Typography;
  const { RangePicker } = DatePicker;
  const [loading, setLoading] = useState(false);
  const [currentCard, setCurrentCard] = useState();
  const [statelist, setStatelist] = useState([]);
  const [achievementsList, setAchievementsList] = useState([]);
    const [searchValue, setSearchValue] = useState("");
  

  useEffect(() => {
    getAchievementsData();
    getStatelist();
  }, []);
    const getStatelist = async (value='gorakhpur') => {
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


  const handleRemoveAchievemet = (id) => {
    axios
      .delete(`/apiV1/achievement/${id}/`)
      .then((res) => {
        message.success("Deleted Successfully");
        getAchievementsData();
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setCurrentCard("");
        form.resetFields();
      });
  };

  const handleAddAchievement = () => {
    const {
      title,
      achievement_type,
      organisation,
      specialty,
      hospital_name,
      city,
      experience,
    } = form.getFieldsValue();

    let obj = {
      title,
      achievement_type,
      organisation,
      specialty,
      hospital_name,
      city,
      from_date: experience[0] ? dayjs(experience[0]).format("YYYY-MM-DD") : "",
      to_date: experience[1] ? dayjs(experience[1]).format("YYYY-MM-DD") : "",
    };

    if (currentCard) {
      axios
        .put(`/apiV1/achievement/${currentCard}/`, obj)
        .then((res) => {
          message.success("Updated Successfully");
          getAchievementsData();
        })
        .catch((error) => console.log(error))
        .finally(() => {
          setCurrentCard("");
          form.resetFields();
        });
    } else {
      axios
        .post(`/apiV1/achievement/`, obj)
        .then((res) => {
          message.success("Submitted Successfully");
          getAchievementsData();
        })
        .catch((error) => console.log(error))
        .finally(() => form.resetFields());
    }
  };

  const getAchievementsData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/achievement/`)
      .then((res) => {
        setAchievementsList(res?.data);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  const handleCardClick = (data) => {
    setCurrentCard(data?.id);
    form.setFieldsValue({
      title: data?.title ?? "",
      achievement_type: data?.achievement_type ?? "",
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
            Honors and Achievements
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
          onFinish={handleAddAchievement}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"title"}
                label="Title"
                rules={[
                  {
                    required: "true",
                    message: "Please enter title of achievement",
                  },
                ]}
              >
                <Input placeholder="Title" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"achievement_type"}
                label="Type"
                rules={[
                  { required: "true", message: "Please enter achievement" },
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
                <Select
                             
                               style={{
                                width:"24rem",
                                height:"2.5rem"
                               }}
                     
                               placeholder= "Enter pincode/state/organization name"
                                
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
                        value={`${item.state},${item.district},${item.pincode},${item.office_name}`}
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
            {achievementsList?.length > 0 &&
              achievementsList?.map((each) => (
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
                          onClick={() => handleRemoveAchievemet(each?.id)}
                        />
                      </Col>
                      <Col span={24} className="d-flex">
                        <Image
                          width={"50px"}
                          src={achievementsIcon}
                          preview={false}
                        />
                        <div className="ml-4">
                          <Title level={4}>{each?.title}</Title>
                          <p>{each?.achievement_type}</p>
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
export default Achievements;
