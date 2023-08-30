import { Button, Form, Input, message } from "antd";
import axios from "axios";
import React, { useState } from "react";

function WebScrape() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState();

  const onSubmit = (values) => {
    setLoading(true);
    // console.log(value, "value");
    // return;
    axios
      .get("apiV1/medicine-catlog-scrap/", { params: values })
      .then((response) => {
        message?.success(response?.data?.message);
        console.log(response?.data?.message, "response");
        form.resetFields();
      })
      .catch((error) => {
        console.log(error?.message);
      })
      .finally(() => setLoading(false));
  };

  return (
    <div>
      <Form name="syncForm" form={form} onFinish={onSubmit} layout="vertical">
        <Form.Item
          label="Refer"
          name="refer"
          rules={[{ required: true, message: "Please enter CURL-1!" }]}
        >
          <Input type="text" />
        </Form.Item>
        <Form.Item
          label="Composition Id"
          name="composition_id"
          rules={[{ required: true, message: "Please enter CURL-2!" }]}
        >
          <Input type="text" />
        </Form.Item>
        <Button type="primary" htmlType="submit" form="syncForm">
          Submit
        </Button>
      </Form>
    </div>
  );
}

export default WebScrape;
