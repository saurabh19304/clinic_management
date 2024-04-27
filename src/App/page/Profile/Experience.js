import React, { useEffect, useState } from 'react'
import { Form, Input, DatePicker, Select, Button, Row, Col, Typography, Card, Tag, message, Image } from 'antd';
import { useNavigate } from "react-router-dom";
import { BankOutlined, BookOutlined, EnvironmentOutlined, DeleteOutlined } from "@ant-design/icons";
import experienceImg from '../Profile/Images/docProfile.png'
import axios from 'axios';
import dayjs from 'dayjs';

const Experience = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { Title } = Typography;
  const { RangePicker } = DatePicker;
  const [loading, setLoading] = useState(false);
  const [currentCard, setCurrentCard] = useState();
  const [experienceList, setExperienceList] = useState([])

  useEffect(() => {
    getExperienceData()
  }, [])

  const handleRemoveExperience = (id) => {
    axios
      .delete(`/apiV1/experience/${id}/`)
      .then((res) => {
        message.success("Deleted Successfully")
        getExperienceData();
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setCurrentCard('')
        form.resetFields()
      });
  }

  const handleAddExperience = () => {
    const { job_title,
      practice_type,
      practice_speciality, hospital_name, city, experience } = form.getFieldsValue();

    if (!job_title || !practice_type || !practice_speciality || !experience || !experience[0] || !experience[1] || !city) {
      message.warning("Please fill all required details")
      return
    }

    let obj = {
      job_title,
      practice_type,
      practice_speciality, hospital_name, city,
      from_date: experience[0] ? dayjs(experience[0]).format('YYYY-MM-DD') : '',
      to_date: experience[1] ? dayjs(experience[1]).format('YYYY-MM-DD') : '',
    }

    if (currentCard) {
      axios
        .put(`/apiV1/experience/${currentCard}/`, obj)
        .then((res) => {
          message.success("Updated Successfully")
          getExperienceData();
        })
        .catch((error) => console.log(error))
        .finally(() => {
          setCurrentCard('')
          form.resetFields()
        });
    } else {
      axios
        .post(`/apiV1/experience/`, obj)
        .then((res) => {
          message.success("Submitted Successfully")
          getExperienceData();
        })
        .catch((error) => console.log(error))
        .finally(() => form.resetFields());
    }
  }

  const getExperienceData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/experience/`)
      .then((res) => {
        setExperienceList(res?.data);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false))
  }

  const handleCardClick = (data) => {
    setCurrentCard(data?.id)
    form.setFieldsValue({
      job_title: data?.job_title ?? '',
      practice_type: data?.practice_type ?? '',
      practice_speciality: data?.practice_speciality ?? '',
      hospital_name: data?.hospital_name ?? '',
      city: data?.city ?? '',
      experience: [
        data?.from_date ? dayjs(data?.from_date) : '',
        data?.to_date ? dayjs(data?.to_date) : '',
      ],
    })
  }

  return (
    <>
      <Row style={{ display: 'flex', justifyContent: 'space-between', padding: "10px" }}>

        <Col className='d-flex align-items-center'>
          <Title level={3} className='ml-4 my-2'>Training and Experience</Title>
        </Col>
        <Col>
          <Button
            className='ml-4 my-2'
            type={'primary'}
            onClick={() => {
              navigate("/profile");
            }}
          >Go Back </Button>
        </Col>
      </Row>
      <Card className='m-4' loading={loading}>
        <Form
          form={form}
          id='form'
          layout="vertical"
        >
          <Row gutter={12} >

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name={'job_title'} label="Job Title" required>
                <Input placeholder='Job Title' />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name={'practice_type'} label="Practice Type" required>
                <Input placeholder='Practice Type' />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name={'practice_speciality'} label="Practice Specialty" required>
                <Input placeholder='Practice Specialty' />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name={'hospital_name'} label="Hospital Name" required>
                <Input placeholder="Hospital Name" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name={'city'} label="City with State" required>
                <Input placeholder="Ex- Mumbai, Maharashtra" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name="experience" label="Duration of Experiecnce" required >
                <RangePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8} style={{ display: "flex", alignItems: "center" }}>
              <Button type='primary' onClick={handleAddExperience}>
                ADD
              </Button>
            </Col>
          </Row>

          <Row className='mt-4' gutter={12}>
            {
              experienceList?.length > 0 && experienceList?.map((each) => (
                <Col xs={24} sm={24} md={12} lg={8} xl={8} >
                  <Card style={{ backgroundColor: "#F8F8F8", marginBottom: "10px" }} className={`${currentCard == each?.id ? 'border border-5 border-secondary' : ''}`}
                    onClick={() => handleCardClick(each)}>
                    <Row>
                      <Col span={24} className='d-flex justify-content-end'>
                        <DeleteOutlined className='th-20 text-danger' onClick={() => handleRemoveExperience(each?.id)} />
                      </Col>
                      <Col span={24} className='d-flex'>
                        <Image width={"50px"} src={experienceImg} />
                        <div className='ml-4'>
                          <Title level={4}>{each?.job_title}</Title>
                          <p>{each?.practice_type}</p>
                        </div>
                      </Col>
                      <Col span={24} className='d-flex mt-2'>
                        <BookOutlined className='mr-3 th-24 text-secondary' />
                        <Title level={5}>{each?.practice_speciality}</Title>
                      </Col>
                      <Col span={24} className='d-flex mt-2'>
                        <BankOutlined className='mr-3 th-24 text-secondary' />
                        <Title level={5}>{each?.hospital_name}</Title>
                      </Col>
                      <Col span={24} className='d-flex mt-2'>
                        <EnvironmentOutlined className='mr-3 th-24 text-secondary' />
                        <Title level={5}>{each?.city}</Title>
                      </Col>
                      <Col span={24} className='d-flex mt-2'>
                        <BookOutlined className='mr-3 th-24 text-secondary' />
                        <Title level={5}>{each?.from_date} t {each?.to_date}</Title>
                      </Col>
                    </Row>

                  </Card>
                </Col>
              ))
            }
          </Row>
        </Form>
      </Card >
    </>
  )
}

export default Experience;
