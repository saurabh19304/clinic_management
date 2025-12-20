// import React, { useEffect, useRef, useState } from "react";
// import {
//   Form,
//   Input,
//   DatePicker,
//   Select,
//   Button,
//   Row,
//   Col,
//   Typography,
//   Card,
//   Tag,
//   message,
//   Image,
//   Radio,
// } from "antd";
// import { useNavigate } from "react-router-dom";
// import {
//   BankOutlined,
//   BookOutlined,
//   EnvironmentOutlined,
//   DeleteOutlined,
// } from "@ant-design/icons";
// import experienceImg from "../Profile/Images/experienceIcon.webp";
// import MyTinyEditor from "../../component/UtilComponents/MyTinyMCE";
// import axios from "axios";
// import dayjs from "dayjs";

// const Biography = () => {
//   const [form] = Form.useForm();
//   const [value, setValue] = useState();
//   const [biographyText, setBiographyText] = useState("");
//   const navigate = useNavigate();
//   const inputRef = useRef(null);
//   const inputRef2 = useRef(null);
//   const inputRef3 = useRef(null);
//   const { Title } = Typography;
//   const { TextArea } = Input;
//   const { RangePicker } = DatePicker;
//   const [biographyData, setBiographyData] = useState();
//   const [specialtyList, setSpecialtyList] = useState([]);
//   const [skillsList, setSkillsList] = useState([]);
//   const [selectedLanguage, setSelectedLanguage] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [id] = useState(
//     JSON.parse(localStorage.getItem("selectedDoctor"))
//   );

//   useEffect(() => {
//     getBiographyData();
//   }, []);

//   const getBiographyData = () => {
//     setLoading(true);
//     axios
//       .get(`/apiV1/registration/`)
//       .then((res) => {
//         setBiographyData(res?.data[0]);
//         prefillFormData(res?.data[0]);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   const prefillFormData = (profileData) => {
//     form.setFieldsValue({
//       // other_achievements: profileData?.other_achievements,
//       video_consultation: profileData?.video_consultation ? "true" : "false",
//       activity: profileData?.activity ?? "",
//     });
//     setSpecialtyList(
//       profileData?.specialty_treatment
//         ? profileData?.specialty_treatment.split(",")
//         : []
//     );
//     setSelectedLanguage(
//       profileData?.language_json ? profileData?.language_json.split(",") : []
//     );
//     setSkillsList(
//       profileData?.skill_json ? profileData?.skill_json.split(",") : []
//     );
//     setBiographyText(profileData?.biography);
//   };

//   const handleEditorChange = (content) => {
//     setBiographyText(content);
//   };

//   const handleSubmitBiographyDetails = () => {
//     const { video_consultation, activity } =
//       form.getFieldsValue();

//     let obj = {
//       first_name: biographyData?.first_name,
//       registration_no: biographyData?.registration_no,
//     };
//     if (specialtyList?.length) {
//       obj.specialty_treatment = specialtyList.toString();
//     } else {
//       obj.specialty_treatment = null
//     }
//     // if (other_achievements != undefined) {
//     //   obj.other_achievements = other_achievements;
//     // }
//     if (video_consultation) {
//       obj.video_consultation = video_consultation;
//     }
//     if (activity) {
//       obj.activity = activity;
//     } else {
//       obj.activity = null;
//     }
//     if (biographyText) {
//       obj.biography = biographyText;
//     } else {
//       obj.biography = null;
//     }
//     if (selectedLanguage?.length) {
//       obj.language_json = selectedLanguage.toString();
//     } else {
//       obj.language_json = null
//     }
//     if (skillsList?.length) {
//       obj.skill_json = skillsList.toString();
//     } else {
//       obj.skill_json = null
//     }
//     submitData(obj);
//   };

//   const submitData = (data) => {
//     setLoading(true);
//     axios
//       .put(`/apiV1/registration/${id}/`, data)
//       .then((res) => {
//         message.success("Successfully Submitted");
//         getBiographyData();
//         navigate("/config/doctor-profile");
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setLoading(false));
//   };

//   const focusInput = () => {
//     if (inputRef.current) {
//       inputRef.current.focus();
//     }
//   };

//   const focusInputSkills = () => {
//     if (inputRef2.current) {
//       inputRef2.current.focus();
//     }
//   };

