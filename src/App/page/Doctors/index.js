import {
  Avatar,
  Badge,
  Button,
  Divider,
  Drawer,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Row,
  Select,
  Table,
  Tabs,
  Tag,
  message,
} from "antd";
import axios from "axios";
import React, { useState, useEffect } from "react";
import { useData } from "../../../context/data-context";
import { useForm } from "antd/es/form/Form";
import { SettingOutlined } from "@ant-design/icons";
import TabPane from "antd/es/tabs/TabPane";
import dayjs from "dayjs";

function Doctors() {
  const [formRef] = useForm();

  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const [branchInfo, setBranchInfo] = useState([]);
  const [branchLoading, setBranchLoading] = useState(false);

  const [openDocInfoDrawer, setOpenDocInfoDrawer] = useState(false);
  const [selectedDocDetails, setSelectedDocDetails] = useState(null);

  const [openReferModal, setOpenReferModal] = useState(false);

  const [activeTab, setActiveTab] = useState("1");
  const [contact, setContact] = useState(null);
  const [doctorList, setDoctorList] = useState(null);

  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [invitedDoctorList, setInvitedDoctorList] = useState(null);

  useEffect(() => {
    fetchBranchInfo();
  }, [storedData]);

  const fetchBranchInfo = () => {
    setBranchLoading(true);
    axios
      .get(`apiV1/doctors-in-branch/?branch_id=${storedData?.selectedBranch}`)

      .then((res) => {
        setBranchInfo(res.data);
        console.log(res?.data, "shubham");
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setBranchLoading(false);
      });
  };

  const columns = [
    {
      title: "Name",
      key: "name",
      render: (record) => (
        <div className="d-flex align-items-center">
          <Badge
            size="small"
            color={"green"}
            // color={getRandomColor(data?.equeue_no)}
            // count={record?.equeue_no}
          >
            <Avatar className="mx-1">
              {record?.first_name?.substring(0, 1)}
            </Avatar>
          </Badge>
          <p className="m-0">
            {`${record.first_name} ${record.middle_name} ${record.last_name}`}
          </p>
        </div>
      ),
      width: "450px",
    },
    {
      title: "Access Type",
      key: "access_type",
      dataIndex: "access_type",
      // render: (data) => <span>{data} Years</span>,
      width: "350px",
    },
    {
      title: "Access",
      key: "access",
      dataIndex: "access",
      // render: (data) => <span>{data} Years</span>,
      width: "450px",
    },
    // {
    //   title: "Experience",
    //   key: "total_experience",
    //   dataIndex: "total_experience",
    //   render: (data) => <span>{data} Years</span>,
    //   width: "25px",
    // },
    // {
    //   title: "Speciality",
    //   key: "practice_speciality__speciality",
    //   dataIndex: "practice_speciality__speciality",
    // },
    // {
    //   title: "Qualification",
    //   key: "qualification",
    //   dataIndex: "qualification",
    // },
    // {
    //   title: "Registration Authority",
    //   key: "registration_authority__name",
    //   dataIndex: "registration_authority__name",
    //   width: "250px",
    // },
    // {
    //   title: "Registration No",
    //   key: "registration",
    //   //   dataIndex: "registration_no",
    //   width: "250px",
    //   render: (record) => (
    //     <div className="d-flex  align-items-center">
    //       <p>{record.registration_no}</p>
    //       <p className="th-10"> ( {record.registration_date} ) </p>
    //     </div>
    //   ),
    // },
    {
      title: "Action",
      key: "",
      width: "150px",
      render: (record) => (
        <Button
          className="d-flex  align-items-center"
          onClick={() => {
            // setDoctorInfo(record?.first_time_charge);
            setSelectedDocDetails(record);
            setOpenDocInfoDrawer(true);
          }}
        >
          {/* Click */}
          <SettingOutlined />
        </Button>
      ),
    },
  ];

  const columnsOfInvitation = [
    {
      title: "Contact/Email",
      // key: "name",
      render: (record) => (
        <div className="d-flex align-items-center">
          <Badge
            size="small"
            color={"green"}
            // color={getRandomColor(data?.equeue_no)}
            // count={record?.equeue_no}
          >
            <Avatar className="mx-1">
              {record?.first_name?.substring(0, 1)}
            </Avatar>
          </Badge>
          <p className="m-0">
            {`${record.first_name} ${record.middle_name} ${record.last_name}`}
          </p>
        </div>
      ),
      width: "450px",
    },
    {
      title: "Date",
      key: "date",
      dataIndex: "date",
      render: (data) => <span>{dayjs(data).format("DD-MM-YYYY")}</span>,
      width: "350px",
    },
    {
      title: "Action",
      key: "",
      width: "150px",
      render: (record) => (
        <div className="d-flex align-items-center gap-1">
          <Button
            className="d-flex  align-items-center"
            onClick={() => {
              // setSelectedDocDetails(record);
            }}
          >
            Resend
          </Button>
          <Button
            className="d-flex  align-items-center"
            onClick={() => {
              // setSelectedDocDetails(record);
            }}
          >
            {/* Click */}
            Revoke
          </Button>
        </div>
      ),
    },
  ];
  useEffect(() => {
    if (openStatusModal) invitationStatus();
  }, [openStatusModal]);

  function invitationStatus() {
    axios
      .get(`apiV1/check-user/?branch=${storedData.selectedBranch}`)

      .then((res) => {
        setInvitedDoctorList(res.data);
        console.log(res?.data, "invitationStatus");
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setBranchLoading(false);
      });
  }
  const numberCheck = () => {
    axios
      .get(`apiV1/check-user/?contact=${contact}`)

      .then((res) => {
        setDoctorList(res.data);
        if (res?.data?.length === 0) {
          message.error("No record found");
        }
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setBranchLoading(false);
      });
  };

  const referDocAndStaff = (values, newUser) => {
    let formData = {
      branch: [storedData?.selectedBranch],
    };
    if (newUser) {
      formData = { ...formData, ...values, contact: contact };
    } else {
      formData = { ...formData, ...values, role: activeTab == "1" ? 4 : 6 };
    }
    axios
      .post(`apiV1/send-invitation/`, formData)
      .then((res) => {
        message.success(res?.data?.message ?? "Something went wrong!");
        console.log("ressss", res);
        setOpenReferModal(false);
        setContact(null);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setBranchLoading(false);
      });
  };

  return (
    <>
      <div>
        <Tabs
          tabBarGutter={16}
          className="h-100"
          activeKey={activeTab}
          onChange={setActiveTab}
        >
          <TabPane tab="Doctor" key="1">
            <Row justify={"end"} align={"middle"} className="mx-1 mb-1 ">
              <p
                className="th-16 th-pointer mx-1 my-0 text-primary"
                onClick={() => setOpenStatusModal(true)}
              >
                Invitations Status
              </p>
              <Button onClick={() => setOpenReferModal(true)}>Refer</Button>
            </Row>
            <Table
              // scroll={{ width: "100%" }}
              // scroll={{ x: "max-content" }}
              showHeader
              columns={columns}
              loading={branchLoading}
              dataSource={branchInfo}
              // pagination={{ pageSize: 3 }}
            />
          </TabPane>

          <TabPane tab="Staff" key="2">
            <Row justify={"end"} align={"middle"} className="mx-1 mb-1 ">
              <p className="th-16 th-pointer mx-1 my-0 text-primary">
                Invitations Status
              </p>
              <Button onClick={() => setOpenReferModal(true)}>Refer</Button>
            </Row>
            <Table
              // scroll={{ x: "max-content" }}
              showHeader
              columns={columns}
              loading={branchLoading}
              dataSource={branchInfo}
              // pagination={{ pageSize: 3 }}
            />
          </TabPane>
        </Tabs>
      </div>

      {/* Doctor Info */}
      {openDocInfoDrawer && (
        <Drawer
          open={openDocInfoDrawer}
          onClose={() => {
            setOpenDocInfoDrawer(false);
            setSelectedDocDetails(null);
          }}
          width="500"
          // title="More Info"
          closeIcon={null}
        >
          <div className="d-flex align-items-center">
            <Avatar className="mx-1">
              {selectedDocDetails?.first_name?.substring(0, 1)}
            </Avatar>
            <div className="d-flex flex-column w-100">
              <div className="d-flex align-items-center justify-content-between w-100">
                <div className="d-flex align-items-center">
                  <p className=" th-fw-600 m-0">
                    {`${selectedDocDetails.first_name} ${selectedDocDetails.middle_name} ${selectedDocDetails.last_name}`}
                  </p>
                  <Tag className="ml-1" color="green">
                    Active
                  </Tag>
                </div>
                <Select placeholder="More" className="w-50">
                  <Select.Option value="in_active">
                    Mark as Inactive
                  </Select.Option>
                  <Select.Option value="delete">Delete</Select.Option>
                </Select>
              </div>
              <p className="m-0 th-12 text-secondary">Last Active: {} </p>
              <p className="m-0">Role: {}</p>
            </div>
          </div>
          <Tabs
            tabBarGutter={16}
            className="h-100"
            // activeKey={activeTab}
            // onChange={setActiveTab}
          >
            <TabPane tab="More Details" key="1">
              <div>
                <p>
                  <b>Contact :-</b> {selectedDocDetails?.contact}
                </p>
                <p>
                  <b>Email :-</b> {selectedDocDetails?.email}
                </p>
                <p>
                  <b>Experience :-</b> {selectedDocDetails?.total_experience}
                </p>
                <p>
                  <b>Speciality :-</b>{" "}
                  {selectedDocDetails?.speciality_treatment}
                </p>
                <p>
                  <b>Qualification :-</b> {selectedDocDetails?.qualification}
                </p>
                <p>
                  <b>Registration Authority :- </b>

                  {selectedDocDetails?.registration_authority__name}
                </p>
                <p>
                  <b>Registration No. :-</b>{" "}
                  {selectedDocDetails?.registration_no}
                </p>
              </div>
            </TabPane>
            {/* <TabPane tab="Recent Activities" key="2"></TabPane> */}
          </Tabs>
        </Drawer>
      )}

      {/* Refer  Modal*/}
      <Modal
        title={`Refer ${activeTab == 1 ? "Doctor" : "Staff"}`}
        open={openReferModal}
        footer={null}
        onCancel={() => {
          setOpenReferModal(false);
          setDoctorList(null);
          setContact(null);
        }}
      >
        <div>
          <div className="d-flex justify-content-center align-items-center">
            <Input
              className="w-100 mx-1"
              value={contact}
              maxLength={10}
              onChange={(e) => setContact(e.target.value)}
            />
            <Button type="primary" onClick={numberCheck}>
              Check
            </Button>
          </div>
          <div className="d-flex justify-content-end my-1"></div>
          {doctorList?.length == 0 ? (
            <Form
              name="referForm"
              initialValues={{ remember: true }}
              onFinish={(values) => {
                referDocAndStaff(values, true);
              }}
              autoComplete="off"
              layout="vertical"
            >
              <p className="th-20 py-1 m-0">
                Add {activeTab == 1 ? "Doctor" : "Staff"}
              </p>
              <Divider className="p-0 mt-0 mb-2" />
              <Form.Item
                label={
                  activeTab == 1 ? "Doctor's First Name" : "Staff's First Name"
                }
                name="first_name"
                rules={[{ required: true, message: "Required!" }]}
              >
                <Input placeholder="Enter Name" />
              </Form.Item>
              <Form.Item
                label={
                  activeTab == 1
                    ? "Doctor's Middle Name"
                    : "Staff's Middle Name"
                }
                name="middle_name"
                // rules={[{ required: true, message: "Required!" }]}
              >
                <Input placeholder="Enter Name" />
              </Form.Item>
              <Form.Item
                label={
                  activeTab == 1 ? "Doctor's Last Name" : "Staff's Last Name"
                }
                name="last_name"
                rules={[{ required: true, message: "Required!" }]}
              >
                <Input placeholder="Enter Name" />
              </Form.Item>
              <Form.Item
                label="Email ID"
                name="email"
                rules={[
                  { required: true, message: "Please input your Email!" },
                ]}
              >
                <Input placeholder="Enter your Email ID" />
              </Form.Item>
              {activeTab == 1 && (
                <Form.Item
                  label="Regustration Number"
                  name="registration_no"
                  rules={[
                    {
                      required: true,
                      message: "Please input your Regustration Number!",
                    },
                  ]}
                >
                  <Input placeholder="Enter your Regustration Number" />
                </Form.Item>
              )}
              <Form.Item label="Type of Login" name={"role"} required>
                {activeTab == 1 ? (
                  <Radio.Group defaultValue={true}>
                    <Radio value={1}>Adminstrator ( Admin )</Radio>
                    {/* <Radio value={4}>In-charge/Manager/HOD</Radio> */}
                    <Radio value={4}>Doctor</Radio>
                    {/* <Radio value={4}>Visiting Doctor</Radio> */}
                  </Radio.Group>
                ) : (
                  <Radio.Group defaultValue={true}>
                    <Radio value={6}>Reception</Radio>
                    {/* <Radio value={6}>Biller</Radio> */}
                  </Radio.Group>
                )}
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" className="w-100">
                  Add {activeTab == 1 ? "Doctor" : "Staff"}
                </Button>
              </Form.Item>
            </Form>
          ) : (
            <div className="d-flex th-pointer flex-wrap">
              {doctorList?.map((each) => (
                <div
                  className=" m-1 p-2 border th-br-6"
                  key={each?.id}
                  onClick={() =>
                    referDocAndStaff(
                      { id: each?.id, doctor_user: each?.user },
                      false
                    )
                  }
                >
                  {each?.first_name +
                    " " +
                    each?.middle_name +
                    " " +
                    each?.last_name}
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Invitations Status */}

      <Modal
        title="Inviations"
        open={openStatusModal}
        footer={null}
        onCancel={() => {
          setOpenStatusModal(false);
        }}
      >
        <Tabs
          tabBarGutter={16}
          className="h-100"
          // activeKey={activeTab}
          // onChange={setActiveTab}
        >
          <TabPane tab="Pending" key="1">
            <Table
              // scroll={{ width: "100%" }}
              scroll={{ x: "max-content" }}
              showHeader
              columns={columnsOfInvitation}
              // loading={branchLoading}
              dataSource={invitedDoctorList}
              // pagination={{ pageSize: 3 }}
            />
          </TabPane>
          <TabPane tab="Accepted" key="2"></TabPane>
        </Tabs>
      </Modal>
    </>
  );
}

export default Doctors;
