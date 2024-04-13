import React, { useState } from 'react'
import { Form, Input, DatePicker, Select, Button, Row, Col, Typography, Card } from 'antd';
import { useNavigate } from "react-router-dom";

const DisplayProfile = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const { Title } = Typography;
    const [suffixList] = useState([
        { id: 1, value: 'dr', label: "Dr." },
        { id: 2, value: 'mr', label: "Mr." },
        { id: 3, value: 'ms', label: "Ms." },
        { id: 4, value: 'mrs', label: "Mrs." },
    ])

    const onFinish = (values) => {
        console.log('Success:', values);
    };

    const onFinishFailed = (errorInfo) => {
        console.log('Failed:', errorInfo);
    };

    const suffixOptions = suffixList.map((each) =>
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
                    layout="vertical"
                    onFinish={onFinish}
                    onFinishFailed={onFinishFailed}
                >
                    <Row>
                        <Col xs={24} sm={12} md={8} lg={8} xl={6} className='d-flex'>
                            <Form.Item name={'suffix'} label="Suffix" required className='w-[100] mr-2'>
                                <Select>
                                    {suffixOptions}
                                </Select>
                            </Form.Item>
                            <Form.Item name={'first_name'} label="First Name" required>
                                <Input placeholder='First Name' />
                            </Form.Item>
                        </Col>


                        <Col>
                            <Form.Item label="Last Name">
                                <Input />
                            </Form.Item>
                        </Col>

                        <Form.Item label="Middle Name">
                            <Input />
                        </Form.Item>

                        <Form.Item label="Date of Birth" required>
                            <DatePicker />
                        </Form.Item>

                        <Form.Item label="Gender" required>
                            <Select>
                                <Select.Option value="male">Male</Select.Option>
                                <Select.Option value="female">Female</Select.Option>
                                <Select.Option value="other">Other</Select.Option>
                            </Select>
                        </Form.Item>

                        <Form.Item label="Blood Group" required>
                            <Select>
                                <Select.Option value="A+">A+</Select.Option>
                                <Select.Option value="A-">A-</Select.Option>
                                <Select.Option value="B+">B+</Select.Option>
                                <Select.Option value="B-">B-</Select.Option>
                            </Select>
                        </Form.Item>

                        <Form.Item label="Speciality Treatment Areas">
                        </Form.Item>

                        <Form.Item>
                            <Button type="primary" htmlType="submit">
                                Submit
                            </Button>
                        </Form.Item>

                    </Row>
                </Form>
            </Card>
        </>
    )
}

export default DisplayProfile;