//   const focusInputLanguage = () => {
//     if (inputRef3.current) {
//       inputRef3.current.focus();
//     }
//   };

//   const onChange = (e) => {
//     setValue(e.target.value);
//   };

//   const handleAddSpecialty = () => {
//     const { specialty_treatment } = form.getFieldsValue();
//     if (specialty_treatment) {
//       setSpecialtyList([...specialtyList, specialty_treatment]);
//       form.setFieldsValue({ specialty_treatment: "" });
//     } else {
//       focusInput();
//     }
//   };
//   const handleAddLanguage = () => {
//     const { language } = form.getFieldsValue();
//     if (language) {
//       setSelectedLanguage([...selectedLanguage, language]);
//       form.setFieldsValue({ language: "" });
//     } else {
//       focusInputLanguage();
//     }
//   };

//   const handleAddSkills = () => {
//     const { skills } = form.getFieldsValue();
//     if (skills) {
//       setSkillsList([...skillsList, skills]);
//       form.setFieldsValue({ skills: "" });
//     } else {
//       focusInputSkills();
//     }
//   };

//   const handleRemoveSpecialty = (tag) => {
//     let newSpecialtyList = specialtyList.filter((each) => each != tag);
//     setSpecialtyList([...newSpecialtyList]);

//   };
//   const handleRemoveLanguage = (tag) => {
//     let newLanguageList = selectedLanguage.filter((each) => each != tag);
//     setSelectedLanguage([...newLanguageList]);
//   };
//   const handleRemoveSkill = (tag) => {
//     let newSkillsList = skillsList.filter((each) => each != tag);
//     setSkillsList([...newSkillsList]);
//   };

