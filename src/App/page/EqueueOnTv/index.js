import React, { useEffect, useState } from "react";
import { useData } from "../../../context/data-context";
import dayjs from "dayjs";
import { format, isSame } from "../../utils/timeProvider";
import axios from "axios";
import { Avatar, Badge, Divider, Spin, message } from "antd";
import QRCode from "qrcode.react";

import Logo from "../../assest/images/welldone.png";
import { useLocation, useSearchParams } from "react-router-dom";

function EqueueOnTv() {
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const [params] = useSearchParams();
  const selectedDoctor = params.get("doctorId");
  const selectedDoctorUserId = params.get("userId");
  const [selectedDoctorDetails, setSelectedDoctorDetails] = useState(null);
  const { selectedBranchDetails } = storedData;

  const [queue, setQueue] = useState(null);
  const [firstEqeueLoad, setFirstEqeueLoad] = useState(true);
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [equeueActive, setEqueueActive] = useState(false);
  useEffect(() => {
    if (firstEqeueLoad) {
      fetchQueue({
        date_gte: format("YYYY-MM-DD"),
        date_lte: format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
      fetchEQueueInfo();
    }
    setFirstEqeueLoad(false);

    const equeTimeOut = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchQueue({
        date_gte: format("YYYY-MM-DD"),
        date_lte: format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
    }, 100000);
    // }, 5000);

    return () => clearInterval(equeTimeOut);
  }, []);

  useEffect(() => {
    fetchDoctorDetails({ user: selectedDoctorUserId });
  }, [selectedDoctorUserId]);

  const fetchDoctorDetails = (params = {}) => {
    axios.get(`/apiV1/team/`, { params: { ...params } }).then((res) => {
      setSelectedDoctorDetails(res?.data[0]);
     console.log('the doctor is--- ', res.data);
     
      
    });
  };

  const fetchEQueueInfo = () => {
    axios
      .get(`/apiV1/e-queue/?doctor=${storedData?.selectedDoctor}`)
      .then((res) => {
        if (res?.data.length > 0) {
          setEqueueActive(
            res?.data?.filter((each) =>
              isSame(dayjs(each?.date), "day")
            )[0]
          );
        } else {
          setEqueueActive({ is_active: true });
        }
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        // setLoading(false);
      });
  };
  // const { doctorSlug, branchSlug } = useParams();
 const doctorSlug =   selectedDoctorDetails?.registration?.doctor_slug
 console.log();
 
 const branchSlug =  selectedDoctorDetails?.registration?.branch_slug
useEffect(() => {
  if (doctorSlug) {
    resolveDoctor();
  }
}, [doctorSlug]);
const resolveDoctor = async () => {
  try {
    const response = await axios.post(
      "/apiV1/qr-resolve/",
      {
        doctor_slug: doctorSlug,
        // branch_slug: branchSlug,
      }
    );

    console.log("QR Resolve:", response.data);
  } catch (error) {
    console.error(
      "QR Resolve failed:",
      error.response?.data || error.message
    );
  }
};

  const fetchQueue = (params = {}) => {
    setLoadingQueue(true);
    axios
      .get(`/apiV1/appointment-received/`, { params: { ...params } })
      .then((res) => {
        setQueue(res.data);
        if (res?.data?.equeue?.length > 0) {
          speakTextWithFemaleVoiceAndSpeed(
            `${res?.data?.equeue[0]?.patient__first_name}`,
            1
          );
        }
      })
      .catch((error) => console.log(error))
      .finally(() => setLoadingQueue(false));
  };

  const PLACEHOLDER_DOC_IMAGE =
    "https://img.freepik.com/free-photo/3d-illustration-young-man-white-shirt-tie-with-glasses_1142-43199.jpg?t=st=1707668674~exp=1707672274~hmac=dd2c882c27c8b7c05d196a9c0cf6c202ec80e23c6aee32114eb5bf455f4b3051&w=740";

  const Qrurl = `https://welldonehealth.in/doctor-details/${selectedDoctorDetails?.registration?.doctor_slug}/${selectedDoctorDetails?.registration?.branch_slug}`;

  function speakText(text) {
    // const speech = new SpeechSynthesisUtterance();
    // speech.text = text;
    // window.speechSynthesis.speak(speech);
    const speech = new SpeechSynthesisUtterance();
    speech.text = text;
    speech.voice = window.speechSynthesis.getVoices()[0]; // Select the first available voice
    window.speechSynthesis.speak(speech);
    speech.rate = 1;
  }
  function findFemaleVoice() {
    const voices = window.speechSynthesis.getVoices();
    for (let i = 0; i < voices.length; i++) {
      if (voices[i].name.includes("female")) {
        return voices[i];
      }
    }

    return null;
  }

  function speakTextWithFemaleVoiceAndSpeed(text, speed) {
    const speech = new SpeechSynthesisUtterance();
    speech.text = text;
    const femaleVoice = findFemaleVoice();
    if (femaleVoice) {
      speech.voice = femaleVoice;
    }
    speech.rate = speed; // Adjust the rate of speech
    window.speechSynthesis.speak(speech);
  }

  return (
    <div
      style={{
        // border: "1px solid red ",
        // background: "red",
        height: "100vh",
      }}
    >
      <div className="bg-primary">
        <div
          className="moving-message py-3 th-20"
          style={{
            color: "#ffffff",
          }}
        >
          Scan the QR to visit the doctor, book an appointment from home, stay
          informed about your treatment at all times.
          <span className="px-5">
            डॉक्टर से मिलने के लिए क्यूआर स्कैन करें, घर से अपॉइंटमेंट बुक करें,
            हर समय अपने उपचार के बारे में सूचित रहें।
          </span>
          <span className="px-5">
            डॉक्टरांना भेटण्यासाठी क्यूआर स्कॅन करा, घरूनच अपॉइंटमेंट बुक करा,
            तुमच्या उपचारांबद्दल नेहमी माहिती ठेवा.
          </span>
        </div>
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
              style={
                {
                  // height: "100vh",
                }
              }
            >
              <div
                className="w-100"
                style={{
                  width: "60%",
                  // border: "1px solid red",
                  height: "100vh",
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
                        : `Doctor is not available - ( ${
                            equeueActive?.reason ?? ""
                          } )`}
                    </h2>
                    <p className="text-center">
                      To view available all the time, Scan the QR, Download the
                      app now
                    </p>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      height: "95vh",
                    }}
                  >
                    {queue?.accepted?.slice(-2)?.map(
                      (each, index) =>
                        !each?.is_prescription_generated && (
                          <div
                            className="d-flex align-items-center  py-3"
                            style={{
                              background: "#ffe48e",
                              borderBottom: "2px solid #beccf1",
                            }}
                          >
                            <div
                              className="px-3  text-center w-100 th-"
                              style={{
                                background: "",
                              }}
                            >
                              <h1 className="p-0  m-0">
                                {each?.patient__first_name ?? ""}{" "}
                                {each?.patient__middle_name ?? ""}{" "}
                                {each?.patient__last_name ?? ""}
                              </h1>
                            </div>
                          </div>
                        )
                    )}
                    {queue?.equeue?.slice(0, 6)?.map((each, index) => (
                      <div
                        className="d-flex align-items-center justify-content-evenly p-3 px-5 "
                        style={{
                          borderBottom: "2px solid #beccf1",
                          // flex: 1,
                        }}
                      >
                        <div className="px-3 w-100">
                          <h1 className="p-0  m-0">
                            ({index + 1}) {each?.patient__first_name ?? ""}{" "}
                            {each?.patient__middle_name ?? ""}{" "}
                            {each?.patient__last_name ?? ""}
                          </h1>
                        </div>
                        <div
                          className="p-3 ml-1"
                          style={{
                            borderRadius: "50%",
                            background: index == 0 ? "red" : "#00549D",
                          }}
                        >
                          <Avatar
                            size="default"
                            style={{
                              background: index == 0 ? "red" : "#00549D",
                              borderRadius: "50%",
                            }}
                          >
                            <p className="th-24">{each?.equeue_no}</p>
                          </Avatar>
                        </div>
                        <div className="mx-2 border rounded-circle p-2 th-bg-grey-1">
                          <i
                            className="fas fa-volume-up th-34 th-pointer "
                            onClick={() =>
                              speakTextWithFemaleVoiceAndSpeed(
                                `${each?.patient__first_name}`,
                                1
                              )
                            }
                          ></i>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div
                className="d-flex flex-column align-items-center justify-content-center  px-5 py-2 bg-white "
                style={{
                  width: "40%",
                  height: "calc(100vh - 40px)",
                }}
              >
                <div
                  style={{
                    width: "200px",
                    height: "200px",
                    borderRadius: "50%",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    backgroundImage: `url(${
                      selectedDoctorDetails?.registration?.profile_picture ??
                      PLACEHOLDER_DOC_IMAGE
                    })`,
                  }}
                  className="shadow-lg"
                />
                <h2
                  className="text-center mt-2"
                  style={{
                    color: "#1D5F99",
                  }}
                >{`Dr. ${selectedDoctorDetails?.registration?.name ?? ""}`}</h2>
                <p
                  className="text-center"
                  style={{
                    color: "#1D5F99",
                  }}
                >
                  {selectedDoctorDetails?.registration?.practice_specialty}
                </p>
                <img
                  // src={docSetting?.logo}
                  className="my-2"
                  src={Logo}
                  height="80px"
                  width="180px"
                  alt="logo"
                />
                <div
                  className=""
                  style={
                    {
                      // width: "200px",
                    }
                  }
                >
                  <QRCode
                    value={Qrurl}
                    style={{
                      width: "180px",
                      height: "180px",
                    }}
                    // className="qr-code"
                  />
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
