import {
  DollarCircleOutlined,
  EditOutlined,
  FilePdfOutlined,
  HistoryOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
  UploadOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Avatar, Button, Card, Space, Tag, Tooltip, message } from "antd";
import React, { useState } from "react";
import "./index.css";
import MyDesktop from "../../component/UtilComponents/MyDesktop";
import VitalModal from "./VitalModal";
import axios from "axios";
import PrescriptionHistory from "./PrescriptionHistory";
function PatientDetails({ details, fetchQueue, prescriptionHistory }) {
  const [vitalModal, setVitalModal] = useState();
  function updateVitals(vitals) {
    vitals.medical_history =
      vitals?.medicalHistory?.length > 0
        ? vitals?.medicalHistory?.toString()
        : "";
    vitals.refered_by = vitals?.referred_by ?? null;
    delete vitals.referred_by;
    delete vitals.medicalHistory;
    axios
      .put(`apiV1/patient/${details?.patient}/`, vitals)
      .then((response) => {
        message.success("Vitals updated successfully!");
        fetchQueue();
        setVitalModal(false);
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      });
  }
  return (
    <div>
      <div className=" th-br-8 py-2 px-3  mb-2 details_card position-relative">
        <div className="position-absolute details_card__edit">
          <Button
            shape="circle"
            type="primary"
            size="large"
            icon={<EditOutlined />}
            onClick={() => setVitalModal(true)}
          />
        </div>
        <div className="d-flex align-items-start">
          <div className="">
            <div style={{ width: "max-content" }}>
              <Space>
                <Avatar size={40} icon={<UserOutlined />} />
                <div>
                  <h5 className="mt-1 text-capitalize">
                    {details?.patient__first_name +
                      " " +
                      details?.patient__last_name}
                  </h5>
                  <div className="d-flex flex-column  alilgn-items-center ">
                    <p className="m-0 pb-1 th-12">
                      Age : {details?.patient__age} | Sex :{" "}
                      {details?.patient__gender}
                    </p>
                  </div>
                </div>
              </Space>
            </div>
          </div>

          <MyDesktop>
            <Space className="w-100 mx-3" wrap>
              {details?.patient__weight && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1 "
                >
                  <span>
                    <i className="th-grey fas fa-weight mx-2"></i>
                    {details?.patient__weight}kg
                  </span>
                </Tag>
              )}
              {details?.patient__temperature && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <i className="th-grey fas fa-temperature-high mx-2"></i>
                    {details?.patient__temperature}° F
                  </span>
                </Tag>
              )}
              {details?.patient__menstrual && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/4080/4080345.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {details?.patient__menstrual}M/c
                  </span>
                </Tag>
              )}
              {details?.patient__low_bp && details?.patient__high_bp && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/811/811932.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {details?.patient__low_bp}/{details?.patient__high_bp} mm/hg
                  </span>
                </Tag>
              )}
              {details?.patient__respiratory_rate && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/2833/2833035.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {details?.patient__respiratory_rate}/min
                  </span>
                </Tag>
              )}
              {details?.patient__glucose_level && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/3209/3209174.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {details?.patient__glucose_level} mg/DL
                  </span>
                </Tag>
              )}
              {details?.patient__pulse && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/8226/8226674.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {details?.patient__pulse}/min
                  </span>
                </Tag>
              )}
              {details?.patient__height && details?.patient__height_unit && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/2330/2330995.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {details?.patient__height}
                    {details?.patient__height_unit}
                  </span>
                </Tag>
              )}
              {details?.patient__blood_group && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span style={{ textTransform: "uppercase" }}>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/8879/8879089.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {details?.patient__blood_group}
                  </span>
                </Tag>
              )}
              {details?.patient__refered_by && (
                <Tag
                  color="white"
                  style={{ color: "#747474" }}
                  className="mt-1 py-1"
                >
                  <span>Referred By : {details?.patient__refered_by}</span>
                </Tag>
              )}
              {details?.patient__medical_history?.length > 0 &&
                details?.patient__medical_history?.split(",")?.map((item) => (
                  <Tooltip title="Medical History">
                    <Tag
                      color="white"
                      style={{ color: "#747474" }}
                      className="mt-1 py-1"
                    >
                      <HistoryOutlined className="" />
                      <span>{item}</span>
                    </Tag>
                  </Tooltip>
                ))}
              {details?.patient__allrgy && (
                <Tooltip title="Allergy">
                  <Tag
                    color="white"
                    style={{ color: "#747474" }}
                    className="mt-1 py-1"
                  >
                    {details?.patient__allrgy}
                  </Tag>
                </Tooltip>
              )}
            </Space>
          </MyDesktop>
        </div>
      </div>
      <Space className="mt-1" wrap>
        <Tag
          className="th-14 py-1 th-br-5"
          color="blue"
          icon={<PlusCircleOutlined />}
        >
          New Case Study
        </Tag>
        <Tag
          className="th-14 py-1 th-br-5"
          color="geekblue"
          icon={<ReloadOutlined />}
        >
          Last Case Follow-up/Repeat
        </Tag>
        <Tag
          className="th-14 py-1 th-br-5"
          color="volcano"
          icon={<FilePdfOutlined />}
        >
          Use Template
        </Tag>
        <Tag
          className="th-14 py-1 th-br-5"
          color="green"
          icon={<DollarCircleOutlined />}
        >
          View Payment
        </Tag>
        <Tag
          className="th-14 py-1 th-br-5"
          color="purple"
          icon={<i className="fas fa-skull-crossbones pr-2"></i>}
        >
          Anatomy
        </Tag>
      </Space>
      <div className="mt-3 row">
        <div className="col-md-4">
          <div className="w-100 details_card  th-br-8">
            <div className="d-flex justify-content-between align-items-center  p-2">
              <p className="m-0 th-fw-500 th-14">Electronic Health record</p>
              <Tooltip title="Upload Old Rx, Reports, files">
                <Button size="small" icon={<UploadOutlined />} />
              </Tooltip>
            </div>
            <hr className="m-0 " />
            <div className="p-2 d-flex justify-content-between align-items-center ">
              <div>
                <p className="m-0 th-fw-400 th-12">RA Factor</p>
              </div>
              <Space className=" " align="center">
                <p className="th-12 m-0">22-2-2024</p>
                <Tag color="blue" className="th-12">
                  View
                </Tag>
              </Space>
            </div>
            <hr className="m-0 " />
            <div className="p-2 d-flex justify-content-between align-items-center ">
              <div>
                <p className="m-0 th-fw-400 th-12">RA Factor</p>
              </div>
              <Space className=" " align="center">
                <p className="th-12 m-0">22-2-2024</p>
                <Tag color="blue" className="th-12">
                  View
                </Tag>
              </Space>
            </div>
            <hr className="m-0 " />
            <div className="p-2 d-flex justify-content-between align-items-center ">
              <div>
                <p className="m-0 th-fw-400 th-12">RA Factor</p>
              </div>
              <Space className=" " align="center">
                <p className="th-12 m-0">22-2-2024</p>
                <Tag color="blue" className="th-12">
                  View
                </Tag>
              </Space>
            </div>
            <hr className="m-0 " />
            <div className="p-2 d-flex justify-content-between align-items-center ">
              <div>
                <p className="m-0 th-fw-400 th-12">RA Factor</p>
              </div>
              <Space className=" " align="center">
                <p className="th-12 m-0">22-2-2024</p>
                <Tag color="blue" className="th-12">
                  View
                </Tag>
              </Space>
            </div>
            {/* <hr className="m-0 " /> */}
          </div>
          <div className="w-100 details_card  th-br-8 mt-3">
            <div className="d-flex justify-content-between align-items-center  p-2">
              <p className="m-0 th-fw-500 th-14">Past Vital Trends</p>
            </div>
            <hr className="m-0 " />
            <div className="">
              <table className="w-100 th-12 trend__table">
                <thead>
                  <tr>
                    <td className="p-2" style={{ width: "50%" }}>
                      Vital
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      27 Oct
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      21 Oct
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      14 Oct
                    </td>
                  </tr>
                </thead>
                <tbody className="">
                  <tr>
                    <td className="p-2" style={{ width: "50%" }}>
                      Temperature
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      100°F
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      102°F
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      104°F
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2" style={{ width: "50%" }}>
                      Temperature
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      100°F
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      102°F
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      104°F
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2" style={{ width: "50%" }}>
                      Temperature
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      100°F
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      102°F
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      104°F
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2" style={{ width: "50%" }}>
                      Temperature
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      100°F
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      102°F
                    </td>
                    <td className="text-center" style={{ width: "16%" }}>
                      104°F
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-md-8">
          <PrescriptionHistory
            history={prescriptionHistory}
            patient={{
              appointment_id: details?.id,
              id: details?.patient,
              first_name: details?.patient__first_name,
              middle_name: details?.patient__middle_name,
              last_name: details?.patient__last_name,
              gender: details?.patient__gender,
              age: details?.patient__age,
              blood_group: details?.patient__blood_group,
              weight: details?.patient__weight,
              glucose_level: details?.patient__glucose_level,
              height: details?.patient__height,
              height_unit: details?.patient__height_unit,
              high_bp: details?.patient__high_bp,
              low_bp: details?.patient__low_bp,
              menstrual: details?.patient__menstrual,
              pulse: details?.patient__pulse,
              respiratory_rate: details?.patient__respiratory_rate,
              temperature: details?.patient__temperature,
            }}
          />
        </div>
      </div>
      <VitalModal
        open={vitalModal}
        onClose={() => {
          setVitalModal(false);
        }}
        updateVitals={updateVitals}
        first_name={details?.patient__first_name}
        last_name={details?.patient__last_name}
        gender={details?.patient__gender}
        age={details?.patient__age}
        referred_by={details?.patient__refered_by}
        weight={details?.patient__weight}
        pulse={details?.patient__pulse}
        low_bp={details?.patient__low_bp}
        high_bp={details?.patient__high_bp}
        temperature={details?.patient__temperature}
        respiratory_rate={details?.patient__respiratory_rate}
        height={details?.patient__height}
        height_unit={details?.patient__height_unit}
        menstrual={details?.patient__menstrual}
        glucose_level={details?.patient__glucose_level}
        blood_group={details?.patient__blood_group}
        allrgy={details?.patient__allrgy}
        medical_history={details?.patient__medical_history}
      />
    </div>
  );
}

export default PatientDetails;
