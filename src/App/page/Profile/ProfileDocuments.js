import React, { useEffect, useRef, useState } from 'react'
import { Form, Input, DatePicker, Select, Button, Row, Col, Typography, Card, Tag, message, Upload } from 'antd';
import { useNavigate } from "react-router-dom";
import { UploadOutlined } from "@ant-design/icons";
import dayjs from 'dayjs';
import axios from 'axios';

const ProfileDocuments = () => {

    const [form] = Form.useForm();
    const navigate = useNavigate();
    const { Title } = Typography;
    const [profileData, setProfileData] = useState();

    useEffect(() => {
        getProfileData()
    }, [])

    const handleSubmitProfileDetails = () => {
        const { rmp, name_change, education, experience } = form.getFieldsValue();
        console.log(rmp, name_change, education, experience);
        let obj = {
            image_gallery: [rmp?.fileList[0], name_change?.fileList[0], education?.fileList[0], experience?.fileList[0]]
        };

        if (!rmp ||
            !name_change ||
            !education ||
            !experience
        ) {
            message.error("Please provide all required documents.")
        } else {
            submitData(obj)
        }
    }

    const submitData = (data) => {
        axios
            .put(`/apiV1/registration/`, data)
            .then((res) => {
                message.success("Successfully Submitted")
                form.resetFields();
            })
            .catch((error) => console.log(error));
    };

    const getProfileData = () => {
        axios
            .get(`/apiV1/registration/`)
            .then((res) => {
                setProfileData(res?.data[0])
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
