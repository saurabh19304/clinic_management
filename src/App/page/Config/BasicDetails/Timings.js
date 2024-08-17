// import React, { useState, useEffect } from 'react';
// import { Form, TimePicker, Checkbox, Button, message, Row, Col, Card, Typography, Divider } from 'antd';
// import axios from 'axios';
// import moment from 'moment';
// import { useNavigate } from 'react-router-dom';

// const Timings = () => {
//     const [loading, setLoading] = useState(true);
//     const [timings, setTimings] = useState({
//         all: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
//         monday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
//         tuesday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
//         wednesday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
//         thursday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
//         friday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
//         saturday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
//         sunday: { open: '09:00', close: '19:00', lunchBreakStart: '12:00', lunchBreakEnd: '13:00' },
//     });
//     const [differentHours, setDifferentHours] = useState(false);
//     const navigate = useNavigate();

//     useEffect(() => {
//         fetchData();
//     }, []);

//     const fetchData = async () => {
//         try {
//             const response = await axios.get('/apiV1/timings/');
//             setTimings(response.data);
//             setLoading(false);
//         } catch (error) {
//             console.error('Error fetching data:', error);
//             message.error('Failed to load establishment timings');
//             setLoading(false);
//         }
//     };

//     const handleSubmit = async () => {
//         try {
//             const dataToSubmit = differentHours ? timings : { all: timings.all };
//             const method = loading ? 'post' : 'put';
//             await axios[method]('/apiV1/timings/', dataToSubmit);
//             message.success('Establishment timings saved successfully');
//         } catch (error) {
//             console.error('Error submitting data:', error);
//             message.error('Failed to save establishment timings');
//         }
//     };

//     const handleTimeChange = (day, type, time) => {
//         const newTime = time.format('HH:mm');
//         setTimings(prevTimings => ({
//             ...prevTimings,
//             [day]: {
//                 ...prevTimings[day],
//                 [type]: newTime,
//             },
//         }));

//         if (!differentHours && day === 'all') {
//             const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
//             const newTimings = {};
//             days.forEach(d => {
//                 newTimings[d] = {
//                     ...timings[d],
//                     [type]: newTime,
//                 };
//             });
//             setTimings(prevTimings => ({
//                 ...prevTimings,
//                 ...newTimings,
//             }));
//         }
//     };

//     const toggleDifferentHours = (e) => {
//         setDifferentHours(e.target.checked);
//     };

//     const renderTimePickers = (day) => (
//         <Row gutter={16} className='m-0 p-0'>
//             <Col xs={24} sm={12} md={6} lg={4} >
//                 <Form.Item label="Open at">
//                     <TimePicker
//                         format="HH:mm"
//                         value={moment(timings[day].open, 'HH:mm')}
//                         onChange={(time) => handleTimeChange(day, 'open', time)}
//                     />
//                 </Form.Item>
//             </Col>
//             <Col xs={24} sm={12} md={6} lg={4} >
//                 <Form.Item label="Close at">
//                     <TimePicker
//                         format="HH:mm"
//                         value={moment(timings[day].close, 'HH:mm')}
//                         onChange={(time) => handleTimeChange(day, 'close', time)}
//                     />
//                 </Form.Item>
//             </Col>
//             <Col xs={24} sm={12} md={6} lg={4}>
//                 <Form.Item label="Lunch Break From">
//                     <TimePicker
//                         format="HH:mm"
//                         value={moment(timings[day].lunchBreakStart, 'HH:mm')}
//                         onChange={(time) => handleTimeChange(day, 'lunchBreakStart', time)}
//                     />
//                 </Form.Item>
//             </Col>
//             <Col xs={24} sm={12} md={6} lg={4}>
//                 <Form.Item label="To">
//                     <TimePicker
//                         format="HH:mm"
//                         value={moment(timings[day].lunchBreakEnd, 'HH:mm')}
//                         onChange={(time) => handleTimeChange(day, 'lunchBreakEnd', time)}
//                     />
//                 </Form.Item>
//             </Col>
//         </Row>
//     );

//     const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

