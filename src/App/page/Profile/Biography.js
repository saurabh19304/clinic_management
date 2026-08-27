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
  Tooltip,
  Select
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
import BackButton from "../../component/BackButton/BackButton";

const { Title, Text } = Typography;
const doctorSkills = [
  { id: 1, label: "General Physician" },
  { id: 2, label: "Family Physician" },
  { id: 3, label: "Internal Medicine Specialist" },
  { id: 4, label: "Cardiologist" },
  { id: 5, label: "Interventional Cardiologist" },
  { id: 6, label: "Pediatric Cardiologist" },
  { id: 7, label: "Neurologist" },
  { id: 8, label: "Neurosurgeon" },
  { id: 9, label: "Orthopedic Surgeon" },
  { id: 10, label: "Spine Surgeon" },
  { id: 11, label: "Sports Medicine Specialist" },
  { id: 12, label: "Dermatologist" },
  { id: 13, label: "Cosmetic Dermatologist" },
  { id: 14, label: "Pediatrician" },
  { id: 15, label: "Neonatologist" },
  { id: 16, label: "Gynecologist" },
  { id: 17, label: "Obstetrician" },
  { id: 18, label: "IVF Specialist" },
  { id: 19, label: "Psychiatrist" },
  { id: 20, label: "Psychologist" },
  { id: 21, label: "ENT Specialist" },
  { id: 22, label: "Ophthalmologist" },
  { id: 23, label: "Gastroenterologist" },
  { id: 24, label: "Hepatologist" },
  { id: 25, label: "Nephrologist" },
  { id: 26, label: "Urologist" },
  { id: 27, label: "Pulmonologist" },
  { id: 28, label: "Endocrinologist" },
  { id: 29, label: "Oncologist" },
  { id: 30, label: "Radiation Oncologist" },
  { id: 31, label: "Surgical Oncologist" },
  { id: 32, label: "Dentist" },
  { id: 33, label: "Orthodontist" },
  { id: 34, label: "Endodontist" },
  { id: 35, label: "Periodontist" },
  { id: 36, label: "Prosthodontist" },
  { id: 37, label: "Oral Surgeon" },
  { id: 38, label: "Plastic Surgeon" },
  { id: 39, label: "Cosmetic Surgeon" },
  { id: 40, label: "Rheumatologist" },
  { id: 41, label: "Allergist" },
  { id: 42, label: "Immunologist" },
  { id: 43, label: "Pain Management Specialist" },
  { id: 44, label: "Anesthesiologist" },
  { id: 45, label: "Emergency Medicine Specialist" },
  { id: 46, label: "Critical Care Specialist" },
  { id: 47, label: "Infectious Disease Specialist" },
  { id: 48, label: "Geriatrician" },
  { id: 49, label: "Physiotherapist" },
  { id: 50, label: "Occupational Therapist" },
  { id: 51, label: "Speech Therapist" },
  { id: 52, label: "Acne Treatment" },
  { id: 53, label: "Scar Treatment" },
  { id: 54, label: "Psoriasis Treatment" },
  { id: 55, label: "Eczema Treatment" },
  { id: 56, label: "Vitiligo Treatment" },
  { id: 57, label: "Hair Loss Treatment" },
  { id: 58, label: "PRP Therapy" },
  { id: 59, label: "Hair Transplant" },
  { id: 60, label: "Laser Hair Removal" },
  { id: 61, label: "Botox" },
  { id: 62, label: "Dermal Fillers" },
  { id: 63, label: "Chemical Peel" },
  { id: 64, label: "Microneedling" },
  { id: 65, label: "HydraFacial" },
  { id: 66, label: "Skin Rejuvenation" },
  { id: 67, label: "Tattoo Removal" },
  { id: 68, label: "Angioplasty" },
  { id: 69, label: "ECG" },
  { id: 70, label: "Echocardiography" },
  { id: 71, label: "Pacemaker Implantation" },
  { id: 72, label: "Heart Failure Treatment" },
  { id: 73, label: "Hypertension Management" },
  { id: 74, label: "Diabetes Management" },
  { id: 75, label: "Thyroid Disorder Treatment" },
  { id: 76, label: "Asthma Treatment" },
  { id: 77, label: "COPD Treatment" },
  { id: 78, label: "Tuberculosis Treatment" },
  { id: 79, label: "Migraine Treatment" },
  { id: 80, label: "Stroke Management" },
  { id: 81, label: "Epilepsy Treatment" },
  { id: 82, label: "Parkinson's Disease Treatment" },
  { id: 83, label: "Alzheimer's Disease Treatment" },
  { id: 84, label: "Knee Replacement" },
  { id: 85, label: "Hip Replacement" },
  { id: 86, label: "Arthroscopy" },
  { id: 87, label: "Fracture Treatment" },
  { id: 88, label: "Spine Surgery" },
  { id: 89, label: "Shoulder Replacement" },
  { id: 90, label: "Pregnancy Care" },
  { id: 91, label: "Normal Delivery" },
  { id: 92, label: "Cesarean Section" },
  { id: 93, label: "Infertility Treatment" },
  { id: 94, label: "IVF" },
  { id: 95, label: "PCOS Treatment" },
  { id: 96, label: "Menopause Management" },
  { id: 97, label: "Root Canal Treatment" },
  { id: 98, label: "Dental Implant" },
  { id: 99, label: "Teeth Whitening" },
  { id: 100, label: "Dental Braces" },
  { id: 101, label: "Tooth Extraction" },
  { id: 102, label: "Dental Crown" },
  { id: 103, label: "Dental Bridge" },
  { id: 104, label: "Dental Veneers" }
];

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
  const [addingSkill, setAddingSkill] = useState(false);
  const [speciality, setSpeciality] = useState([]);
  const [skillarea, setSkillarea] = useState([]);
  const [language_proficientcy, setLanguageProficientcy] = useState([]);
  const [treatmentarea, setTreatmentarea] = useState([]);
  const [id] = useState(
    JSON.parse(localStorage.getItem("selectedDoctor"))
  );

  // AGGRESSIVE SANITIZATION: A more robust function to clean HTML
  const sanitizeHtml = (html) => {
    if (!html) return "";
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    // Force LTR direction on the root and all children
    const allElements = tempDiv.querySelectorAll('*');
    allElements.forEach(el => {
        el.removeAttribute('dir');
        el.style.direction = 'ltr'; // Force LTR via style
    });
    tempDiv.removeAttribute('dir');
    tempDiv.style.direction = 'ltr';

    return tempDiv.innerHTML;
  };

  useEffect(() => {
    getBiographyData();
    getDataSpeciality();
    getDatalanguage();
  }, []);

  // This effect will sync the React state with the editor's DOM content
  useEffect(() => {
    if (editorRef.current && biographyHtml !== editorRef.current.innerHTML) {
      const sanitizedContent = sanitizeHtml(biographyHtml);
      // Only update if the content is actually different to avoid infinite loops
      if (editorRef.current.innerHTML !== sanitizedContent) {
        editorRef.current.innerHTML = sanitizedContent;
      }
    }
  }, [biographyHtml]);
 

  const getDataSpeciality = async () =>{
    try {
      setLoading(true)
      const speciality_data = await axios.get('/apiV1/practice-specialty/')
      

      const normalizedData = await speciality_data.data.map((item) => ({

        id:item.id,
        label:item.specialty
      }))

        
      setSpeciality(normalizedData)
    


      

      
    } catch (error) {
      console.log(error);
      message.destroy()
     
      message.error(error)
      setLoading(false)
      
      
    }
    finally{
       message.destroy()
      message.success("Data fetch sucessfull!")
      setLoading(false)

    }

  }

  const getDatalanguage = async() =>{
    try {
      setLoading(true)
      // const res = await axios.get('/apiV1/language/')
      const res = [
  {
    id: 1,
    code: "en",
    label: "English",
  },
  {
    id: 2,
    code: "hi",
    label: "Hindi",
  },
  {
    id: 3,
    code: "mr",
    label: "Marathi",
  },
  {
    id: 4,
    code: "gu",
    label: "Gujarati",
  },
  {
    id: 5,
    code: "te",
    label: "Telugu",
  },
  {
    id: 6,
    code: "ta",
    label: "Tamil",
  },
  {
    id: 7,
    code: "kn",
    label: "Kannada",
  },
  {
    id: 8,
    code: "ml",
    label: "Malayalam",
  },
  {
    id: 9,
    code: "bn",
    label: "Bengali",
  },
  {
    id: 10,
    code: "pa",
    label: "Punjabi",
  },
  {
    id: 11,
    code: "ur",
    label: "Urdu",
  },
];
       setLanguageProficientcy(res)
      

      
    } catch (error) {
      console.log(error);
       message.destroy()
 
      message.error(error)
      setLoading(false)

      
    }
    finally{
      message.success("Data fetch sucessfull!")
      setLoading(false)
    }
    
    

    
    
  }

   const getDataskill = async() =>{
    try {
      setLoading(true)
      const res = await axios.get('/apiV1/skills/')

      setSkillsList(res.data)
      console.log("skill is",skillsList);
      

     
      
    } catch (error) {
      console.log(error);
       message.destroy()
        
      message.error(error)
      setLoading(false)

      
    }
    finally{
      message.success("Data fetch sucessfull!")
      setLoading(false)
    }
    
    

    
    
  }



  const getBiographyData = async() => {
    if (!id) {
       message.destroy()
      message.error("Doctor ID not found");
      return;
    }
    try{
    setLoading(true);
    const res = await axios.get(`/apiV1/registration/${id}/`)
      
        setBiographyData(res?.data);
       
        console.log("api all", res.data);
        
        prefillFormData(res?.data);
               const normalizedSkillArea = res.data?.specialty_treatment
      ? res.data.specialty_treatment.split(",").map((item) => item.trim())
      : [];
    setSkillarea(normalizedSkillArea)
        
        
        
    } catch(error)  {
        console.error("Error fetching biography data:", error);
         message.destroy()
        message.error("Failed to fetch biography data");
      }
      finally{
        setLoading(false);
      };
  };



  const prefillFormData = (profileData) => {
    const sanitizedBio = sanitizeHtml(profileData?.biography);
    
    form.setFieldsValue({
      video_consultation: profileData?.video_consultation ? "true" : "false",
      activity: profileData?.activity ?? "",
      biography: sanitizedBio,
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
    
    setBiographyHtml(sanitizedBio);
    updateWordCount(sanitizedBio);
  };

  const updateWordCount = (htmlContent) => {
    if (!htmlContent) {
      setWordCount(0);
      return;
    }
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;
    const textContent = tempDiv.textContent || tempDiv.innerText || "";
    const words = textContent.trim().split(/\s+/);
    setWordCount(words.filter(word => word.length > 0).length);
  };

  const handleBiographyChange = () => {
    const rawContent = editorRef.current.innerHTML;
    const sanitizedContent = sanitizeHtml(rawContent);
    
    // Update state and form with the clean content
    setBiographyHtml(sanitizedContent);
    updateWordCount(sanitizedContent);
    form.setFieldsValue({ biography: sanitizedContent });

    // Immediately fix the editor's DOM if it was altered by the browser
    if (editorRef.current.innerHTML !== sanitizedContent) {
        editorRef.current.innerHTML = sanitizedContent;
    }
  };

  const executeCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current.focus();
    // Immediately enforce LTR after any command
    if(editorRef.current) {
      editorRef.current.style.direction = 'ltr';
    }
  };

  // NEW: Enforce LTR on focus to prevent cursor direction issues
  const handleEditorFocus = () => {
    if(editorRef.current) {
      editorRef.current.style.direction = 'ltr';
      editorRef.current.style.unicodeBidi = 'plaintext';
    }
  };

  const handleSubmitBiographyDetails = () => {
    form.validateFields()
      .then(values => {
        const { video_consultation, activity, biography } = values;
        
        // Sanitize the final biography value before submission
        const sanitizedBiography = sanitizeHtml(biography);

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
        
        if (sanitizedBiography) {
          obj.biography = sanitizedBiography;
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
         message.destroy()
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
         message.destroy()
        message.error("Failed to submit biography details");
      })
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
    if (specialty_treatment && specialty_treatment.trim()) {
      if (!specialtyList.includes(specialty_treatment)) {
        setSpecialtyList([...specialtyList, specialty_treatment]);
        form.setFieldsValue({ specialty_treatment: "" });
      } else {
        message.destroy("duplicate-specialty");
        message.warning({
          content: "This specialty already exists",
          key: "duplicate-specialty",
        });
      }
    } else {
      focusInput();
      message.destroy("duplicate-specialty");
      message.warning({
        content: "Please enter a specialty",
        key: "duplicate-specialty",
      });
    }
  };

  const handleAddLanguage = () => {
    const { language } = form.getFieldsValue();
    if (language && language.trim()) {
      if (!selectedLanguage.includes(language)) {
        setSelectedLanguage([...selectedLanguage, language]);
        form.setFieldsValue({ language: "" });
      } else {
        message.destroy("duplicate-language");
        message.warning({
          content: "This language already exists",
          key: "duplicate-language",
        });
      }
    } else {
      focusInputLanguage();
      message.destroy("duplicate-language");
      message.warning({
        content: "Please enter a language",
        key: "duplicate-language",
      });
    }
  };

  const handleAddSkills = () => {
    const { skills } = form.getFieldsValue();
    if (skills && skills.trim()) {
      const trimmedSkill = skills.trim();
      if (!skillsList.includes(trimmedSkill)) {
        setAddingSkill(true);
        axios
          .post("/apiV1/skills/", { skill: trimmedSkill })
          .then((res) => {
            setSkillsList([...skillsList, trimmedSkill]);
            form.setFieldsValue({ skills: "" });
          })
          .catch((error) => {
            const skillError = error.response?.data?.skill;
            const errorMsg = Array.isArray(skillError)
              ? skillError[0]
              : typeof skillError === "string"
              ? skillError
              : "This skill already exists";
            message.destroy("duplicate-skill");
            message.warning({
              content: errorMsg,
              key: "duplicate-skill",
            });
          })
          .finally(() => {
            setAddingSkill(false);
          });
      } else {
        message.destroy("duplicate-skill");
        message.warning({
          content: "This skill already exists",
          key: "duplicate-skill",
        });
      }
    } else {
      focusInputSkills();
      message.destroy("duplicate-skill");
      message.warning({
        content: "Please enter a skill",
        key: "duplicate-skill",
      });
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
          <BackButton
            className="ml-4 my-2"
            onClick={() => {
              navigate('/config/doctor-profile');
            }}
          />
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
               <Select
                placeholder="Select Specialty Treatment Area"
                allowClear
                showSearch

               >
                {speciality.map((item)=>(
                  <Select.Option
                  key={item.id}
                  value={item.label}
                  >
                    {item.label}
                  </Select.Option>
                ))}
          
               </Select>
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
                <Select
                placeholder="Language Proficiency"
                allowClear
                showSearch

               >
                {language_proficientcy.map((item)=>(
                  <Select.Option
                  key={item.id}
                  value={item.label}
                  >
                    {item.label}
                  </Select.Option>
                ))}
          
               </Select>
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
                    suppressContentEditableWarning={true}
                    style={{
                      minHeight: '200px',
                      padding: '12px',
                      fontSize: '14px',
                      lineHeight: '1.5',
                      overflowY: 'auto',
                      direction: 'ltr',
                      unicodeBidi: 'plaintext',
                      textAlign: 'left'
                    }}
                    onInput={handleBiographyChange}
                    onFocus={handleEditorFocus} // NEW: Add focus handler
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
                       <Select showSearch allowClear optionFilterProp="children">
                  {doctorSkills.map((item, idx) => (
                    <Select.Option key={item.id} value={item.label}>
                      {item.label}
                    </Select.Option>
                  ))}
                </Select>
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
              <Button
                type="primary"
                onClick={handleAddSkills}
                loading={addingSkill}
                disabled={addingSkill}
              >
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