import React, { useEffect, useRef, useState } from 'react'
import { Form, Input, DatePicker, Select, Button, Row, Col, Typography, Card, Tag, message, Image } from 'antd';
import { useNavigate } from "react-router-dom";
import { ToTopOutlined, BulbOutlined } from "@ant-design/icons";
import axios from 'axios';
import UploadImage from '../../component/UploadImage';

const ProfileDocuments = () => {

    const [form] = Form.useForm();
    const navigate = useNavigate();
    const { Title } = Typography;
    const [{ id }] = useState(JSON.parse(localStorage.getItem('selectedDoctorDetails')))
    const [profileData, setProfileData] = useState();
    const [educationFile, setEducationFile] = useState();
    const [experienceFile, setExperienceFile] = useState();
    const [rmpFile, setRmpFile] = useState();
    const [nameChangeFile, setNameChangeFile] = useState();
    const [loading, setLoading] = useState(false);
    const [educationLoading, setEducationLoading] = useState(false);
    const [experienceLoading, setExperienceLoading] = useState(false);
    const [nameChangeLoading, setNameChangeLoading] = useState(false);
    const [rmpLoading, setRMPLoading] = useState(false);
    const [profilePicture, setProfilePicture] = useState();

    useEffect(() => {
        getProfileData();
    }, [])
    const handleSubmitProfile = () => {
        if (!profilePicture) {
            message.warning("No file chosen !!")
            return
        }
        const value = new FormData();
        value.append("image", profilePicture);
        value.append("file_type", "image");
        value.append("registration", 141);
        submitData(value)
    }
    const handleSubmitEducationFile = () => {
        if (!educationFile) {
            message.warning("No file chosen !!");
            return
        }
        const value = new FormData();
        value.append("file", educationFile);
        value.append("file_type", "education");
        value.append("registration", id);
        submitData(value)
    }
    const handleSubmitExperienceFile = () => {
        if (!experienceFile) {
            message.warning("No file chosen !!");
            return
        }
        const value = new FormData();
        value.append("file", experienceFile);
        value.append("file_type", "experience");
        value.append("registration", id);
        submitData(value);
    }
    const handleSubmitRMPFile = () => {
        if (!rmpFile) {
            message.warning("No file chosen !!")
            return
        }
        const value = new FormData();
        value.append("file", rmpFile);
        value.append("file_type", "file");
        value.append("registration", id);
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
        value.append("registration", id);
        submitData(value);
    }

    const submitData = (data) => {
        axios
            .post(`/apiV1/image-gallery/`, data, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            })
            .then((res) => {
                message.success("Successfully Submitted")
            })
            .catch((error) => message.error(error?.data?.message ?? "Something went wrong"))
    };

    const getProfileData = () => {
        axios
            .get(`/apiV1/image-gallery/`)
            .then((res) => {
                setProfileData(res?.data[0]);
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
                    <Row>
                        <Col xs={24} sm={24} md={24} lg={18} xl={18} >
                            <Card className='w-100 m-2' title={"Profile Picture"} >
                                <Row>
                                    <Col xs={24} sm={24} md={24} lg={12} xl={12} >
                                        <Form.Item valuePropName="fileList">
                                            <UploadImage
                                                showDescription={false}
                                                style={{ maxWidth: "250px", height: '350px', margin: 'auto', padding: 'auto' }}
                                                value={profilePicture}
                                                handleDeleteImage={() => {
                                                    setProfilePicture(null);
                                                }}
                                                suffix={<ToTopOutlined />}
                                                onChange={(e) => setProfilePicture(e.target.files[0])}
                                            />
                                        </Form.Item>
                                    </Col>
                                    <Col xs={24} sm={24} md={24} lg={12} xl={12} >
                                        <Card title={"Tips"} extra={<BulbOutlined style={{ color: 'yellow', fontSize: '20px' }} />} style={{ textAlign: 'justify' }}>
                                            <Typography>
                                                Wearing an apron and stethoscope by an RMP (Registered Medical Practitioner) signifies professionalism and instills confidence in patients,
                                                emphasizing a commitment to hygiene and thorough examination.
                                            </Typography>
                                        </Card>
                                        <Button type='primary' className="m-2" loading={loading}
                                            onClick={handleSubmitProfile}
                                        >Upload</Button>
                                    </Col>

                                </Row>
                            </Card>
                        </Col>

                    </Row>
                    <Row gutter={12} >

                        <Col xs={24} sm={24} md={24} lg={12} xl={12} >
                            <Card className='w-100 m-2' >
                                <Form.Item label="Proof of Register Medical Practitioner (RMP)">
                                    <div className='d-block d-md-flex align-items-center justify-content-md-between w-100'>
                                        <input type='file' className="form-control-file mb-2 mb-md-0"
                                            onChange={(e) => setRmpFile(e.target.files[0])} />
                                        <Button type='primary' className="ml-md-2" loading={rmpLoading}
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
                                        <Button type='primary' className="ml-md-2" loading={nameChangeLoading}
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
                                        <Button type='primary' className="ml-md-2" loading={educationLoading}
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
                                        <Button type='primary' className="ml-md-2" loading={experienceLoading}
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
