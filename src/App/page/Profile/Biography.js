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
  Image,
  Radio,
} from "antd";
import { useNavigate } from "react-router-dom";
import {
  BankOutlined,
  BookOutlined,
  EnvironmentOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import experienceImg from "../Profile/Images/experienceIcon.webp";
import MyTinyEditor from "../../component/UtilComponents/MyTinyMCE";
import axios from "axios";
import dayjs from "dayjs";

const Biography = () => {
  const [form] = Form.useForm();
  const [value, setValue] = useState();
  const [biographyText, setBiographyText] = useState("");
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const inputRef2 = useRef(null);
  const inputRef3 = useRef(null);
  const { Title } = Typography;
  const { TextArea } = Input;
  const { RangePicker } = DatePicker;
  const [biographyData, setBiographyData] = useState();
  const [specialtyList, setSpecialtyList] = useState([]);
  const [skillsList, setSkillsList] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState([]);
  const [loading, setLoading] = useState(false);
  const [id] = useState(
    JSON.parse(localStorage.getItem("selectedDoctor"))
  );

  useEffect(() => {
    getBiographyData();
  }, []);

  const getBiographyData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/registration/`)
      .then((res) => {
        setBiographyData(res?.data[0]);
        prefillFormData(res?.data[0]);
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const prefillFormData = (profileData) => {
    form.setFieldsValue({
      // other_achievements: profileData?.other_achievements,
      video_consultation: profileData?.video_consultation ? "true" : "false",
      activity: profileData?.activity ?? "",
    });
    setSpecialtyList(
      profileData?.specialty_treatment
        ? profileData?.specialty_treatment.split(",")
        : []
    );
    setSelectedLanguage(
      profileData?.language_json ? profileData?.language_json.split(",") : []
    );
    setSkillsList(
      profileData?.skill_json ? profileData?.skill_json.split(",") : []
    );
    setBiographyText(profileData?.biography);
  };

  const handleEditorChange = (content) => {
    setBiographyText(content);
  };

  const handleSubmitBiographyDetails = () => {
    const { video_consultation, activity } =
      form.getFieldsValue();

    let obj = {
      first_name: biographyData?.first_name,
      registration_no: biographyData?.registration_no,
    };
    if (specialtyList?.length) {
      obj.specialty_treatment = specialtyList.toString();
    } else {
      obj.specialty_treatment = null
    }
    // if (other_achievements != undefined) {
    //   obj.other_achievements = other_achievements;
    // }
    if (video_consultation) {
      obj.video_consultation = video_consultation;
    }
    if (activity) {
      obj.activity = activity;
    } else {
      obj.activity = null;
    }
    if (biographyText) {
      obj.biography = biographyText;
    } else {
      obj.biography = null;
    }
    if (selectedLanguage?.length) {
      obj.language_json = selectedLanguage.toString();
    } else {
      obj.language_json = null
    }
    if (skillsList?.length) {
      obj.skill_json = skillsList.toString();
    } else {
      obj.skill_json = null
    }
    submitData(obj);
  };

  const submitData = (data) => {
    setLoading(true);
    axios
      .put(`/apiV1/registration/${id}/`, data)
      .then((res) => {
        message.success("Successfully Submitted");
        getBiographyData();
        navigate("/config/doctor-profile");
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  const focusInput = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const focusInputSkills = () => {
    if (inputRef2.current) {
      inputRef2.current.focus();
    }
  };

  const focusInputLanguage = () => {
    if (inputRef3.current) {
      inputRef3.current.focus();
    }
  };

  const onChange = (e) => {
    setValue(e.target.value);
  };

  const handleAddSpecialty = () => {
    const { specialty_treatment } = form.getFieldsValue();
    if (specialty_treatment) {
      setSpecialtyList([...specialtyList, specialty_treatment]);
      form.setFieldsValue({ specialty_treatment: "" });
    } else {
      focusInput();
    }
  };
  const handleAddLanguage = () => {
    const { language } = form.getFieldsValue();
    if (language) {
      setSelectedLanguage([...selectedLanguage, language]);
      form.setFieldsValue({ language: "" });
    } else {
      focusInputLanguage();
    }
  };

  const handleAddSkills = () => {
    const { skills } = form.getFieldsValue();
    if (skills) {
      setSkillsList([...skillsList, skills]);
      form.setFieldsValue({ skills: "" });
    } else {
      focusInputSkills();
    }
  };

  const handleRemoveSpecialty = (tag) => {
    let newSpecialtyList = specialtyList.filter((each) => each != tag);
    setSpecialtyList([...newSpecialtyList]);
    console.log(newSpecialtyList)

  };
  const handleRemoveLanguage = (tag) => {
    let newLanguageList = selectedLanguage.filter((each) => each != tag);
    setSelectedLanguage([...newLanguageList]);
  };
  const handleRemoveSkill = (tag) => {
    let newSkillsList = skillsList.filter((each) => each != tag);
    setSkillsList([...newSkillsList]);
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
            Biography
          </Title>
        </Col>
        <Col>
          <Button
            className="ml-4 my-2"
            type={"primary"}
            onClick={() => {
              navigate('/config/doctor-profile');
            }}
          >
            Go Back{" "}
          </Button>
        </Col>
      </Row>
      <Card className="m-4" style={{ backgroundColor: "#FAFAFA" }}>
        <Form
          form={form}
          id="form"
          layout="vertical"
          onFinish={handleSubmitBiographyDetails}
          loading={loading}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={6}>
              <Form.Item
                name={"specialty_treatment"}
                label="Specialty Treatment Areas"
              >
                <Input
                  ref={inputRef}
                  placeholder="Add Specialty Treatment Areas"
                />
              </Form.Item>
            </Col>
            <Col
              xs={8}
              sm={4}
              md={4}
              lg={2}
              xl={2}
              style={{ display: "flex", alignItems: "center" }}
            >
              <Button type="primary" onClick={handleAddSpecialty}>
                Add
              </Button>
            </Col>
            <Col
              span={12}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                width: "100%",
              }}
            >
              {specialtyList?.length > 0 ? (
                specialtyList?.map((each) => (
                  <Tag
                    color="geekblue"
                    key={each}
                    closable
                    style={{ overflow: "hidden", marginBottom: '10px' }}
                    onClose={(e) => {
                      e.preventDefault();
                      handleRemoveSpecialty(each);
                    }}
                  >
                    {each}
                  </Tag>
                ))
              ) : <></>}
            </Col>
          </Row>
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={6}>
              <Form.Item
                name={"language"}
                label="What is your language proficiency level?"
              >
                <Input ref={inputRef3} placeholder="Add Language" />
              </Form.Item>
            </Col>
            <Col
              xs={8}
              sm={4}
              md={4}
              lg={2}
              xl={2}
              style={{ display: "flex", alignItems: "center" }}
            >
              <Button type="primary" onClick={handleAddLanguage}>
                Add
              </Button>
            </Col>
            <Col
              span={12}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                width: "100%",
              }}
            >
              {selectedLanguage?.length > 0 ? (
                selectedLanguage?.map((each) => (
                  <Tag
                    color="geekblue"
                    key={each}
                    closable
                    style={{ overflow: "hidden", marginBottom: '10px' }}
                    onClose={(e) => {
                      e.preventDefault();
                      handleRemoveLanguage(each);
                    }}
                  >
                    {each}
                  </Tag>
                ))
              ) : <></>}
            </Col>
          </Row>
          <Row gutter={12}>
            <Col xs={24} sm={24} md={24} lg={24} xl={12}>
              <Form.Item
                name={"video_consultation"}
                label="Are you comfortable working in a Video consultation / Telemedicine setting ?"
              >
                <Radio.Group onChange={onChange} value={value}>
                  <Radio value={"true"}>Yes</Radio>
                  <Radio value={"false"}>No</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
            {/* <Col xs={24} sm={24} md={12} lg={12} xl={12}>
              <Form.Item
                name={"other_achievements"}
                label="Any listed special achievements"
              >
                <Radio.Group onChange={onChange} value={value}>
                  <Radio value={"true"}>Yes</Radio>
                  <Radio value={"false"}>No</Radio>
                </Radio.Group>
              </Form.Item>
            </Col> */}
          </Row>
          <Row gutter={12} style={{ display: "flex", alignItems: "center" }}>
            <Col span={24}>
              <Form.Item name={"biography"} label="Your Short Biography">
                <MyTinyEditor
                  id={"biography"}
                  content={biographyText}
                  handleEditorChange={handleEditorChange}
                  setOpenEditor={false}
                  placeholder={"Add short biography"}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name={"activity"}
                label="Social Culture Activities (if any)"
              >
                <TextArea rows={4} placeholder="Social Culture Activities" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12} lg={8} xl={6}>
              <Form.Item
                name={"skills"}
                label="Add Skill Areas/ Treatment keywords"
              >
                <Input
                  ref={inputRef2}
                  placeholder="search and add disease and disorders "
                />
              </Form.Item>
            </Col>
            <Col
              xs={8}
              sm={4}
              md={4}
              lg={2}
              xl={2}
              style={{ display: "flex", alignItems: "center" }}
            >
              <Button type="primary" onClick={handleAddSkills}>
                Add
              </Button>
            </Col>
            <Col
              span={8}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                width: "100%",
              }}
            >
              {skillsList?.length > 0 ? (
                skillsList?.map((each) => (
                  <Tag
                    color="geekblue"
                    key={each}
                    closable
                    style={{ overflow: "hidden" }}
                    onClose={(e) => {
                      e.preventDefault();
                      handleRemoveSkill(each);
                    }}
                  >
                    {each}
                  </Tag>
                ))
              ) : <></>}
            </Col>
          </Row>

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
export default Biography;
