import {
  HeatMapOutlined,
  LoadingOutlined,
  PhoneOutlined,
  PlusOutlined,
  SearchOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Col,
  Empty,
  Input,
  Row,
  Skeleton,
  Space,
  Tag,
  message,
} from "antd";
import React, { useEffect, useState } from "react";
import getRandomColor from "../../../component/UtilComponents/getRandomColor";
import axios from "axios";
import { useForm } from "antd/es/form/Form";
import CreateDoctorCard from "./CreateDoctorCard";

const DoctorReferral = ({
  doctorName,
  patientName,
  selectedCard,
  setSelectedCard,
}) => {
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState();
  const [doctorList, setDoctorList] = useState([]);
  const [createModal, setCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [form] = useForm();
  useEffect(() => {
    if (searchText) {
      fetchDoctors({
        search: searchText,
      });
    } else {
      setDoctorList([]);
    }
  }, [searchText]);
  const fetchDoctors = (params = {}) => {
    setLoading(true);
    axios
      .get(`/apiV1/doctor-referral/`, { params: { ...params } })
      .then((res) => {
        setDoctorList(res?.data);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setLoading(false);
      });
  };
  const addDoctor = (values) => {
    setCreateLoading(true);
    axios
      .post(`/apiV1/doctor-referral/`, values)
      .then((res) => {
        message.success("Referral card created!");
        setDoctorList([{ ...res?.data, name: res?.data?.lead_name }]);
        form.resetFields();
        setSelectedCard(res?.data);
        setCreateModal(false);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setCreateLoading(false);
      });
  };
  return (
    <div 
      className="card p-2 th-br-8 shadow-sm h-100"
    >
      <div
        style={{
          width: "100%",
          padding: "0 10px 0 10px",
        }}
        className="d-flex justify-content-between align-items-center flex-wrap mt-2"
      >
        <h5>Doctor Referral Card</h5>
        <Button
          icon={<PlusOutlined />}
          onClick={() => {
            setCreateModal(true);
          }}
        >
          Create
        </Button>
      </div>
      <div className="mt-3">
        <Input
          size="large"
          placeholder="Search and add Doctor"
          className="w-100"
          onChange={(e) => {
            setSearchText(e?.target.value);
          }}
          suffix={<SearchOutlined />}
        />
      </div>
      <div
        className=""
        style={{
          maxHeight: "calc(100vh - 323px)",
          overflowY: "scroll",
          overflowX: "hidden",
        }}
      >
        {loading ? (
          <Row className="mt-3" gutter={[10, 10]}>
            {[1, 2]?.map((each) => (
              <Col md={12} key={each}>
                <div className="th-pointer w-100 details_card th-br-8 doctor_card">
                  <div className="p-2">
                    <div className="th-16 th-fw-500">
                      <Skeleton.Input size="small" />
                    </div>
                    <div className="mt-2 ">
                      <Skeleton.Input className="w-100" />
                    </div>
                  </div>
                  <>
                    <hr className="m-0" />
                    <div className="mt-1 px-2 pb-2 th-16 th-fw-400">
                      <Skeleton.Input size="small" />
                    </div>
                  </>
                </div>
              </Col>
            ))}
            <Col md={24}>
              <div className="th-pointer details_card w-100  th-br-8">
                <div className="p-2">
                  <Space>
                    <Skeleton.Avatar size={60} />
                    <div>
                      <div className="th-18 th-fw-500">
                        <Skeleton.Input />
                      </div>
                    </div>
                  </Space>
                  <Space direction="vertical" className="mt-2 w-100">
                    <Skeleton.Input size="small" className="w-100" />
                    <Skeleton.Input size="small" className="w-100" />
                  </Space>
                </div>
              </div>
            </Col>
          </Row>
        ) : doctorList?.length > 0 ? (
          <div className="" style={{ maxHeight: "77vh", overflowY: "scroll" }}>
            <Row className="mt-3" gutter={[10, 10]}>
              {doctorList?.map((each) => {
                let isWelldone = each?.is_welldone;
                let selected = selectedCard && selectedCard?.id == each?.id;
                return isWelldone ? (
                  <Col md={24} key={each?.id}>
                    <div
                      onClick={() => {
                        setSelectedCard(each);
                      }}
                      className="th-pointer details_card w-100  th-br-8"
                      style={{
                        border: `2px solid ${selected ? "#0858D9" : "#F5F5F5"}`,
                      }}
                    >
                      <div className="p-2">
                        <Space>
                          {each?.profile_image ? (
                            <Avatar src={each?.profile_image} size={60} />
                          ) : (
                            <Avatar icon={<UserOutlined />} size={60} />
                          )}

                          <div>
                            <div className="th-18 th-fw-500">{each?.name}</div>
                            <Space wrap>
                              {each?.qualification?.split(",")?.map((each) => (
                                <Tag color={getRandomColor(1)}>
                                  <i className="fas fa-graduation-cap"></i>{" "}
                                  {each}
                                </Tag>
                              ))}
                              {each?.specialty?.split(",")?.map((each, ind) => (
                                <Tag
                                  color={getRandomColor(
                                    Math.ceil(Math.random() * ind)
                                  )}
                                >
                                  <i className="fas fa-graduation-cap"></i>{" "}
                                  {each}
                                </Tag>
                              ))}

                              {each?.total_experience && (
                                <Tag color={getRandomColor(10)}>
                                  <i className="fas fa-briefcase "></i>{" "}
                                  {each?.total_experience} Years Overall
                                  Experience
                                </Tag>
                              )}
                            </Space>
                          </div>
                        </Space>
                        {each?.clinic_name && (
                          <div className="pt-1 th-12">
                            <i className="fas fa-hospital th-secondary pr-1"></i>
                            {each?.clinic_name}
                          </div>
                        )}
                        {each?.clinic_address && (
                          <div className="pt-1 th-12">
                            <i className="fas fa-map-marker text-danger pr-1"></i>{" "}
                            {each?.clinic_address}
                          </div>
                        )}
                      </div>
                      <hr className="m-0" />
                      <div className="d-flex justify-content-between p-2">
                        <div className="">
                          <PhoneOutlined rotate={90} className="pr-1" />{" "}
                          {each?.contact}
                        </div>
                      </div>
                    </div>
                  </Col>
                ) : (
                  <Col md={12}>
                    <div
                      onClick={() => {
                        setSelectedCard(each);
                      }}
                      className="th-pointer w-100 details_card th-br-8 doctor_card"
                      style={{
                        border: `2px solid ${selected ? "#0858D9" : "#F5F5F5"}`,
                      }}
                    >
                      <div className="p-2">
                        <div className="th-16 th-fw-500">{each?.name}</div>
                        <div className="">
                          {each?.clinic_address ?? ""}
                          {each?.clinic_address && each?.contact && ", "}
                          {each?.contact ?? ""}
                        </div>
                      </div>
                      {each?.clinic_name && (
                        <>
                          <hr className="m-0" />
                          <div className="mt-1 px-2 pb-2 th-16 th-fw-400">
                            {each?.clinic_name}
                          </div>
                        </>
                      )}
                    </div>
                  </Col>
                );
              })}
            </Row>
          </div>
        ) : (
          <div className=" d-flex align-items-center justify-content-center">
            <Empty description="Search / Add a doctor." />
          </div>
        )}
      </div>
      {createModal && (
        <CreateDoctorCard
          loading={createLoading}
          doctorRecommending={doctorName}
          patientName={patientName}
          open={createModal}
          onClose={() => {
            form.resetFields();
            setCreateModal(false);
          }}
          onSubmit={addDoctor}
          form={form}
        />
      )}
    </div>
  );
};

export default DoctorReferral;
