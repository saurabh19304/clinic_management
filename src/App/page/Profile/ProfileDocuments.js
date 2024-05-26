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
    const [educationFile, setEducationFile] = useState();
    const [experienceFile, setExperienceFile] = useState();
    const [rmpFile, setRmpFile] = useState();
    const [nameChangeFile, setNameChangeFile] = useState();
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        getProfileData()
    }, [])

    const handleSubmitEducationFile = () => {
        if (!educationFile) {
            message.warning("No file chosen !!")
            return
        }
        const value = new FormData();
        value.append("file", educationFile);
        value.append("file_type", "education");
        value.append("registration", 141);
        submitData(value)
    }
    const handleSubmitExperienceFile = () => {
        if (!experienceFile) {
            message.warning("No file chosen !!")
            return
        }
        const value = new FormData();
        value.append("file", experienceFile);
        value.append("file_type", "experience");
        value.append("registration", 141);
        submitData(value)
    }
    const handleSubmitRMPFile = () => {
        if (!rmpFile) {
            message.warning("No file chosen !!")
            return
        }
        const value = new FormData();
        value.append("file", rmpFile);
        value.append("file_type", "file");
        value.append("registration", 141);
        submitData(value)
    }
    const handleSubmitNameChangeFile = () => {
        if (!nameChangeFile) {
            message.warning("No file chosen !!")
            return
        }
        const value = new FormData();
        value.append("file", nameChangeFile);
        value.append("file_type", "file");
        value.append("registration", 141);
        submitData(value)
    }

    const submitData = (data) => {
        setLoading(true);
        axios
            .post(`/apiV1/image-gallery/`, data, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })
            .then((res) => {
                message.success("Successfully Submitted")
            })
            .catch((error) => console.log(error))
            .finally(() => setLoading(false));
    };

    const getProfileData = () => {
        axios
            .get(`/apiV1/image-gallery/`)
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
            <Card className='m-4' style={{ backgroundColor: '#FAFAFA' }}>
                <Form
                    form={form}
                    id='form'
                    layout="vertical"
                >
                    <Row gutter={12} >
                        <Col xs={24} sm={24} md={24} lg={12} xl={12} >
                            <Card className='w-100 m-2' >
                                <Form.Item label="Proof of Register Medical Practitioner (RMP)">
                                    <div className='d-block d-md-flex align-items-center justify-content-md-between w-100'>
                                        <input type='file' className="form-control-file mb-2 mb-md-0"
                                            onChange={(e) => setRmpFile(e.target.files[0])} />
                                        <Button type='primary' className="ml-md-2" loading={loading}
                                            onClick={handleSubmitRMPFile}>Upload</Button>
                                    </div>
                                </Form.Item>
                            </Card>
                        </Col>
                        <Col xs={24} sm={24} md={24} lg={12} xl={12} >
                            <Card className='w-100 m-2'>
                                <Form.Item label="Proof of Changes of Name (if changes)">
                                    <div className='d-block d-md-flex align-items-center justify-content-md-between w-100'>
                                        <input type='file' className="form-control-file mb-2 mb-md-0"
                                            onChange={(e) => setNameChangeFile(e.target.files[0])}
                                        />
                                        <Button type='primary' className="ml-md-2" loading={loading}
                                            onClick={handleSubmitNameChangeFile}>Upload</Button>
                                    </div>
                                </Form.Item>
                            </Card>
                        </Col>
                        <Col xs={24} sm={24} md={24} lg={12} xl={12} >
                            <Card className='w-100 m-2'>
                                <Form.Item label="Proof of Education and Background">
                                    <div className='d-block d-md-flex align-items-center justify-content-md-between w-100'>
                                        <input type='file' className="form-control-file mb-2 mb-md-0"
                                            onChange={(e) => setEducationFile(e.target.files[0])}
                                        />
                                        <Button type='primary' className="ml-md-2" loading={loading}
                                            onClick={handleSubmitEducationFile}
                                        >Upload</Button>
                                    </div>
                                </Form.Item>
                            </Card>
                        </Col>
                        <Col xs={24} sm={24} md={24} lg={12} xl={12} >
                            <Card className='w-100 m-2'>
                                <Form.Item label="Proof of Training and Experience">
                                    <div className='d-block d-md-flex align-items-center justify-content-md-between w-100'>
                                        <input type='file' className="form-control-file mb-2 mb-md-0"
                                            onChange={(e) => setExperienceFile(e.target.files[0])} />
                                        <Button type='primary' className="ml-md-2" loading={loading}
                                            onClick={handleSubmitExperienceFile}
                                        >Upload</Button>
                                    </div>
                                </Form.Item>
                            </Card>
                        </Col>
                    </Row>
                </Form>

            </Card >
        </>
    )
}

export default ProfileDocuments;
