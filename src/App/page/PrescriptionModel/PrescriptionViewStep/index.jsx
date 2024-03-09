import React from "react";
import PrescriptionPreview from "../PrescriptionPreview";
import "../index.css";
import { Avatar, Button, Input, Space, Tag } from "antd";
import {
  HeatMapOutlined,
  LeftOutlined,
  PhoneOutlined,
  PlusOutlined,
  PrinterOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import getRandomColor from "../../../component/UtilComponents/getRandomColor";
function PrescriptionViewStep({
  appointment_number,
  patient,
  doctor,
  vitalSigns,
  diagnosis,
  summary,
  prescription,
  clinicDetails,
  selectedFormat,
  layout,
  instruction,
  tests,
  layoutMargin,
  observation,
  symptoms,
  revisit,
  advice,
  date,
  image,
  editAgain,
  printAndSave,
}) {
  return (
    <>
      <div className="d-flex justify-content-between px-2">
        <div className="">
          <Button onClick={editAgain} icon={<LeftOutlined />}>
            Edit Again
          </Button>
        </div>
        <Space className="">
          <Button icon={<SaveOutlined />}>Save</Button>
          <Button
            icon={<PrinterOutlined />}
            onClick={printAndSave}
            type="primary"
          >
            Print
          </Button>
        </Space>
      </div>
      <div className=" row px-3">
        <div className="col-md-8 p-2">
          <div
            className="th-br-8 card th-hidden-scrollbar shadow-sm"
            style={{ maxHeight: "77vh", overflowY: "scroll" }}
          >
            <PrescriptionPreview
              appointment_number={appointment_number}
              patient={patient}
              doctor={doctor}
              vitalSigns={vitalSigns}
              diagnosis={diagnosis}
              summary={summary}
              prescription={prescription}
              clinicDetails={clinicDetails}
              selectedFormat={selectedFormat}
              layout={layout}
              instruction={instruction}
              tests={tests}
              layoutMargin={layoutMargin}
              observation={observation}
              symptoms={symptoms}
              revisit={revisit}
              advice={advice}
              date={date}
              image={image}
            />
          </div>
        </div>
        <div className="p-2 col-md-4">
          <div className="card p-2 th-br-8 shadow-sm h-100">
            <div className="d-flex justify-content-between align-items-center flex-wrap mt-2">
              <h5>Doctor Referral Card</h5>
              <Button icon={<PlusOutlined />}>Create</Button>
            </div>
            <div className="mt-3">
              <Input
                size="large"
                placeholder="Search and add Doctor"
                className="w-100"
              />
            </div>
            <div className="doctor_cards_container mt-3">
              <div className="details_card th-br-8 doctor_card">
                <div className="p-2">
                  <div className="th-16 th-fw-500">Dr. Rakesh Nandre</div>
                  <div className="">Pune, 9876543210</div>
                </div>
                <hr className="m-0" />
                <div className="mt-1 px-2 pb-2 th-16 th-fw-400">
                  Shree Hospital
                </div>
              </div>
              <div className="details_card th-br-8 doctor_card">
                <div className="p-2">
                  <div className="th-16 th-fw-500">Dr. Rakesh Nandre</div>
                  <div className="">Pune, 9876543210</div>
                </div>
                <hr className="m-0" />
                <div className="mt-1 px-2 pb-2 th-16 th-fw-400">
                  Shree Hospital
                </div>
              </div>
            </div>

            <div className="details_card w-100  mt-3 th-br-8">
              <div className="p-2">
                <Space>
                  <Avatar
                    src={`https://dev-welldone.s3.amazonaws.com/welldone/images/WhatsApp_Image_2023-07-28_at_4.50.48_PM.jpeg`}
                    size={60}
                  />
                  <div>
                    <div className="th-18 th-fw-500">
                      Dr Jeevan Murarilal Sharma
                    </div>
                    <Space wrap>
                      <Tag color={getRandomColor(1)}>
                        <i className="fas fa-graduation-cap"></i> MBBS
                      </Tag>
                      <Tag color={getRandomColor(2)}>
                        <i className="fas fa-graduation-cap"></i> Dip. Health
                        Child
                      </Tag>
                      <Tag color={getRandomColor(3)}>
                        <i class="fas fa-briefcase "></i> 7 Years Overall
                        Experience
                      </Tag>
                    </Space>
                  </div>
                </Space>
                <div className="pt-1 th-12">
                  <i class="fas fa-hospital th-secondary pr-1"></i>
                  Sanjiv Balrugnalaya, Sakri
                </div>
                <div className="pt-1 th-12">
                  <i className="fas fa-map-marker text-danger pr-1"></i>{" "}
                  Dr,B.D.Ahirrao Memorial Hospital (Baba Ahirrao) Dhule
                  Road, 424304
                </div>
              </div>
              <hr className="m-0" />
              <div className="d-flex justify-content-between p-2">
                <div className="">
                  <PhoneOutlined rotate={90} className="pr-1" /> 9876543210
                </div>
                <div className="">
                  <HeatMapOutlined className="pr-1" /> View on map
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default PrescriptionViewStep;
