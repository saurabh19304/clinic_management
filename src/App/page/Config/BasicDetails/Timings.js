import React, { useState, useEffect } from 'react';
import { Form, TimePicker, Checkbox, Button, message, Row, Col, Card, Typography, Divider } from 'antd';
import axios from 'axios';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';

const Timings = () => {
    const [loading, setLoading] = useState(true);
    const [timings, setTimings] = useState({
        all: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
        monday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
        tuesday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
        wednesday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
        thursday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
        friday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
        saturday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
        sunday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
    });
    const [differentHours, setDifferentHours] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await axios.get('/apiV1/create-time-slot/');
            setTimings(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data:', error);
            message.error('Failed to load establishment timings');
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        try {
            const dataToSubmit = differentHours ? timings : { all: timings.all };
            const method = loading ? 'post' : 'put';
            await axios[method]('/apiV1/create-time-slot/', dataToSubmit);
            message.success('Establishment timings saved successfully');
        } catch (error) {
            console.error('Error submitting data:', error);
            message.error('Failed to save establishment timings');
        }
    };

    const handleTimeChange = (day, type, time) => {
        const newTime = time.format('HH:mm');
        setTimings(prevTimings => ({
            ...prevTimings,
            [day]: {
                ...prevTimings[day],
                [type]: newTime,
            },
        }));

        if (!differentHours && day === 'all') {
            const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
            const newTimings = {};
            days.forEach(d => {
                newTimings[d] = {
                    ...timings[d],
                    [type]: newTime,
                };
            });
            setTimings(prevTimings => ({
                ...prevTimings,
                ...newTimings,
            }));
        }
    };

    const toggleDifferentHours = (e) => {
        setDifferentHours(e.target.checked);
    };

    const renderTimePickers = (day) => (
        <Row gutter={16} className='m-0 p-0'>
            <Col xs={24} sm={12} md={6} lg={4} >
                <Form.Item label="Open at">
                    <TimePicker
                        format="HH:mm"
                        value={moment(timings[day].open, 'HH:mm')}
                        onChange={(time) => handleTimeChange(day, 'open', time)}
                    />
                </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={4} >
                <Form.Item label="Close at">
                    <TimePicker
                        format="HH:mm"
                        value={moment(timings[day].close, 'HH:mm')}
                        onChange={(time) => handleTimeChange(day, 'close', time)}
                    />
                </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={4}>
                <Form.Item label="Lunch Break From">
                    <TimePicker
                        format="HH:mm"
                        value={moment(timings[day].lunchBreakStart, 'HH:mm')}
                        onChange={(time) => handleTimeChange(day, 'lunchBreakStart', time)}
                    />
                </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={6} lg={4}>
                <Form.Item label="To">
                    <TimePicker
                        format="HH:mm"
                        value={moment(timings[day].lunchBreakEnd, 'HH:mm')}
                        onChange={(time) => handleTimeChange(day, 'lunchBreakEnd', time)}
                    />
                </Form.Item>
            </Col>
        </Row>
    );

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    return (
        <>
            <Row
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "10px",
                }}
            >
                <Col>
                    <Typography.Title level={3} className="my-2">
                        Establishment Timing
                    </Typography.Title>
                </Col>
                <Col>
                    <Button
                        className="ml-4 my-2"
                        type={"primary"}
                        onClick={() => {
                            navigate(-1);
                        }}
                    >
                        Back
                    </Button>
                </Col>
            </Row>
            <Card style={{ backgroundColor: '#FAFAFA', margin: 0, padding: 0 }}>
                <Form layout="vertical" onFinish={handleSubmit} >
                    {!differentHours && (
                        <Card className='m-0 p-0'>
                            <Form.Item className='m-0 p-0' label={<strong>All Days</strong>}>
                                {renderTimePickers('all')}
                            </Form.Item>
                        </Card>
                    )}

                    <Form.Item>
                        <Checkbox checked={differentHours} onChange={toggleDifferentHours}>
                            Appointment hours are not the same for all working days of the week
                        </Checkbox>
                    </Form.Item>

                    {differentHours && days.map((day) => (
                        <Card className='m-0 p-0' >
                            <Form.Item className='m-0 p-0' key={day} label={<strong>{day.charAt(0).toUpperCase() + day.slice(1)}</strong>}>
                                {renderTimePickers(day)}
                            </Form.Item>
                        </Card>
                    ))}

                    <Form.Item className='m-4'>
                        <Button type="primary" htmlType="submit" loading={loading}>
                            Submit
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </>
    );
};

export default Timings;
