import React, { useState } from 'react'
import { Card, Typography, Row, Col, Button, Form, Input, DatePicker, Select } from "antd";
import { useNavigate } from "react-router-dom";
import {
    UserOutlined
} from "@ant-design/icons";
import { useForm } from 'antd/es/form/Form';

const ClinicalRegistration = () => {
    const { Title } = Typography
    const [loading, setLoading] = useState(false)
    const [form] = useForm();

    return (
        <>
            <Row className='text-center'>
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

                    </Row>
                    <Typography>
                        <span style={{ color: "red" }}>Important Note :{" "} </span>
                        This information should be as per the Council Register as it cannot be changed once it is fully authorized.
                        (Follow Registartion Authority Documents)
                    </Typography>

                    <div className='d-flex justify-content-end mt-4'>
                        <Form.Item>
                            <Button type="primary" htmlType="submit" form={form} >
                                Submit
                            </Button>
                        </Form.Item>
                    </div>
                </Form>

            </Card >
        </>

    )
}

export default ClinicalRegistration;