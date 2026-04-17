// import React, { useEffect, useRef, useState } from "react";
// import {
//   Card,
//   Typography,
//   Row,
//   Col,
//   Button,
//   Form,
//   Input,
//   Tag,
//   Select,
//   Checkbox,
//   message,
// } from "antd";
// import { useNavigate } from "react-router-dom";
// import { ArrowLeftOutlined } from "@ant-design/icons";
// import { useForm } from "antd/es/form/Form";
// import axios from "axios";

// const SystemType = () => {
//   const [form] = useForm();
//   const navigate = useNavigate();
//   const { Title } = Typography;
//   const inputRef = useRef(null);
//   const [loading, setLoading] = useState(false);
//   const [specialtyList, setSpecialtyList] = useState([]);
//   const [typeOfSector, setTypeOfSector] = useState("government_public");
//   const [id] = useState(
//     JSON.parse(localStorage.getItem("selectedDoctorDetails"))?.id
//   );
//   const [submitLoading, setSubmitLoading] = useState(false);
//   const [isPrefillSystemType, setIsPrefillSystemType] = useState(false);
//   const [systemTypeID, setSystemTypeID] = useState("");
//   const [isPrefillMedicine, setIsPrefillMedicine] = useState(false);
//   const [medicineID, setMedicineID] = useState("");
//   const [isPrefillSpecialty, setIsPrefillSpecialty] = useState(false);
//   const [specialtyID, setSPecialtyID] = useState("");
//   const [systemOfMedicineList, setSystemOfMedicineList] = useState([]);
//   const [ownershipList, setOwnershipList] = useState([
//     { id: 1, name: "Government / Public Sector", value: "government_public" },
//     { id: 2, name: "Private Sector", value: "private" },
//   ]);
//   const [privateSectorList, setPrivateSectorList] = useState([
//     {
//       id: 1,
//       name: "Individual Proprietorship",
//       value: "individual_proprietorship",
//     },
//     { id: 2, name: "Registered Partnership", value: "registered_partnership" },
//     { id: 3, name: "Registered Company", value: "registered_company" },
//     { id: 4, name: "Co-operative Society", value: "co_operative_society" },
//     { id: 5, name: "Trust Charitable", value: "trust_charitable" },
//     { id: 6, name: "Others", value: "others" },
//   ]);
//   const [governmentSectorList, setGovernmentSectorList] = useState([
//     { id: 1, name: "Central Government", value: "central_government" },
//     { id: 2, name: "State Government", value: "state_government" },
//     { id: 3, name: "Local Government", value: "local_government" },
//     { id: 4, name: "Private Sector Undertaking", value: "public_sector" },
//     { id: 5, name: "Others", value: "others" },
//   ]);
//   const [clinicalServicesList, setClinicalServicesList] = useState([
//     { id: 1, name: "General", value: "general" },
//     { id: 2, name: "Single Specialty", value: "single_specialty" },
//     { id: 3, name: "Multi Specialty", value: "multi_specialty" },
//     { id: 4, name: "Super Specialty", value: "super_specialty" },
//     { id: 5, name: "Others", value: "others" },
//   ]);
//   const [medicineOptions, setMedicineOptions] = useState([
//     { label: "Allopathy", value: "allopathy" },
//     { label: "Ayurveda", value: "ayurveda" },
//     { label: "Homeopathy", value: "homeopathy" },
//     { label: "Unani", value: "unani" },
//     { label: "Sidda", value: "siddha" },
//     { label: "Naturopathy", value: "naturopathy" },
//     { label: "Sowa-Rigpa", value: "sowa_rigpa" },
//     { label: "Yoga", value: "yoga" },
//   ]);

//   useEffect(() => {
//     getSystemTypeData();
//     getSystemOfMedicineData();
//     getClinicalServicesData();
//   }, []);

