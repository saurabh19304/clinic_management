// import React, { useState, useEffect } from 'react';
// import { Form, TimePicker, Switch, Button, Card, Row, Col, message, Typography, Divider } from 'antd';
// import { useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import dayjs from 'dayjs';

// const { Title } = Typography;

// const Timings = () => {
//     const [form] = Form.useForm();
//     const navigate = useNavigate();
//     const [loading, setLoading] = useState(false);
//     const [submitLoading, setSubmitLoading] = useState(false);
//     const [timingsData, setTimingsData] = useState([]);
//     const [allDaysLunchBreak, setAllDaysLunchBreak] = useState(false);
//     const [allDaysOpen, setAllDaysOpen] = useState(false);

//     const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
//     const dayColors = {
//         Monday: '#E6F7FF',    // Light Blue
//         Tuesday: '#F6FFED',   // Light Green
//         Wednesday: '#FFF7E6', // Light Orange
//         Thursday: '#FFF1F0',  // Light Red
//         Friday: '#F9F0FF',    // Light Purple
//         Saturday: '#FFFBE6',  // Light Yellow
//         Sunday: '#F0F5FF',    // Light Indigo
//     };

//     useEffect(() => {
//         getTimingsData();
//     }, []);

//     useEffect(() => {
//         const newValues = {};
//         days.forEach(day => {
//             newValues[`${day}_isOpen`] = allDaysOpen;
//         });
//         form.setFieldsValue(newValues);
//     }, [allDaysOpen, form]);

//     const getTimingsData = () => {
//         setLoading(true);
//         const branch = JSON.parse(localStorage.getItem("selectedBranchDetails")) || {};
//         axios.get(`/apiV1/timings/?branch=${branch.id}`)
//             .then((res) => {
//                 if (res.status === 200 && res?.data?.length > 0) {
//                     setTimingsData(res.data);
//                     prefillFormData(res.data[0].timing_json);
//                 }
//             })
//             .catch((error) => console.log(error))
//             .finally(() => {
//                 setLoading(false);
//             });
//     };

//     const prefillFormData = (data) => {

//         const formValues = {};
//         days.forEach(day => {
//             const dayData = data.find(item => item.day === day);
//             if (dayData) {
//                 formValues[`${day}_isOpen`] = dayData.is_open;
//                 formValues[`${day}_startTime`] = dayData.start_time ? dayjs(dayData.start_time, 'HH:mm:ss') : null;
//                 formValues[`${day}_endTime`] = dayData.end_time ? dayjs(dayData.end_time, 'HH:mm:ss') : null;
//                 formValues[`${day}_isLunchBreak`] = dayData.is_lunch_break;
//                 formValues[`${day}_lunchStartTime`] = dayData.lunch_start_time ? dayjs(dayData.lunch_start_time, 'HH:mm:ss') : null;
//                 formValues[`${day}_lunchEndTime`] = dayData.lunch_end_time ? dayjs(dayData.lunch_end_time, 'HH:mm:ss') : null;
//             }
//         });
//         form.setFieldsValue(formValues);
//     };

//     const onFinish = async (values) => {
//         setSubmitLoading(true);
//         const branch = JSON.parse(localStorage.getItem("selectedBranchDetails")) || {};

//         const timingJson = days.map(day => ({
//             day,
//             is_open: values[`${day}_isOpen`],
//             start_time: values[`${day}_startTime`] ? dayjs(values[`${day}_startTime`]).format('HH:mm:ss') : null,
//             end_time: values[`${day}_endTime`] ? dayjs(values[`${day}_endTime`]).format('HH:mm:ss') : null,
//             is_lunch_break: values[`${day}_isLunchBreak`],
//             lunch_start_time: values[`${day}_lunchStartTime`] ? dayjs(values[`${day}_lunchStartTime`]).format('HH:mm:ss') : null,
//             lunch_end_time: values[`${day}_lunchEndTime`] ? dayjs(values[`${day}_lunchEndTime`]).format('HH:mm:ss') : null,
//         }));

//         try {
//             if (timingsData.length > 0) {
//                 await axios.put(`/apiV1/timings/${timingsData[0].id}/`, {
//                     branch: branch.id,
//                     timing_json: timingJson,
//                 });
//             } else {
//                 await axios.post('/apiV1/timings/', {
//                     branch: branch.id,
//                     timing_json: timingJson,
//                 });
//             }
//             message.success('Timings saved successfully');
//             getTimingsData();
//         } catch (error) {
//             console.error('Error saving timings:', error);
//             message.error('Failed to save timings');
//         } finally {
//             setSubmitLoading(false);
//         }
//     };

