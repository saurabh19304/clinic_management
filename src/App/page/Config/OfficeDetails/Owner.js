import React, { useEffect, useState } from 'react'
import { Card, Typography, Row, Col, Button, Form, Input, Select, Checkbox, message } from "antd";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeftOutlined
} from "@ant-design/icons";
import { useForm } from 'antd/es/form/Form';
import axios from 'axios';
import dayjs from 'dayjs';

const Owner = () => {
    const { Title } = Typography;
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [form] = useForm();
    const [checkboxForm] = useForm();
    const [stateList, setStateList] = useState([]);
    const [registrationData, setRegistrationData] = useState('');
    const [ownerDetails, setOwnerDetails] = useState('');
    const [isPrefill, setIsPrefill] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [idProofOptionsList, setIdProofOptionsList] = useState([
        { name: 'Aadhar Card', value: 'aadhar_card' },
        { name: 'Pan Card', value: 'pan_card' },
        { name: 'Voter Id', value: 'voter_id' },
        { name: 'Passport', value: 'Passport' },
        { name: 'Driving License', value: 'driving_license' },]);
    const [isSameAsClinicalEstablishment, setIsSameAsClinicalEstablishment] = useState(false);
    const [id, setId] = useState('')

    const handleSubmit = (values) => {
        setSubmitLoading(true);
        if (isPrefill) {
            axios
                .put(`/apiV1/owner-details/${id}/`, values)
                .then((res) => {
                    getRegistrationData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false);
                })
        } else {
            axios
                .post(`/apiV1/owner-details/`, values)
                .then((res) => {
                    getRegistrationData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false)
                })
        }
    }

    useEffect(() => {
        getStateList();
        getRegistrationData();
        getOwnersDetails();
    }, [])

    useEffect(() => {
        if (isSameAsClinicalEstablishment) {
            prefillData(registrationData);
        } else {
            form.resetFields();
        }
    }, [isSameAsClinicalEstablishment])

    const prefillData = (data) => {
        form.setFieldsValue({
            name: data?.name, address: data?.address,
            state: data?.state, district: data?.district,
            city: data?.city, pincode: data?.pincode, std_code: data?.std_code, telephone: data?.telephone, email: data?.email,
        })
    }

    const prefillOwnerData = (data) => {
        form.setFieldsValue({
            name: data?.name, address: data?.address,
            state: data?.state, district: data?.district,
            city: data?.city, pincode: data?.pincode, std_code: data?.std_code, telephone: data?.telephone, email: data?.email,
            id_proff: data?.id_proff, id_number: data?.id_number
        })
    }

    const getRegistrationData = () => {
        setLoading(true);
        axios
            .get(`/apiV1/government/`)
            .then((res) => {
                if (res.status === 200) {
                    setRegistrationData(res?.data[0]);
                }
            })
            .catch((error) => console.log(error))
            .finally(() => {
                setLoading(false)
            })
    }

    const getOwnersDetails = () => {
        setLoading(true);
        axios
            .get(`/apiV1/owner-details/`)
            .then((res) => {
                if (res.status === 200 && res?.data?.length > 0) {
                    setOwnerDetails(res?.data[0]);
                    setIsPrefill(true);
                    prefillOwnerData(res?.data[0]);
                    setId(res?.data[0]?.id)
                }
            })
            .catch((error) => console.log(error))
            .finally(() => {
                setLoading(false)
            })
    }

    const getStateList = () => {
        axios
            .get(`/apiV1/state/`)
            .then((res) => {
                setStateList(res?.data)
            })
            .catch((error) => console.log(error));
    };

    const stateOptions = stateList?.map((each) =>
    (<option id={each.id} value={each?.name}>
        {each?.name}
    </option>)
    )
    const idProofOptions = idProofOptionsList?.map((each) =>
    (<option id={each.id} value={each?.value}>
        {each?.name}
    </option>)
    )

    return (
        <>
            <Row className='m-3'>
                <Col xs={22} sm={22} md={18} >
                    <Title level={3}>
                        Owner Details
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
            <Col span={24} className='ml-4'>
                <Form
                    form={checkboxForm}
                    id='checkboxForm'
                    layout="vertical"
                    onFinish={handleSubmit}
                >
                    <Form.Item
                        name="same_as_clinical"
                        valuePropName="checked"
                    >
                        <Checkbox onChange={(e) => setIsSameAsClinicalEstablishment(e.target.checked)}>
                            Same as Clinical Establishment</Checkbox>
                    </Form.Item>
                </Form>
            </Col >
            <Card className='m-4' loading={loading} style={{ backgroundColor: '#FAFAFA' }}>
                <Form
                    form={form}
                    id='form'
                    layout="vertical"
                    onFinish={handleSubmit}
                >
                    <Row gutter={12} >

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name={'name'} label="Name of the Owner" rules={[{ required: 'true', message: "Please enter owner name" }]}>
                                <Input placeholder='Name of the owner' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name="address" label="Address" rules={[{ required: 'true', message: "Please enter address" }]} >
                                <Input placeholder='Enter address' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name={'state'} label="State" rules={[{ required: 'true', message: "Please select state" }]} >
                                <Select placeholder={"Selecet State"}>
                                    {stateOptions}
                                </Select>
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name={'district'} label="District" rules={[{ required: 'true', message: "Please select district" }]} >
                                <Input placeholder='Enter district' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name="city" label="Village / Town / City" rules={[{ required: 'true', message: "Please enter city" }]} >
                                <Input placeholder='Enter city' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name="pincode" label="Pin code" rules={[{ required: 'true', message: "Please enter pincode" }]} >
                                <Input placeholder='Enter pincode' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name="std_code" label="STD code" rules={[{ required: 'true', message: "Please enter STD code" }]} >
                                <Input placeholder='Enter STD code' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name="telephone" label="Telephone" rules={[{ required: 'true', message: "Please enter telephone" }]} >
                                <Input placeholder='Enter telephone' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name="email" label="Email" rules={[{ required: 'true', message: "Please enter email" }]} >
                                <Input type='email' placeholder='Enter email' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name={'id_proff'} label="ID Proof" rules={[{ required: 'true', message: "Please select id-proof option" }]} >
                                <Select placeholder={"Selecet ID Proof"}>
                                    {idProofOptions}
                                </Select>
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name="id_number" label="Proof No." rules={[{ required: 'true', message: "Please enter proof no." }]} >
                                <Input placeholder='Enter Proof No.' />
                            </Form.Item>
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
                <Typography>
                    <span style={{ color: "red" }}>Important Note :{" "} </span>
                    A person or organization that has legal authority or control over somthing
                </Typography>
            </Card >


        </>
    )
}
export default Owner;
