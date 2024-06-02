import React, { useEffect, useState } from 'react'
import { Card, Typography, Row, Col, Button, Form, Input } from "antd";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeftOutlined
} from "@ant-design/icons";
import { useForm } from 'antd/es/form/Form';
import axios from 'axios';


const PersonIncharge = () => {
    const { Title } = Typography;
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [form] = useForm();

    const handleSubmit = () => {

    }

    return (
        <>
            <Row className='m-4'>
                <Col xs={22} sm={22} md={18} >
                    <Title level={3}>
                        Person In-charge Details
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
                            <Form.Item name="proof_no" label="Choose any one Registered Medical Practitioner (RMP)" rules={[{ required: 'true', message: "Please enter proof no." }]} >
                                <Input placeholder='Search & add Registered Medical Practitioner (RMP)' />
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
                    <span style={{ color: "red" }}> Note :{" "} </span>
                    The person responsible for overseeing and managing the day-to-day operations of the clinic. This person can change at any time.
                </Typography>

            </Card >
        </>
    )
}

export default PersonIncharge;
