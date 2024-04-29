import React, { useEffect, useRef, useState } from 'react'
import { Form, Input, DatePicker, Select, Button, Row, Col, Typography, Card, Tag, message } from 'antd';
import { useNavigate } from "react-router-dom";
import dayjs from 'dayjs';
import axios from 'axios';

const DisplayProfile = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const inputRef = useRef(null);
    const [user] = useState()
    const [loading, setLoading] = useState(false);
    const [specialtyList, setSpecialtyList] = useState([]);
    const [prefillData, setPrefillData] = useState(false);
    const { Title } = Typography;
    const [suffixList] = useState([
        { id: 1, value: 'dr.', label: "Dr." },
        { id: 2, value: 'mr.', label: "Mr." },
        { id: 3, value: 'ms.', label: "Ms." },
        { id: 4, value: 'mrs.', label: "Mrs." },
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
            suffix, first_name, last_name, middle_name, dob: dayjs(birth_date).format('YYYY-MM-DD')
            , gender, blood_group, specialty_treatment: specialtyList?.join(","), is_completed: true
        };
        submitData(obj)

    }

    const submitData = (data) => {
        if (prefillData) {
            setLoading(true);
            axios
                .put(`/apiV1/registration/141/`, data)
                .then((res) => {
                    message.success("Successfully Submitted");
                    getProfileData()
                })
                .catch((error) => console.log(error))
                .finally(() => setLoading(false));
        } else {
            setLoading(true);
            axios
                .post(`/apiV1/registration/`, data)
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
            .get(`/apiV1/registration/`)
            .then((res) => {
                prefillFormData(res?.data[0]);
                res?.data ? setPrefillData(true) : setPrefillData(false)
            })
            .catch((error) => console.log(error))
            .finally(() => {
                setLoading(false)
            })
    }

    const prefillFormData = (profileData) => {
        form.setFieldsValue({
            suffix: profileData?.suffix ?? '',
            first_name: profileData?.first_name ?? '',
            last_name: profileData?.last_name ?? '',
            middle_name: profileData?.middle_name ?? '',
            birth_date: profileData?.dob ? dayjs(profileData?.dob) : '',
            gender: profileData?.gender ?? '',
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
                            <Form.Item name={'suffix'} label="Suffix" className='w-[100] mr-2' rules={[{ required: 'true', message: "Please select suffix" }]}>
                                <Select>
                                    {suffixOptions}
                                </Select>
                            </Form.Item>
                            <Form.Item name={'first_name'} label="First Name" style={{ width: "100%" }}
                                rules={[{ required: 'true', message: "Please enter first name" }]}
                            >
                                <Input placeholder='First Name' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'last_name'} label="Last Name" rules={[{ required: 'true', message: "Please enter last name" }]}>
                                <Input placeholder='Last Name' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'middle_name'} label="Middle Name(optional)" >
                                <Input placeholder='Middle Name' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name="birth_date" label="Date of Birth" rules={[{ required: 'true', message: "Please enter birth date" }]} >
                                <DatePicker style={{ width: "100%" }} />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'gender'} label="Gender" rules={[{ required: 'true', message: "Please select gender" }]} >
                                <Select placeholder={"Selecet Gender"}>
                                    {genderOptions}
                                </Select>
                            </Form.Item>
                        </Col>


                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'blood_group'} label="Blood Group" rules={[{ required: 'true', message: "Please select blood group" }]} >
                                <Select placeholder={"Selecet Blood Group"}>
                                    {bloodGroupOptions}
                                </Select>
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={12} xl={6}>
                            <Form.Item name={'specialty'} label="Specialty Treatment Areas" >
                                <Input ref={inputRef} placeholder="Add Specialty Treatment Areas" />
                            </Form.Item>
                        </Col>

                        <Col span={2} style={{ display: "flex", alignItems: "center" }}>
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
                            <Button type="primary" htmlType="submit" form={'form'} >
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