import { Row, Col, Button, Tabs, Typography, Card } from "antd";
import React from "react";
import OutPatient from "./OutPatient";
import InPatient from "./InPatient";
import Laboratory from "./Laboratory";
import ImagingCenter from "./ImagingCenter";
import Other from "./Other";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeftOutlined
} from "@ant-design/icons";

const onChange = (key) => {
    console.log(key);
};
const items = [
    {
        key: "1",
        label: (
            <span>
                Outpatient
            </span>
        ),
        children: <OutPatient />,
    },
    {
        key: "2",
        label: (
            <span>
                Inpatient
            </span>
        ),
        children: <InPatient />,
    },
    {
        key: "3",
        label: (
            <span>
                Laboratory
            </span>
        ),
        children: <Laboratory />,
    },
    {
        key: "4",
        label: (
            <span>
                Imaging Center
            </span>
        ),
        children: <ImagingCenter />,
    },
    {
        key: "5",
        label: (
            <span>
                Other
            </span>
        ),
        children: <Other />,
    },
];

const ServiceAreas = () => {

    const navigate = useNavigate();
    const { Title } = Typography;

    return (
        <React.Fragment>
            <Row className='m-3'>
                <Col xs={22} sm={22} md={18} >
                    <Title level={3}>
                        Convenience Service Available
                    </Title>
                    <Typography level={5}>(Please tick whichever is applicable) - You can select more than one option</Typography>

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
            <Card className="m-2">
                <Tabs defaultActiveKey="1" items={items} onChange={onChange} />
            </Card>
        </React.Fragment>
    );
}

export default ServiceAreas;