//     const setAllDaysTiming = (time, type) => {
//         const newValues = {};
//         days.forEach(day => {
//             newValues[`${day}_${type}`] = time;
//             if (type === 'startTime' || type === 'endTime') {
//                 newValues[`${day}_isOpen`] = true;
//             }
//         });
//         form.setFieldsValue(newValues);
//     };

//     const SetTimeForAllDays = ({ form, setAllDaysTiming, allDaysLunchBreak, setAllDaysLunchBreak, allDaysOpen, setAllDaysOpen }) => {
//         const handleAllDaysOpenChange = (checked) => {
//             setAllDaysOpen(checked);
//             const newValues = {};
//             days.forEach(day => {
//                 newValues[`${day}_isOpen`] = checked;
//             });
//             form.setFieldsValue(newValues);
//         };

//         const handleAllDaysLunchBreakChange = (checked) => {
//             setAllDaysLunchBreak(checked);
//             const newValues = {};
//             days.forEach(day => {
//                 // Preserve existing start and end times
//                 newValues[`${day}_startTime`] = form.getFieldValue(`${day}_startTime`);
//                 newValues[`${day}_endTime`] = form.getFieldValue(`${day}_endTime`);

//                 // Update lunch break related fields
//                 newValues[`${day}_isLunchBreak`] = checked;
//                 if (checked) {
//                     newValues[`${day}_lunchStartTime`] = form.getFieldValue(`${day}_lunchStartTime`) || null;
//                     newValues[`${day}_lunchEndTime`] = form.getFieldValue(`${day}_lunchEndTime`) || null;
//                 } else {
//                     newValues[`${day}_lunchStartTime`] = null;
//                     newValues[`${day}_lunchEndTime`] = null;
//                 }
//             });
//             form.setFieldsValue(newValues);
//         };

//         return (
//             <Col span={24}>
//                 <Card title="Set Time for All Days" size="small" headStyle={{
//                     backgroundColor: '#F0F5FF',
//                 }}>
//                     <Row>
//                         <Col xs={24} sm={24} md={12}>
//                             <Form.Item valuePropName="checked">
//                                 <Switch
//                                     checkedChildren="Open"
//                                     unCheckedChildren="Closed"
//                                     checked={allDaysOpen}
//                                     onChange={handleAllDaysOpenChange}
//                                 />
//                             </Form.Item>
//                             {allDaysOpen && (
//                                 <Row gutter={8}>
//                                     <Col span={10}>
//                                         <Form.Item label="Start">
//                                             <TimePicker
//                                                 format="h:mm a"
//                                                 onChange={(time) => setAllDaysTiming(time, 'startTime')}
//                                                 style={{ width: '100%' }}
//                                             />
//                                         </Form.Item>
//                                     </Col>
//                                     <Col span={10}>
//                                         <Form.Item label="End">
//                                             <TimePicker
//                                                 format="h:mm a"
//                                                 onChange={(time) => setAllDaysTiming(time, 'endTime')}
//                                                 style={{ width: '100%' }}
//                                             />
//                                         </Form.Item>
//                                     </Col>
//                                 </Row>
//                             )}
//                         </Col>

//                         <Col xs={24} sm={24} md={12}>
//                             <Form.Item valuePropName="checked">
//                                 <Switch
//                                     checkedChildren="Lunch"
//                                     unCheckedChildren="No Lunch"
//                                     checked={allDaysLunchBreak}
//                                     onChange={handleAllDaysLunchBreakChange}
//                                 />
//                             </Form.Item>
//                             {allDaysLunchBreak && (
//                                 <Row gutter={8}>
//                                     <Col span={10}>
//                                         <Form.Item label="Lunch Start">
//                                             <TimePicker
//                                                 format="h:mm a"
//                                                 onChange={(time) => setAllDaysTiming(time, 'lunchStartTime')}
//                                                 style={{ width: '100%' }}
//                                             />
//                                         </Form.Item>
//                                     </Col>
//                                     <Col span={10}>
//                                         <Form.Item label="Lunch End">
//                                             <TimePicker
//                                                 format="h:mm a"
//                                                 onChange={(time) => setAllDaysTiming(time, 'lunchEndTime')}
//                                                 style={{ width: '100%' }}
//                                             />
//                                         </Form.Item>
//                                     </Col>
//                                 </Row>
//                             )}
//                         </Col>
//                     </Row>
//                 </Card>
//             </Col>
//         );
//     };

