import React, { useEffect, useRef, useState } from 'react'
import { Form, Input, DatePicker, Select, Button, Row, Col, Typography, Card, Tag, message, Image, Radio } from 'antd';
import { useNavigate } from "react-router-dom";
import { BankOutlined, BookOutlined, EnvironmentOutlined, DeleteOutlined } from "@ant-design/icons";
import experienceImg from '../Profile/Images/experienceIcon.webp';
import MyTinyEditor from '../../component/UtilComponents/MyTinyMCE';
import axios from 'axios';

const Biography = () => {
  const [form] = Form.useForm();
  const [value, setValue] = useState();
  const [biographyText, setBiographyText] = useState('')
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const { Title } = Typography;
  const { TextArea } = Input;
  const { RangePicker } = DatePicker;
  const [qualificationList, setQualificationList] = useState([{
    id: 1, qualification: "MBBS", faculty: "Parental Diagnosis",
    university: "All India Institute Of Science", state: "New Delhi, India", passing_year: "2020"
  }]);
  const [specialtyList, setSpecialtyList] = useState([]);
  const [languageList, setLanguageList] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState([])

  useEffect(() => {
    getLanguageList()
  }, [])

  const handleEditorChange = () => {

  }

  const setOpenEditor = () => {

  }

  const getLanguageList = () => {
    axios
      .get(`/apiV1/language/`)
      .then((res) => {
        setLanguageList(res?.data)
      })
      .catch((error) => console.log(error));
  };

  const focusInput = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }

  const onChange = (e) => {
    setValue(e.target.value);
  }

  const handleAddSpecialty = () => {
    const { specialty } = form.getFieldsValue()
    if (specialty?.length > 0) {
      setSpecialtyList([...specialtyList, specialty])
      form.setFieldsValue({ specialty: '' })
    } else {
      focusInput()
    }
  }

  const handleRemoveSpecialty = (tag) => {
    let newSpecialtyList = specialtyList.filter((each) => each != tag)
    setSpecialtyList([...newSpecialtyList])
  }

  const handleRemoveLanguage = (tag) => {
    let newLanguageList = selectedLanguage.filter((each) => each != tag)
    setSelectedLanguage([...newLanguageList])
  }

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

  const languageOptions = languageList?.map((each) =>
  (<option id={each.id} value={each?.id}>
    {each?.language}
  </option>)
  )

  return (
    <>
      <Row style={{ display: 'flex', justifyContent: 'space-between', padding: "10px" }}>

        <Col className='d-flex align-items-center'>
          <Title level={3} className='ml-4 my-2'>Biography</Title>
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

            <Col xs={24} sm={12} md={8} lg={6} xl={6}>
              <Form.Item name={'specialty'} label="Specialty Treatment Areas" >
                <Input ref={inputRef} placeholder="Add Specialty Treatment Areas" />
              </Form.Item>
            </Col>
            <Col xs={8} sm={4} md={4} lg={2} xl={2} style={{ display: "flex", alignItems: "center" }}>
              <Button type='primary' onClick={handleAddSpecialty}>Add</Button>
            </Col>
            <Col span={12} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", width: "100%" }}>
              {specialtyList?.length ? (
                specialtyList?.map((each) => (
                  <Tag color="geekblue" key={each} closable style={{ maxWidth: "150px", overflow: "hidden" }} onClose={(e) => {
                    e.preventDefault();
                    handleRemoveSpecialty(each);
                  }}>
                    {each}
                  </Tag>
                ))
              ) : (
                <Tag color="geekblue">No data</Tag>
              )}
            </Col>
          </Row >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name={'language'} label="What is your language proficiency level?" >
                <Select
                  mode="multiple"
                  allowClear
                  style={{
                    width: '100%',
                  }}
                  placeholder="search & add language"
                >{languageOptions}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name={'special_achievements'} label="Any listed special achievements">
                <Radio.Group onChange={onChange} value={value}>
                  <Radio value={'yes'}>Yes</Radio>
                  <Radio value={'no'}>No</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item name={'video_consultation'} label="Are you comfortable working in a Video consultation / Telemedicine setting ?">
                <Radio.Group onChange={onChange} value={value}>
                  <Radio value={'yes'}>Yes</Radio>
                  <Radio value={'no'}>No</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12} style={{ display: 'flex', alignItems: "center" }}>
            <Col span={24}>
              <Form.Item name={'biography'} label="Your Short Biography" required>
                <MyTinyEditor id={"biography"} content={biographyText} handleEditorChange={handleEditorChange} setOpenEditor={setOpenEditor} placeholder={"Add short biography"} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name={'biography'} label="Social Culture Activities (if any)" required>
                <TextArea rows={4} placeholder='Social Culture Activities' />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12} lg={8} xl={6}>
              <Form.Item name={'skills'} label="Add Skill Areas/ Treatment keywords" >
                <Input ref={inputRef} placeholder="search and add disease and disorders " />
              </Form.Item>
            </Col>
            <Col xs={8} sm={4} md={4} lg={2} xl={2} style={{ display: "flex", alignItems: "center" }}>
              <Button type='primary' onClick={handleAddSpecialty}>Add</Button>
            </Col>
            <Col xs={12} sm={12} md={8} lg={6} xl={6} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", width: "100%" }}>
              {selectedLanguage?.length ? (
                selectedLanguage?.map((each) => (
                  <Tag color="geekblue" key={each} closable style={{ maxWidth: "150px", overflow: "hidden" }} onClose={(e) => {
                    e.preventDefault();
                    handleRemoveLanguage(each);
                  }}>
                    {each}
                  </Tag>
                ))
              ) : (
                <Tag color="geekblue">No data</Tag>
              )}
            </Col>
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
export default Biography;