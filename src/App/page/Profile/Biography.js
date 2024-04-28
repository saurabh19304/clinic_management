import React, { useEffect, useRef, useState } from 'react'
import { Form, Input, DatePicker, Select, Button, Row, Col, Typography, Card, Tag, message, Image, Radio } from 'antd';
import { useNavigate } from "react-router-dom";
import { BankOutlined, BookOutlined, EnvironmentOutlined, DeleteOutlined } from "@ant-design/icons";
import experienceImg from '../Profile/Images/experienceIcon.webp';
import MyTinyEditor from '../../component/UtilComponents/MyTinyMCE';
import axios from 'axios';
import dayjs from 'dayjs';

const Biography = () => {
  const [form] = Form.useForm();
  const [value, setValue] = useState();
  const [biographyText, setBiographyText] = useState('')
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const inputRef2 = useRef(null);
  const inputRef3 = useRef(null);
  const { Title } = Typography;
  const { TextArea } = Input;
  const { RangePicker } = DatePicker;
  const [biographyData, setBiographyData] = useState()
  const [specialtyList, setSpecialtyList] = useState([]);
  const [skillsList, setSkillsList] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState([])
  const [prefillData, setPrefillData] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    getBiographyData()
  }, [])

  const getBiographyData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/registration/`)
      .then((res) => {
        setBiographyData(res?.data[0]);
        prefillFormData(res?.data[0])
        res?.data ? setPrefillData(true) : setPrefillData(false)
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false)
      })
  }

  const prefillFormData = (profileData) => {
    form.setFieldsValue({
      special_achievements: profileData?.achivement?.length ? 'true' : 'false',
      video_consultation: profileData?.video_consultation ? 'true' : 'false',
      activity: profileData?.activity ?? '',
    })
    setSpecialtyList(profileData?.specialty_treatment ? profileData?.specialty_treatment?.split(",") : "")

    if (profileData?.language && profileData?.language?.length > 0) {
      let newLanguage =
        profileData?.language?.reduce((acc, item) => {
          acc.push(item?.language ?? '')
          return acc;
        }, [])
      setSelectedLanguage(newLanguage)
    }
    if (profileData?.skills && profileData?.skills?.length > 0) {
      let newSkills =
        profileData?.skills?.reduce((acc, item) => {
          acc.push(item?.skill ?? '')
          return acc;
        }, [])
      setSkillsList(newSkills)
    }
    setBiographyText(profileData?.biography)
  }

  const setOpenEditor = () => {

  }

  const handleEditorChange = (content) => {
    setBiographyText(content);
  };

  const handleSubmitBiographyDetails = () => {
    const { specialty_treatment, language, special_achievements,
      video_consultation, biography, activity, skills } = form.getFieldsValue();

    let obj = {
      first_name: biographyData?.first_name,
      registration_no: biographyData?.registration_no,
    };
    if (specialty_treatment) {
      obj.specialty_treatment = specialty_treatment
    }
    if (selectedLanguage?.length) {
      obj.language = selectedLanguage.toString()
    }
    if (special_achievements) {
      obj.special_achievements = special_achievements
    }
    if (video_consultation) {
      obj.video_consultation = video_consultation
    }
    if (activity) {
      obj.activity = activity
    }
    if (biographyText) {
      obj.biography = biographyText
    }
    submitData(obj)
  }

  const submitData = (data) => {
    setLoading(true);
    axios
      .put(`/apiV1/registration/141/`, data)
      .then((res) => {
        message.success("Successfully Submitted");
        getBiographyData()
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  const submitLanguage = (data) => {
    setLoading(true);
    axios
      .post(`/apiV1/language/`, data)
      .then((res) => {
        message.success("Successfully Submitted");
        getBiographyData()
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  const submitSkills = (data) => {
    setLoading(true);
    axios
      .post(`/apiV1/skills/`, data)
      .then((res) => {
        message.success("Successfully Submitted");
        getBiographyData()
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };


  const focusInput = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }

  const focusInputSkills = () => {
    if (inputRef2.current) {
      inputRef2.current.focus();
    }
  }

  const focusInputLanguage = () => {
    if (inputRef3.current) {
      inputRef3.current.focus();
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
  const handleAddLanguage = () => {
    const { language } = form.getFieldsValue()
    if (language?.length > 0) {
      submitLanguage(language)
      form.setFieldsValue({ language: '' })
    } else {
      focusInputLanguage()
    }
  }

  const handleAddSkills = () => {
    const { skills } = form.getFieldsValue()
    if (skills?.length > 0) {
      submitSkills(skills)
      form.setFieldsValue({ skills: '' })
    } else {
      focusInputSkills()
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

  const handleRemoveSkill = (tag) => {
    let newSkillsList = skillsList.filter((each) => each != tag)
    setSkillsList([...newSkillsList])
  }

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
          onFinish={handleSubmitBiographyDetails}
          loading={loading}
        >
          <Row gutter={12} >
            <Col xs={24} sm={12} md={12} lg={8} xl={6}>
              <Form.Item name={'specialty_treatment'} label="Specialty Treatment Areas" >
                <Input ref={inputRef} placeholder="Add Specialty Treatment Areas" />
              </Form.Item>
            </Col>
            <Col xs={8} sm={4} md={4} lg={2} xl={2} style={{ display: "flex", alignItems: "center" }}>
              <Button type='primary' onClick={handleAddSpecialty}>Add</Button>
            </Col>
            <Col span={12} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", width: "100%" }}>
              {specialtyList?.length > 0 ? (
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
          <Row gutter={12} >
            <Col xs={24} sm={12} md={12} lg={8} xl={6}>
              <Form.Item name={'language'} label="What is your language proficiency level?" >
                <Input ref={inputRef3} placeholder="Add Language" />
              </Form.Item>
            </Col>
            <Col xs={8} sm={4} md={4} lg={2} xl={2} style={{ display: "flex", alignItems: "center" }}>
              <Button type='primary' onClick={handleAddLanguage}>Add</Button>
            </Col>
            <Col span={12} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", width: "100%" }}>
              {selectedLanguage?.length > 0 ? (
                selectedLanguage?.map((each) => (
                  <Tag color="geekblue" key={each} closable style={{ maxWidth: "150px", overflow: "hidden" }} onClose={(e) => {
                    e.preventDefault();
                    handleRemoveLanguage(each);
                  }}>
                    {each?.language}
                  </Tag>
                ))
              ) : (
                <Tag color="geekblue">No data</Tag>
              )}
            </Col>
          </Row >
          <Row gutter={12} >
            <Col xs={24} sm={24} md={24} lg={24} xl={12}>
              <Form.Item name={'video_consultation'} label="Are you comfortable working in a Video consultation / Telemedicine setting ?">
                <Radio.Group onChange={onChange} value={value}>
                  <Radio value={'true'}>Yes</Radio>
                  <Radio value={'false'}>No</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12} lg={12} xl={12}>
              <Form.Item name={'special_achievements'} label="Any listed special achievements">
                <Radio.Group onChange={onChange} value={value}>
                  <Radio value={'true'}>Yes</Radio>
                  <Radio value={'false'}>No</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12} style={{ display: 'flex', alignItems: "center" }}>
            <Col span={24}>
              <Form.Item name={'biography'} label="Your Short Biography">
                <MyTinyEditor id={"biography"} content={biographyText} handleEditorChange={handleEditorChange} setOpenEditor={setOpenEditor} placeholder={"Add short biography"} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name={'activity'} label="Social Culture Activities (if any)" >
                <TextArea rows={4} placeholder='Social Culture Activities' />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12} lg={8} xl={6}>
              <Form.Item name={'skills'} label="Add Skill Areas/ Treatment keywords" >
                <Input ref={inputRef2} placeholder="search and add disease and disorders " />
              </Form.Item>
            </Col>
            <Col xs={8} sm={4} md={4} lg={2} xl={2} style={{ display: "flex", alignItems: "center" }}>
              <Button type='primary' onClick={handleAddSkills}>Add</Button>
            </Col>
            <Col span={12} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", width: "100%" }}>
              {skillsList?.length > 0 ? (
                skillsList?.map((each) => (
                  <Tag color="geekblue" key={each} closable style={{ maxWidth: "150px", overflow: "hidden" }} onClose={(e) => {
                    e.preventDefault();
                    handleRemoveSkill(each);
                  }}>
                    {each?.skill}
                  </Tag>
                ))
              ) : (
                <Tag color="geekblue">No data</Tag>
              )}
            </Col>
          </Row>

          <div className='d-flex justify-content-end mt-4'>
            <Form.Item>
              <Button type="primary" htmlType="submit" form={'form'}>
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