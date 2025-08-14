import {
  Avatar,
  Badge,
  Button,
  Card,
  Drawer,
  Dropdown,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Radio,
  Row,
  Segmented,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
} from "antd";


import axios from "axios";
import React, { useState, useEffect } from "react";
import { useData } from "../../../context/data-context";
import { useForm } from "antd/es/form/Form";
import {
  CloseCircleOutlined,
  CloseOutlined,
  DeleteOutlined,
  DownOutlined,
  PlusOutlined,
  RightOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import TabPane from "antd/es/tabs/TabPane";
import dayjs from "dayjs";
import { useAuth } from "../../../context/auth-context";
const roles = {
  All: null,
  Doctor: 4,
  Staff: 6,
  Admin: 8,
};
const access = {
  4: "Patient Profile, OPD Register",
  6: "Appointment Confirmations, Daily Schedule",
  7: "Ownership + Patient Profile, OPD Register",
  8: "Ownership",
};
function ManageOffice() {
  const authData = useAuth();
  const currUserData = authData?.currUser;
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const [referForm] = useForm();
  const [officeMembers, setOfficeMembers] = useState([]);
  const [branchLoading, setBranchLoading] = useState(false);
  const [submitLoader, setSubmitLoader] = useState(false);
  const [openDocInfoDrawer, setOpenDocInfoDrawer] = useState(false);
  const [selectedDocDetails, setSelectedDocDetails] = useState(null);

  const [openReferModal, setOpenReferModal] = useState(false);

  const [activeTab, setActiveTab] = useState("All");
  const [contact, setContact] = useState(null);
  const [doctorList, setDoctorList] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [invitedDoctorList, setInvitedDoctorList] = useState(null);
  const [inviteRole, setInviteRole] = useState(null);
  const [revokeLoading, setRevokeLoading] = useState(false);

  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    fetchofficeMembers({
      page: page,
      pageSize: pageSize,
      branch: storedData?.selectedBranch,
      roles: roles[activeTab],
    });
  }, [storedData]);

  const fetchofficeMembers = (params = {}) => {
    setBranchLoading(true);
    axios
      .get(`apiV1/team/`, { params: { ...params } })

      .then((res) => {
        setTotalCount(res?.data?.count);
        setOfficeMembers(res.data?.results);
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
      key: "user",
      render: (details) => {
        const name = [4, 7].includes(details?.roles)
          ? details?.registration?.name
          : details?.user?.name;
        return (
          <div className="d-flex align-items-center">
            <Badge
              dot
              color={details?.is_active ? "green" : "red"} // to be set using websockets for online offline status
              offset={[-8, 26]}
            >
              <Avatar className="mx-1">
                {[
                  name?.split(" ")[0]?.substring(0, 1) ?? "",
                  name?.split(" ")[1]?.substring(0, 1) ?? "",
                ]?.join("")}
              </Avatar>
            </Badge>
            <p className="m-0 pr-2">{name}</p>
            <Tag
              color={
                details?.is_active
                  ? "green-inverse"
                  : "red-inverse"
              }
            >
              {details?.is_active ? "A" : "Ina"}ctive
            </Tag>
          </div>
        );
      },
    },
    {
      title: "Access Type",
      key: "access_type",
      render: (data) => {
        let accessList = data?.roles_name?.split("_");
        let accessString =
          accessList?.length > 2
            ? [accessList[2], accessList[1]]?.join(" + ")
            : accessList?.pop();

        return <span className="th-12">{accessString ?? "N/A"}</span>;
      },
    },
    {
      title: "Access",
      key: "access",
      render: (data) => {
        let accessList = access[data?.roles];
        return <span className="">{accessList ?? "N/A"}</span>;
      },
    },
    {
      title: "Action",
      key: "",
      render: (record) => (
        <Button
          className="d-flex  align-items-center"
          onClick={() => {
            setSelectedDocDetails(record);
            setOpenDocInfoDrawer(true);
          }}
          type="text"
        >
          {/* Click */}
          <SettingOutlined />
        </Button>
      ),
    },
  ];

  const [invitationCount, setInvitationCount] = useState(0);
  const [invitationLoading, setInvitationLoading] = useState(1);
  const [invitaionPage, setInvitationPage] = useState(1);
  const [invitaionPageSize, setInvitaionPageSize] = useState(5);
  const [invitationActiveTab, setInvitationActiveTab] = useState(1);
  useEffect(() => {
    if (openStatusModal) {
      invitationStatus({
        page: invitaionPage,
        page_size: invitaionPageSize,
        is_accepted: invitationActiveTab == 2,
        is_denied: invitationActiveTab == 3,
      });
    } else {
      setInvitationPage(1);
      setInvitaionPageSize(5);
      setInvitationActiveTab(1);
    }
  }, [openStatusModal, invitaionPage, invitaionPageSize]);

  function invitationStatus(params = {}) {
    setInvitationLoading(true);
    axios
      .get(`apiV1/check-user/?branch=${storedData.selectedBranch}`, {
        params: { ...params },
      })

      .then((res) => {
        setInvitedDoctorList(res.data?.results);
        setInvitationCount(res?.data?.count);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setInvitationLoading(false);
      });
  }

  const numberCheck = (contact_no) => {
    setContact(contact_no);
    setSearchLoading(true);
    axios
      .get(`apiV1/check-user/?contact=${contact_no}`)

      .then((res) => {
        if (res?.data?.length === 0) {
          message.info("No contacts found! Add a new contact");
        } else if (
          Object.prototype.toString.call(res?.data[0]) === "[object Array]"
        ) {
          setDoctorList([]);
        } else {
          setDoctorList(res.data);
        }
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setSearchLoading(false);
      });
  };

  const referDocAndStaff = (values, newUser) => {
    setSubmitLoader(true);
    let formData = {};
    if (newUser) {
      formData = { branch: [storedData?.selectedBranch], ...values };
    } else {
      formData = {
        branch: storedData?.selectedBranch,
        ...values,
        role: inviteRole == "Doctor" ? 4 : inviteRole == "Admin" ? 8 : 6,
        is_invitation: true,
      };
    }
    axios
      .post(`apiV1/send-invitation/`, formData)
      .then((res) => {
        message.success(
          `${formData.role == 4
            ? "Doctor"
            : formData.role == 8
              ? "Admin"
              : "Staff"
          } invited successfully!`
        );
        setOpenReferModal(false);
        setDoctorList(null);
        setContact(null);
        setInviteRole(null);
        referForm.resetFields();
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        // setBranchLoading(false);
        setSubmitLoader(false);
      });
  };

  const handleCloseDrawer = () => {
    setOpenDocInfoDrawer(false);
    setSelectedDocDetails(null);
  };

  function resendInvite(id) {
    setRevokeLoading(true);
    axios
      .post(`/apiV1/resend-invite/`, { invitation_id: id })
      .then((res) => {
        message.success("Invitation Resent!");
        invitationStatus({
          page: invitaionPage,
          page_size: invitaionPageSize,
          is_accepted: invitationActiveTab == 2,
          is_denied: invitationActiveTab == 3,
        });
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setRevokeLoading(false);
      });
  }

  function revokeOffer(id) {
    setRevokeLoading(true);
    axios
      .post(`/apiV1/revoke-invite/`, { invitation_id: id })
      .then((res) => {
        message.success("Invitation Revoked!");
        invitationStatus({
          page: invitaionPage,
          page_size: invitaionPageSize,
          is_accepted: invitationActiveTab == 2,
          is_denied: invitationActiveTab == 3,
        });
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setRevokeLoading(false);
      });
  }

  function alterMemberStatus(method, active) {
    const formData = {};
    if (method == "activity") {
      formData.is_active = !active;
    } else {
      formData.is_deleted = true;
    }
    axios
      .put(`/apiV1/team/${selectedDocDetails?.id}/`, formData)
      .then((res) => {
        message.success("Action executed successfully!");
        handleCloseDrawer();
        setPage(1);
        fetchofficeMembers({
          page: 1,
          pageSize: pageSize,
          branch: storedData?.selectedBranch,
          roles: roles[activeTab],
        });
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => { });
  }

  const columnsOfInvitation = [
    {
      title: "User",
      key: "user",
      render: (record) => (
        <div>
          <p className="m-0 th-16 th-fw-500">{record?.contact}</p>
          <p className="m-0 th-14 th-grey ">
            {record?.name} - Invited by{" "}
            <span className="th-primary">{record?.invited_by}</span>
          </p>
          <p className="m-0 th-14 text-capitalize">
            {record?.roles_name?.split("_").pop()?.toLowerCase()}
          </p>
        </div>
      ),
    },
    {
      title: "Invited Date",
      key: "created_date",
      dataIndex: "created_at",
      render: (data) => <span>{dayjs(data).format("Do MMM, YYYY")}</span>,
    },
  ];

  const getRoles = (roleNames) => {
    let accessList = roleNames?.split("_");
    let accessString =
      accessList?.length > 2
        ? [accessList[2], accessList[1]]?.join(" + ")
        : accessList?.pop();
    return accessString;
  };

  return (
    <>
      <div>
        <div className="th-16  th-fw-500">Doctor/Staff List</div>
        <Tabs>
          <TabPane tab="Manage Staff">
            <div className="d-flex justify-content-between align-items-center flex-wrap">
              <Segmented
                value={activeTab}
                onChange={(value) => {
                  setActiveTab(value);
                  setPage(1);
                  fetchofficeMembers({
                    page: 1,
                    pageSize: pageSize,
                    branch: storedData?.selectedBranch,
                    roles: roles[value],
                  });
                }}
                options={["All", "Doctor", "Staff", "Admin"]}
              />
              <Space>
                <Button
                  className="th-pointer mx-1 my-0 text-primary"
                  onClick={() => setOpenStatusModal(true)}
                  size="small"
                  type="text"
                >
                  Invitation Status
                </Button>
                <Button
                  size="small"
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => setOpenReferModal(true)}
                >
                  Invite
                </Button>
              </Space>
            </div>
            <Table
              className="mt-2"
              showHeader
              columns={columns}
              loading={branchLoading}
              dataSource={officeMembers}
              pagination={{
                pageSize: pageSize,
                total: totalCount,
                onChange: (newPage, newPageSize) => {
                  setPage(newPage);
                  setPageSize(newPageSize);
                },
              }}
            />
          </TabPane>
        </Tabs>
      </div>

      {/* Doctor Info */}
      {openDocInfoDrawer && (
        <Drawer
          open={openDocInfoDrawer}
          onClose={handleCloseDrawer}
          width="500"
          closeIcon={null}
        >
          <Row justify={"space-between"} align={"top"}>
            <Space align="start">
              {selectedDocDetails?.user?.avatar ? (
                <Avatar size={50} src={selectedDocDetails?.user?.avatar} />
              ) : (
                <Avatar size={50}>
                  {[
                    selectedDocDetails?.registration?.name
                      ?.split(" ")[0]
                      ?.substring(0, 1) ?? "",
                    selectedDocDetails?.registration?.name
                      ?.split(" ")[1]
                      ?.substring(0, 1) ?? "",
                  ]}
                </Avatar>
              )}
              <div className="">
                <Space>
                  <p className="m-0 th-16">
                    {selectedDocDetails?.registration?.name}
                  </p>
                  <Tag
                    color={
                      selectedDocDetails?.is_active
                        ? "green-inverse"
                        : "red-inverse"
                    }
                  >
                    {selectedDocDetails?.is_active ? "A" : "Ina"}ctive
                  </Tag>
                </Space>
                <p className="th-12">
                  Role : {getRoles(selectedDocDetails?.roles_name) ?? "N/A"}
                </p>
              </div>
            </Space>
            {selectedDocDetails?.user?.id !== currUserData?.id && (
              <Space>
                <Dropdown
                  placement="bottomRight"
                  menu={{
                    items: [
                      {
                        key: "1",
                        label: (
                          <Popconfirm
                            title={`Are you sure to mark ${selectedDocDetails?.user?.name
                              } ${selectedDocDetails?.is_active ? "Inactive" : "Active"
                              }?`}
                            okText={"Yes"}
                            onConfirm={() => {
                              alterMemberStatus(
                                "activity",
                                selectedDocDetails?.is_active
                              );
                            }}
                          >
                            Mark as{" "}
                            {selectedDocDetails?.is_active ? "Inactive" : "Active"}
                          </Popconfirm>
                        ),
                        className: "th-12",
                        icon: <CloseCircleOutlined />,
                      },
                      {
                        key: "2",
                        label: (
                          <Popconfirm
                            title={`Are you sure to remove ${selectedDocDetails?.user?.name} ?`}
                            okText={"Yes"}
                            onConfirm={() => {
                              alterMemberStatus("delete");
                            }}
                          >
                            Remove
                          </Popconfirm>
                        ),
                        className: "th-12",
                        icon: <DeleteOutlined />,
                        danger: true,
                      },
                    ],
                  }}
                  trigger={["click"]}
                >
                  <Tag icon={<DownOutlined />}>More</Tag>
                </Dropdown>
                <CloseOutlined
                  className="th-pointer"
                  onClick={handleCloseDrawer}
                />
              </Space>
            )}
          </Row>
          <Tabs tabBarGutter={16} className="h-100">
            <TabPane tab="More Details" key="1">
              <div>
                <p>
                  <b>Contact :-</b> {selectedDocDetails?.user?.contact}
                </p>
                <p>
                  <b>Email :-</b> {selectedDocDetails?.user?.email}
                </p>
                <p>
                  <b>Experience :-</b>{" "}
                  {selectedDocDetails?.registration?.total_experience ?? "N/A"}
                </p>
                <p>
                  <b>Speciality :-</b>{" "}
                  {selectedDocDetails?.registration?.practice_specialty ??
                    "N/A"}
                </p>
                <p>
                  <b>Qualification :-</b>{" "}
                  {selectedDocDetails?.registration?.qualification ?? "N/A"}
                </p>
                <p>
                  <b>Registration Authority :- </b>

                  {selectedDocDetails?.registration?.registration_authority ??
                    "N/A"}
                </p>
                <p>
                  <b>Registration No. :-</b>{" "}
                  {selectedDocDetails?.registration?.registration_no ?? "N/A"}
                </p>
              </div>
            </TabPane>
            {/* <TabPane tab="Recent Activities" key="2"></TabPane> */}
          </Tabs>
        </Drawer>
      )}

      {/* Refer  Modal*/}
      <Modal
        title={`Invite`}
        open={openReferModal}
        footer={null}
        maskClosable={false}
        onCancel={() => {
          setOpenReferModal(false);
          setDoctorList(null);
          setContact(null);
          setInviteRole(null);
          referForm.resetFields();
        }}
      >
        <div>
          {(!doctorList || doctorList?.length > 0) && (
            <div className="d-flex justify-content-center align-items-center">
              <Input
                placeholder="Search by contact or email"
                className="w-100 mx-1"
                value={contact}
                onKeyDown={(e) => {
                  if (e.key == "Enter") {
                    numberCheck(e.target.value);
                  }
                }}
                onChange={(e) => setContact(e.target.value)}
              />
              <Button
                loading={searchLoading}
                type="primary"
                onClick={() => numberCheck(contact)}
              >
                Check
              </Button>
            </div>
          )}
          <div className="d-flex justify-content-end my-1"></div>
          {doctorList ? (
            doctorList?.length == 0 ? (
              <Form
                form={referForm}
                name="referForm"
                initialValues={{ remember: true }}
                onFinish={(values) => {
                  referDocAndStaff(values, true);
                }}
                autoComplete="off"
                layout="vertical"
                size="small"
              >
                <div className="row">
                  <div className="col-md-12">
                    <Form.Item
                      label={`Role`}
                      name="role_name"

                      rules={[{ required: true, message: "Required!" }]}
                    >
                      <Select
                        onChange={(e) => {
                          setInviteRole(e);
                        }}

                        placeholder="Select role"
                      >
                        <Select.Option value="Doctor">Doctor</Select.Option>
                        <Select.Option value="Staff">Staff</Select.Option>
                        <Select.Option value="Admin">Admin</Select.Option>
                      </Select>
                    </Form.Item>
                  </div>
                  {inviteRole && (
                    <>
                      <div className="col-md-6">
                        <Form.Item
                          initialValue={contact}
                          label={`${inviteRole}'s Contact`}

                          name="contact"
                          rules={[
                            { required: true },
                            {
                              validator(_, value) {
                                if (value && value?.length !== 10) {
                                  return Promise.reject(
                                    "Invalid contact number!"
                                  );
                                }
                                if (!value) {
                                  return Promise.reject(
                                    "Enter contact number!"
                                  );
                                }
                                return Promise.resolve();
                              },
                            },
                          ]}
                        >
                          <Input style={{ padding: "5px 7px" }} maxLength={10} placeholder="Enter Contact" />
                        </Form.Item>
                      </div>
                      <div className="col-md-6">
                        <Form.Item
                          label={`${inviteRole}'s First Name`}
                          name="first_name"
                          rules={[{ required: true, message: "Required!" }]}
                        >
                          <Input style={{ padding: "5px 7px" }} placeholder="Enter Name" />
                        </Form.Item>
                      </div>
                      <div className="col-md-6">
                        <Form.Item
                          label={`${inviteRole}'s Middle Name`}
                          name="middle_name"
                        >
                          <Input style={{ padding: "5px 7px" }} placeholder="Enter Name" />
                        </Form.Item>
                      </div>
                      <div className="col-md-6">
                        <Form.Item
                          label={`${inviteRole}'s Last Name`}
                          name="last_name"
                          rules={[{ required: true, message: "Required!" }]}
                        >
                          <Input style={{ padding: "5px 7px" }} placeholder="Enter Name" />
                        </Form.Item>
                      </div>
                      <div className="col-md-6">
                        <Form.Item
                          label="Email ID"
                          name="email"
                          rules={[
                            {
                              required: inviteRole == "Doctor" ,
                              message: "Please input your Email!",
                            },
                          ]}
                        >
                          <Input style={{ padding: "5px 7px" }} placeholder="Enter your Email ID" />
                        </Form.Item>
                      </div>
                      {inviteRole == "Doctor" && (
                        <div className="col-md-6">
                          <Form.Item
                            label="Registration Number"
                            name="registration_no"
                            rules={[
                              {
                                required: true,
                                message:
                                  "Please input your Registration Number!",
                              },
                            ]}
                          >
                            <Input style={{ padding: "5px 7px" }} placeholder="Enter your Registration Number" />
                          </Form.Item>
                        </div>
                      )}
                      <div className="col-md-6">
                        <Form.Item label="Type of Login" name={"role"} required>
                          {inviteRole == "Doctor" ? (
                            <Radio.Group defaultValue={true}>
                              <Radio value={7}>Adminstrator ( Admin )</Radio>
                              <Radio value={4}>Doctor</Radio>
                            </Radio.Group>
                          ) : (
                            <Radio.Group defaultValue={true}>
                              <Radio value={6}>Reception</Radio>
                            </Radio.Group>
                          )}
                        </Form.Item>
                      </div>
                    </>
                  )}
                </div>
                <div className="d-flex justify-content-end">
                  <Form.Item>
                    <Button
                      size="middle"
                      type="primary"
                      htmlType="submit"
                      className="w-100"
                      loading={submitLoader}
                    >
                      Add {inviteRole}
                    </Button>
                  </Form.Item>
                </div>
              </Form>
            ) : (
              <div className="d-flex th-pointer flex-wrap">
                <Select
                  className="my-2 mb-3 w-100"
                  onChange={(e) => {
                    setInviteRole(e);
                  }}
                  value={inviteRole}
                  placeholder="Select role*"
                >
                  <Select.Option value="Doctor">Doctor</Select.Option>
                  <Select.Option value="Staff">Staff</Select.Option>
                </Select>
                {doctorList?.map((each) => (
                  <div
                    className="d-flex justify-content-between align-items-center  p-2 border th-br-6 w-100"
                    key={each?.id}
                    onClick={() => {
                      if (!inviteRole) {
                        return message.error("Select Role!");
                      }
                      referDocAndStaff(
                        {
                          doctor_user: each?.id,
                          doctor: each?.doctor,
                        },
                        false
                      );
                    }}
                  >
                    <Space>
                      <Avatar>{each?.name?.substring(0, 1)}</Avatar>
                      <div className="">
                        <Typography>{each?.name}</Typography>
                        <Typography className="th-grey th-12">
                          {each?.email} ({each?.contact})
                        </Typography>
                      </div>
                    </Space>
                    <Button
                      shape="circle"
                      // type="primary"
                      size="small"
                      icon={<RightOutlined />}
                    />
                  </div>
                ))}
              </div>
            )
          ) : (
            <Empty description={`Refer ${activeTab}`} />
          )}
        </div>
      </Modal>

      {/* Invitations Status */}

      <Modal
        title="Invitations"
        open={openStatusModal}
        footer={null}
        onCancel={() => {
          setOpenStatusModal(false);
        }}
        width={window.innerWidth > 900 ? 900 : window.innerWidth - 10}
      >
        <Tabs
          onChange={(key) => {
            setInvitationActiveTab(key);
            invitationStatus({
              page: 1,
              page_size: invitaionPageSize,
              is_accepted: key == 2,
              is_denied: key == 3,
            });
          }}
          tabBarGutter={16}
          className="h-100"
        >
          <TabPane tab="Pending" key="1">
            <Table
              showHeader
              columns={[
                ...columnsOfInvitation,
                {
                  title: "Action",
                  key: "",
                  render: (record) =>
                    record?.status ? (
                      <Space>
                        <Tag
                          className="th-pointer"
                          color="purple"
                          onClick={() => resendInvite(record?.id)}
                        >
                          Resend
                        </Tag>
                        <Popconfirm
                          title="Are you sure?"
                          okText="Yes"
                          onConfirm={() => revokeOffer(record?.id)}
                        >
                          <Tag className="th-pointer" color="error">
                            Revoke
                          </Tag>
                        </Popconfirm>
                      </Space>
                    ) : (
                      <Tag color="error">REVOKED</Tag>
                    ),
                },
              ]}
              loading={invitationLoading}
              dataSource={invitedDoctorList}
              pagination={{
                showSizeChanger: false,
                defaultPageSize: 5,
                total: invitationCount,
                onChange: (current) => {
                  // setPage({ page: current });
                  setInvitationPage(current);
                  // fetchStatementData({
                  //   page: current,
                  // });
                },
              }}
              scroll={{ x: "max-scroll", y: 300 }}
            />
          </TabPane>
          <TabPane tab="Accepted" key="2">
            <Table
              showHeader
              loading={invitationLoading}
              columns={columnsOfInvitation}
              dataSource={invitedDoctorList}
              pagination={{
                showSizeChanger: false,
                defaultPageSize: 5,
                total: invitationCount,
                onChange: (current) => {
                  setInvitationPage(current);
                },
              }}
            />
          </TabPane>
          <TabPane tab="Rejected" key="3">
            <Table
              showHeader
              loading={invitationLoading}
              columns={columnsOfInvitation}
              dataSource={invitedDoctorList}
              pagination={{
                showSizeChanger: false,
                defaultPageSize: 5,
                total: invitationCount,
                onChange: (current) => {
                  setInvitationPage(current);
                },
              }}
            />
          </TabPane>
        </Tabs>
      </Modal>
    </>
  );
}

export default ManageOffice;