//     return (
//         <>
//             <Row
//                 style={{
//                     display: "flex",
//                     justifyContent: "space-between",
//                     padding: "10px",
//                 }}
//             >
//                 <Col>
//                     <Typography.Title level={3} className="my-2">
//                         Establishment Timing
//                     </Typography.Title>
//                 </Col>
//                 <Col>
//                     <Button
//                         className="ml-4 my-2"
//                         type={"primary"}
//                         onClick={() => {
//                             navigate(-1);
//                         }}
//                     >
//                         Back
//                     </Button>
//                 </Col>
//             </Row>
//             <Card style={{ backgroundColor: '#FAFAFA', margin: 0, padding: 0 }}>
//                 <Form layout="vertical" onFinish={handleSubmit} >
//                     {!differentHours && (
//                         <Card className='m-0 p-0'>
//                             <Form.Item className='m-0 p-0' label={<strong>All Days</strong>}>
//                                 {renderTimePickers('all')}
//                             </Form.Item>
//                         </Card>
//                     )}

//                     <Form.Item>
//                         <Checkbox checked={differentHours} onChange={toggleDifferentHours}>
//                             Appointment hours are not the same for all working days of the week
//                         </Checkbox>
//                     </Form.Item>

//                     {differentHours && days.map((day) => (
//                         <Card className='m-0 p-0' >
//                             <Form.Item className='m-0 p-0' key={day} label={<strong>{day.charAt(0).toUpperCase() + day.slice(1)}</strong>}>
//                                 {renderTimePickers(day)}
//                             </Form.Item>
//                         </Card>
//                     ))}

//                     <Form.Item className='m-4'>
//                         <Button type="primary" htmlType="submit" loading={loading}>
//                             Submit
//                         </Button>
//                     </Form.Item>
//                 </Form>
//             </Card>
//         </>
//     );
// };

// export default Timings;

import React, { useState, useEffect } from 'react';
import { Form, TimePicker, Switch, Button, Card, Row, Col, message, Typography, Divider } from 'antd';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import moment from 'moment';

const { Title } = Typography;