//   return (
//     <>
//       <Row
//         style={{
//           display: "flex",
//           justifyContent: "space-between",
//           padding: "10px",
//         }}
//       >
//         <Col className="d-flex align-items-center">
//           <Title level={3} className="ml-4 my-2">
//             Biography
//           </Title>
//         </Col>
//         <Col>
//           <Button
//             className="ml-4 my-2"
//             type={"primary"}
//             onClick={() => {
//               navigate('/config/doctor-profile');
//             }}
//           >
//             Go Back{" "}
//           </Button>
//         </Col>
//       </Row>
//       <Card className="m-4" style={{ backgroundColor: "#FAFAFA" }}>
//         <Form
//           form={form}
//           id="form"
//           layout="vertical"
//           onFinish={handleSubmitBiographyDetails}
//           loading={loading}
//         >
//           <Row gutter={12}>
//             <Col xs={24} sm={12} md={12} lg={8} xl={6}>
//               <Form.Item
//                 name={"specialty_treatment"}
//                 label="Specialty Treatment Areas"
//               >
//                 <Input
//                   ref={inputRef}
//                   placeholder="Add Specialty Treatment Areas"
//                 />
//               </Form.Item>
//             </Col>
//             <Col
//               xs={8}
//               sm={4}
//               md={4}
//               lg={2}
//               xl={2}
//               style={{ display: "flex", alignItems: "center" }}
//             >
//               <Button type="primary" onClick={handleAddSpecialty}>
//                 Add
//               </Button>
//             </Col>
//             <Col
//               span={12}
//               style={{
//                 display: "flex",
//                 flexWrap: "wrap",
//                 alignItems: "center",
//                 width: "100%",
//               }}
//             >
//               {specialtyList?.length > 0 ? (
//                 specialtyList?.map((each) => (
//                   <Tag
//                     color="geekblue"
//                     key={each}
//                     closable
//                     style={{ overflow: "hidden", marginBottom: '10px' }}
//                     onClose={(e) => {
//                       e.preventDefault();
//                       handleRemoveSpecialty(each);
//                     }}
//                   >
//                     {each}
//                   </Tag>
//                 ))
//               ) : <></>}
//             </Col>
//           </Row>
//           <Row gutter={12}>
//             <Col xs={24} sm={12} md={12} lg={8} xl={6}>
//               <Form.Item
//                 name={"language"}
//                 label="What is your language proficiency level?"
//               >
//                 <Input ref={inputRef3} placeholder="Add Language" />
//               </Form.Item>
//             </Col>
//             <Col
//               xs={8}
//               sm={4}
//               md={4}
//               lg={2}
//               xl={2}
//               style={{ display: "flex", alignItems: "center" }}
//             >
//               <Button type="primary" onClick={handleAddLanguage}>
//                 Add
//               </Button>
//             </Col>
//             <Col
//               span={12}
//               style={{
//                 display: "flex",
//                 flexWrap: "wrap",
//                 alignItems: "center",
//                 width: "100%",
//               }}
//             >
//               {selectedLanguage?.length > 0 ? (
//                 selectedLanguage?.map((each) => (
//                   <Tag
//                     color="geekblue"
//                     key={each}
//                     closable
//                     style={{ overflow: "hidden", marginBottom: '10px' }}
//                     onClose={(e) => {
//                       e.preventDefault();
//                       handleRemoveLanguage(each);
//                     }}
//                   >
//                     {each}
//                   </Tag>
//                 ))
//               ) : <></>}
//             </Col>
//           </Row>
//           <Row gutter={12}>
//             <Col xs={24} sm={24} md={24} lg={24} xl={12}>
//               <Form.Item
//                 name={"video_consultation"}
//                 label="Are you comfortable working in a Video consultation / Telemedicine setting ?"
//               >
//                 <Radio.Group onChange={onChange} value={value}>
//                   <Radio value={"true"}>Yes</Radio>
//                   <Radio value={"false"}>No</Radio>
//                 </Radio.Group>
//               </Form.Item>
//             </Col>
//             {/* <Col xs={24} sm={24} md={12} lg={12} xl={12}>
//               <Form.Item
//                 name={"other_achievements"}
//                 label="Any listed special achievements"
//               >
//                 <Radio.Group onChange={onChange} value={value}>
//                   <Radio value={"true"}>Yes</Radio>
//                   <Radio value={"false"}>No</Radio>
//                 </Radio.Group>
//               </Form.Item>
//             </Col> */}
//           </Row>
//           <Row gutter={12} style={{ display: "flex", alignItems: "center" }}>
//             <Col span={24}>
//               <Form.Item name={"biography"} label="Your Short Biography">
//                 <MyTinyEditor
//                   id={"biography"}
//                   content={biographyText}
//                   handleEditorChange={handleEditorChange}
//                   setOpenEditor={false}
//                   placeholder={"Add short biography"}
//                 />
//               </Form.Item>
//             </Col>
//             <Col span={24}>
//               <Form.Item
//                 name={"activity"}
//                 label="Social Culture Activities (if any)"
//               >
//                 <TextArea rows={4} placeholder="Social Culture Activities" />
//               </Form.Item>
//             </Col>
//             <Col xs={24} sm={24} md={12} lg={8} xl={6}>
//               <Form.Item
//                 name={"skills"}
//                 label="Add Skill Areas/ Treatment keywords"
//               >
//                 <Input
//                   ref={inputRef2}
//                   placeholder="search and add disease and disorders "
//                 />
//               </Form.Item>
//             </Col>
//             <Col
//               xs={8}
//               sm={4}
//               md={4}
//               lg={2}
//               xl={2}
//               style={{ display: "flex", alignItems: "center" }}
//             >
//               <Button type="primary" onClick={handleAddSkills}>
//                 Add
//               </Button>
//             </Col>
//             <Col
//               span={8}
//               style={{
//                 display: "flex",
//                 flexWrap: "wrap",
//                 alignItems: "center",
//                 width: "100%",
//               }}
//             >
//               {skillsList?.length > 0 ? (
//                 skillsList?.map((each) => (
//                   <Tag
//                     color="geekblue"
//                     key={each}
//                     closable
//                     style={{ overflow: "hidden" }}
//                     onClose={(e) => {
//                       e.preventDefault();
//                       handleRemoveSkill(each);
//                     }}
//                   >
//                     {each}
//                   </Tag>
//                 ))
//               ) : <></>}
//             </Col>
//           </Row>

//           <div className="d-flex justify-content-end mt-4">
//             <Form.Item>
//               <Button type="primary" htmlType="submit" form={"form"}>
//                 Submit
//               </Button>
//             </Form.Item>
//           </div>
//         </Form>
//       </Card>
//     </>
//   );
// };
// export default Biography;







