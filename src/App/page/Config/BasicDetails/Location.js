import React, { useState, useEffect } from 'react';
import {
    Button,
    Input,
    Typography,
    Card,
    Space,
    message,
    Row,
    Col,
    Form
} from 'antd';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const { TextArea } = Input;
const { Title, Text } = Typography;

const MapComponent = () => {
    const [form] = Form.useForm();
    const [embedLink, setEmbedLink] = useState('');
    const [iframeSrc, setIframeSrc] = useState('');
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [isPrefill, setIsPrefill] = useState(false);
    const [id, setId] = useState();

    useEffect(() => {
        getMapSettingsData();
    }, []);

    useEffect(() => {
        const extractSrcFromEmbed = (embedCode) => {
            const srcMatch = embedCode.match(/src\s*=\s*"([^"]+)"/);
            return srcMatch ? srcMatch[1] : '';
        };

        setIframeSrc(extractSrcFromEmbed(embedLink));
    }, [embedLink]);

    const getMapSettingsData = () => {
        setLoading(true);
        const branch = JSON.parse(localStorage.getItem("selectedBranchDetails")) || {};
        axios.get(`/apiV1/map-setting/?branch=${branch.id}`)
            .then((res) => {
                if (res.status === 200 && res?.data?.length > 0) {
                    prefillFormData(res?.data[0]);
                    setIsPrefill(true);
                    setId(res?.data[0]?.id);
                } else {
                    setIsPrefill(false);
                }
            })
            .catch((error) => console.log(error))
            .finally(() => {
                setLoading(false);
            });
    };

    const prefillFormData = (data) => {
        form.setFieldsValue({
            embedLink: data?.iframe
        });
        setEmbedLink(data?.iframe);
    };

    const handleLinkChange = (event) => {
        setEmbedLink(event.target.value);
    };

    const handleSubmit = async () => {
        if (embedLink.trim() === '') {
            message.error('Please paste the embedded map link.');
            return;
        }

        setSubmitLoading(true);
        try {
            const branch = JSON.parse(localStorage.getItem("selectedBranchDetails")) || {};
            const data = {
                iframe: embedLink,
                branch: branch.id
            };

            let response;
            if (isPrefill) {
                response = await axios.put(`/apiV1/map-setting/${id}/`, data);
            } else {
                response = await axios.post('/apiV1/map-setting/', data);
            }

            message.success('Map settings saved successfully');
            getMapSettingsData();
        } catch (error) {
            console.error('Error submitting map settings:', error);
            message.error('Failed to save map settings');
        } finally {
            setSubmitLoading(false);
        }
    };

    return (
        <>
            <Row style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px",
            }}>
                <Col>
                    <Title level={3} className="ml-4 my-2">
                        Establishment Location
                    </Title>
                </Col>
                <Col>
                    <Button
                        className="ml-4 my-2"
                        type="primary"
                        onClick={() => navigate('/config/basic-details')}
                    >
                        Back
                    </Button>
                </Col>
            </Row>
            <Card style={{ backgroundColor: "#FAFAFA", margin: '30px' }} loading={loading}>
                <Form form={form} onFinish={handleSubmit}>
                    <Row>
                        <Col span={24}>
                            <Text strong style={{ marginBottom: '10px', display: 'block' }}>
                                Where are you located?
                            </Text>

                            <Form.Item
                                name="embedLink"
                                rules={[{ required: true, message: 'Please paste the embedded map link' }]}
                            >
                                <TextArea
                                    placeholder="Paste your embedded map link"
                                    value={embedLink}
                                    onChange={handleLinkChange}
                                    autoSize={{ minRows: 2, maxRows: 4 }}
                                    style={{ marginBottom: '20px' }}
                                />
                            </Form.Item>

                            {iframeSrc && (
                                <Card style={{ marginBottom: '20px' }}>
                                    <iframe
                                        src={iframeSrc}
                                        width="100%"
                                        height="400"
                                        loading="lazy"
                                        style={{ border: 0 }}
                                        allowFullScreen=""
                                        aria-hidden="false"
                                        tabIndex="0"
                                    ></iframe>
                                </Card>
                            )}

                            <Card style={{ marginBottom: '20px', padding: '20px' }}>
                                <Space direction="vertical" size="small">
                                    <Row>
                                        <Col>
                                            <Title level={4} style={{ marginBottom: '10px', marginRight: '20px' }}>
                                                Instructions:
                                            </Title>
                                        </Col>
                                        <Col>
                                            <Button
                                                type="primary"
                                                onClick={() => window.open("https://www.google.com/maps", "_blank")}
                                            >
                                                Open Google Map
                                            </Button>
                                        </Col>
                                    </Row>
                                    <Space direction="vertical" size="small" style={{ marginBottom: '20px' }}>
                                        <Text>1. Click on the <strong>Open Google Map</strong> Button</Text>
                                        <Text>2. Select your Clinic/Hospital on the map</Text>
                                        <Text>3. After selecting your hospital from the map, click on 3 lines at the top left upper corner of the sidebar.</Text>
                                        <Text>4. Select <strong>Share or embed link option</strong>.</Text>
                                        <Text>5. Click on <strong>Embed a map</strong> tab on it.</Text>
                                        <Text>6. Click on <strong>Copy HTML</strong> option and paste in the above input field.</Text>
                                    </Space>
                                </Space>
                            </Card>

                            <Form.Item>
                                <Button type="primary" htmlType="submit" loading={submitLoading}>
                                    Submit
                                </Button>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Card>
        </>
    );
};

export default MapComponent;