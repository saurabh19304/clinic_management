import React, { useEffect, useState } from 'react';
import { ArrowLeftOutlined, LinkOutlined, ToTopOutlined } from '@ant-design/icons';
import { Image, Tag, Form, Button, Card, Col, Row, Typography, Input } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Branding = () => {

    const [form] = useForm();
    const navigate = useNavigate();
    const [pageSetUpData, setPageSetUpData] = useState('');
    const [isPrefill, setIsPrefill] = useState(false);
    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [logo, setLogo] = useState('');
    const [logoUrl, setLogoUrl] = useState('');
    const [bannerImage, setBannerImage] = useState('');
    const [bannerImageUrl, setBannerImageUrl] = useState('');
    const [id, setId] = useState();

    useEffect(() => {
        getPageSetUpData()
    }, [])

    const getPageSetUpData = () => {
        setLoading(true);
        axios
            .get(`/apiV1/page-setup/`)
            .then((res) => {
                if (res.status === 200 && res?.data?.length > 0) {
                    setPageSetUpData(res?.data[0]);
                    prefillFormData(res?.data[0]);
                    setId(res?.data[0]?.id);
                    setIsPrefill(true);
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
        setBannerImageUrl(data?.banner_image)
        setLogoUrl(data?.page_logo)
        form.setFieldsValue({ tagline: data?.tagline })
    }

    const handleSubmit = () => {
        const { tagline } = form.getFieldsValue();
        let formData = new FormData();

        formData.append('page_logo', logo);
        formData.append('banner_image', bannerImage);
        formData.append('tagline', tagline);
        setSubmitLoading(true)
        if (isPrefill) {
            axios
                .put(`/apiV1/page-setup/${id}/`, formData)
                .then((res) => {
                    getPageSetUpData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false)
                })
        } else {
            axios
                .post(`/apiV1/page-setup/`, formData)
                .then((res) => {
                    getPageSetUpData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false)
                })
        }
    }

    return (
        <>
            <Row className='m-4'>
                <Col xs={22} sm={22} md={18} >
                    <Typography.Title level={4}>
                        Branding
                    </Typography.Title>
                </Col>
                <Col xs={2} sm={2} md={6} className='d-flex justify-content-end'>
                    <Button
                        className='ml-4 my-2'
                        type={'primary'}
                        onClick={() => {
                            navigate("/config");
                        }}
                    ><ArrowLeftOutlined />
                    </Button>
                </Col>
            </Row>
            <Card style={{ backgroundColor: '#FAFAFA' }} loading={loading}>
                <Form
                    form={form}
                    id='form'
                    layout="vertical"
                    onFinish={handleSubmit}
                >
                    <Row gutter={12}>
                        <Col xs={24} sm={24} md={12} lg={12} xl={12} >
                            <Card className='p-2 bg-light-subtle' title="Page Logo" style={{ height: '300px' }}>
                                <Form.Item
                                    name="page_logo"
                                    extra="Your profile picture will be appear when your practice will be presented on Welldone Health, 
                    as well as next to your prescription, invoice, picture, videos, blogs and comments."
                                >
                                    <input type='file'
                                        suffix={<ToTopOutlined />} placeholder='Logo'
                                        onChange={(e) => setLogo(e.target.files[0])} />
                                </Form.Item>
                                {logoUrl ? <a href={logoUrl}><Tag color="blue" icon={<LinkOutlined />}>View Image</Tag></a> : ''}

                            </Card>
                        </Col>

                        <Col xs={24} sm={24} md={12} lg={12} xl={12} >
                            <Card className='p-2 bg-light-subtle' title="Banner Image" style={{ height: '300px' }}>
                                <Form.Item
                                    name="banner_image"
                                    valuePropName="fileList"
                                    extra="This Image will appear across the top of your Practice Profile"
                                >
                                    <input type='file'
                                        suffix={<ToTopOutlined />} placeholder='Banner Image'
                                        onChange={(e) => setBannerImage(e.target.files[0])} />
                                </Form.Item>
                                <Typography className='mb-2'>
                                    <span className='text-danger'>*&nbsp;</span>
                                    <span className='text-dark-emphasis'>This image will appear across the top of your Practice Profile.</span>
                                </Typography>
                                {bannerImageUrl ? <a href={bannerImageUrl}>
                                    <Tag color="blue" icon={<LinkOutlined />}>View Image</Tag>
                                </a> : ''}
                            </Card>
                        </Col>
                        <Col xs={24} sm={24} md={12} lg={12} xl={12} className='m-2'>
                            <Form.Item name={'tagline'} label="Tag Line" >
                                <Input placeholder='Tag Line' />
                            </Form.Item>
                        </Col>
                    </Row>
                    <div className='d-flex justify-content-end mt-4'>
                        <Form.Item>
                            <Button type="primary" htmlType="submit" form={'form'} loading={submitLoading}>
                                Submit
                            </Button>
                        </Form.Item>
                    </div>
                </Form>
            </Card>
        </>
    )
}

export default Branding