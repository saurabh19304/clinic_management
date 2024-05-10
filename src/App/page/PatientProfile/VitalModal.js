import React, { useEffect, useState } from "react";
import { DeleteOutlined, UserOutlined } from "@ant-design/icons";
import {
  Avatar,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Tag,
} from "antd";
import "./index.css";
import { useForm } from "antd/es/form/Form";
import SkeletonAvatar from "antd/es/skeleton/Avatar";
import SkeletonInput from "antd/es/skeleton/Input";
function VitalModal({
  open,
  onClose,
  updateVitals,
  vitalLoading,
  vitalModalLoading,
  avatar,
  first_name,
  last_name,
  gender,
  age,
  referred_by,
  weight,
  pulse,
  low_bp,
  high_bp,
  temperature,
  respiratory_rate,
  height,
  height_unit,
  menstrual,
  glucose_level,
  blood_group,
  allergy,
  medical_history,
}) {
  const [form] = useForm();
  const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
  const [medicalHistory, setMedicalHistory] = useState([]);
  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        referred_by,
        weight,
        pulse,
        low_bp,
        high_bp,
        temperature,
        respiratory_rate,
        height,
        height_unit,
        menstrual,
        glucose_level,
        blood_group,
        allergy,
      });
      setMedicalHistory(medical_history?.split(",") ?? []);
    }
  }, [open]);
  function update(details) {
    updateVitals({
      ...details,
      medicalHistory,
    });
  }
  return (
    <Modal
      open={open}
      title={null}
      closeIcon={null}
      onCancel={onClose}
      footer={[
        <Button onClick={onClose}>Close</Button>,
        <Button
          danger
          onClick={() => {
            form.resetFields();
          }}
          icon={<DeleteOutlined />}
        >
          Clear
        </Button>,
        <Button
          loading={vitalLoading}
          htmlType="submit"
          form="vitalForm"
          type="primary"
        >
          Submit
        </Button>,
      ]}
    >
      <Form id={"vitalForm"} onFinish={update} form={form} layout="vertical">
        <div className="d-flex justify-content-bewtween th-bg-grey-1 th-br-10 p-2">
          <div className="d-flex w-100 ">
            <div className="">
              {vitalModalLoading ? (
                <SkeletonAvatar size={60} />
              ) : avatar ? (
                <Avatar size={60} src={avatar} />
              ) : (
                <Avatar size={60} icon={<UserOutlined />} />
              )}
            </div>
            {vitalModalLoading ? (
              <div className="px-3 d-flex flex-column">
                <SkeletonInput size="small" className="pt" />
                <SkeletonInput size="small" className="pt-2" />
                <SkeletonInput size="small" className="pt-2" />
              </div>
            ) : (
              <div className="d-flex justify-content-between">
                <div className="px-3">
                  <h6 className="m-0 text-capitalize">
                    {first_name + " " + last_name}
                  </h6>
                  <div className="d-flex flex-column  alilgn-items-center ">
                    <p className="m-0">Age : {age} </p>
                    <p className="m-0 text-capitalize">Sex : {gender}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="col-md-6">
            {" "}
            <Form.Item label="" name={"referred_by"}>
              <Input className="w-100" placeholder="Referred By" />
            </Form.Item>
          </div>
        </div>
        {vitalModalLoading ? (
          <div className="row align-items-center mt-3">
            <div className="col-md-6 pt-3">
              <SkeletonInput className="w-100" />
            </div>
            <div className="col-md-6 pt-3">
              <SkeletonInput className="w-100" />
            </div>
            <div className="col-md-6 pt-3">
              <SkeletonInput className="w-100" />
            </div>
            <div className="col-md-6 pt-3">
              <SkeletonInput className="w-100" />
            </div>
          </div>
        ) : (
          <div
            style={{
              maxHeight: "300px",
              overflowY: "scroll",
            }}
            className="row align-items-center mt-3"
          >
            <div className="col-md-12">
              <p className=" th-16 th-fw-500">Primary Sign</p>
            </div>
            <div className="col-md-6">
              <Form.Item
                label="Weight(Kg)"
                name="weight"
                rules={[
                  {
                    required: true,
                  },
                  {
                    validator(_, value) {
                      if (value && value > 700) {
                        return Promise.reject(
                          "Weight cannot be greater than 700"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                name={"pulse"}
                label="Pulse(Heart beat / min)"
                rules={[
                  {
                    validator(_, value) {
                      if (value && (value < 10 || value > 200)) {
                        return Promise.reject(
                          "Pulse should be between 10 & 200"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                label="Systolic BP"
                name={"low_bp"}
                rules={[
                  {
                    validator(_, value) {
                      if (value && (value < 50 || value > 300)) {
                        return Promise.reject(
                          "Systolic BP should be between 50 & 300"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                label="Diastolic BP"
                name={"high_bp"}
                rules={[
                  {
                    validator(_, value) {
                      if (value && (value < 25 || value > 200)) {
                        return Promise.reject(
                          "Diastolic BP should be between 25 & 200"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>

            <div className="col-md-6">
              <Form.Item name={"temperature"} label="Body Temperature(°F)">
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                label="Respiratory Rate (Breaths/min)"
                name={"respiratory_rate"}
                rules={[
                  {
                    validator(_, value) {
                      if (value && (value < 10 || value > 70)) {
                        return Promise.reject(
                          "Respiration rate should be between 10 & 70"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item label={"Height"} name="height">
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                label={"Height Unit"}
                initialValue="feet"
                name="height_unit"
              >
                <Select className="w-100" defaultValue={"feet"}>
                  <Select.Option value="feet">feet</Select.Option>
                  <Select.Option value="cm">cm</Select.Option>
                  <Select.Option value="m">m</Select.Option>
                </Select>
              </Form.Item>
            </div>
            <div className="col-md-12">
              <p className=" th-16 th-fw-500">Other Signs</p>
            </div>
            <div className="col-md-6">
              <Form.Item name={"menstrual"} label="Menstrual cycle(/MC)">
                <InputNumber
                  // onChange={(e) =>
                  //   onChangeVitalSign({
                  //     name: "menstrual",
                  //     value: e,
                  //   })
                  // }
                  // value={menstrual}
                  className="w-100"
                />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                name={"glucose_level"}
                label="Blood Glucose level(mg/dL)"
              >
                <InputNumber
                  // onChange={(e) =>
                  //   onChangeVitalSign({
                  //     name: "glucose_level",
                  //     value: e,
                  //   })
                  // }
                  // value={glucose_level}
                  className="w-100"
                />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item name={"blood_group"} label="Blood Group">
                <Select
                  // onChange={(e) =>
                  //   onChangeVitalSign({
                  //     name: "blood_group",
                  //     value: e,
                  //   })
                  // }
                  // value={blood_group}
                  allowClear
                  className="w-100"
                >
                  <Select.Option value="a+">A+</Select.Option>
                  <Select.Option value="a-">A-</Select.Option>
                  <Select.Option value="b+">B+</Select.Option>
                  <Select.Option value="b-">B-</Select.Option>
                  <Select.Option value="o+">O+</Select.Option>
                  <Select.Option value="o-">O-</Select.Option>
                  <Select.Option value="ab+">AB+</Select.Option>
                  <Select.Option value="ab-">AB-</Select.Option>
                </Select>
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item label="Allergy" name="allergy">
                <Input className="w-100" placeholder="Allergy" />
              </Form.Item>
            </div>

            <div className="col-md-6">
              <Form.Item name="medical_history" label="Medical History">
                <Space.Compact className="w-100">
                  <Input
                    value={medicalHistoryInput}
                    onChange={(e) => {
                      setMedicalHistoryInput(e.target.value);
                    }}
                  />
                  <Button
                    onClick={() => {
                      if (!medicalHistoryInput) {
                        return;
                      }
                      setMedicalHistory((p) => [...p, medicalHistoryInput]);
                      setMedicalHistoryInput("");
                    }}
                    // size="large"
                    type="primary"
                  >
                    Add
                  </Button>
                </Space.Compact>
                <div className="d-flex flex-wrap gap-3">
                  {medicalHistory?.map((item, index) => {
                    return (
                      <Tag
                        key={item}
                        color="#7594D1"
                        closable
                        className="my-2"
                        onClose={(e) => {
                          setMedicalHistory((a) => a.filter((i) => i !== item));
                        }}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        {item}
                      </Tag>
                    );
                  })}
                </div>
              </Form.Item>
            </div>
          </div>
        )}
      </Form>
    </Modal>
  );
}

export default VitalModal;
