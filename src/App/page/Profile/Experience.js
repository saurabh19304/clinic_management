import React, { useEffect, useState } from 'react'
import { Form, Input, DatePicker, Select, Button, Row, Col, Typography, Card, Tag, message, Image } from 'antd';
import { useNavigate } from "react-router-dom";
import { BankOutlined, BookOutlined, EnvironmentOutlined, DeleteOutlined } from "@ant-design/icons";
import experienceImg from '../Profile/Images/docProfile.png'

const Experience = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { Title } = Typography;
  const { RangePicker } = DatePicker;
  const [qualificationList, setQualificationList] = useState([{
    id: 1, qualification: "MBBS", faculty: "Parental Diagnosis",
    university: "All India Institute Of Science", state: "New Delhi, India", passing_year: "2020"
  }])

  const handleRemoveQualification = (data) => {
    let newList = qualificationList?.filter((each) => each?.id != data?.id)
    setQualificationList([...newList])

  }

  const handleSubmitQualificationDetails = () => {

  }

  const handleAddQualification = () => {
    const { qualification, faculty, university, state, passing_year } = form.getFieldsValue();
    let obj = {
      qualification,
      faculty,
      university, state, passing_year
    }
    setQualificationList([...qualificationList, obj])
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
      <Card className='m-4'>
        <Form
          form={form}
          id='form'
          layout="vertical"
          onFinish={handleSubmitQualificationDetails}
        >
          <Row gutter={12} >

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name={'title'} label="Job Title" required>
                <Input placeholder='Job Title' />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name={'practice_type'} label="Practice Type" required>
                <Input placeholder='Practice Type' />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name={'practice_specialty'} label="Practice Specialty" required>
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
                <RangePicker picker="month" style={{ width: "100%" }} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8} style={{ display: "flex", alignItems: "center" }}>
              <Button type='primary' onClick={handleAddQualification}>
                ADD
              </Button>
            </Col>
          </Row>

          <Row className='mt-4'>
            {
              qualificationList?.length && qualificationList?.map((each) => (
                <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                  <Card style={{ backgroundColor: "#F8F8F8" }}>
                    <Row>
                      <Col span={24} className='d-flex justify-content-end'>
                        <DeleteOutlined className='th-20 text-danger' onClick={() => handleRemoveQualification(each)} />
                      </Col>
                      <Col span={24} className='d-flex'>
                        <Image width={"50px"} src={experienceImg} />
                        <div className='ml-4'>
                          <Title level={4}>{each?.qualification}</Title>
                          <p>{each?.faculty}</p>
                        </div>
                      </Col>
                      <Col span={24} className='d-flex mt-2'>
                        <BankOutlined className='mr-3 th-24 text-secondary' />
                        <Title level={5}>{each?.university}</Title>
                      </Col>
                      <Col span={24} className='d-flex mt-2'>
                        <EnvironmentOutlined className='mr-3 th-24 text-secondary' />
                        <Title level={5}>{each?.state}</Title>
                      </Col>
                      <Col span={24} className='d-flex mt-2'>
                        <BookOutlined className='mr-3 th-24 text-secondary' />
                        <Title level={5}>{each?.passing_year}</Title>
                      </Col>
                    </Row>

                  </Card>
                </Col>
              ))
            }

          </Row>

          <div className='d-flex justify-content-end mt-4'>
            <Form.Item>
              <Button type="primary" htmlType="submit" form={form} onClick={handleSubmitQualificationDetails}>
                Submit
              </Button>
            </Form.Item>
          </div>
        </Form>
      </Card >
    </>
  )
}

export default Experience;
