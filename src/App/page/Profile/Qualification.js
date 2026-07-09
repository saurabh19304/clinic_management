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
import graduationImage from "../Profile/Images/garduation.png";
import axios from "axios";
import dayjs from "dayjs";
import BackButton from "../../component/BackButton/BackButton";

export const Qualification = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { Title } = Typography;
  const [currentCard, setCurrentCard] = useState();
  const [loading, setLoading] = useState(false);
  const [qualificationList, setQualificationList] = useState([]);
   const [statelist, setStatelist] = useState([]);
    const [searchValue, setSearchValue] = useState("");
  const [registration] = useState(
    JSON.parse(localStorage.getItem("selectedDoctor"))
  );

  useEffect(() => {
    getQualificationData();
  }, []);

  const getStatelist = async (value) => {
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
const fetchEducation = async()=>{

  const res = axios.get

}
  const handleRemoveQualification = (id) => {
    axios
      .delete(`/apiV1/education-background/${id}/`)
      .then((res) => {
        message.success("Deleted Successfully");
        getQualificationData();
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setCurrentCard("");
        form.resetFields();
      });
  };

  const handleAddQualification = () => {
    const { qualification, faculty, institute, city, passing_year } =
      form.getFieldsValue();

    let obj = {
      qualification,
      faculty,
      institute,
      city,
      passing_year: passing_year ? dayjs(passing_year).format("YYYY") : "",
    };

    if (currentCard) {
      axios
        .put(`/apiV1/education-background/${currentCard}/`, obj)
        .then((res) => {
          message.success("Updated Successfully");
          getQualificationData();
        })
        .catch((error) => console.log(error))
        .finally(() => {
          setCurrentCard("");
          form.resetFields();
        });
    } else {
      axios
        .post(`/apiV1/education-background/`, obj)
        .then((res) => {
          message.success("Submitted Successfully");
          getQualificationData();
        })
        .catch((error) => console.log(error))
        .finally(() => form.resetFields());
    }
  };

  const getQualificationData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/education-background/`)
      .then((res) => {
        setQualificationList(res?.data);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  const handleCardClick = (data) => {
    setCurrentCard(data?.id);
    form.setFieldsValue({
      qualification: data?.qualification ?? "",
      faculty: data?.faculty ?? "",
      institute: data?.institute ?? "",
      city: data?.city ?? "",
      passing_year: data?.passing_year ? dayjs(data?.passing_year) : "",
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
            Education and Background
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
          onFinish={handleAddQualification}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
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

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"faculty"}
                label="Faculty"
                rules={[{ required: "true", message: "Please enter faculty" }]}
              >
                <Input placeholder="faculty" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"institute"}
                label="Educational Institute / University"
                rules={[
                  { required: "true", message: "Please enter institute" },
                ]}
              >
                <Input placeholder="Educational Institute / University" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"city"}
                label="City with State"
                rules={[{ required: "true", message: "Please enter state" }]}
              >
                 <Select
                               style={{
                                width:"20rem",
                                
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

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="passing_year"
                label="Passing Year"
                rules={[
                  { required: "true", message: "Please select passing year" },
                ]}
              >
                <DatePicker picker="year" style={{ width: "100%" }} />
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
              <Button type="primary" htmlType="submit" form="form">
                ADD
              </Button>
            </Col>
          </Row>

          <Row gutter={8}>
            {qualificationList?.length > 0 &&
              qualificationList?.map((each) => (
                <Col xs={24} sm={24} md={12} lg={8} xl={8} className="mb-2">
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
                          onClick={() => handleRemoveQualification(each?.id)}
                        />
                      </Col>
                      <Col span={24} className="d-flex">
                        <Image
                          width={"50px"}
                          src={graduationImage}
                          preview={false}
                        />
                        <div className="ml-4">
                          <Title level={4}>{each?.qualification}</Title>
                          <p>{each?.faculty}</p>
                        </div>
                      </Col>
                      <Col span={24} className="d-flex mt-2">
                        <BankOutlined className="mr-3 th-24 text-secondary" />
                        <Title level={5}>{each?.institute}</Title>
                      </Col>
                      <Col span={24} className="d-flex mt-2">
                        <EnvironmentOutlined className="mr-3 th-24 text-secondary" />
                        <Title level={5}>{each?.city}</Title>
                      </Col>
                      <Col span={24} className="d-flex mt-2">
                        <BookOutlined className="mr-3 th-24 text-secondary" />
                        <Title level={5}>{each?.passing_year}</Title>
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
export default Qualification;
