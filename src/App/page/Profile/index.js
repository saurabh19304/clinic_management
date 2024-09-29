import React from "react";
import { Card, Typography, Progress, Row, Col, Button } from "antd";
import { useNavigate } from "react-router-dom";
import {
  UserOutlined,
  ReadOutlined,
  SolutionOutlined,
  TeamOutlined,
  BookOutlined,
  FileDoneOutlined,
  AreaChartOutlined,
  CrownOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import MoneyBag from "../../assest/images/money_bag.svg";

const Profile = () => {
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
        <Col className="d-flex align-items-center">
          <Title level={3} className="mr-4">
            Doctor Profile
          </Title>
          <Progress
            size={"small"}
            type="dashboard"
            percent={75}
            gapDegree={30}
          />
        </Col>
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
      <Card style={{ backgroundColor: "#FAFAFA" }}>
        <Row>
          <Col>
            <Typography className="mx-2 text-justify">
              Accurate information ensures that patients receive correct and
              reliable medical advice, patient safety and trust. Contribute to
              the overall quality of healthcare.{" "}
            </Typography>
          </Col>
        </Row>
        <Row gutter={12} style={{ display: "flex", marginTop: "20px" }}>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/doctor-profile/display-profile");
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
                  <Title level={5}>Display Profile</Title>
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
                navigate("/config/doctor-profile/rmp-authorization");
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
                  <Title level={5}>RMP Authorization</Title>
                </Col>
                <Col>
                  <div
                    style={{
                      background: "#E8E8E8",
                      borderRadius: "50%",
                      padding: "10px",
                    }}
                  >
                    <ReadOutlined className="th-24" />
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/doctor-profile/qualification");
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
                  <Title level={5}>Qualification</Title>
                </Col>
                <Col>
                  <div
                    style={{
                      background: "#E8E8E8",
                      borderRadius: "50%",
                      padding: "10px",
                    }}
                  >
                    <BookOutlined className="th-24" />
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/doctor-profile/experience");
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
                  <Title level={5}>Experience</Title>
                </Col>
                <Col>
                  <div
                    style={{
                      background: "#E8E8E8",
                      borderRadius: "50%",
                      padding: "10px",
                    }}
                  >
                    <FileDoneOutlined className="th-24" />
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/doctor-profile/membership");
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
                  <Title level={5}>Membership</Title>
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
                navigate("/config/doctor-profile/achievement");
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
                  <Title level={5}>Achievement</Title>
                </Col>
                <Col>
                  <div
                    style={{
                      background: "#E8E8E8",
                      borderRadius: "50%",
                      padding: "10px",
                    }}
                  >
                    <AreaChartOutlined className="th-24" />
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/doctor-profile/accomplishment");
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
                  <Title level={5}>Accomplishment</Title>
                </Col>
                <Col>
                  <div
                    style={{
                      background: "#E8E8E8",
                      borderRadius: "50%",
                      padding: "10px",
                    }}
                  >
                    <CrownOutlined className="th-24" />
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/doctor-profile/biography");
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
                  <Title level={5}>Biography</Title>
                </Col>
                <Col>
                  <div
                    style={{
                      background: "#E8E8E8",
                      borderRadius: "50%",
                      padding: "10px",
                    }}
                  >
                    <SolutionOutlined className="th-24" />
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/doctor-profile/profile-documents");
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
                  <Title level={5}>Profile Documents</Title>
                </Col>
                <Col>
                  <div
                    style={{
                      background: "#E8E8E8",
                      borderRadius: "50%",
                      padding: "10px",
                    }}
                  >
                    <FileTextOutlined className="th-24" />
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} sm={24} md={12} lg={8} xl={6} className="mb-2">
            <Card
              hoverable
              onClick={() => {
                navigate("/config/doctor-profile/profession-fees");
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
                  <Title level={5}>Profession Fees</Title>
                </Col>
                <Col>
                  <img src={MoneyBag} height={45} />
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </Card>
    </>
  );
};

export default Profile;
