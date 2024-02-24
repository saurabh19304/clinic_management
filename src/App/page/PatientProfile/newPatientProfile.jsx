import {
  LeftOutlined,
  ReloadOutlined,
  RightOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  DatePicker,
  Empty,
  Input,
  Segmented,
  Space,
  Typography,
} from "antd";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import ClickBell from "../../assest/images/click_bell.svg";
import EqueueVector from "../../assest/images/queue_vector.png";
import ArrowVector from "../../assest/images/arrow.png";
import { useData } from "../../../context/data-context";
import axios from "axios";
import PatientCard from "./patientCard";
import PatientSkeleton from "./PatientSkeleton";
import PatientList from "./PatientList";

function PatientProfile() {
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { todaysEqueueCreated, selectedDoctor } = storedData;
  const [selectedTab, setSelectedTab] = useState("Queue");
  const [queueData, setQueueData] = useState([]);
  const [inQueue, setInQueue] = useState([]);
  const [recent, setRecent] = useState([]);
  const [delay, setDelay] = useState([]);
  const [queueLoading, setQueueLoading] = useState(true);
  useEffect(() => {
    if (selectedDate)
      fetchQueue({
        date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
        date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
  }, [selectedDate]);

  // FETCH EQUEUE DATA
  const fetchQueue = (params = {}) => {
    setQueueLoading(true);
    axios
      .get(`/apiV1/appointment-recieved/`, { params: { ...params } })
      .then((res) => {
        setQueueData(res.data);
        setInQueue([
          ...res.data?.accepted?.filter((e) => !e.is_prescription_generated),
          ...res.data?.equeue,
        ]);
        setRecent([
          ...res?.data?.accepted?.filter((e) => e.is_prescription_generated),
        ]);
        setDelay([...res?.data?.delayed]);
      })
      .catch((error) => console.log(error))
      .finally(() => setQueueLoading(false));
  };
  return (
    <div
      className="d-flex w-100 overflow-hidden "
      style={{ overflowY: "hidden" }}
    >
      <div className="" style={{ width: "450px" }}>
        <Card style={{ background: "#F5F5F5", borderColor: "#e5e2e2" }}>
          <Space className="w-100 justify-content-between">
            <Button
              shape="circle"
              type="primary"
              size="small"
              icon={<LeftOutlined />}
              onClick={() => {
                setSelectedDate(dayjs(selectedDate).subtract(1, "days"));
              }}
            />
            <DatePicker
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e);
              }}
              style={{ minWidth: "170px" }}
              format={"DD MMMM YYYY"}
              size="large"
              className="text-center"
              bordered={false}
              suffixIcon={null}
            />
            <Button
              shape="circle"
              type="primary"
              size="small"
              icon={<RightOutlined />}
              onClick={() => {
                setSelectedDate(dayjs(selectedDate).add(1, "days"));
              }}
            />
          </Space>
        </Card>
        <div
          className="mt-3 th-br-8 h-100 d-flex flex-column position-relative"
          style={{
            border: "1px solid #e5e2e2",
            // minHeight: "65vh",
          }}
        >
          <Button
            className="position-absolute"
            shape="circle"
            type="primary"
            size="small"
            icon={<ReloadOutlined spin={queueLoading} />}
            onClick={() => {
              fetchQueue({
                date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
                date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
                doctor: selectedDoctor,
              });
            }}
            style={{ top: 15, right: 15, zIndex: 2 }}
          />
          <Segmented
            options={["Queue", "Recent", "Delay"]}
            className="w-100 px-2 py-2  "
            onChange={(value) => {
              setSelectedTab(value);
            }}
            value={selectedTab}
            size="large"
          />
          <div className="px-2 pb-2" style={{ maxHeight: "100%" }}>
            {queueLoading ? (
              <>
                {Array.from({ length: 4 }, (_, index) => index + 1)?.map(
                  (each) => {
                    return <PatientSkeleton />;
                  }
                )}
              </>
            ) : queueData?.accepted_count == 0 &&
              queueData?.delayed_count == 0 &&
              queueData?.equeue_count == 0 ? (
              <div
                className="mt-4  text-center d-flex flex-column justify-content-between"
                style={{ height: "300px" }}
              >
                <div className=" th-16">
                  Call the patient into the cabin for consult and treatment.
                </div>
                <img
                  src={ClickBell}
                  height={100}
                  alt="clickBell"
                  className=""
                />
                <div className=" th-16">Ring the bell at reception.</div>
              </div>
            ) : (
              <PatientList
                list={
                  selectedTab === "Queue"
                    ? inQueue
                    : selectedTab === "Recent"
                    ? recent
                    : delay
                }
                selectedTab={selectedTab}
              />
            )}
          </div>
        </div>
      </div>
      <div className="w-100 h-100 d-flex flex-column justify-content-between align-items-center">
        <div className="text-center">
          <h3 className="th-primary th-fw-600 ">
            Welcome to Welldone, Dr. Rakesh Nandre
          </h3>
          <div className="mt-2 th-16">
            <p>
              Start by adding patients to the queue or searching for your
              patients on the left sidebar
            </p>
          </div>
        </div>
        <img src={EqueueVector} height={400} alt="equeue" />
        {dayjs().diff(selectedDate, "days") === 0 && (
          <Space className="mt-3">
            {!todaysEqueueCreated && (
              <>
                <Button
                  onClick={() => {
                    dataValue.dispatch({
                      type: "SET_STATE",
                      payload: {
                        key: "openEqueueModal",
                        value: true,
                      },
                    });
                  }}
                  type="primary"
                >
                  Create eQueue
                </Button>
                <img className="mx-3" width={80} src={ArrowVector} />
              </>
            )}
            <Button
              onClick={() => {
                dataValue.dispatch({
                  type: "SET_STATE",
                  payload: {
                    key: "openAppointmentModal",
                    value: true,
                  },
                });
              }}
              type="primary"
            >
              Add Patient
            </Button>
          </Space>
        )}
      </div>
    </div>
  );
}

export default PatientProfile;
