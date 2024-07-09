import { Row, Col, Button, Tabs, Typography, Card, message } from "antd";
import React, { useEffect, useState } from "react";
import OutPatient from "./OutPatient";
import InPatient from "./InPatient";
import Laboratory from "./Laboratory";
import ImagingCenter from "./ImagingCenter";
import Other from "./Other";
import { useNavigate } from "react-router-dom";
import { ArrowLeftOutlined } from "@ant-design/icons";
import axios from 'axios';

const ServiceAreas = () => {
    const navigate = useNavigate();
    const [isPrefill, setIsPrefill] = useState(false);
    const [id, setId] = useState();
    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const { Title } = Typography;

    const [sharedData, setSharedData] = useState({});

    useEffect(() => {
        getServiceAreaData();
    }, []);

    const getServiceAreaData = () => {
        setLoading(true);
        axios
            .get(`/apiV1/type-of-establishment/`)
            .then((res) => {
                if (res.status === 200 && res?.data?.length > 0) {
                    setIsPrefill(true);
                    setId(res?.data[0]?.id);
                    setSharedData(res?.data[0]);
                }
            })
            .catch((error) => message.error('Something went wrong'))
            .finally(() => {
                setLoading(false);
            });
    };


    const handleSubmit = () => {
        setSubmitLoading(true);
        if (isPrefill) {
            axios
                .put(`/apiV1/type-of-establishment/${id}/`, sharedData)
                .then((res) => {
                    getServiceAreaData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false);
                });
        } else {
            axios
                .post(`/apiV1/type-of-establishment/`, sharedData)
                .then((res) => {
                    getServiceAreaData();
                })
                .catch((error) => console.log(error))
                .finally(() => {
                    setSubmitLoading(false);
                });
        }
    };

    const items = [
        {
            key: "1",
            label: <span>Outpatient</span>,
            children: <OutPatient sharedData={sharedData} setSharedData={setSharedData} />,
        },
        {
            key: "2",
            label: <span>Inpatient</span>,
            children: <InPatient sharedData={sharedData} setSharedData={setSharedData} />,
        },
        {
            key: "3",
            label: <span>Laboratory</span>,
            children: <Laboratory sharedData={sharedData} setSharedData={setSharedData} />,
        },
        {
            key: "4",
            label: <span>Imaging Center</span>,
            children: <ImagingCenter sharedData={sharedData} setSharedData={setSharedData} />,
        },
        {
            key: "5",
            label: <span>Other</span>,
            children: <Other sharedData={sharedData} setSharedData={setSharedData} />,
        },
    ];

    return (
        <React.Fragment>
            <Row className='m-3'>
                <Col xs={22} sm={22} md={18}>
                    <Title level={3}>Convenience Service Available</Title>
                    <Typography level={5}>(Please tick whichever is applicable) - You can select more than one option</Typography>
                </Col>
                <Col xs={2} sm={2} md={6} className='d-flex justify-content-end'>
                    <Button
                        className='ml-4 my-2'
                        type={'primary'}
                        onClick={() => {
                            navigate('/config/office-details');
                        }}
                    >
                        <ArrowLeftOutlined />
                    </Button>
                </Col>
            </Row>
            <Card className="m-2" loading={loading}>
                <Tabs defaultActiveKey="1" items={items} />
            </Card>
            <div className='d-flex justify-content-end mt-4'>
                <Button type="primary" onClick={handleSubmit} loading={submitLoading}>Submit</Button>
            </div>
        </React.Fragment>
    );
}

export default ServiceAreas;
