import React, { useRef, useState } from 'react'
import { Form, Input, DatePicker, Select, Button, Row, Col, Typography, Card, Tag, message, Upload } from 'antd';
import { useNavigate } from "react-router-dom";
import { UploadOutlined } from "@ant-design/icons";
import dayjs from 'dayjs';
import axios from 'axios';

const ProfileDocuments = () => {

    const [form] = Form.useForm();
    const navigate = useNavigate();
    const { Title } = Typography;

    const handleSubmitProfileDetails = () => {
        const { suffix, first_name, last_name, middle_name,
            birth_date, gender, blood_group } = form.getFieldsValue();

        let obj = {
            suffix, first_name, last_name, middle_name, birth_date: dayjs(birth_date).format('YYYY-MM-DD')
            , gender, blood_group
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

    return (
        <>
            <Row style={{ display: 'flex', justifyContent: 'space-between', padding: "10px" }}>

                <Col className='d-flex align-items-center'>
                    <Title level={3} className='ml-4 my-2'>Documentary Details Proof To Verify</Title>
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
                            <Form.Item name={'rmp'} label="Proof of Register Medical Practitioner (RMP)" required className='w-[100] mr-2'>
                                <Upload >
                                    <Button icon={<UploadOutlined />}>Click to Upload</Button>
                                </Upload>
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12} md={8} lg={8} xl={8} >
                            <Form.Item name={'name_change'} label="Proof of Changes of Name (if changes)" required className='w-[100] mr-2'>
                                <Upload >
                                    <Button icon={<UploadOutlined />}>Click to Upload</Button>
                                </Upload>
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12} md={8} lg={8} xl={8} >
                            <Form.Item name={'education'} label="Proof of Education and Background" required className='w-[100] mr-2'>
                                <Upload >
                                    <Button icon={<UploadOutlined />}>Click to Upload</Button>
                                </Upload>
                            </Form.Item>
                        </Col>
                        <Col xs={24} sm={12} md={8} lg={8} xl={8} >
                            <Form.Item name={'experience'} label="Proof of Training and Experience" required className='w-[100] mr-2'>
                                <Upload >
                                    <Button icon={<UploadOutlined />}>Click to Upload</Button>
                                </Upload>
                            </Form.Item>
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

export default ProfileDocuments;
