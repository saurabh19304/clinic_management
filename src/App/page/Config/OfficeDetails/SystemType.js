import React, { useEffect, useRef, useState } from 'react'
import { Card, Typography, Row, Col, Button, Form, Input, Tag, Select, Checkbox } from "antd";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeftOutlined
} from "@ant-design/icons";
import { useForm } from 'antd/es/form/Form';
import axios from 'axios';

const SystemType = () => {

    const [form] = useForm();
    const navigate = useNavigate();
    const { Title } = Typography;
    const inputRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [specialtyList, setSpecialtyList] = useState([]);
    const [typeOfSector, setTypeOfSector] = useState('government_public')
    const [id] = useState((JSON.parse(localStorage.getItem('selectedDoctorDetails')))?.id);
    const [submitLoading, setSubmitLoading] = useState(false)
    const [isPrefillSystemType, setIsPrefillSystemType] = useState(false);
    const [systemTypeID, setSystemTypeID] = useState('')
    const [isPrefillMedicine, setIsPrefillMedicine] = useState(false);
    const [medicineID, setMedicineID] = useState('');
    const [isPrefillSpecialty, setIsPrefillSpecialty] = useState(false);
    const [specialtyID, setSPecialtyID] = useState('');
    const [systemOfMedicineList, setSystemOfMedicineList] = useState([])
    const [ownershipList, setOwnershipList] = useState([
        { id: 1, name: "Government / Public Sector", value: 'goverment_public' },
        { id: 2, name: "Private Sector", value: 'private' }]);
    const [privateSectorList, setPrivateSectorList] = useState([
        { id: 1, name: "Individual Proprietorship", value: 'individual_proprietorship' },
        { id: 2, name: "Registered Partnership", value: 'registered_partnership' },
        { id: 3, name: "Registered Company", value: 'registered_company' },
        { id: 4, name: "Co-operative Society", value: 'co_operative_society' },
        { id: 5, name: "Trust Charitable", value: 'trust_charitable' },
        { id: 6, name: "Others", value: 'others' },
    ]);
    const [governmentSectorList, setGovernmentSectorList] = useState([
        { id: 1, name: "Central Government", value: 'central_goverment' },
        { id: 2, name: "State Government", value: 'state_goverment' },
        { id: 3, name: "Local Government", value: 'local_goverment' },
        { id: 4, name: "Private Sector Undertaking", value: 'public_sector' },
        { id: 5, name: "Others", value: 'others' },
    ]);
    const [clinicalServicesList, setClinicalServicesList] = useState([
        { id: 1, name: "General", value: 'general' },
        { id: 2, name: "Single Specialty", value: 'single_specialty' },
        { id: 3, name: "Multi Specialty", value: 'multi_specialty' },
        { id: 4, name: "Super Specialty", value: 'super_specialty' },
        { id: 5, name: "Others", value: 'others' },
    ]);
    const [medicineOptions, setMedicineOptions] = useState([
        { label: 'Allopathy', value: 'allopathy' },
        { label: 'Ayurveda', value: 'ayurveda' },
        { label: 'Homeopathy', value: 'homeopathy' },
        { label: 'Unani', value: 'unani' },
        { label: 'Sidda', value: 'sidda' },
        { label: 'Naturopathy', value: 'naturopathy' },
        { label: 'Sowa-Rigpa', value: 'sowa-rigpa' },
        { label: 'Yoga', value: 'yoga' },
    ])

    useEffect(() => {
        getSystemTypeData();
        getSystemOfMedicineData();
        getClinicalServicesData();
    }, [])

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
            })
    }
    const getSystemOfMedicineData = () => {
        setLoading(true);
        axios
            .get(`/apiV1/system-of-medicine/`)
            .then((res) => {
                if (res.status === 200 && res?.data?.length > 0) {
                    prefillMedicineData(res?.data[0]);
                    setMedicineID(res?.data[0]?.id)
                    setIsPrefillMedicine(true);
                }
            })
            .catch((error) => console.log(error))
            .finally(() => {
                setLoading(false)
            })
    }
    const getClinicalServicesData = () => {
        setLoading(true);
        axios
            .get(`/apiV1/clinical-services/`)
            .then((res) => {
                if (res.status === 200) {
                    prefillSpecialtyData(res?.data[0]);
                    setSPecialtyID(res?.data[0]?.id)
                    setIsPrefillSpecialty(true);
                }
            })
            .catch((error) => console.log(error))
            .finally(() => {
                setLoading(false)
            })
    }

    const prefillFormData = (data) => {
        form.setFieldsValue({ type_of_ownership: data?.type_of_ownership });
        handlePrefillSector(data)
    }

    const handlePrefillSector = (data) => {
        if (data?.type_of_ownership == "goverment_public") {
            form.setFieldsValue({ sector: data?.goverment_public });
        }
        else if (data?.type_of_ownership == "private") {
            form.setFieldsValue({ sector: data?.private_sector });
        }
    }

    const prefillMedicineData = (data) => {
        let medicineArr = []
        for (const key in data) {
            if (data[key] == true) {
                medicineArr.push(key)
            }
        }
        form.setFieldsValue({ 'medicine': medicineArr })
    }

    const prefillSpecialtyData = (data) => {
        setSpecialtyList(data?.specialty.split(','))
        form.setFieldsValue({ 'clinical_service': data?.service })
    }

    const handleSubmit = () => {
        const { type_of_ownership, sector, medicine, clinical_service } = form.getFieldsValue();
        const values = form.getFieldsValue();

        let obj1 = { type_of_ownership }
        if (type_of_ownership == 'goverment_public') {
            obj1.goverment_public = sector;
            obj1.private_sector = null;
        }
        else if (type_of_ownership == 'private') {
            obj1.private_sector = sector;
            obj1.goverment_public = null;
        }

        let obj2 = medicineOptions.reduce((acc, each) => {
            medicine.includes(each.value) ? acc[each.value] = true : acc[each.value] = false;
            return acc;
        }, {})

        let obj3 = { specialty: specialtyList.toString(), service: clinical_service };

        setSubmitLoading(true)
        if (isPrefillSystemType) {
            axios
                .put(`/apiV1/type-of-ownership/${systemTypeID}/`, obj1)
                .then((res) => {
                    getSystemTypeData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false)
                })
        } else {
            axios
                .post(`/apiV1/type-of-ownership/`, obj1)
                .then((res) => {
                    getSystemTypeData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false)
                })
        }
        if (isPrefillMedicine) {
            axios
                .put(`/apiV1/system-of-medicine/${medicineID}/`, obj2)
                .then((res) => {
                    getSystemOfMedicineData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false)
                })
        } else {
            axios
                .post(`/apiV1/system-of-medicine/`, obj2)
                .then((res) => {
                    getSystemOfMedicineData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false)
                })
        }
        if (isPrefillSpecialty) {
            axios
                .put(`/apiV1/clinical-services/${specialtyID}/`, obj3)
                .then((res) => {
                    getClinicalServicesData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false)
                })
        } else {
            axios
                .post(`/apiV1/clinical-services/`, obj3)
                .then((res) => {
                    getClinicalServicesData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false)
                })
        }
    }

    const handleOwnershipChange = () => {
        const { type_of_ownership } = form.getFieldsValue();
        setTypeOfSector(type_of_ownership);
        form.resetFields(['sector'])
    }

    const focusInput = () => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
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

    const onChange = (checkedValues) => {
        setSystemOfMedicineList(checkedValues);
    };

    const ownershipOptions = ownershipList?.map((each) =>
    (<option id={each.id} value={each?.value}>
        {each?.name}
    </option>)
    )
    const privateSectorOptions = privateSectorList?.map((each) =>
    (<option id={each.id} value={each?.value}>
        {each?.name}
    </option>))

    const governmentSectorOptions = governmentSectorList?.map((each) =>
    (<option id={each.id} value={each?.value}>
        {each?.name}
    </option>))

    const clinicalServicesOptions = clinicalServicesList?.map((each) =>
    (<option id={each.id} value={each?.value}>
        {each?.name}
    </option>))

    return (
        <>
            <Row className='m-3'>
                <Col xs={22} sm={22} md={18} >
                    <Title level={3}>
                        System Type
                    </Title>

                </Col>
                <Col xs={2} sm={2} md={6} className='d-flex justify-content-end'>
                    <Button
                        className='ml-4 my-2'
                        type={'primary'}
                        onClick={() => {
                            navigate('/config', { state: '4' });
                        }}
                    ><ArrowLeftOutlined />
                    </Button>
                </Col>
            </Row>
            <Card className='m-4' loading={loading} style={{ backgroundColor: '#FAFAFA' }}>
                <Form
                    form={form}
                    id='form'
                    layout="vertical"
                    onFinish={handleSubmit}
                >
                    <Row gutter={12} >
                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name={'type_of_ownership'} label="Type of ownership" rules={[{ required: 'true', message: "Please select ownership" }]} >
                                <Select allowClear placeholder={"Selecet State"} onChange={handleOwnershipChange}>
                                    {ownershipOptions}
                                </Select>
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name={'sector'} label="Select Sector" rules={[{ required: 'true', message: "Please select sector" }]} >
                                <Select allowClear placeholder={"Selecet Sector"}>
                                    {typeOfSector == 'goverment_public' ? governmentSectorOptions : typeOfSector == 'private' ? privateSectorOptions : []}
                                </Select>
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name={'clinical_service'} label="Clinical Services" rules={[{ required: 'true', message: "Please select clinical services" }]} >
                                <Select allowClear placeholder={"Selecet Clinical Services"}>
                                    {clinicalServicesOptions}
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row >
                    <Row gutter={18}>
                        <Col span={24} style={{ marginTop: '10px' }}>
                            <Form.Item name={'medicine'} label="System of Medicine"
                                rules={[{ required: 'true', message: "Please select atleast one system of medicine" }]} >
                                <Checkbox.Group options={medicineOptions} onChange={onChange} />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={18}>
                        <Col xs={24} sm={12} md={12} lg={12} xl={6}>
                            <Form.Item name={'specialty'} label="Specialty" >
                                <Input ref={inputRef} placeholder="Add Specialty" />
                            </Form.Item>
                        </Col>
                        <Col xs={8} sm={4} md={4} lg={2} xl={2} style={{ display: "flex", alignItems: "center" }}>
                            <Button size='medium' type='primary' onClick={handleAddSpecialty}>Add</Button>
                        </Col>
                        <Col span={24} title='Speciality List' style={{
                            display: "flex", flexWrap: "wrap",
                            alignItems: "center", backgroundColor: 'white',
                            padding: '10px', borderRadius: '5px', marginTop: '5px'
                        }}>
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
                    </Row>

                    <div className='d-flex justify-content-end mt-4'>
                        <Form.Item>
                            <Button type="primary" htmlType="submit" form={'form'} loading={submitLoading}>
                                Submit
                            </Button>
                        </Form.Item>
                    </div>
                </Form>

            </Card >
        </>
    )
}
export default SystemType;