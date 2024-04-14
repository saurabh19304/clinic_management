import React, { useRef, useState } from 'react'
import { Form, Input, DatePicker, Select, Button, Row, Col, Typography, Card, Tag, message } from 'antd';
import { useNavigate } from "react-router-dom";
import dayjs from 'dayjs';
import axios from 'axios';

const RMPAuthorization = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const inputRef = useRef(null);
    const [specialityList, setSpecialtyList] = useState([])
    const { Title } = Typography;
    const [countryList, setCountryList] = useState([
        { id: 1, value: 'india', label: "India" },
    ])
    const [stateList, setStateList] = useState([
        { id: 1, value: 'state1', label: "State1" },
        { id: 2, value: 'state2', label: "State2" },
    ])
    const [registrationAuthorityList, setRegistrationAuthorityList] = useState([
        { id: 1, value: 'A+', label: 'A+' },
        { id: 2, value: 'A-', label: 'A-' },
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

    const countryOptions = countryList.map((each) =>
    (<option id={each.id} value={each?.value}>
        {each?.label}
    </option>)
    )

    const stateOptions = stateList.map((each) =>
    (<option id={each.id} value={each?.value}>
        {each?.label}
    </option>)
    )
    const registrationAuthorityOptions = registrationAuthorityList.map((each) =>
    (<option id={each.id} value={each?.value}>
        {each?.label}
    </option>)
    )

    return (
        <>
            <Row style={{ display: 'flex', justifyContent: 'space-between', padding: "10px" }}>

                <Col className='d-flex align-items-center'>
                    <Title level={3} className='ml-4 my-2'>Register Professional Profile</Title>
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
                        <Col xs={24} sm={12} md={8} lg={8} xl={8} >
                            <Form.Item name={'country'} label="Country" required >
                                <Select placeholder='Select Country'>
                                    {countryOptions}
                                </Select>
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'state'} label="State / Province / Region" required >
                                <Select placeholder={"Selecet State"}>
                                    {stateOptions}
                                </Select>
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'regitration_authority'} label="Registration Authority" required >
                                <Select placeholder={"Select Registration Authority"}>
                                    {registrationAuthorityOptions}
                                </Select>
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'registration_no'} label="Registration No." required>
                                <Input placeholder='MMC Reg no.' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name="registration_date" label="Registration Date" required >
                                <DatePicker style={{ width: "100%" }} />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name="valid_upto" label="Valid UpTo" required >
                                <DatePicker style={{ width: "100%" }} />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'qualification'} label="Qualification" >
                                <Input placeholder='Qualification' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'first_name'} label="First Name (as per registration)" >
                                <Input placeholder='First Name' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'last_name'} label="Last Name (as per registration)" >
                                <Input placeholder='Last Name' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'middle_name'} label="Middle Name (as per registration)" >
                                <Input placeholder='Middle Name' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'address'} label="Contact Address Details" >
                                <Input placeholder='Address as per council register' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'practice_speciality'} label="Practice Speciality" >
                                <Input placeholder='Practice Speciality' />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Typography>
                        <span style={{ color: "red" }}>Important Note :{" "} </span>
                        This information should be as per the Council Register as it cannot be changed once it is fully authorized.
                        (Follow Registartion Authority Documents)
                    </Typography>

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

export default RMPAuthorization;