//     return (
//         <>
//             <Row style={{
//                 display: "flex",
//                 justifyContent: "space-between",
//                 padding: "10px",
//             }}>
//                 <Col>
//                     <Title level={3} className="ml-2 my-2">
//                         Establishment Timings
//                     </Title>
//                 </Col>
//                 <Col>
//                     <Button
//                         className="mx-4 my-2"
//                         type="primary"
//                         onClick={() => navigate(-1)}
//                     >
//                         Back
//                     </Button>
//                 </Col>
//             </Row>
//             <Card style={{ backgroundColor: "#FAFAFA", margin: '20px' }} loading={loading}>
//                 <Form form={form} onFinish={onFinish} layout="vertical">
//                     <Row justify="center" style={{ marginBottom: '20px' }}>
//                         <SetTimeForAllDays
//                             form={form}
//                             setAllDaysTiming={setAllDaysTiming}
//                             allDaysLunchBreak={allDaysLunchBreak}
//                             setAllDaysLunchBreak={setAllDaysLunchBreak}
//                             allDaysOpen={allDaysOpen}
//                             setAllDaysOpen={setAllDaysOpen}
//                         />
//                     </Row>
//                     <Divider />
//                     <Row gutter={[16, 16]}>
//                         {days.map(day => (
//                             <Col key={day} xs={24} sm={12} md={8} lg={6}>
//                                 <Card title={day} size="small" headStyle={{
//                                     backgroundColor: dayColors[day],
//                                     // color: ['Saturday', 'Tuesday'].includes(day) ? 'rgba(0, 0, 0, 0.85)' : 'white'
//                                 }}>
//                                     <Form.Item name={`${day}_isOpen`} valuePropName="checked">
//                                         <Switch checkedChildren="Open" unCheckedChildren="Closed" />
//                                     </Form.Item>
//                                     <Form.Item shouldUpdate={(prevValues, currentValues) => prevValues[`${day}_isOpen`] !== currentValues[`${day}_isOpen`]}>
//                                         {({ getFieldValue }) =>
//                                             getFieldValue(`${day}_isOpen`) && (
//                                                 <>
//                                                     <Row gutter={8}>
//                                                         <Col span={12}>
//                                                             <Form.Item name={`${day}_startTime`} label="Start">
//                                                                 <TimePicker format="h:mm a" style={{ width: '100%' }} />
//                                                             </Form.Item>
//                                                         </Col>
//                                                         <Col span={12}>
//                                                             <Form.Item name={`${day}_endTime`} label="End">
//                                                                 <TimePicker format="h:mm a" style={{ width: '100%' }} />
//                                                             </Form.Item>
//                                                         </Col>
//                                                     </Row>
//                                                     <Form.Item name={`${day}_isLunchBreak`} valuePropName="checked">
//                                                         <Switch checkedChildren="Lunch" unCheckedChildren="No Lunch" />
//                                                     </Form.Item>
//                                                     <Form.Item shouldUpdate={(prevValues, currentValues) => prevValues[`${day}_isLunchBreak`] !== currentValues[`${day}_isLunchBreak`]}>
//                                                         {({ getFieldValue }) =>
//                                                             getFieldValue(`${day}_isLunchBreak`) ? (
//                                                                 <Row gutter={8}>
//                                                                     <Col span={12}>
//                                                                         <Form.Item name={`${day}_lunchStartTime`} label="Lunch Start">
//                                                                             <TimePicker format="h:mm a" style={{ width: '100%' }} />
//                                                                         </Form.Item>
//                                                                     </Col>
//                                                                     <Col span={12}>
//                                                                         <Form.Item name={`${day}_lunchEndTime`} label="Lunch End">
//                                                                             <TimePicker format="h:mm a" style={{ width: '100%' }} />
//                                                                         </Form.Item>
//                                                                     </Col>
//                                                                 </Row>
//                                                             ) : null
//                                                         }
//                                                     </Form.Item>
//                                                 </>
//                                             )
//                                         }
//                                     </Form.Item>
//                                 </Card>
//                             </Col>
//                         ))}
//                     </Row>
//                     <Row justify="end" style={{ marginTop: '20px' }}>
//                         <Col>
//                             <Form.Item>
//                                 <Button type="primary" htmlType="submit" loading={submitLoading}>
//                                     Save Timings
//                                 </Button>
//                             </Form.Item>
//                         </Col>
//                     </Row>
//                 </Form>
//             </Card>
//         </>
//     );
// };

