import React, { useRef, useState } from 'react'
import { Form, Input, DatePicker, Select, Button, Row, Col, Typography, Card, Tag, message } from 'antd';
import { useNavigate } from "react-router-dom";
import dayjs from 'dayjs';
import axios from 'axios';

const DisplayProfile = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const inputRef = useRef(null);
    const [specialityList, setSpecialtyList] = useState([])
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
        { id: 3, value: 'other', label: "Other" },
    ])
    const [bloodGroupList] = useState([
        { id: 1, value: 'A+', label: 'A+' },
        { id: 2, value: 'A-', label: 'A-' },
        { id: 3, value: 'B+', label: 'B+' },
        { id: 4, value: 'B-', label: 'B-' },
        { id: 5, value: 'AB+', label: 'AB+' },
        { id: 6, value: 'AB-', label: 'AB-' },
        { id: 7, value: 'O+', label: 'O+' },
        { id: 8, value: 'O-', label: 'O-' },
        { id: 9, value: '-', label: `Don't Know` },
    ])

    const focusInput = () => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }

    const handleAddSpeciality = () => {
        const { speciality } = form.getFieldsValue()
        if (speciality?.length > 0) {
            setSpecialtyList([...specialityList, speciality])
            form.setFieldsValue({ speciality: '' })
        } else {
            focusInput()
        }
    }

    const handleRemoveSpeciality = (tag) => {
        let newSpecialityList = specialityList.filter((each) => each != tag)
        setSpecialtyList([...newSpecialityList])
    }

    const handleSubmitProfileDetails = () => {
        const { suffix, first_name, last_name, middle_name,
            birth_date, gender, blood_group } = form.getFieldsValue();

        let obj = {
            suffix, first_name, last_name, middle_name, birth_date: dayjs(birth_date).format('YYYY-MM-DD')
            , gender, blood_group, speciality: specialityList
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
        axios
            .post(`/apiV1/profile/`, data)
            .then((res) => {
                message.success("Successfully Submitted")
                form.resetFields();
            })
            .catch((error) => console.log(error));
    };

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
            <Card className='m-4'>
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
                            <Form.Item name={'speciality'} label="Speciality Treatment Areas" >
                                <Input ref={inputRef} placeholder="Add Speciality Treatment Areas" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12} md={8} lg={2} xl={2} style={{ display: "flex", alignItems: "center" }}>
                            <Button type='primary' onClick={handleAddSpeciality}>Add</Button>
                        </Col>
                    </Row>
                    <Row>
                        <Col style={{ display: "flex", flexWrap: "wrap", alignItems: "center" }}>
                            {specialityList?.length ? (
                                specialityList?.map((each) => (
                                    <Tag color="geekblue" key={each} closable style={{ maxWidth: "150px", overflow: "hidden" }} onClose={(e) => {
                                        e.preventDefault();
                                        handleRemoveSpeciality(each);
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