import { Button, Form, Input, Modal, message, notification } from "antd";
import axios from "axios";
import React, { useState } from "react";
import { useAuth } from "../../../context/auth-context";

function ChangePasswordModal({
  openchangePasswordModal,
  setOpenChangePasswordModal,
}) {
  const authData = useAuth();
  const { logoutHandler } = authData;
  const [loader, setLoader] = useState(false);
  const onResetHandler = (values) => {
    setLoader(true);
    if (values?.password !== values.confirm_password) {
      message.error("Confirm Password is not same as Password");
      return;
    }
    axios
      .put("apiV1/change-password/", values)
      .then((res) => {
        setOpenChangePasswordModal(false);
        logoutHandler();
        notification.info({
          message: "Password changed successfully! Please login again!",
        });
      })
      .catch((err) => {
        console.log(err?.message);
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setLoader(false);
      });
  };
  console.log(openchangePasswordModal, "openchangePasswordModal");
  return (
    <div>
      <Modal
        title="Change Password "
        open={openchangePasswordModal}
        footer={null}
        onCancel={() => setOpenChangePasswordModal(false)}
      >
        <Form
          name="ResetForm"
          initialValues={{ remember: true }}
          onFinish={onResetHandler}
          autoComplete="off"
          layout="vertical"
        >
          <Form.Item
            label="New Password"
            name="password"
            rules={[{ required: true, message: "Please input your Password!" }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            label="Confirm New Password"
            name="confirm_password"
            rules={[{ required: true, message: "Please input your Password!" }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item>
            <Button
              loading={loader}
              type="primary"
              htmlType="submit"
              className="w-100"
            >
              Submit
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default ChangePasswordModal;