//   const getSystemTypeData = () => {
//     setLoading(true);
//     axios
//       .get(`/apiV1/type-of-ownership/`)
//       .then((res) => {
//         if (res.status === 200) {
//           setTypeOfSector(res?.data[0]?.type_of_ownership);
//           prefillFormData(res?.data[0]);
//           setIsPrefillSystemType(true);
//           setSystemTypeID(res?.data[0]?.id);
//         }
//       })
//       .catch((error) => console.log(error))
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   const getSystemOfMedicineData = () => {
//     setLoading(true);
//     axios
//       .get(`/apiV1/system-of-medicine/`)
//       .then((res) => {
//         if (res.status === 200 && res?.data?.length > 0) {
//           prefillMedicineData(res?.data[0]);
//           setMedicineID(res?.data[0]?.id);
//           setIsPrefillMedicine(true);
//         }
//       })
//       .catch((error) => console.log(error))
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   const getClinicalServicesData = () => {
//     setLoading(true);
//     axios
//       .get(`/apiV1/clinical-services/`)
//       .then((res) => {
//         if (res.status === 200 && res?.data?.length > 0) {
//           prefillSpecialtyData(res?.data[0]);
//           setSPecialtyID(res?.data[0]?.id);
//           setIsPrefillSpecialty(true);
//         }
//       })
//       .catch((error) => console.log(error))
//       .finally(() => {
//         setLoading(false);
//       });
//   };

//   const prefillFormData = (data) => {
//     form.setFieldsValue({ type_of_ownership: data?.type_of_ownership });
//     handlePrefillSector(data);
//   };

//   const handlePrefillSector = (data) => {
//     if (data?.type_of_ownership === "government_public") {
//       form.setFieldsValue({ sector: data?.government_public });
//     } else if (data?.type_of_ownership === "private") {
//       form.setFieldsValue({ sector: data?.private_sector });
//     }
//   };

//   const prefillMedicineData = (data) => {
//     let medicineArr = [];
//     for (const key in data) {
//       if (data[key] === true) {
//         medicineArr.push(key);
//       }
//     }
//     form.setFieldsValue({ medicine: medicineArr });
//   };

//   const prefillSpecialtyData = (data) => {
//     setSpecialtyList(data?.specialty.split(","));
//     form.setFieldsValue({ clinical_service: data?.service });
//   };

//   const handleSubmit = () => {
//     const { type_of_ownership, sector, medicine, clinical_service } =
//       form.getFieldsValue();

//     let obj1 = { type_of_ownership };
//     if (type_of_ownership === "government_public") {
//       obj1.government_public = sector;
//       obj1.private_sector = null;
//     } else if (type_of_ownership === "private") {
//       obj1.private_sector = sector;
//       obj1.government_public = null;
//     }

//     let obj2 = medicineOptions.reduce((acc, each) => {
//       medicine.includes(each.value)
//         ? (acc[each.value] = true)
//         : (acc[each.value] = false);
//       return acc;
//     }, {});

//     let obj3 = {
//       specialty: specialtyList.toString(),
//       service: clinical_service,
//     };

//     setSubmitLoading(true);
//     const promises = [];

//     if (isPrefillSystemType && systemTypeID) {
//       promises.push(
//         axios.put(`/apiV1/type-of-ownership/${systemTypeID}/`, obj1)
//       );
//     } else {
//       promises.push(axios.post(`/apiV1/type-of-ownership/`, obj1));
//     }

//     if (isPrefillMedicine && medicineID) {
//       promises.push(
//         axios.put(`/apiV1/system-of-medicine/${medicineID}/`, obj2)
//       );
//     } else {
//       promises.push(axios.post(`/apiV1/system-of-medicine/`, obj2));
//     }

//     if (isPrefillSpecialty) {
//       promises.push(
//         axios.put(`/apiV1/clinical-services/${specialtyID}/`, obj3)
//       );
//     } else {
//       promises.push(axios.post(`/apiV1/clinical-services/`, obj3));
//     }

//     Promise.all(promises)
//       .then(() => {
//         getSystemTypeData();
//         getSystemOfMedicineData();
//         getClinicalServicesData();
//             // message.success("Successfully Submitted");
//         navigate('/config/office-details', { state: "4" });
//       })
//       .catch((error) => console.log(error))
//       .finally(() => {
//         setSubmitLoading(false);
//       });
//   };

//   const handleOwnershipChange = () => {
//     const { type_of_ownership } = form.getFieldsValue();
//     setTypeOfSector(type_of_ownership);
//     form.resetFields(["sector"]);
//   };

//   const focusInput = () => {
//     if (inputRef.current) {
//       inputRef.current.focus();
//     }
//   };

//   const handleAddSpecialty = () => {
//     const { specialty } = form.getFieldsValue();
//     if (specialty?.length > 0) {
//       setSpecialtyList([...specialtyList, specialty]);
//       form.setFieldsValue({ specialty: "" });
//     } else {
//       focusInput();
//     }
//   };

//   const handleRemoveSpecialty = (tag) => {
//     let newSpecialtyList = specialtyList.filter((each) => each !== tag);
//     setSpecialtyList([...newSpecialtyList]);
//   };

//   const onChange = (checkedValues) => {
//     setSystemOfMedicineList(checkedValues);
//   };

//   const ownershipOptions = ownershipList?.map((each) => (
//     <Select.Option key={each.id} value={each?.value}>
//       {each?.name}
//     </Select.Option>
//   ));

//   const privateSectorOptions = privateSectorList?.map((each) => (
//     <Select.Option key={each.id} value={each?.value}>
//       {each?.name}
//     </Select.Option>
//   ));

//   const governmentSectorOptions = governmentSectorList?.map((each) => (
//     <Select.Option key={each.id} value={each?.value}>
//       {each?.name}
//     </Select.Option>
//   ));

//   const clinicalServicesOptions = clinicalServicesList?.map((each) => (
//     <Select.Option key={each.id} value={each?.value}>
//       {each?.name}
//     </Select.Option>
//   ));

//   return (
//     <>
//       <Row className="m-3">
//         <Col xs={22} sm={22} md={18}>
//           <Title level={3}>System Type</Title>
//         </Col>
//         <Col xs={2} sm={2} md={6} className="d-flex justify-content-end">
//           <Button
//             className="ml-4 my-2"
//             type={"primary"}
//             onClick={() => {
//               navigate("/config/office-details", { state: "4" });
//             }}
//           >
//             <ArrowLeftOutlined />
//           </Button>
//         </Col>
//       </Row>
//       <Card
//         className="m-4"
//         loading={loading}
//         style={{ backgroundColor: "#FAFAFA" }}
//       >
//         <Form form={form} id="form" layout="vertical" onFinish={handleSubmit}>
//           <Row gutter={12}>
//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item
//                 name={"type_of_ownership"}
//                 label="Type of ownership"
//                 rules={[{ required: true, message: "Please select ownership" }]}
//               >
//                 <Select
//                   allowClear
//                   placeholder={"Select Ownership"}
//                   onChange={handleOwnershipChange}
//                 >
//                   {ownershipOptions}
//                 </Select>
//               </Form.Item>
//             </Col>

//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item
//                 name={"sector"}
//                 label="Select Sector"
//                 rules={[{ required: true, message: "Please select sector" }]}
//               >
//                 <Select allowClear placeholder={"Select Sector"}>
//                   {typeOfSector === "government_public"
//                     ? governmentSectorOptions
//                     : typeOfSector === "private"
//                     ? privateSectorOptions
//                     : []}
//                 </Select>
//               </Form.Item>
//             </Col>

//             <Col xs={24} sm={12} md={12} lg={8} xl={8}>
//               <Form.Item
//                 name={"clinical_service"}
//                 label="Clinical Services"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please select clinical services",
//                   },
//                 ]}
//               >
//                 <Select allowClear placeholder={"Select Clinical Services"}>
//                   {clinicalServicesOptions}
//                 </Select>
//               </Form.Item>
//             </Col>
//           </Row>
//           <Row gutter={18}>
//             <Col span={24} style={{ marginTop: "10px" }}>
//               <Form.Item
//                 name={"medicine"}
//                 label="System of Medicine"
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please select at least one system of medicine",
//                   },
//                 ]}
//               >
//                 <Checkbox.Group options={medicineOptions} onChange={onChange} />
//               </Form.Item>
//             </Col>
//           </Row>
//           <Row gutter={18}>
//             <Col xs={24} sm={12} md={12} lg={12} xl={6}>
//               <Form.Item name={"specialty"} label="Specialty">
//                 <Input ref={inputRef} placeholder="Add Specialty" />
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
//               <Button
//                 size="medium"
//                 type="primary"
//                 onClick={() => {
//                   const specialty = inputRef.current?.input?.value?.trim();
//                   if (specialty) {
//                     handleAddSpecialty(specialty);
//                   } else {
//                     message.error("Please enter a specialty.");
//                   }
//                 }}
//               >
//                 Add
//               </Button>
//             </Col>
//             <Col
//               span={24}
//               title="Specialty List"
//               style={{
//                 display: "flex",
//                 flexWrap: "wrap",
//                 alignItems: "center",
//                 padding: "10px",
//                 borderRadius: "5px",
//                 marginTop: "5px",
//               }}
//             >
//               {specialtyList?.length > 0 &&
//                 specialtyList.map((each) => (
//                   <Tag
//                     color="geekblue"
//                     key={each}
//                     closable
//                     style={{ overflow: "hidden" }}
//                     onClose={(e) => {
//                       e.preventDefault();
//                       handleRemoveSpecialty(each);
//                     }}
//                   >
//                     {each}
//                   </Tag>
//                 ))}
//             </Col>
//           </Row>

//           <div className="d-flex justify-content-end mt-4">
//             <Form.Item>
//               <Button
//                 type="primary"
//                 htmlType="submit"
//                 form={"form"}
//                 loading={submitLoading}
//               >
//                 Submit
//               </Button>
//             </Form.Item>
//           </div>
//         </Form>
//       </Card>
//     </>
//   );
// };
// export default SystemType;

import React, { useEffect, useRef, useState } from 'react';
import {
  Card,
  Typography,
  Row,
  Col,
  Button,
  Form,
  Input,
  Tag,
  Select,
  Checkbox,
  message,
} from 'antd';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'antd/es/form/Form';
import axios from 'axios';
import BackButton from '../../../component/BackButton/BackButton';

const SPECIALTY_REGEX = /^[A-Za-z][A-Za-z\s&().'-]{2,49}$/;

const normalizeSpecialty = (value = '') => value.replace(/\s+/g, ' ').trim();

const SystemType = () => {
  const [form] = useForm();
  const navigate = useNavigate();
  const { Title } = Typography;
  const inputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [specialtyList, setSpecialtyList] = useState([]);
  const [typeOfSector, setTypeOfSector] = useState('government_public');
  const [id] = useState(
    JSON.parse(localStorage.getItem('selectedDoctorDetails'))?.id,
  );
  const [submitLoading, setSubmitLoading] = useState(false);
  const [isPrefillSystemType, setIsPrefillSystemType] = useState(false);
  const [systemTypeID, setSystemTypeID] = useState('');
  const [isPrefillMedicine, setIsPrefillMedicine] = useState(false);
  const [medicineID, setMedicineID] = useState('');
  const [isPrefillSpecialty, setIsPrefillSpecialty] = useState(false);
  const [specialtyID, setSPecialtyID] = useState('');
  const [systemOfMedicineList, setSystemOfMedicineList] = useState([]);
  const [ownershipList, setOwnershipList] = useState([
    { id: 1, name: 'Government / Public Sector', value: 'government_public' },
    { id: 2, name: 'Private Sector', value: 'private' },
  ]);
  const [privateSectorList, setPrivateSectorList] = useState([
    {
      id: 1,
      name: 'Individual Proprietorship',
      value: 'individual_proprietorship',
    },
    { id: 2, name: 'Registered Partnership', value: 'registered_partnership' },
    { id: 3, name: 'Registered Company', value: 'registered_company' },
    { id: 4, name: 'Co-operative Society', value: 'co_operative_society' },
    { id: 5, name: 'Trust Charitable', value: 'trust_charitable' },
    { id: 6, name: 'Others', value: 'others' },
  ]);
  const [governmentSectorList, setGovernmentSectorList] = useState([
    { id: 1, name: 'Central Government', value: 'central_goverment' },
    { id: 2, name: 'State Government', value: 'state_goverment' },
    { id: 3, name: 'Local Government', value: 'local_goverment' },
    { id: 4, name: 'Private Sector Undertaking', value: 'public_sector' },
    { id: 5, name: 'Others', value: 'others' },
  ]);
  const [clinicalServicesList, setClinicalServicesList] = useState([
    { id: 1, name: 'General', value: 'general' },
    { id: 2, name: 'Single Specialty', value: 'single_specialty' },
    { id: 3, name: 'Multi Specialty', value: 'multi_specialty' },
    { id: 4, name: 'Super Specialty', value: 'super_specialty' },
    { id: 5, name: 'Others', value: 'others' },
  ]);
  const [medicineOptions, setMedicineOptions] = useState([
    { label: 'Allopathy', value: 'allopathy' },
    { label: 'Ayurveda', value: 'ayurveda' },
    { label: 'Homeopathy', value: 'homeopathy' },
    { label: 'Unani', value: 'unani' },
    { label: 'Sidda', value: 'siddha' },
    { label: 'Naturopathy', value: 'naturopathy' },
    { label: 'Sowa-Rigpa', value: 'sowa_rigpa' },
    { label: 'Yoga', value: 'yoga' },
  ]);
  const [validSpecialtyNames, setValidSpecialtyNames] = useState([]);

  useEffect(() => {
    getSystemTypeData();
    getSystemOfMedicineData();
    getClinicalServicesData();
    getPracticeSpecialtyData();
  }, []);

  const getSystemTypeData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/type-of-ownership/`)
      .then((res) => {
        if (res.status === 200) {
          setTypeOfSector(res?.data[0]?.type_of_ownership);
          prefillFormData(res?.data[0]);
          setIsPrefillSystemType(true);
          setSystemTypeID(res?.data[0]?.id);
        }
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const getSystemOfMedicineData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/system-of-medicine/`)
      .then((res) => {
        if (res.status === 200 && res?.data?.length > 0) {
          prefillMedicineData(res?.data[0]);
          setMedicineID(res?.data[0]?.id);
          setIsPrefillMedicine(true);
        }
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const getClinicalServicesData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/clinical-services/`)
      .then((res) => {
        if (res.status === 200 && res?.data?.length > 0) {
          prefillSpecialtyData(res?.data[0]);
          setSPecialtyID(res?.data[0]?.id);
          setIsPrefillSpecialty(true);
        }
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const getPracticeSpecialtyData = () => {
    axios
      .get(`/apiV1/practice-specialty/`)
      .then((res) => {
        const names =
          res?.data
            ?.map((each) => normalizeSpecialty(each?.specialty || ''))
            .filter(Boolean) || [];
        setValidSpecialtyNames(names);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const prefillFormData = (data) => {
    form.setFieldsValue({ type_of_ownership: data?.type_of_ownership });
    handlePrefillSector(data);
  };

  const handlePrefillSector = (data) => {
    if (data?.type_of_ownership === 'government_public') {
      form.setFieldsValue({ sector: data?.goverment_public }); // Note the typo in API response
    } else if (data?.type_of_ownership === 'private') {
      form.setFieldsValue({ sector: data?.private_sector });
    }
  };

  const prefillMedicineData = (data) => {
    let medicineArr = [];
    for (const key in data) {
      if (data[key] === true) {
        medicineArr.push(key);
      }
    }
    form.setFieldsValue({ medicine: medicineArr });
  };

  const prefillSpecialtyData = (data) => {
    setSpecialtyList(
      data?.specialty.split(',').filter((item) => item.trim() !== ''),
    );
    form.setFieldsValue({ clinical_service: data?.service });
  };

  const handleSubmit = () => {
    const { type_of_ownership, sector, medicine, clinical_service } =
      form.getFieldsValue();

    // Fixed object structure to match API response
    let obj1 = { type_of_ownership };
    if (type_of_ownership === 'government_public') {
      obj1.goverment_public = sector; // Note: Using the API's field name with typo
      obj1.goverment_public_others = null;
      obj1.private_sector = null;
      obj1.private_sector_others = null;
    } else if (type_of_ownership === 'private') {
      obj1.private_sector = sector;
      obj1.private_sector_others = null;
      obj1.goverment_public = null;
      obj1.goverment_public_others = null;
    }

    let obj2 = medicineOptions.reduce((acc, each) => {
      medicine.includes(each.value)
        ? (acc[each.value] = true)
        : (acc[each.value] = false);
      return acc;
    }, {});

    let obj3 = {
      specialty: specialtyList.toString(),
      service: clinical_service,
    };

    setSubmitLoading(true);
    const promises = [];

    if (isPrefillSystemType && systemTypeID) {
      promises.push(
        axios.put(`/apiV1/type-of-ownership/${systemTypeID}/`, obj1),
      );
    } else {
      promises.push(axios.post(`/apiV1/type-of-ownership/`, obj1));
    }

    if (isPrefillMedicine && medicineID) {
      promises.push(
        axios.put(`/apiV1/system-of-medicine/${medicineID}/`, obj2),
      );
    } else {
      promises.push(axios.post(`/apiV1/system-of-medicine/`, obj2));
    }

    if (isPrefillSpecialty) {
      promises.push(
        axios.put(`/apiV1/clinical-services/${specialtyID}/`, obj3),
      );
    } else {
      promises.push(axios.post(`/apiV1/clinical-services/`, obj3));
    }

    Promise.all(promises)
      .then(() => {
        getSystemTypeData();
        getSystemOfMedicineData();
        getClinicalServicesData();
        navigate('/config/office-details', { state: '4' });
      })
      .catch((error) => {
        console.log(error);
        message.error('Failed to submit data');
      })
      .finally(() => {
        setSubmitLoading(false);
      });
  };

  const handleOwnershipChange = () => {
    const { type_of_ownership } = form.getFieldsValue();
    setTypeOfSector(type_of_ownership);
    form.resetFields(['sector']);
  };

  const focusInput = () => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleAddSpecialty = (value) => {
    const specialty = normalizeSpecialty(
      value ?? form.getFieldValue('specialty'),
    );

    if (!specialty) {
      return 'Please enter a specialty.';
    }

    if (/\d/.test(specialty)) {
      return 'Specialty cannot contain numbers.';
    }

    if (!SPECIALTY_REGEX.test(specialty)) {
      return 'Enter a valid specialty (3-50 characters; letters, spaces, &, (, ), ., apostrophe, and hyphen only).';
    }

    if (validSpecialtyNames.length > 0) {
      const isKnownSpecialty = validSpecialtyNames.some(
        (name) => name.toLowerCase() === specialty.toLowerCase(),
      );
      if (!isKnownSpecialty) {
        return 'Please enter a valid medical specialty.';
      }
    }

    const alreadyExists = specialtyList.some(
      (each) =>
        normalizeSpecialty(each).toLowerCase() === specialty.toLowerCase(),
    );
    if (alreadyExists) {
      return 'This specialty is already added.';
    }

    setSpecialtyList([...specialtyList, specialty]);
    form.setFieldsValue({ specialty: '' });
    return null;
  };

  const handleRemoveSpecialty = (tag) => {
    let newSpecialtyList = specialtyList.filter((each) => each !== tag);
    setSpecialtyList([...newSpecialtyList]);
  };

  const onChange = (checkedValues) => {
    setSystemOfMedicineList(checkedValues);
  };

  const ownershipOptions = ownershipList?.map((each) => (
    <Select.Option key={each.id} value={each?.value}>
      {each?.name}
    </Select.Option>
  ));

  const privateSectorOptions = privateSectorList?.map((each) => (
    <Select.Option key={each.id} value={each?.value}>
      {each?.name}
    </Select.Option>
  ));

  const governmentSectorOptions = governmentSectorList?.map((each) => (
    <Select.Option key={each.id} value={each?.value}>
      {each?.name}
    </Select.Option>
  ));

  const clinicalServicesOptions = clinicalServicesList?.map((each) => (
    <Select.Option key={each.id} value={each?.value}>
      {each?.name}
    </Select.Option>
  ));

  return (
    <>
      <Row className='m-3'>
        <Col xs={22} sm={22} md={18}>
          <Title level={3}>System Type</Title>
        </Col>
        <Col xs={2} sm={2} md={6} className='d-flex justify-content-end'>
          <BackButton
            className='ml-4 my-2'
            onClick={() => {
              navigate('/config/office-details', { state: '4' });
            }}
          />
        </Col>
      </Row>
      <Card
        className='m-4'
        loading={loading}
        style={{ backgroundColor: '#FAFAFA' }}
      >
        <Form form={form} id='form' layout='vertical' onFinish={handleSubmit}>
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={'type_of_ownership'}
                label='Type of ownership'
                rules={[{ required: true, message: 'Please select ownership' }]}
              >
                <Select
                  allowClear
                  placeholder={'Select Ownership'}
                  onChange={handleOwnershipChange}
                >
                  {ownershipOptions}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={'sector'}
                label='Select Sector'
                rules={[{ required: true, message: 'Please select sector' }]}
              >
                <Select allowClear placeholder={'Select Sector'}>
                  {typeOfSector === 'government_public'
                    ? governmentSectorOptions
                    : typeOfSector === 'private'
                      ? privateSectorOptions
                      : []}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={'clinical_service'}
                label='Clinical Services'
                rules={[
                  {
                    required: true,
                    message: 'Please select clinical services',
                  },
                ]}
              >
                <Select allowClear placeholder={'Select Clinical Services'}>
                  {clinicalServicesOptions}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={18}>
            <Col span={24} style={{ marginTop: '10px' }}>
              <Form.Item
                name={'medicine'}
                label='System of Medicine'
                rules={[
                  {
                    required: true,
                    message: 'Please select at least one system of medicine',
                  },
                ]}
              >
                <Checkbox.Group options={medicineOptions} onChange={onChange} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={18}>
            <Col xs={24} sm={12} md={12} lg={12} xl={6}>
              <Form.Item name={'specialty'} label='Specialty'>
                <Input
                  ref={inputRef}
                  placeholder='Add Specialty'
                  onChange={() => {
                    form.setFields([
                      {
                        name: 'specialty',
                        errors: [],
                      },
                    ]);
                  }}
                />
              </Form.Item>
            </Col>
            <Col
              xs={8}
              sm={4}
              md={4}
              lg={2}
              xl={2}
              style={{ display: 'flex', alignItems: 'center' }}
            >
              <Button
                size='medium'
                type='primary'
                onClick={() => {
                  const specialty = inputRef.current?.input?.value;
                  const errorMessage = handleAddSpecialty(specialty);
                  if (errorMessage) {
                    form.setFields([
                      {
                        name: 'specialty',
                        errors: [errorMessage],
                      },
                    ]);
                    focusInput();
                  } else {
                    form.setFields([
                      {
                        name: 'specialty',
                        errors: [],
                      },
                    ]);
                  }
                }}
              >
                Add
              </Button>
            </Col>
            <Col
              span={24}
              title='Specialty List'
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                padding: '10px',
                borderRadius: '5px',
                marginTop: '5px',
              }}
            >
              {specialtyList?.length > 0 &&
                specialtyList.map((each) => (
                  <Tag
                    color='geekblue'
                    key={each}
                    closable
                    style={{ overflow: 'hidden' }}
                    onClose={(e) => {
                      e.preventDefault();
                      handleRemoveSpecialty(each);
                    }}
                  >
                    {each}
                  </Tag>
                ))}
            </Col>
          </Row>

          <div className='d-flex justify-content-end mt-4'>
            <Form.Item>
              <Button
                type='primary'
                htmlType='submit'
                form={'form'}
                loading={submitLoading}
              >
                Submit
              </Button>
            </Form.Item>
          </div>
        </Form>
      </Card>
    </>
  );
};
export default SystemType;
