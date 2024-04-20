import React, { useEffect, useRef, useState } from 'react'
import { Form, Input, DatePicker, Select, Button, Row, Col, Typography, Card, Tag, message } from 'antd';
import { useNavigate } from "react-router-dom";
import dayjs from 'dayjs';
import axios from 'axios';

const DisplayProfile = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const inputRef = useRef(null);
    const [registration] = useState(JSON.parse(localStorage.getItem('selectedDoctor')));
    const [loading, setLoading] = useState(false);
    const [profileData, setProfileData] = useState([]);
    const [specialtyList, setSpecialtyList] = useState([]);
    const [prefillData, setPrefillData] = useState(false);
    const { Title } = Typography;
    const [suffixList] = useState([
        { id: 1, value: 'dr', label: "Dr." },
        { id: 2, value: 'mr', label: "Mr." },
        { id: 3, value: 'ms', label: "Ms." },
        { id: 4, value: 'mrs', label: "Mrs." },
    ])
    const [genderList] = useState([
        { id: 1, value: 'male', label: "Male" },
        { id: 2, value: 'female', label: "Female" },
        { id: 3, value: 'other', label: "Prefer not to say" },
    ])
    const [bloodGroupList] = useState([
        { id: 1, value: 'a+', label: 'A+' },
        { id: 2, value: 'a-', label: 'A-' },
        { id: 3, value: 'b+', label: 'B+' },
        { id: 4, value: 'b-', label: 'B-' },
        { id: 5, value: 'ab+', label: 'AB+' },
        { id: 6, value: 'ab-', label: 'AB-' },
        { id: 7, value: 'o+', label: 'O+' },
        { id: 8, value: 'o-', label: 'O-' },
    ]);

    useEffect(() => {
        getProfileData();
    }, [])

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

    const handleSubmitProfileDetails = () => {
        const { suffix, first_name, last_name, middle_name,
            birth_date, gender, blood_group } = form.getFieldsValue();

        let obj = {
            suffix, first_name, last_name, middle_name, birth_date: dayjs(birth_date).format('YYYY-MM-DD')
            , gender, blood_group, specialty_treatment: specialtyList?.join(",")
        };

        if (!suffix ||
            !first_name ||
            !last_name ||
            !birth_date ||
            !blood_group ||
            !gender
        ) {
            message.error("Please provide all required information.")
        } else {
            submitData(obj)
        }
    }

    const submitData = (data) => {
        if (prefillData) {
            setLoading(true);
            axios
                .put(`/apiV1/registration/${registration}/`, data)
                .then((res) => {
                    message.success("Successfully Submitted");
                    getProfileData()
                })
                .catch((error) => console.log(error))
                .finally(() => setLoading(false));
        } else {
            setLoading(true);
            axios
                .post(`/apiV1/registration/${registration}/`, data)
                .then((res) => {
                    message.success("Successfully Submitted");
                    getProfileData()
                })
                .catch((error) => console.log(error))
                .finally(() => setLoading(false));
        }

    };

    const getProfileData = () => {
        setLoading(true);
        axios
            .get(`/apiV1/registration/${registration}/`)
            .then((res) => {
                setProfileData(res?.data);
                prefillFormData(res?.data);
                res?.data ? setPrefillData(true) : setPrefillData(false)
            })
            .catch((error) => console.log(error))
            .finally(() => {
                setLoading(false)
            })
    }

    const prefillFormData = (profileData) => {
        form.setFieldsValue({
            suffix: profileData?.suffix,
            first_name: profileData?.first_name,
            last_name: profileData?.last_name,
            middle_name: profileData?.middle_name,
            birth_date: dayjs(profileData?.dob),
            gender: profileData?.gender,
            blood_group: profileData?.blood_group,
        })
        setSpecialtyList(profileData?.specialty_treatment ? profileData?.specialty_treatment?.split(",") : "")
    }

    const suffixOptions = suffixList.map((each) =>
    (<option id={each.id} value={each?.value}>
        {each?.label}
    </option>)
    )

    const genderOptions = genderList.map((each) =>
    (<option id={each.id} value={each?.value}>
        {each?.label}
    </option>)
    )
    const bloodGroupOptions = bloodGroupList.map((each) =>
    (<option id={each.id} value={each?.value}>
        {each?.label}
    </option>)
    )

    return (
        <>
            <Row style={{ display: 'flex', justifyContent: 'space-between', padding: "10px" }}>

                <Col className='d-flex align-items-center'>
                    <Title level={3} className='ml-4 my-2'>Doctor Profile</Title>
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
                    onFinish={handleSubmitProfileDetails}
                >
                    <Row gutter={12} >
                        <Col xs={24} sm={12} md={8} lg={8} xl={8} className='d-flex'>
                            <Form.Item name={'suffix'} label="Suffix" required className='w-[100] mr-2'>
                                <Select>
                                    {suffixOptions}
                                </Select>
                            </Form.Item>
                            <Form.Item name={'first_name'} label="First Name" required style={{ width: "100%" }}>
                                <Input placeholder='First Name' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'last_name'} label="Last Name" required>
                                <Input placeholder='Last Name' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'middle_name'} label="Middle Name(optional)" >
                                <Input placeholder='Middle Name' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name="birth_date" label="Date of Birth" required >
                                <DatePicker style={{ width: "100%" }} />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'gender'} label="Gender" required >
                                <Select placeholder={"Selecet Gender"}>
                                    {genderOptions}
                                </Select>
                            </Form.Item>
                        </Col>


                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'blood_group'} label="Blood Group" required >
                                <Select placeholder={"Selecet Blood Group"}>
                                    {bloodGroupOptions}
                                </Select>
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={6} xl={6}>
                            <Form.Item name={'specialty'} label="Specialty Treatment Areas" >
                                <Input ref={inputRef} placeholder="Add Specialty Treatment Areas" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12} md={8} lg={2} xl={2} style={{ display: "flex", alignItems: "center" }}>
                            <Button type='primary' onClick={handleAddSpecialty}>Add</Button>
                        </Col>
                    </Row>
                    <Row>
                        <Col style={{ display: "flex", flexWrap: "wrap", alignItems: "center" }}>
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
                            <Button type="primary" htmlType="submit" form={form} onClick={handleSubmitProfileDetails}>
                                Submit
                            </Button>
                        </Form.Item>
                    </div>
                </Form>

            </Card >
        </>
    )
}

export default DisplayProfile;