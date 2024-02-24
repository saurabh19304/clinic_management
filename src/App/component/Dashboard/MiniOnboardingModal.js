import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Segmented,
  Select,
  Steps,
  message,
} from "antd";
import { flatMap } from "lodash";
// import { DatePicker, Space } from 'antd';
import React, { useEffect, useRef, useState } from "react";

function MiniOnboardingModal({ ONBOARDING_NOT_COMPLETE }) {
  const [currentOfRegister, setCurrentOfRegister] = useState(0);
  const [registerAs, setRegisterAs] = useState("Professional");

  const stepsOfRegister = [
    {
      title: "Register",
      content: (
        <div className=" w-100 my-2">
          <p className="th-18 th-fw-600">
            What are you looking to list on Welldone
          </p>
          <div
            className=" w-100 align-center"
            style={
              {
                // border: "1px solid red",
              }
            }
          >
            <Segmented
              defaultValue="Professional"
              style={{
                width: "100%",
                marginBottom: 8,
              }}
              className="registeras"
              value={registerAs}
              onChange={(value) => setRegisterAs(value)}
              options={["Professional", "Practice-office", "Both"]}
            />
            {["Professional", "Both"]?.includes(registerAs) && (
              <div
                className="w-100"
                style={
                  {
                    // border: "1px solid green",
                  }
                }
              >
                <div className="p-1">
                  <p className="th-18 th-fw-600 ">I am</p>
                  <Radio.Group
                  // onChange={onChange}
                  // value={}
                  >
                    <Radio value={"register"}>Register</Radio>
                    <Radio value={"provisional"}>provisional</Radio>
                    <Radio value={"Other"}>Other</Radio>
                  </Radio.Group>
                </div>
                <Segmented
                  className="w-100 my-3"
                  style={{
                    display: "flex",
                    // border: "1px solid green",
                    overflow: "scroll",
                    flexWrap: "wrap",
                  }}
                  options={[
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            margin: 5,

                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-user-tie"></i> <div>Doctor</div>
                        </div>
                      ),
                      value: "doctor",
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            margin: 5,

                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-pills"></i> <div>Pharmacist</div>
                        </div>
                      ),
                      value: "pharmacist",
                      disabled: true,
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            margin: 5,

                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-user-nurse"></i> <div>Nurse</div>
                        </div>
                      ),
                      value: "nurse",
                      disabled: true,
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            margin: 5,
                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-vials"></i>{" "}
                          <div>Pathologist</div>
                        </div>
                      ),
                      value: "pathologist",
                      disabled: true,
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            margin: 5,

                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-clipboard"></i>
                          <div>Dietitian</div>
                        </div>
                      ),
                      value: "dietitian",
                      disabled: true,
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            margin: 5,

                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-clipboard"></i>
                          <div>Physiotherapist</div>
                        </div>
                      ),
                      value: "physiotherapist",
                      disabled: true,
                    },
                  ]}
                />
              </div>
            )}

            {["Both", "Practice-office"]?.includes(registerAs) && (
              <div
                className="w-100 p-1"
                style={
                  {
                    // border: "1px solid green",
                  }
                }
              >
                <div>
                  <p className="th-18 th-fw-600 ">I'm just the owner of </p>
                </div>
                <Segmented
                  className="w-100 my-3"
                  style={{
                    display: "flex",
                    // border: "1px solid green",
                    justifyContent: "between",
                    overflow: "scroll",
                    // flexWrap: "wrap",
                  }}
                  options={[
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-user-tie"></i>{" "}
                          <div>Outpatient</div>
                        </div>
                      ),
                      value: "doctor",
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-pills"></i>{" "}
                          <div className="d-flex align-items-center justify-content-center flex-column">
                            <p className="m-0 p-0">Inpatient</p>
                            {/* <p className="th-8 m-0 p-0">
                                  Registration is mandatory
                                </p> */}
                          </div>
                        </div>
                      ),
                      value: "inpatient",
                      disabled: true,
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-user-nurse"></i>{" "}
                          <div>Laboratory</div>
                        </div>
                      ),
                      value: "laboratory",
                      disabled: true,
                    },
                    {
                      label: (
                        <div
                          style={{
                            padding: 2,
                            // width: "100%",
                          }}
                        >
                          <i className="fas fa-vials"></i>{" "}
                          <div>Imaging center</div>
                        </div>
                      ),
                      value: "imaging-center",
                      disabled: true,
                    },
                  ]}
                />
              </div>
            )}
          </div>
          <div className="mt-5">
            <p className="th-10 p-0 m-0">
              Don't worry additional details you can add these details later in
              settings.
            </p>
            <p className="th-10 p-0 m-0">
              By Continuing, I agree to Welldone’s{" "}
              <span href="https://welldonehealth.in/t-and-c" target="__blank">
                <a> Terms and Conditions</a>
              </span>{" "}
              &{" "}
              <span>
                <a
                  href="https://welldonehealth.in/privacy-policy"
                  target="__blank"
                >
                  Privacy Policy
                </a>
              </span>
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Onboarding",
      content:
        registerAs == "Professional" ? (
          <div>
            <h5 className="my-2">Establishment basic details</h5>
            <Form
              name="registerForm"
              initialValues={{ remember: true }}
              // onFinish={onRegister}
              // onFinishFailed={onFinishFailed}
              autoComplete="off"
              layout="vertical"
            >
              <div className="d-flex justify-content-between">
                <Form.Item
                  label="First Name"
                  name="first_name"
                  className="w-25"
                  rules={[
                    {
                      required: true,
                      message: "Please input your First name!",
                    },
                  ]}
                >
                  <Input placeholder="Last Name" />
                </Form.Item>
                <Form.Item
                  label="Last Name"
                  className="w-25"
                  name="last_name"
                  rules={[
                    {
                      message: "Please input your First name!",
                    },
                  ]}
                >
                  <Input placeholder="Last Name" />
                </Form.Item>
                <Form.Item
                  label="Middle Name"
                  className="w-25"
                  name="middle_name"
                  rules={[
                    {
                      message: "Please input your Middle name!",
                    },
                  ]}
                >
                  <Input placeholder="Enter Name" />
                </Form.Item>
              </div>
              <Form.Item
                className="w-100 mr-1"
                name="registration_authority"
                label="Registration Authority"
                rules={[
                  {
                    required: true,
                    message: "Please select an Registration Authority",
                  },
                ]}
              >
                <Select placeholder="State">
                  <Select.Option value="Patna">Bihar</Select.Option>
                  <Select.Option value="Kolkata">Bengl</Select.Option>
                  <Select.Option value="Delhi">Delhi</Select.Option>
                </Select>
                <p className="p-0 m-0 th-8 text-gray">
                  eg. Maharashtra State Medical Council, Mumbai
                </p>
              </Form.Item>
              <Form.Item
                label="Registration No"
                name="registration_no"
                className="w-100"
                rules={[
                  {
                    required: true,
                    message: "Please input your Establishment name!",
                  },
                ]}
              >
                <InputNumber className="w-100" placeholder="Council Reg no." />
              </Form.Item>
              <Form.Item
                label="Qualification"
                name="qualification"
                rules={[
                  {
                    required: true,
                    message: "Please input your Establishment name!",
                  },
                ]}
              >
                <Input placeholder="Enter Name" />
              </Form.Item>
              <Form.Item
                className="w-100 mr-1"
                label="Practice Specialty"
                name="practice_specialty"
                rules={[
                  {
                    required: true,
                    message: "Please select an Practice Specialty",
                  },
                ]}
              >
                <Select placeholder="State">
                  <Select.Option value="Patna">Bihar</Select.Option>
                  <Select.Option value="Kolkata">Bengl</Select.Option>
                  <Select.Option value="Delhi">Delhi</Select.Option>
                </Select>
              </Form.Item>

              {/* <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    className="w-100"
                    // loading={loginLoading}
                  >
                    Submit
                  </Button>
                </Form.Item> */}
            </Form>
            <div className="my-2">
              <p className="th-10">
                Take reference Doctor’s basic details, Medical registration,
                Education qualification, Doctor identity proof etc. You can
                change these details later in Settings.
              </p>
            </div>
          </div>
        ) : (
          <div>
            <h5 className="my-2">Establishment basic details</h5>
            <Form
              name="registerForm"
              initialValues={{ remember: true }}
              // onFinish={onRegister}
              // onFinishFailed={onFinishFailed}
              autoComplete="off"
              layout="vertical"
            >
              <Form.Item
                label="Establishment name"
                name="name"
                rules={[
                  {
                    required: true,
                    message: "Please input your Establishment name!",
                  },
                ]}
              >
                <Input placeholder="Enter Name" />
              </Form.Item>
              <Form.Item
                label="Branch"
                name="branch"
                rules={[
                  { required: true, message: "Please input your Branch!" },
                ]}
              >
                <Input placeholder="Enter Area name or City name" />
              </Form.Item>
              <Form.Item
                label="Establishment Address"
                name="address"
                rules={[
                  { required: true, message: "Please input your contact!" },
                ]}
              >
                <Input placeholder="Enter Address" />
              </Form.Item>
              <div className="d-flex justify-content-center">
                <Form.Item
                  className="w-50 mr-1"
                  name="state"
                  label="State"
                  rules={[
                    { required: true, message: "Please select an State" },
                  ]}
                >
                  <Select placeholder="State">
                    <Select.Option value="Patna">Bihar</Select.Option>
                    <Select.Option value="Kolkata">Bengl</Select.Option>
                    <Select.Option value="Delhi">Delhi</Select.Option>
                  </Select>
                </Form.Item>
                <Form.Item
                  className="w-50"
                  name="district"
                  label="District"
                  rules={[
                    { required: true, message: "Please select an District" },
                  ]}
                >
                  <Select placeholder="District">
                    <Select.Option value="Patna">Patna</Select.Option>
                    <Select.Option value="Kolkata">Kolkata</Select.Option>
                    <Select.Option value="Delhi">Delhi</Select.Option>
                  </Select>
                </Form.Item>
              </div>
              <div className="d-flex justify-content-center">
                <Form.Item
                  className="w-50 mr-1"
                  name="state"
                  label="Village/Town/City"
                  rules={[
                    { required: true, message: "Please select an State" },
                  ]}
                >
                  <Select placeholder="Village">
                    <Select.Option value="Patna">Bihar</Select.Option>
                    <Select.Option value="Kolkata">Bengl</Select.Option>
                    <Select.Option value="Delhi">Delhi</Select.Option>
                  </Select>
                </Form.Item>
                <Form.Item
                  className="w-50"
                  name="district"
                  label="Pincode"
                  rules={[
                    { required: true, message: "Please select an District" },
                  ]}
                >
                  <Select placeholder="Pincode">
                    <Select.Option value="Patna">Patna</Select.Option>
                    <Select.Option value="Kolkata">Kolkata</Select.Option>
                    <Select.Option value="Delhi">Delhi</Select.Option>
                  </Select>
                </Form.Item>
              </div>
              {/* <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    className="w-100"
                    // loading={loginLoading}
                  >
                    Submit
                  </Button>
                </Form.Item> */}
            </Form>
          </div>
        ),
    },
  ];
  const nextOfRegister = () => {
    setCurrentOfRegister(currentOfRegister + 1);
  };
  const prevOfRegister = () => {
    setCurrentOfRegister(currentOfRegister - 1);
  };
  const itemsOfRegister = stepsOfRegister.map((item) => ({
    key: item.title,
    title: item.title,
  }));
  return (
    <Modal
      title="Onboarding"
      // open={isPaymentModalOpen}
      open={ONBOARDING_NOT_COMPLETE}
      // onCancel={handlePaymentCancel}
      closable={false}
      footer={null}
    >
      <Steps current={currentOfRegister} items={itemsOfRegister} />
      <div>{stepsOfRegister[currentOfRegister].content}</div>
      <div
        style={{
          marginTop: 24,
        }}
      >
        {currentOfRegister < stepsOfRegister.length - 1 && (
          <Button type="primary" onClick={() => nextOfRegister()}>
            Next
          </Button>
        )}
        {currentOfRegister === stepsOfRegister.length - 1 && (
          <Button
            type="primary"
            onClick={() => message.success("Processing complete!")}
          >
            Done
          </Button>
        )}
        {currentOfRegister > 0 && (
          <Button
            style={{
              margin: "0 8px",
            }}
            onClick={() => prevOfRegister()}
          >
            Previous
          </Button>
        )}
      </div>
    </Modal>
  );
}

export default MiniOnboardingModal;