import React, { useEffect, useRef, useState } from "react";
import {
  Form,
  Input,
  Button,
  Row,
  Col,
  Typography,
  Card,
  Tag,
  message,
  Radio,
  Space,
  Divider,
  Tooltip
} from "antd";
import { useNavigate } from "react-router-dom";
import {
  BoldOutlined,
  ItalicOutlined,
  UnderlineOutlined,
  AlignLeftOutlined,
  AlignCenterOutlined,
  AlignRightOutlined,
  UnorderedListOutlined,
  OrderedListOutlined,
} from "@ant-design/icons";
import axios from "axios";

const { Title, Text } = Typography;

const Biography = () => {
  const [form] = Form.useForm();
  const [value, setValue] = useState();
  const [biographyHtml, setBiographyHtml] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const inputRef2 = useRef(null);
  const inputRef3 = useRef(null);
  const editorRef = useRef(null);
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
    if (!id) {
      message.error("Doctor ID not found");
      return;
    }
    
    setLoading(true);
    axios
      .get(`/apiV1/registration/${id}/`)
      .then((res) => {
        setBiographyData(res?.data);
        prefillFormData(res?.data);
      })
      .catch((error) => {
        console.error("Error fetching biography data:", error);
        message.error("Failed to fetch biography data");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const prefillFormData = (profileData) => {
    form.setFieldsValue({
      video_consultation: profileData?.video_consultation ? "true" : "false",
      activity: profileData?.activity ?? "",
      biography: profileData?.biography, // This will be HTML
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
    
    setBiographyHtml(profileData?.biography || "");
    updateWordCount(profileData?.biography || "");
  };

  const updateWordCount = (htmlContent) => {
    if (!htmlContent) {
      setWordCount(0);
      return;
    }
    // Create a temporary div element to parse HTML and get text content
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;
    const textContent = tempDiv.textContent || tempDiv.innerText || "";
    const words = textContent.trim().split(/\s+/);
    setWordCount(words.filter(word => word.length > 0).length);
  };

  const handleBiographyChange = () => {
    const content = editorRef.current.innerHTML;
    setBiographyHtml(content);
    updateWordCount(content);
    form.setFieldsValue({ biography: content });
  };

  const executeCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current.focus();
  };

  const handleSubmitBiographyDetails = () => {
    form.validateFields()
      .then(values => {
        const { video_consultation, activity, biography } = values;

        let obj = {
          first_name: biographyData?.first_name,
          registration_no: biographyData?.registration_no,
        };
        
        if (specialtyList?.length) {
          obj.specialty_treatment = specialtyList.toString();
        } else {
          obj.specialty_treatment = null;
        }
        
        if (video_consultation) {
          obj.video_consultation = video_consultation;
        }
        
        if (activity) {
          obj.activity = activity;
        } else {
          obj.activity = null;
        }
        
        if (biography) {
          obj.biography = biography;
        } else {
          obj.biography = null;
        }
        
        if (selectedLanguage?.length) {
          obj.language_json = selectedLanguage.toString();
        } else {
          obj.language_json = null;
        }
        
        if (skillsList?.length) {
          obj.skill_json = skillsList.toString();
        } else {
          obj.skill_json = null;
        }
        
        submitData(obj);
      })
      .catch(error => {
        console.error("Validation failed:", error);
        message.error("Please fill all required fields");
      });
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
      .catch((error) => {
        console.error("Error submitting data:", error);
        message.error("Failed to submit biography details");
      })
      .finally(() => setLoading(false));
  };
  
  // ... (keep all the other handler functions: focusInput, handleAddSpecialty, etc.)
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
    if (specialty_treatment && specialty_treatment.trim()) {
      if (!specialtyList.includes(specialty_treatment)) {
        setSpecialtyList([...specialtyList, specialty_treatment]);
        form.setFieldsValue({ specialty_treatment: "" });
      } else {
        message.warning("This specialty already exists");
      }
    } else {
      focusInput();
      message.warning("Please enter a specialty");
    }
  };

  const handleAddLanguage = () => {
    const { language } = form.getFieldsValue();
    if (language && language.trim()) {
      if (!selectedLanguage.includes(language)) {
        setSelectedLanguage([...selectedLanguage, language]);
        form.setFieldsValue({ language: "" });
      } else {
        message.warning("This language already exists");
      }
    } else {
      focusInputLanguage();
      message.warning("Please enter a language");
    }
  };

  const handleAddSkills = () => {
    const { skills } = form.getFieldsValue();
    if (skills && skills.trim()) {
      if (!skillsList.includes(skills)) {
        setSkillsList([...skillsList, skills]);
        form.setFieldsValue({ skills: "" });
      } else {
        message.warning("This skill already exists");
      }
    } else {
      focusInputSkills();
      message.warning("Please enter a skill");
    }
  };

  const handleRemoveSpecialty = (tag) => {
    setSpecialtyList(specialtyList.filter((each) => each !== tag));
  };

  const handleRemoveLanguage = (tag) => {
    setSelectedLanguage(selectedLanguage.filter((each) => each !== tag));
  };

  const handleRemoveSkill = (tag) => {
    setSkillsList(skillsList.filter((each) => each !== tag));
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
            Go Back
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
          {/* ... (keep all the other form sections like Specialty, Language, etc.) */}
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={6}>
              <Form.Item
                name={"specialty_treatment"}
                label="Specialty Treatment Areas"
              >
                <Input
                  ref={inputRef}
                  placeholder="Add Specialty Treatment Areas"
                  onPressEnter={handleAddSpecialty}
                />
              </Form.Item>
            </Col>
            <Col
              xs={24}
              sm={12}
              md={12}
              lg={8}
              xl={6}
              style={{ display: "flex", alignItems: "center" }}
            >
              <Button type="primary" onClick={handleAddSpecialty}>
                Add
              </Button>
            </Col>
            <Col
              xs={24}
              sm={24}
              md={24}
              lg={24}
              xl={12}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                width: "100%",
              }}
            >
              {specialtyList?.length > 0 ? (
                <Space size={[8, 8]} wrap>
                  {specialtyList?.map((each) => (
                    <Tag
                      color="geekblue"
                      key={each}
                      closable
                      onClose={(e) => {
                        e.preventDefault();
                        handleRemoveSpecialty(each);
                      }}
                    >
                      {each}
                    </Tag>
                  ))}
                </Space>
              ) : (
                <Text type="secondary">No specialties added</Text>
              )}
            </Col>
          </Row>
          
          <Divider />
          
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={6}>
              <Form.Item
                name={"language"}
                label="Language Proficiency"
              >
                <Input 
                  ref={inputRef3} 
                  placeholder="Add Language" 
                  onPressEnter={handleAddLanguage}
                />
              </Form.Item>
            </Col>
            <Col
              xs={24}
              sm={12}
              md={12}
              lg={8}
              xl={6}
              style={{ display: "flex", alignItems: "center" }}
            >
              <Button type="primary" onClick={handleAddLanguage}>
                Add
              </Button>
            </Col>
            <Col
              xs={24}
              sm={24}
              md={24}
              lg={24}
              xl={12}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                width: "100%",
              }}
            >
              {selectedLanguage?.length > 0 ? (
                <Space size={[8, 8]} wrap>
                  {selectedLanguage?.map((each) => (
                    <Tag
                      color="geekblue"
                      key={each}
                      closable
                      onClose={(e) => {
                        e.preventDefault();
                        handleRemoveLanguage(each);
                      }}
                    >
                      {each}
                    </Tag>
                  ))}
                </Space>
              ) : (
                <Text type="secondary">No languages added</Text>
              )}
            </Col>
          </Row>
          
          <Divider />
          
          <Row gutter={12}>
            <Col xs={24} sm={24} md={24} lg={24} xl={12}>
              <Form.Item
                name={"video_consultation"}
                label="Are you comfortable working in a Video consultation / Telemedicine setting?"
                rules={[
                  {
                    required: true,
                    message: 'Please select an option',
                  },
                ]}
              >
                <Radio.Group onChange={onChange} value={value}>
                  <Radio value={"true"}>Yes</Radio>
                  <Radio value={"false"}>No</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
          </Row>
          
          <Divider />
          
          <Row gutter={12} style={{ display: "flex", alignItems: "center" }}>
            <Col span={24}>
              <Form.Item 
                name={"biography"} 
                label="Your Short Biography"
                rules={[
                  {
                    required: true,
                    message: 'Please input your biography!',
                  },
                  {
                    validator: (_, value) => {
                      if (!value) return Promise.reject('Please input your biography!');
                      
                      const tempDiv = document.createElement('div');
                      tempDiv.innerHTML = value;
                      const plainText = tempDiv.textContent || tempDiv.innerText || "";
                      
                      if (plainText.length < 50) {
                        return Promise.reject('Biography must be at least 50 characters');
                      }
                      
                      return Promise.resolve();
                    }
                  }
                ]}
              >
                <div className="biography-editor-container" style={{ border: '1px solid #d9d9d9', borderRadius: '6px' }}>
                  <div className="editor-toolbar" style={{ padding: '8px', borderBottom: '1px solid #f0f0f0', backgroundColor: '#fafafa' }}>
                    <Space>
                      <Tooltip title="Bold"><Button onClick={() => executeCommand('bold')} icon={<BoldOutlined />} size="small" /></Tooltip>
                      <Tooltip title="Italic"><Button onClick={() => executeCommand('italic')} icon={<ItalicOutlined />} size="small" /></Tooltip>
                      <Tooltip title="Underline"><Button onClick={() => executeCommand('underline')} icon={<UnderlineOutlined />} size="small" /></Tooltip>
                      <Divider type="vertical" />
                      <Tooltip title="Align Left"><Button onClick={() => executeCommand('justifyLeft')} icon={<AlignLeftOutlined />} size="small" /></Tooltip>
                      <Tooltip title="Align Center"><Button onClick={() => executeCommand('justifyCenter')} icon={<AlignCenterOutlined />} size="small" /></Tooltip>
                      <Tooltip title="Align Right"><Button onClick={() => executeCommand('justifyRight')} icon={<AlignRightOutlined />} size="small" /></Tooltip>
                      <Divider type="vertical" />
                      <Tooltip title="Unordered List"><Button onClick={() => executeCommand('insertUnorderedList')} icon={<UnorderedListOutlined />} size="small" /></Tooltip>
                      <Tooltip title="Ordered List"><Button onClick={() => executeCommand('insertOrderedList')} icon={<OrderedListOutlined />} size="small" /></Tooltip>
                    </Space>
                  </div>
                  <div
                    ref={editorRef}
                    className="editor-content"
                    contentEditable
                    style={{
                      minHeight: '200px',
                      padding: '12px',
                      fontSize: '14px',
                      lineHeight: '1.5',
                      overflowY: 'auto'
                    }}
                    onInput={handleBiographyChange}
                    dangerouslySetInnerHTML={{ __html: biographyHtml }}
                  />
                  <div style={{ 
                    padding: '8px 12px', 
                    textAlign: 'right', 
                    borderTop: '1px solid #f0f0f0',
                    backgroundColor: '#fafafa',
                    borderBottomLeftRadius: '6px',
                    borderBottomRightRadius: '6px'
                  }}>
                    <Text type="secondary">Word Count: {wordCount}</Text>
                  </div>
                </div>
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={12}>
            <Col span={24}>
              <Form.Item
                name={"activity"}
                label="Social Culture Activities (if any)"
              >
                <Input.TextArea rows={4} placeholder="Social Culture Activities" />
              </Form.Item>
            </Col>
          </Row>
          
          <Divider />
          
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={6}>
              <Form.Item
                name={"skills"}
                label="Skill Areas/ Treatment Keywords"
              >
                <Input
                  ref={inputRef2}
                  placeholder="Search and add disease and disorders"
                  onPressEnter={handleAddSkills}
                />
              </Form.Item>
            </Col>
            <Col
              xs={24}
              sm={12}
              md={12}
              lg={8}
              xl={6}
              style={{ display: "flex", alignItems: "center" }}
            >
              <Button type="primary" onClick={handleAddSkills}>
                Add
              </Button>
            </Col>
            <Col
              xs={24}
              sm={24}
              md={24}
              lg={24}
              xl={12}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                width: "100%",
              }}
            >
              {skillsList?.length > 0 ? (
                <Space size={[8, 8]} wrap>
                  {skillsList?.map((each) => (
                    <Tag
                      color="geekblue"
                      key={each}
                      closable
                      onClose={(e) => {
                        e.preventDefault();
                        handleRemoveSkill(each);
                      }}
                    >
                      {each}
                    </Tag>
                  ))}
                </Space>
              ) : (
                <Text type="secondary">No skills added</Text>
              )}
            </Col>
          </Row>

          <div className="d-flex justify-content-end mt-4">
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading}>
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
