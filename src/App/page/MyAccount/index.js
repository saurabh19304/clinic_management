import { LoadingOutlined, UndoOutlined, UserOutlined } from "@ant-design/icons";
import {
  Avatar,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Spin,
  Tabs,
  message,
} from "antd";
import { useForm } from "antd/es/form/Form";
import TabPane from "antd/es/tabs/TabPane";
import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../../../context/auth-context";
import axios from "axios";
import ChangePasswordModal from "../../component/Dashboard/ResetPassword";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import BackButton from "../../component/BackButton/BackButton";

function MyAccount() {
  const [form] = useForm();
  const [emailForm] = Form.useForm();
  const [phoneForm] = Form.useForm();
  const navigate = useNavigate();
  const authData = useAuth();
  const avatarRef = useRef();
  const [userDetails, setUserDetails] = useState();
  const [avatarData, setAvatarData] = useState();
  const [loading, setLoading] = useState(false);
  const { changePassword, changePasswordHandler, refetchCurrentUser } =
    authData;
  const [submitLoading, setSubmitLoading] = useState(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [emailSubmitLoading, setEmailSubmitLoading] = useState(false);
  const [phoneSubmitLoading, setPhoneSubmitLoading] = useState(false);
  useEffect(() => {
    fetchUserDetails();
  }, []);

  function fetchUserDetails() {
    let id = authData?.currUser?.id;
    setLoading(true);
    axios
      .get(`/apiV1/user/${id}/`)
      .then((res) => {
        setUserDetails(res.data);
        form.setFieldsValue({
          age: res?.data?.age,
          gender: res?.data?.gender,
          first_name: res?.data?.name?.split(" ")[0],
          last_name: res?.data?.name?.split(" ")[1],
        });
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setLoading(false);
      });
  }
  const [avatarLoading, setAvatarLoading] = useState(false);

  const handleChangeAvatar = (file) => {
    setAvatarLoading(true);
    const formData = new FormData();
    formData.append("avatar", file, file.name);
    let id = authData?.currUser?.id;
    axios
      .put(`/apiV1/user/${id}/`, formData)
      .then((res) => {
        message.success("Successfully saved changes!");
        fetchUserDetails();
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setAvatarLoading(false);
      });
  };

  const submitData = (data) => {
    setSubmitLoading(true);
    const formData = {
      name: [data?.first_name ?? "", data?.last_name ?? ""].join(" "),
      age: data?.age,
      gender: data?.gender,
    };
    let id = authData?.currUser?.id;
    axios
      .put(`/apiV1/user/${id}/`, formData)
      .then((res) => {
        message.success("Successfully saved changes!");
        refetchCurrentUser();
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setSubmitLoading(false);
      });
  };

  const openEmailModal = () => {
    emailForm.setFieldsValue({
      email: userDetails?.email ?? authData?.currUser?.email ?? "",
    });
    setEmailModalOpen(true);
  };

  const openPhoneModal = () => {
    phoneForm.setFieldsValue({
      contact: userDetails?.contact ?? authData?.currUser?.contact ?? "",
    });
    setPhoneModalOpen(true);
  };

  const handleUpdateEmail = (values) => {
    const id = authData?.currUser?.id;
    if (!id) {
      message.error("User not found");
      return;
    }
    setEmailSubmitLoading(true);
    axios
      .put(`/apiV1/user/${id}/`, { email: values.email })
      .then(() => {
        message.success("Email address updated successfully!");
        setEmailModalOpen(false);
        refetchCurrentUser();
        fetchUserDetails();
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setEmailSubmitLoading(false);
      });
  };

  const handleUpdatePhone = (values) => {
    const id = authData?.currUser?.id;
    if (!id) {
      message.error("User not found");
      return;
    }
    setPhoneSubmitLoading(true);
    axios
      .put(`/apiV1/user/${id}/`, { contact: values.contact })
      .then(() => {
        message.success("Phone number updated successfully!");
        setPhoneModalOpen(false);
        refetchCurrentUser();
        fetchUserDetails();
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setPhoneSubmitLoading(false);
      });
  };

  return (
    <React.Fragment>
      <div className="px-3 pt-3 d-flex justify-content-between align-items-center flex-wrap">
        <BackButton
          label="Dashboard"
          type="default"
          onClick={() => navigate("/dashboard")}
        />
        <div className="th-16 th-fw-500">My Account</div>
      </div>
      <Tabs size="large" className="px-3">
        <TabPane tab="Profile" key="1">
          <Spin spinning={submitLoading} indicator={<LoadingOutlined />}>
            <div className="th-grey-card p-2 th-br-4">
              <div className="d-flex align-items-end">
                <div className="">
                  {loading ? (
                    <Avatar
                      icon={<LoadingOutlined />}
                      size={80}
                      shape="square"
                    />
                  ) : avatarData ? (
                    <Avatar
                      src={URL.createObjectURL(avatarData)}
                      size={80}
                      shape="square"
                    />
                  ) : userDetails?.avatar ? (
                    <Avatar
                      src={userDetails?.avatar}
                      size={80}
                      shape="square"
                    />
                  ) : (
                    <Avatar icon={<UserOutlined />} size={80} shape="square" />
                  )}
                </div>
                <div className="mx-2">
                  <input
                    onChange={(e) => handleChangeAvatar(e.target.files[0])}
                    type="file"
                    ref={avatarRef}
                    className="d-none"
                  />
                  {avatarData ? (
                    <Button
                      danger
                      onClick={() => setAvatarData()}
                      icon={<UndoOutlined />}
                    >
                      Undo
                    </Button>
                  ) : (
                    <Button
                      onClick={() => {
                        avatarRef.current.click();
                      }}
                      type="primary"
                    >
                      Upload Image
                    </Button>
                  )}
                </div>
              </div>
              <Form
                form={form}
                id="userForm"
                layout="vertical"
                onFinish={submitData}
              >
                <div className="row mt-3">
                  <div className="col-md-6">
                    <Form.Item
                      rules={[{ required: true, message: "This is required!" }]}
                      name={"first_name"}
                      label="First Name"
                    >
                      <Input className="w-100" />
                    </Form.Item>
                  </div>
                  <div className="col-md-6">
                    <Form.Item
                      rules={[{ required: true, message: "This is required!" }]}
                      name={"last_name"}
                      label="Last Name"
                    >
                      <Input className="w-100" />
                    </Form.Item>
                  </div>
                  <div className="col-md-6">
                    <Form.Item
                      rules={[{ required: true, message: "This is required!" }]}
                      name={"age"}
                      label="Age"
                    >
                      <InputNumber className="w-100" />
                    </Form.Item>
                  </div>
                  <div className="col-md-6">
                    <Form.Item
                      rules={[{ required: true, message: "This is required!" }]}
                      name={"gender"}
                      label="Gender"
                    >
                      <Select className="w-100" placeholder="Select Gender">
                        <Select.Option value="male">Male</Select.Option>
                        <Select.Option value="female">Female</Select.Option>
                      </Select>
                    </Form.Item>
                  </div>
                </div>
                <div className="d-flex justify-content-end">
                  <Button form="userForm" htmlType="submit" type="primary">
                    Save Changes
                  </Button>
                </div>
              </Form>
            </div>
            <div className="d-flex">
              <div className="w-100">
                <div className="row mt-3">
                  <div className="col-md-6 ">
                    <div className="th-grey-card p-2 th-br-4 d-flex flex-column justify-content-between h-100">
                      <div className="">
                        <p className="th-fw-500 m-0">My Email Address</p>
                        <p className="th-12 m-0">
                          You can use the following email addresses to sign in
                          to your account and also to reset your password if you
                          ever forget it.
                        </p>
                      </div>
                      <div className="mt-2 d-flex align-items-center">
                        <Avatar
                          size={40}
                          style={{ background: "#BADAFF" }}
                          icon={<i className="far fa-envelope th-primary" />}
                        />
                        <div className="">
                          <p className="m-0 mx-2">
                            {authData?.currUser?.email}
                          </p>
                          <p className="m-0 mx-2 th-12 th-grey">1 Year Ago</p>
                        </div>
                      </div>
                      <div
                        className="my-2 text-center th-primary"
                        role="button"
                        tabIndex={0}
                        onClick={openEmailModal}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            openEmailModal();
                          }
                        }}
                        style={{ cursor: "pointer" }}
                      >
                        + Add Email Address
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 ">
                    <div className="th-grey-card p-2 th-br-4 h-100 d-flex flex-column justify-content-between">
                      <div className="">
                        <p className="th-fw-500 m-0">My Mobile Numbers</p>
                        <p className="th-12 m-0">
                          View and manage all of the mobile numbers associated
                          with your account.
                        </p>
                      </div>
                      <div className="mt-2 d-flex align-items-center">
                        <Avatar
                          size={40}
                          style={{ background: "#BADAFF" }}
                          icon={<i className="fas fa-phone-alt th-primary" />}
                        />
                        <div className="">
                          <p className="m-0 mx-2">
                            +91-{authData?.currUser?.contact}
                          </p>
                          <p className="m-0 mx-2 th-12 th-grey">1 Year Ago</p>
                        </div>
                      </div>
                      <div
                        className="my-2 text-center th-primary"
                        role="button"
                        tabIndex={0}
                        onClick={openPhoneModal}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            openPhoneModal();
                          }
                        }}
                        style={{ cursor: "pointer" }}
                      >
                        + Add Phone Number
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Spin>
        </TabPane>
        <TabPane tab="Security" key="2">
          {/* <div className="d-flex justify-content-center"> */}
          <div className="th-grey-card p-2 p-3 th-br-4 ">
            <div className="d-flex justify-content-between align-items-center">
              <div className="">
                <div className="th-16 th-fw-500">Password</div>
                <p className="th-12 m-0">
                  Changed last on{" "}
                  {dayjs(authData?.currUser?.last_password_changed).format(
                    "Do MMM, YYYY"
                  )}
                </p>
              </div>
              <Button type="primary" onClick={authData?.changePasswordHandler}>
                Change Password
              </Button>
            </div>
          </div>
          {/* </div> */}
        </TabPane>
      </Tabs>
      <ChangePasswordModal
        openchangePasswordModal={changePassword}
        setOpenChangePasswordModal={changePasswordHandler}
      />
      <Modal
        title="Add Email Address"
        open={emailModalOpen}
        onCancel={() => setEmailModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={emailForm}
          layout="vertical"
          onFinish={handleUpdateEmail}
          id="emailForm"
        >
          <Form.Item
            name="email"
            label="Email Address"
            rules={[
              { required: true, message: "Email is required" },
              { type: "email", message: "Enter a valid email address" },
            ]}
          >
            <Input placeholder="Enter email address" />
          </Form.Item>
          <div className="d-flex justify-content-end">
            <Button
              type="primary"
              htmlType="submit"
              loading={emailSubmitLoading}
              form="emailForm"
            >
              Save Email
            </Button>
          </div>
        </Form>
      </Modal>
      <Modal
        title="Add Phone Number"
        open={phoneModalOpen}
        onCancel={() => setPhoneModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={phoneForm}
          layout="vertical"
          onFinish={handleUpdatePhone}
          id="phoneForm"
        >
          <Form.Item
            name="contact"
            label="Phone Number"
            getValueFromEvent={(e) =>
              e?.target?.value?.replace(/\D/g, "").slice(0, 10)
            }
            rules={[
              { required: true, message: "Phone number is required" },
              {
                pattern: /^[0-9]{10}$/,
                message: "Enter a valid 10-digit phone number",
              },
            ]}
          >
            <Input
              placeholder="Enter phone number"
              maxLength={10}
              inputMode="numeric"
            />
          </Form.Item>
          <div className="d-flex justify-content-end">
            <Button
              type="primary"
              htmlType="submit"
              loading={phoneSubmitLoading}
              form="phoneForm"
            >
              Save Phone
            </Button>
          </div>
        </Form>
      </Modal>
    </React.Fragment>
  );
}

export default MyAccount;
