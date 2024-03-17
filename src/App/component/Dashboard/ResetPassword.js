import { Button, Form, Input, Modal, message } from "antd";
import axios from "axios";
import React from "react";

function ChangePasswordModal({
  openchangePasswordModal,
  setOpenChangePasswordModal,
}) {
  const onResetHandler = (values) => {
    if (values?.password !== values.confirm_password) {
      message.error("Confirm Password is not same as Password");
      return;
    }

    axios
      .put("apiV1/change-password/", values)
      .then((res) => {
        console.log(res?.data);
        message.success("Password change successfully");
      })
      .catch((err) => {
        console.log(err?.message);
        message.error("user already exists with this email or Contact");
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
            <Input />
          </Form.Item>

          <Form.Item
            label="Confirm New Password"
            name="confirm_password"
            rules={[{ required: true, message: "Please input your Password!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" className="w-100">
              Submit
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default ChangePasswordModal;
