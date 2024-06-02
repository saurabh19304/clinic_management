import React, { useEffect, useState } from 'react'
import { Card, Typography, Row, Col, Button, Form, Input, DatePicker, Select, Segmented, message } from "antd";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeftOutlined, CloseSquareFilled, PhoneOutlined, EnvironmentOutlined, HomeOutlined
} from "@ant-design/icons";
import { useForm } from 'antd/es/form/Form';
import axios from 'axios';

const OfficeDetails = () => {
    const { Title } = Typography;
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [form] = useForm();
    const [stateList, setStateList] = useState([]);
    const [id] = useState((JSON.parse(localStorage.getItem('selectedDoctorDetails')))?.id)
    const [isPreview, setIsPreview] = useState(false);
    const [previewData, setPreviewData] = useState({});
    const [registrationData, setRegistrationData] = useState({});
    const [submitLoading, setSubmitLoading] = useState(false);
    const [isPrefill, setIsPrefill] = useState(false);

    useEffect(() => {
        getStateList();
        getRegistrationData();
    }, [])

    const getRegistrationData = () => {
        setLoading(true);
        axios
            .get(`/apiV1/government/${id}/`)
            .then((res) => {
                if (res.status === 200) {
                    setRegistrationData(res?.data[0]);
                    prefillFormData(res?.data[0]);
                } else {
                    setIsPrefill(false)
                }
            })
            .catch((error) => console.log(error))
            .finally(() => {
                setLoading(false)
            })
    }

    const prefillFormData = (data) => {
        form.setFieldsValue(data)
    }

    const handlePreviewClick = () => {
        let value = form.getFieldsValue();
        console.log(value)
        setPreviewData(value)
        setIsPreview(true)
    }

    const getStateList = () => {
        axios
            .get(`/apiV1/state/`)
            .then((res) => {
                setStateList(res?.data)
            })
            .catch((error) => console.log(error));
    };

    const handleSubmitDetails = () => {

        const { name, branch, address, state, district,
            city, pincode, std_code, telephone, email } = form.getFieldsValue();

        let obj = {
            name, branch, address, state, district,
            city, pincode, std_code, telephone, email
        }

        setSubmitLoading(true)
        if (isPrefill) {
            axios
                .put(`/apiV1/government/${id}/`, obj)
                .then((res) => {
                    getRegistrationData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false)
                })
        } else {
            axios
                .post(`/apiV1/government/`, obj)
                .then((res) => {
                    getRegistrationData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false)
                })
        }
    }

    const stateOptions = stateList?.map((each) =>
    (<option id={each.id} value={each?.name}>
        {each?.name}
    </option>)
    )

    return (
        <>
            <Row className='m-3'>
                <Col xs={22} sm={22} md={18} >
                    <Title level={3}>
                        Details of Clinical Establishment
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
                    onFinish={handleSubmitDetails}
                >
                    <Row gutter={12} className='mb-4 d-flex align-items-center'>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name={'name'} label="Establishment Name" rules={[{ required: 'true', message: "Please enter establishment name" }]}>
                                <Input placeholder='eg. Sai Hospital, Sai Clinic, Sai Nursing Home etc' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={12} lg={8} xl={8}>
                            <Form.Item name="branch" label="Branch" rules={[{ required: 'true', message: "Please enter branch" }]} >
                                <Input placeholder='Enter area name or city name' />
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
                                <Input placeholder="District" />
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
                            <Button type='primary' onClick={handlePreviewClick}>
                                Preview
                            </Button>
                        </Col>
                    </Row>
                    {
                        isPreview &&
                        <Col xs={24} sm={24} md={24} lg={16}>
                            <Card title="PREVIEW" size="small"
                                extra={[<CloseSquareFilled onClick={() => setIsPreview(false)} style={{ fontSize: '20px', color: 'red' }} />]}>
                                <Col style={{ margin: '0px', padding: '0px' }}>
                                    <Title level={4}>{previewData?.name ?? "Establishment Name"}&nbsp; {previewData?.branch ?? "Branch"}</Title>
                                    <Typography style={{ margin: '0px', padding: '0px' }} level={5}><HomeOutlined />&nbsp;{previewData?.address ?? "Address"}&nbsp; {previewData?.city ?? "City "}&nbsp;{previewData?.district ?? "District "}</Typography>
                                    <Typography style={{ margin: '0px', padding: '0px' }} level={5}><EnvironmentOutlined />&nbsp;{previewData?.state ?? "State"}&nbsp;-&nbsp;{previewData?.pincode ?? "Pincode "}</Typography>
                                    <Typography style={{ margin: '0px', padding: '0px' }} level={5}><PhoneOutlined />&nbsp;{previewData?.telephone ?? "Mobile No."}</Typography>
                                </Col>
                            </Card>
                        </Col>
                    }

                    <div className='d-flex justify-content-end mt-4'>
                        <Form.Item>
                            <Button type="primary" htmlType="submit" form={'form'} >
                                Submit
                            </Button>
                        </Form.Item>
                    </div>
                    <Typography>
                        <span style={{ color: "red" }}>Important Note :{" "} </span>
                        This information should be as per the Council Register as it can not be changed once it is fully authorized.
                        (Follow Registartion Authority Documents)
                    </Typography>
                </Form>
            </Card >


        </>
    )
}

export default OfficeDetails