const Timings = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [timingsData, setTimingsData] = useState([]);

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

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
                    prefillFormData(res.data);
                }
            })
            .catch((error) => console.log(error))
            .finally(() => {
                setLoading(false);
            });
    };

    const prefillFormData = (data) => {
        const formValues = {};
        data.forEach(timing => {
            formValues[`${timing.day}_isOpen`] = timing.is_open;
            formValues[`${timing.day}_startTime`] = timing.start_time ? moment(timing.start_time, 'HH:mm:ss') : null;
            formValues[`${timing.day}_endTime`] = timing.end_time ? moment(timing.end_time, 'HH:mm:ss') : null;
            formValues[`${timing.day}_isLunchBreak`] = timing.is_lunch_break;
            formValues[`${timing.day}_lunchStartTime`] = timing.lunch_start_time ? moment(timing.lunch_start_time, 'HH:mm:ss') : null;
            formValues[`${timing.day}_lunchEndTime`] = timing.lunch_end_time ? moment(timing.lunch_end_time, 'HH:mm:ss') : null;
        });
        form.setFieldsValue(formValues);
    };

    const onFinish = async (values) => {
        setSubmitLoading(true);
        const branch = JSON.parse(localStorage.getItem("selectedBranchDetails")) || {};

        const timingJson = days.map(day => ({
            day,
            is_open: values[`${day}_isOpen`],
            start_time: values[`${day}_startTime`]?.format('HH:mm:ss') || null,
            end_time: values[`${day}_endTime`]?.format('HH:mm:ss') || null,
            is_lunch_break: values[`${day}_isLunchBreak`],
            lunch_start_time: values[`${day}_lunchStartTime`]?.format('HH:mm:ss') || null,
            lunch_end_time: values[`${day}_lunchEndTime`]?.format('HH:mm:ss') || null,
        }));

        try {
            if (timingsData.length > 0) {
                // Update existing timings
                await Promise.all(timingsData.map((timing, index) =>
                    axios.put(`/apiV1/timings/${timing.id}/`, {
                        ...timingJson[index],
                        branch: branch.id,
                        timing_json: timingJson,
                    })
                ));
            } else {
                // Create new timings
                await Promise.all(timingJson.map(timing =>
                    axios.post('/apiV1/timings/', {
                        ...timing,
                        branch: branch.id,
                        timing_json: timingJson,
                    })
                ));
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
        });
        form.setFieldsValue(newValues);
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
                        Business Hours
                    </Title>
                </Col>
                <Col>
                    <Button
                        className="ml-4 my-2"
                        type="primary"
                        onClick={() => navigate(-1)}
                    >
                        Back
                    </Button>
                </Col>
            </Row>
            <Card style={{ backgroundColor: "#FAFAFA", margin: '30px' }} loading={loading}>
                <Form form={form} onFinish={onFinish} layout="vertical">
                    <Card title="Set Time for All Days">
                        <Row gutter={16}>
                            <Col span={8}>
                                <Form.Item label="Start Time for All Days">
                                    <TimePicker format="HH:mm" onChange={(time) => setAllDaysTiming(time, 'startTime')} />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item label="End Time for All Days">
                                    <TimePicker format="HH:mm" onChange={(time) => setAllDaysTiming(time, 'endTime')} />
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item label="Lunch Break for All Days">
                                    <Switch
                                        checkedChildren="Lunch Break"
                                        unCheckedChildren="No Lunch Break"
                                        onChange={(checked) => {
                                            const newValues = {};
                                            days.forEach(day => {
                                                newValues[`${day}_isLunchBreak`] = checked;
                                            });
                                            form.setFieldsValue(newValues);
                                        }}
                                    />
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={16}>
                            <Col span={12}>
                                <Form.Item label="Lunch Start Time for All Days">
                                    <TimePicker format="HH:mm" onChange={(time) => setAllDaysTiming(time, 'lunchStartTime')} />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item label="Lunch End Time for All Days">
                                    <TimePicker format="HH:mm" onChange={(time) => setAllDaysTiming(time, 'lunchEndTime')} />
                                </Form.Item>
                            </Col>
                        </Row>
                    </Card>
                    <Divider />
                    {days.map(day => (
                        <Card key={day} title={day} style={{ marginBottom: 16 }}>
                            <Form.Item name={`${day}_isOpen`} valuePropName="checked">
                                <Switch checkedChildren="Open" unCheckedChildren="Closed" />
                            </Form.Item>
                            <Form.Item shouldUpdate={(prevValues, currentValues) => prevValues[`${day}_isOpen`] !== currentValues[`${day}_isOpen`]}>
                                {({ getFieldValue }) =>
                                    getFieldValue(`${day}_isOpen`) ? (
                                        <>
                                            <Row gutter={16}>
                                                <Col span={12}>
                                                    <Form.Item name={`${day}_startTime`} label="Start Time">
                                                        <TimePicker format="HH:mm" />
                                                    </Form.Item>
                                                </Col>
                                                <Col span={12}>
                                                    <Form.Item name={`${day}_endTime`} label="End Time">
                                                        <TimePicker format="HH:mm" />
                                                    </Form.Item>
                                                </Col>
                                            </Row>
                                            <Form.Item name={`${day}_isLunchBreak`} valuePropName="checked">
                                                <Switch checkedChildren="Lunch Break" unCheckedChildren="No Lunch Break" />
                                            </Form.Item>
                                            <Form.Item shouldUpdate={(prevValues, currentValues) => prevValues[`${day}_isLunchBreak`] !== currentValues[`${day}_isLunchBreak`]}>
                                                {({ getFieldValue }) =>
                                                    getFieldValue(`${day}_isLunchBreak`) ? (
                                                        <Row gutter={16}>
                                                            <Col span={12}>
                                                                <Form.Item name={`${day}_lunchStartTime`} label="Lunch Start Time">
                                                                    <TimePicker format="HH:mm" />
                                                                </Form.Item>
                                                            </Col>
                                                            <Col span={12}>
                                                                <Form.Item name={`${day}_lunchEndTime`} label="Lunch End Time">
                                                                    <TimePicker format="HH:mm" />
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
                    ))}
                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={submitLoading}>
                            Save Timings
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </>
    );
};

export default Timings;