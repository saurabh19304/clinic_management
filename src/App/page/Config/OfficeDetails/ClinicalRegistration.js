import React, { useState } from 'react'
import { Card, Typography, Row, Col, Button, Form, Input, DatePicker, Select, Segmented } from "antd";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeftOutlined
} from "@ant-design/icons";
import { useForm } from 'antd/es/form/Form';

const ClinicalRegistration = () => {
    const { Title } = Typography
    const [loading, setLoading] = useState(false)
    const [form] = useForm();
    const navigate = useNavigate()

    return (
        <>
            <Row className='text-center m-2'>
                <Col span={24} className='d-flex justify-content-end'>
                    <Button
                        className='ml-4 my-2'
                        type={'primary'}
                        onClick={() => {
                            navigate("/config");
                        }}
                    ><ArrowLeftOutlined />
                    </Button>
                </Col>
                <Col span={24}>
                    <Title level={4} >Clinical Establishments (Registration and Regulation) Act, 2010 </Title>
                </Col>
                <Col span={24}>
                    <Typography >(Ministry of Health and Family Welfare, Government of India) </Typography>
                </Col>
                <Col span={24}>
                    <Typography >And</Typography>
                </Col>
                <Col span={24}>
                    <Title level={4}>Act under Clause (1) of Article 252 of the Constitution </Title>
                </Col>
                <Col span={24}>
                    <Typography >(All states of India)
                        (Follow This) </Typography>
                </Col>
            </Row>
            <Card className='m-4' loading={loading}>
                <Form
                    form={form}
                    id='form'
                    layout="vertical"
                // onFinish={handleSubmitProfileDetails}
                >
                    <Row gutter={12} >

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name={'registration_no'} label="Registration No." rules={[{ required: 'true', message: "Please enter Registration no." }]}>
                                <Input placeholder='MMC Reg no.' />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name="registration_date" label="Registration Date" rules={[{ required: 'true', message: "Please enter registration date" }]} >
                                <DatePicker style={{ width: "100%" }} />
                            </Form.Item>
                        </Col>

                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name="valid_upto" label="Valid UpTo" rules={[{ required: 'true', message: "Please enter valid upto date" }]} >
                                <DatePicker style={{ width: "100%" }} />
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12} md={8} lg={8} xl={8}>
                            <Form.Item name="working_area" label="Working Area"  >
                                <Segmented
                                    layout={'vertical'}
                                    options={["Municipal Corporation", "Non-Municipal Corporation"]} />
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
                    <Typography>
                        <span style={{ color: "red" }}>Important Note :{" "} </span>
                        This information should be as per the Council Register as it cannot be changed once it is fully authorized.
                        (Follow Registartion Authority Documents)
                    </Typography>
                </Form>

            </Card >
        </>

    )
}

export default ClinicalRegistration;