// export default Timings;

import React, { useState, useEffect } from 'react';
import { Form, TimePicker, Switch, Button, Card, Row, Col, message, Typography, Divider } from 'antd';
import { useNavigate } from 'react-router-dom';
import { InfoCircleOutlined, PlayCircleOutlined, MessageOutlined, LeftOutlined } from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

const Timings = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [timingsData, setTimingsData] = useState([]);
    const [allDaysLunchBreak, setAllDaysLunchBreak] = useState(false);
    const [allDaysOpen, setAllDaysOpen] = useState(false);
    const [allDaysStartTime, setAllDaysStartTime] = useState(null);
    const [allDaysEndTime, setAllDaysEndTime] = useState(null);
    const [allDaysLunchStartTime, setAllDaysLunchStartTime] = useState(null);
    const [allDaysLunchEndTime, setAllDaysLunchEndTime] = useState(null);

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

    useEffect(() => {
        const newValues = {};
        days.forEach(day => {
            newValues[`${day}_isOpen`] = allDaysOpen;
        });
        form.setFieldsValue(newValues);
    }, [allDaysOpen, form]);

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
            navigate('/config/basic-details')
        } catch (error) {
            console.error('Error saving timings:', error);
            message.error('Failed to save timings');
        } finally {
            setSubmitLoading(false);
        }
    };

    // const setAllDaysTiming = (time, type) => {
    //     const newValues = {};
    //     days.forEach(day => {
    //         newValues[`${day}_${type}`] = time;
    //         if (type === 'startTime' || type === 'endTime') {
    //             newValues[`${day}_isOpen`] = true;
    //         }
    //     });
    //     form.setFieldsValue(newValues);

    //     switch (type) {
    //         case 'startTime':
    //             setAllDaysStartTime(time);
    //             break;
    //         case 'endTime':
    //             setAllDaysEndTime(time);
    //             break;
    //         case 'lunchStartTime':
    //             setAllDaysLunchStartTime(time);
    //             break;
    //         case 'lunchEndTime':
    //             setAllDaysLunchEndTime(time);
    //             break;
    //     }
    // };

    const setAllDaysTiming = (time, type) => {
        const newValues = {};
        days.forEach(day => {
            newValues[`${day}_${type}`] = time;
        });
        form.setFieldsValue(newValues);

        // Update the corresponding "all days" state
        switch (type) {
            case 'startTime':
                setAllDaysStartTime(time);
                break;
            case 'endTime':
                setAllDaysEndTime(time);
                break;
            case 'lunchStartTime':
                setAllDaysLunchStartTime(time);
                break;
            case 'lunchEndTime':
                setAllDaysLunchEndTime(time);
                break;
        }
    };

    const SetTimeForAllDays = ({ form, setAllDaysTiming, allDaysLunchBreak, setAllDaysLunchBreak, allDaysOpen, setAllDaysOpen }) => {
        const handleAllDaysOpenChange = (checked) => {
            setAllDaysOpen(checked);
            const newValues = {};
            days.forEach(day => {
                newValues[`${day}_isOpen`] = checked;
            });
            form.setFieldsValue(newValues);
        };

        const handleAllDaysLunchBreakChange = (checked) => {
            setAllDaysLunchBreak(checked);
            const newValues = {};
            days.forEach(day => {
                newValues[`${day}_isLunchBreak`] = checked;
                // Preserve existing start and end times
                newValues[`${day}_startTime`] = form.getFieldValue(`${day}_startTime`);
                newValues[`${day}_endTime`] = form.getFieldValue(`${day}_endTime`);
                if (checked) {
                    newValues[`${day}_lunchStartTime`] = allDaysLunchStartTime || form.getFieldValue(`${day}_lunchStartTime`) || null;
                    newValues[`${day}_lunchEndTime`] = allDaysLunchEndTime || form.getFieldValue(`${day}_lunchEndTime`) || null;
                } else {
                    newValues[`${day}_lunchStartTime`] = null;
                    newValues[`${day}_lunchEndTime`] = null;
                }
            });
            form.setFieldsValue(newValues);
        };

        return (
            <Col span={24}>
                <Card title="Set Time for All Days" size="small" headStyle={{
                    backgroundColor: '#F0F5FF',
                }}>
                    <Row>
                        <Col xs={24} sm={24} md={12}>
                            <Form.Item valuePropName="checked">
                                <Switch
                                    checkedChildren="Open"
                                    unCheckedChildren="Closed"
                                    checked={allDaysOpen}
                                    onChange={handleAllDaysOpenChange}
                                />
                            </Form.Item>
                            <Row gutter={8}>
                                <Col span={10}>
                                    <Form.Item label="Start">
                                        <TimePicker
                                            format="h:mm a"
                                            value={allDaysStartTime}
                                            onChange={(time) => setAllDaysTiming(time, 'startTime')}
                                            style={{ width: '100%' }}
                                        />
                                    </Form.Item>
                                </Col>
                                <Col span={10}>
                                    <Form.Item label="End">
                                        <TimePicker
                                            format="h:mm a"
                                            value={allDaysEndTime}
                                            onChange={(time) => setAllDaysTiming(time, 'endTime')}
                                            style={{ width: '100%' }}
                                        />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </Col>

                        <Col xs={24} sm={24} md={12}>
                            <Form.Item valuePropName="checked">
                                <Switch
                                    checkedChildren="Lunch"
                                    unCheckedChildren="No Lunch"
                                    checked={allDaysLunchBreak}
                                    onChange={handleAllDaysLunchBreakChange}
                                />
                            </Form.Item>
                            <Row gutter={8}>
                                <Col span={10}>
                                    <Form.Item label="Lunch Start">
                                        <TimePicker
                                            format="h:mm a"
                                            value={allDaysLunchStartTime}
                                            onChange={(time) => setAllDaysTiming(time, 'lunchStartTime')}
                                            style={{ width: '100%' }}
                                            disabled={!allDaysLunchBreak}
                                        />
                                    </Form.Item>
                                </Col>
                                <Col span={10}>
                                    <Form.Item label="Lunch End">
                                        <TimePicker
                                            format="h:mm a"
                                            value={allDaysLunchEndTime}
                                            onChange={(time) => setAllDaysTiming(time, 'lunchEndTime')}
                                            style={{ width: '100%' }}
                                            disabled={!allDaysLunchBreak}
                                        />
                                    </Form.Item>
                                </Col>
                            </Row>
                        </Col>
                    </Row>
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
                        icon={<LeftOutlined />}
                        onClick={() => navigate('/config/basic-details')}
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
                            allDaysOpen={allDaysOpen}
                            setAllDaysOpen={setAllDaysOpen}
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
                                            getFieldValue(`${day}_isOpen`) && (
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
                                            )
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
            <Card
                title={<span style={{ fontWeight: 600 }}>Need Help?</span>}
                style={{
                    margin: '20px',
                    marginTop: 0,
                    background: 'linear-gradient(135deg, #f6ffed 0%, #f9f9f9 100%)',
                    borderRadius: '12px',
                    border: '1px dashed #b7eb8f'
                }}
            >
                <Row align="middle" gutter={16}>
                    <Col flex="none">
                        <div style={{
                            background: '#52c41a',
                            borderRadius: '50%',
                            width: '40px',
                            height: '40px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '16px'
                        }}>
                            <InfoCircleOutlined />
                        </div>
                    </Col>
                    <Col flex="auto">
                        <Text style={{ color: '#595959', fontSize: '14px' }}>
                            If you are unsure how to configure establishment timings, use the help options below for quick assistance.
                        </Text>
                    </Col>
                    <Col flex="none">
                        <div className="d-flex align-items-center" style={{ gap: '12px' }}>
                            <Button
                                type="link"
                                icon={<PlayCircleOutlined />}
                                style={{ color: '#1677ff', padding: 0 }}
                                onClick={() =>
                                    message.info('Tutorial: Set opening/closing times, then add optional lunch breaks per day.')
                                }
                            >
                                Quick Tutorial
                            </Button>
                            <Button
                                type="link"
                                icon={<MessageOutlined />}
                                style={{ color: '#1677ff', padding: 0 }}
                                onClick={() =>
                                    message.info('Contact support at support@welldonehealth.in for assistance.')
                                }
                            >
                                Contact Support
                            </Button>
                        </div>
                    </Col>
                </Row>
            </Card>
        </>
    );
};

export default Timings;
