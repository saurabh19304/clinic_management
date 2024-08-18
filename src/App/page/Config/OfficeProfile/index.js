import React from "react";
import { Card, Typography, Row, Col, Button } from "antd";
import { useNavigate } from "react-router-dom";
import {
  LaptopOutlined,
  PartitionOutlined,
  BankOutlined,
} from "@ant-design/icons";

const OfficeProfile = () => {
  const { Title } = Typography;
  const navigate = useNavigate();

  return (
    <>
      <Row
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "10px",
        }}
      >
        <Row className="mb-2">
          <Col span={24}>
            <Title level={3} className="mr-4">
              Office Profile
            </Title>
          </Col>
          <Col span={24}>
            <Typography className="text-justify">
              {" "}
              It ensures patients are well-informed about the clinic/hospital,
              fostering a positive and informed patient experience.{" "}
            </Typography>
          </Col>
        </Row>
        <Col>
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
      <Card style={{ backgroundColor: "#FAFAFA", margin: '10px' }}>
        <Row gutter={12} style={{ display: "flex", marginTop: "20px" }}>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/office-profile/branding");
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
                  <Title level={5}>Branding</Title>
                </Col>
                <Col span={4} style={{ textAlign: "center" }}>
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
                navigate("/config/office-profile/clinical-display");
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
                  <Title level={5}>Clinic Display</Title>
                </Col>
                <Col>
                  <div
                    style={{
                      background: "#E8E8E8",
                      borderRadius: "50%",
                      padding: "10px",
                    }}
                  >
                    <BankOutlined className="th-24" />
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/office-profile/social-media");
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
                  <Title level={5}>Social Media</Title>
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

export default OfficeProfile;
