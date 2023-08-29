import { Button, Form, Input } from "antd";
import React from "react";

function WebScrape() {
  const [form] = Form.useForm();

  return (
    <div>
      <Form name="syncForm" form={form} onFinish={"onSubmit"} layout="vertical">
        <Form.Item
          label="Curl-1"
          name="curl_1"
          rules={[{ required: true, message: "Please enter CURL-1!" }]}
        >
          <Input type="text" />
        </Form.Item>
        <Form.Item
          label="Curl-2"
          name="curl_2"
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
