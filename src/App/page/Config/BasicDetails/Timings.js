import React, { useState, useEffect } from 'react';
import { Form, TimePicker, Switch, Button, Card, Row, Col, message, Typography, Divider } from 'antd';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import dayjs from 'dayjs';

const { Title } = Typography;

const Timings = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [timingsData, setTimingsData] = useState([]);
    const [allDaysLunchBreak, setAllDaysLunchBreak] = useState(false);

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const dayColors = {
        Monday: '#E6F7FF',    // Light Blue
        Tuesday: '#F6FFED',   // Light Green
        Wednesday: '#FFF7E6', // Light Orange
        Thursday: '#FFF1F0',  // Light Red
        Friday: '#F9F0FF',    // Light Purple
        Saturday: '#FFFBE6',  // Light Yellow
        Sunday: '#F0F5FF',    // Light Indigo
    };

    useEffect(() => {
        getTimingsData();
    }, []);

    const getTimingsData = () => {
        setLoading(true);
        const branch = JSON.parse(localStorage.getItem("selectedBranchDetails")) || {};
        axios.get(`/apiV1/timings/?branch=${branch.id}`)
            .then((res) => {
                if (res.status === 200 && res?.data?.length > 0) {
                    setTimingsData(res.data);
                    prefillFormData(res.data[0].timing_json);
                }
            })
            .catch((error) => console.log(error))
            .finally(() => {
                setLoading(false);
            });
    };

    const prefillFormData = (data) => {
        const formValues = {};
        days.forEach(day => {
            const dayData = data.find(item => item.day === day);
            if (dayData) {
                formValues[`${day}_isOpen`] = dayData.is_open;
                formValues[`${day}_startTime`] = dayData.start_time ? dayjs(dayData.start_time, 'HH:mm:ss') : null;
                formValues[`${day}_endTime`] = dayData.end_time ? dayjs(dayData.end_time, 'HH:mm:ss') : null;
                formValues[`${day}_isLunchBreak`] = dayData.is_lunch_break;
                formValues[`${day}_lunchStartTime`] = dayData.lunch_start_time ? dayjs(dayData.lunch_start_time, 'HH:mm:ss') : null;
                formValues[`${day}_lunchEndTime`] = dayData.lunch_end_time ? dayjs(dayData.lunch_end_time, 'HH:mm:ss') : null;
            }
        });
        form.setFieldsValue(formValues);
    };

    const onFinish = async (values) => {
        setSubmitLoading(true);
        const branch = JSON.parse(localStorage.getItem("selectedBranchDetails")) || {};

        const timingJson = days.map(day => ({
            day,
            is_open: values[`${day}_isOpen`],
            start_time: values[`${day}_startTime`] ? dayjs(values[`${day}_startTime`]).format('HH:mm:ss') : null,
            end_time: values[`${day}_endTime`] ? dayjs(values[`${day}_endTime`]).format('HH:mm:ss') : null,
            is_lunch_break: values[`${day}_isLunchBreak`],
            lunch_start_time: values[`${day}_lunchStartTime`] ? dayjs(values[`${day}_lunchStartTime`]).format('HH:mm:ss') : null,
            lunch_end_time: values[`${day}_lunchEndTime`] ? dayjs(values[`${day}_lunchEndTime`]).format('HH:mm:ss') : null,
        }));

        try {
            if (timingsData.length > 0) {
                await axios.put(`/apiV1/timings/${timingsData[0].id}/`, {
                    branch: branch.id,
                    timing_json: timingJson,
                });
            } else {
                await axios.post('/apiV1/timings/', {
                    branch: branch.id,
                    timing_json: timingJson,
                });
            }
            message.success('Timings saved successfully');
            getTimingsData();
        } catch (error) {
            console.error('Error saving timings:', error);
            message.error('Failed to save timings');
        } finally {
            setSubmitLoading(false);
        }
    };

    const setAllDaysTiming = (time, type) => {
        const newValues = {};
        days.forEach(day => {
            newValues[`${day}_${type}`] = time;
            if (type === 'startTime' || type === 'endTime') {
                newValues[`${day}_isOpen`] = true;
            }
        });
        form.setFieldsValue(newValues);
    };

    const SetTimeForAllDays = ({ form, setAllDaysTiming, allDaysLunchBreak, setAllDaysLunchBreak }) => {
        return (
            <Col xs={24} sm={12} md={12} lg={12}>
                <Card title="Set Time for All Days" size="small" headStyle={{
                    backgroundColor: '#F0F5FF', // Light Indigo color
                }}>
                    <Form.Item valuePropName="checked">
                        <Switch checkedChildren="Open" unCheckedChildren="Closed" defaultChecked />
                    </Form.Item>
                    <Row gutter={8}>
                        <Col span={12}>
                            <Form.Item label="Start">
                                <TimePicker
                                    format="h:mm a"
                                    onChange={(time) => setAllDaysTiming(time, 'startTime')}
                                    style={{ width: '100%' }}
                                />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="End">
                                <TimePicker
                                    format="h:mm a"
                                    onChange={(time) => setAllDaysTiming(time, 'endTime')}
                                    style={{ width: '100%' }}
                                />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Form.Item valuePropName="checked">
                        <Switch
                            checkedChildren="Lunch"
                            unCheckedChildren="No Lunch"
                            checked={allDaysLunchBreak}
                            onChange={(checked) => {
                                setAllDaysLunchBreak(checked);
                                const newValues = {};
                                days.forEach(day => {
                                    newValues[`${day}_isLunchBreak`] = checked;
                                });
                                form.setFieldsValue(newValues);
                            }}
                        />
                    </Form.Item>
                    {allDaysLunchBreak && (
                        <Row gutter={8}>
                            <Col span={12}>
                                <Form.Item label="Lunch Start">
                                    <TimePicker
                                        format="h:mm a"
                                        onChange={(time) => setAllDaysTiming(time, 'lunchStartTime')}
                                        style={{ width: '100%' }}
                                    />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item label="Lunch End">
                                    <TimePicker
                                        format="h:mm a"
                                        onChange={(time) => setAllDaysTiming(time, 'lunchEndTime')}
                                        style={{ width: '100%' }}
                                    />
                                </Form.Item>
                            </Col>
                        </Row>
                    )}
                </Card>
            </Col>
        );
    };

    return (
        <>
            <Row style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px",
            }}>
                <Col>
                    <Title level={3} className="ml-2 my-2">
                        Establishment Timings
                    </Title>
                </Col>
                <Col>
                    <Button
                        className="mx-4 my-2"
                        type="primary"
                        onClick={() => navigate(-1)}
                    >
                        Back
                    </Button>
                </Col>
            </Row>
            <Card style={{ backgroundColor: "#FAFAFA", margin: '20px' }} loading={loading}>
                <Form form={form} onFinish={onFinish} layout="vertical">
                    <Row justify="center" style={{ marginBottom: '20px' }}>
                        <SetTimeForAllDays
                            form={form}
                            setAllDaysTiming={setAllDaysTiming}
                            allDaysLunchBreak={allDaysLunchBreak}
                            setAllDaysLunchBreak={setAllDaysLunchBreak}
                        />
                    </Row>
                    <Divider />
                    <Row gutter={[16, 16]}>
                        {days.map(day => (
                            <Col key={day} xs={24} sm={12} md={8} lg={6}>
                                <Card title={day} size="small" headStyle={{
                                    backgroundColor: dayColors[day],
                                    // color: ['Saturday', 'Tuesday'].includes(day) ? 'rgba(0, 0, 0, 0.85)' : 'white'
                                }}>
                                    <Form.Item name={`${day}_isOpen`} valuePropName="checked">
                                        <Switch checkedChildren="Open" unCheckedChildren="Closed" />
                                    </Form.Item>
                                    <Form.Item shouldUpdate={(prevValues, currentValues) => prevValues[`${day}_isOpen`] !== currentValues[`${day}_isOpen`]}>
                                        {({ getFieldValue }) =>
                                            getFieldValue(`${day}_isOpen`) ? (
                                                <>
                                                    <Row gutter={8}>
                                                        <Col span={12}>
                                                            <Form.Item name={`${day}_startTime`} label="Start">
                                                                <TimePicker format="h:mm a" style={{ width: '100%' }} />
                                                            </Form.Item>
                                                        </Col>
                                                        <Col span={12}>
                                                            <Form.Item name={`${day}_endTime`} label="End">
                                                                <TimePicker format="h:mm a" style={{ width: '100%' }} />
                                                            </Form.Item>
                                                        </Col>
                                                    </Row>
                                                    <Form.Item name={`${day}_isLunchBreak`} valuePropName="checked">
                                                        <Switch checkedChildren="Lunch" unCheckedChildren="No Lunch" />
                                                    </Form.Item>
                                                    <Form.Item shouldUpdate={(prevValues, currentValues) => prevValues[`${day}_isLunchBreak`] !== currentValues[`${day}_isLunchBreak`]}>
                                                        {({ getFieldValue }) =>
                                                            getFieldValue(`${day}_isLunchBreak`) ? (
                                                                <Row gutter={8}>
                                                                    <Col span={12}>
                                                                        <Form.Item name={`${day}_lunchStartTime`} label="Lunch Start">
                                                                            <TimePicker format="h:mm a" style={{ width: '100%' }} />
                                                                        </Form.Item>
                                                                    </Col>
                                                                    <Col span={12}>
                                                                        <Form.Item name={`${day}_lunchEndTime`} label="Lunch End">
                                                                            <TimePicker format="h:mm a" style={{ width: '100%' }} />
                                                                        </Form.Item>
                                                                    </Col>
                                                                </Row>
                                                            ) : null
                                                        }
                                                    </Form.Item>
                                                </>
                                            ) : null
                                        }
                                    </Form.Item>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                    <Row justify="end" style={{ marginTop: '20px' }}>
                        <Col>
                            <Form.Item>
                                <Button type="primary" htmlType="submit" loading={submitLoading}>
                                    Save Timings
                                </Button>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Card>
        </>
    );
};

export default Timings;