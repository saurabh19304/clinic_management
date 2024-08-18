import React from "react";
import { Card, Typography, Row, Col, Button } from "antd";
import { useNavigate } from "react-router-dom";
import {
  UserOutlined,
  ReadOutlined,
  FormOutlined,
  TeamOutlined,
  LaptopOutlined,
  PartitionOutlined,
} from "@ant-design/icons";

const OfficeDetails = () => {
  const { Title } = Typography;
  const navigate = useNavigate();

  return (
    <>
      <Row
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "15px",
        }}
      >
        <Row >
          <Col >
            <Title level={3} className="mr-4">
              Establishment details And verification{" "}
            </Title>
          </Col>
        </Row>
        <Col >
          <Button
            type={"primary"}
            onClick={() => {
              navigate("/dashboard");
            }}
          >
            Go To Dashboard{" "}
          </Button>
        </Col>
      </Row>
      <Col>
        <Typography className="text-justify ml-3 mr-3 mb-4">
          Essential for ensuring the legitimacy and quality of healthcare
          services. Accurate information enables patients to make informed
          decisions and promotes transparency within the healthcare system.{" "}
        </Typography>
      </Col>
      <Card style={{ backgroundColor: "#FAFAFA", margin: '10px' }}>
        <Row gutter={12} style={{ display: "flex", marginTop: "20px" }}>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/office-details/clinical-registration");
              }}
            >
              <Row
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Col>
                  <Title level={5}>Clinical Registration</Title>
                </Col>
                <Col span={4} style={{ textAlign: "center" }}>
                  <div
                    style={{
                      background: "#E8E8E8",
                      borderRadius: "50%",
                      padding: "10px",
                    }}
                  >
                    <FormOutlined className="th-24" />
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/office-details/system-type");
              }}
            >
              <Row
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Col>
                  <Title level={5}>System Type</Title>
                </Col>
                <Col>
                  <div
                    style={{
                      background: "#E8E8E8",
                      borderRadius: "50%",
                      padding: "10px",
                    }}
                  >
                    <LaptopOutlined className="th-24" />
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/office-details/owner");
              }}
            >
              <Row
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Col>
                  <Title level={5}>Owner</Title>
                </Col>
                <Col>
                  <div
                    style={{
                      background: "#E8E8E8",
                      borderRadius: "50%",
                      padding: "10px",
                    }}
                  >
                    <UserOutlined className="th-24" />
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/office-details/person-incharge");
              }}
            >
              <Row
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Col>
                  <Title level={5}>Person In-Charge</Title>
                </Col>
                <Col>
                  <div
                    style={{
                      background: "#E8E8E8",
                      borderRadius: "50%",
                      padding: "10px",
                    }}
                  >
                    <TeamOutlined className="th-24" />
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/office-details/service-areas");
              }}
            >
              <Row
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Col>
                  <Title level={5}>Service Areas</Title>
                </Col>
                <Col>
                  <div
                    style={{
                      background: "#E8E8E8",
                      borderRadius: "50%",
                      padding: "10px",
                    }}
                  >
                    <PartitionOutlined className="th-24" />
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </Card>
    </>
  );
};

export default OfficeDetails;
