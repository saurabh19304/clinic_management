import React, { useEffect, useState } from "react";
import { useData } from "../../../context/data-context";
import dayjs from "dayjs";
import axios from "axios";
import { Avatar, Badge, Divider, Spin, message } from "antd";
import QRCode from "qrcode.react";

import Logo from "../../assest/images/welldone.png";

function EqueueOnTv() {
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctor, selectedDoctorDetails, selectedBranchDetails } =
    storedData;
  const Qrurl = `https://play.google.com/store/apps/details?id=com.welldone.welldone_app`;

  const [queue, setQueue] = useState(null);
  const [firstEqeueLoad, setFirstEqeueLoad] = useState(true);
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [equeueActive, setEqueueActive] = useState(false);
  const [docSetting, setDocSetting] = useState([]);
  useEffect(() => {
    if (firstEqeueLoad) {
      fetchQueue({
        date_gte: dayjs().format("YYYY-MM-DD"),
        date_lte: dayjs().format("YYYY-MM-DD"),

        // date_gte: "22024-02-12",
        // date_lte: "22024-02-12",

        doctor: selectedDoctor,
      });
      fetchMasterSetting({ doctor: selectedDoctor });
      fetchEQueueInfo();
    }
    setFirstEqeueLoad(false);

    const equeTimeOut = setInterval(() => {
      fetchQueue({
        date_gte: dayjs().format("YYYY-MM-DD"),
        date_lte: dayjs().format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
    }, 100000);

    return () => clearInterval(equeTimeOut);
  }, []);

  const fetchEQueueInfo = () => {
    // setLoading(true);

    axios
      .get(`/apiV1/e-queue/?doctor=${storedData?.selectedDoctor}`)
      .then((res) => {
        console.log(res?.data, "res of get equeue");
        setEqueueActive(
          res?.data?.filter((each) =>
            dayjs(each?.date).isSame(dayjs().format("YYYY-MM-DD"), "day")
          )[0]
        );
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        // setLoading(false);
      });
  };

  const fetchMasterSetting = (params = {}) => {
    axios
      .get("/apiV1/master-settings/", { params: { ...params } })
      .then((res) => {
        setDocSetting(res?.data[0]);
        console.log(res?.data[0], "doc info");
      })
      .catch((err) => console.log(err, "err of master setting"));
  };

  const fetchQueue = (params = {}) => {
    setLoadingQueue(true);
    axios
      .get(`/apiV1/appointment-recieved/`, { params: { ...params } })
      .then((res) => {
        setQueue(res.data);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoadingQueue(false));
  };
  console.log(equeueActive, "equeueActive");
  return (
    <div
      style={{
        // border: "1px solid red ",
        background: "red",
        // height: "100vh",
      }}
    >
      <div
        className="moving-message"
        style={{
          color: "#ffffff",
        }}
      >
        Scan the QR to visit the doctor, book an appointment from home, stay
        informed about your treatment at all times.
        <span className="px-2">
          डॉक्टर से मिलने के लिए क्यूआर स्कैन करें, घर से अपॉइंटमेंट बुक करें,
          हर समय अपने उपचार के बारे में सूचित रहें।
        </span>
        <span className="px-2">
          डॉक्टरांना भेटण्यासाठी क्यूआर स्कॅन करा, घरूनच अपॉइंटमेंट बुक करा,
          तुमच्या उपचारांबद्दल नेहमी माहिती ठेवा.
        </span>
      </div>
      <div className="d-flex flex-column justify-content-center align-items-center w-100">
        <div
          className="d-flex flex-column justify-content-center align-items-center border th-br-10 w-100 "
          style={{
            backgroundColor: "#edf7fc",
          }}
        >
          {loadingQueue ? (
            <Spin />
          ) : (
            <div
              className="d-flex w-100"
              style={{
                height: "90vh",
              }}
            >
              <div
                className="w-100"
                style={{
                  width: "60%",
                  // border: "1px solid red",
                  overflowY: "scroll",
                }}
              >
                {!queue?.equeue?.length > 0 ? (
                  <div
                    className="d-flex flex-column align-items-center justify-content-around h-100 p-1"
                    style={{
                      color: "#1D5F99",
                    }}
                  >
                    <h1 className="text-center">
                      {`${selectedBranchDetails?.establishment_name}`}
                    </h1>
                    {equeueActive?.is_active ? (
                      <div
                        className="d-flex px-2 justify-content-center align-items-center"
                        style={{
                          border: "5px solid lightgreen",
                          borderRadius: "50px",
                          background: "#ffffff",
                        }}
                      >
                        <div
                          className="p-3 mr-2"
                          style={{
                            borderRadius: "50px",
                            background: "lightgreen",
                          }}
                        ></div>
                        <h2
                          style={{
                            color: "lightgreen",
                          }}
                        >
                          OPEN
                        </h2>
                      </div>
                    ) : (
                      <div
                        className="d-flex px-2 justify-content-center align-items-center"
                        style={{
                          border: "5px solid red",
                          borderRadius: "50px",
                          background: "#ffffff",
                        }}
                      >
                        <h2
                          style={{
                            color: "red",
                          }}
                        >
                          Close
                        </h2>
                        <div
                          className="p-3 ml-2"
                          style={{
                            borderRadius: "50px",
                            background: "red",
                          }}
                        ></div>
                      </div>
                    )}
                    <h2>
                      {equeueActive?.is_active
                        ? "Doctor is available"
                        : `Doctor is not available - ( ${equeueActive?.reason} )`}
                    </h2>
                    <p className="text-center">
                      To view available all the time, Scan the QR, Download the
                      app now
                    </p>
                  </div>
                ) : (
                  <>
                    {queue?.accepted?.slice(0, 2)?.map((each, index) => (
                      <div
                        className="d-flex align-items-center th-bg-yellow  py-4"
                        style={{
                          borderBottom: "2px solid #beccf1",
                        }}
                      >
                        <div
                          className="px-3  text-center w-100 th-"
                          style={{
                            background: "",
                          }}
                        >
                          <h3 className="p-0  m-0">
                            {each?.patient__first_name}{" "}
                            {each?.patient__middle_name}{" "}
                            {each?.patient__last_name}
                          </h3>
                        </div>
                      </div>
                    ))}
                    {queue?.equeue?.slice(0, 6)?.map((each, index) => (
                      <div
                        className="d-flex align-items-center -1 py-4"
                        style={{
                          borderBottom: "2px solid #beccf1",
                        }}
                      >
                        <Avatar
                          className="ml-2"
                          size={60}
                          style={{
                            background: index == 0 ? "red" : "#00549D",
                            borderRadius: "50%",
                          }}
                        >
                          <p className="th-24">{index + 1}</p>
                        </Avatar>

                        <div className="px-3  text-center w-100">
                          <h3 className="p-0  m-0">
                            {each?.patient__first_name}{" "}
                            {each?.patient__middle_name}{" "}
                            {each?.patient__last_name}
                          </h3>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
              <div
                className="co-md-8 d-flex flex-column justify-content-center align-items-center px-2 bg-white"
                style={{
                  width: "40%",
                }}
              >
                <div
                  style={{
                    borderRadius: "50%",
                    border: "4px solid red",
                    height: "180px",
                    width: "200px",
                    overflow: "hidden",
                  }}
                >
                  <img
                    src={
                      "https://cdn3d.iconscout.com/3d/premium/thumb/doctor-avatar-10107433-8179550.png?f=webp"
                    }
                    height="180px"
                    // width="200px"
                    alt="doc_img"
                  />
                </div>
                <h2
                  className="text-center"
                  style={{
                    color: "#1D5F99",
                  }}
                >{`Dr. ${selectedDoctorDetails?.first_name} ${selectedDoctorDetails?.middle_name} ${selectedDoctorDetails?.last_name}`}</h2>
                <p
                  className="text-center mt-1"
                  style={{
                    color: "#1D5F99",
                  }}
                >
                  {selectedDoctorDetails?.speciality_treatment}
                </p>
                <img
                  // src={docSetting?.logo}
                  className="my-2"
                  src={Logo}
                  height="80px"
                  width="200px"
                  alt="doc_img"
                />
                <div
                  className=""
                  style={
                    {
                      // width: "200px",
                    }
                  }
                >
                  <QRCode value={Qrurl} className="qr-code" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EqueueOnTv;
