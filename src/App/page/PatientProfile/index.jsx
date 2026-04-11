// import {
//   Avatar,
//   Button,
//   Collapse,
//   Empty,
//   Modal,
//   Space,
//   Spin,
//   Table,
//   Tabs,
//   Tag,
//   message,
// } from "antd";
// import React, { useEffect, useState } from "react";
// import { useData } from "../../../context/data-context";
// import dayjs from "dayjs";
// import { format, subtract } from "../../utils/timeProvider";
// import axios from "axios";
// import {
//   CaretRightOutlined,
//   HistoryOutlined,
//   PlusOutlined,
//   PrinterFilled,
// } from "@ant-design/icons";
// import PrescriptionPreview from "../PrescriptionModel/PrescriptionPreview";
// import { useNavigate } from "react-router-dom";
// import ReactDOMServer from "react-dom/server";

// // Helper function to safely format dates
// const formatDate = (dateString) => {
//   if (!dateString) return "N/A";
//   try {
//     return dayjs(dateString).format("DD MMM YYYY");
//   } catch (error) {
//     console.error("Date formatting error:", error);
//     return "N/A";
//   }
// };

// function PatientProfile() {
//   const dataValue = useData();
//   const navigate = useNavigate();
//   const storedData = dataValue?.dataState;
//   const { selectedDoctor, selectedBranch } = storedData;
//   const layoutMargin = dataValue?.dataState?.layoutTopMargin;
//   const layoutLogo = dataValue?.dataState?.layoutLogo;
//   const pageSize = dataValue?.dataState?.pageSize;
//   console.log({ pageSize });
//   const [selectedTab, setSelectedTab] = useState("0");
//   const [recentQueue, setRecentQueue] = useState([]);
//   const [todayQueue, setTodayQueue] = useState([]);
//   const [allQueue, setAllQueue] = useState([]);
//   const [recentLoading, setRecentLoading] = useState(false);
//   const [allLoading, setAllLoading] = useState(false);
//   const [todayLoading, setTodayLoading] = useState(true);
//   const [patient, setPatient] = useState();
//   const [history, setHistory] = useState([]);
//   const [historyModal, setHistoryModal] = useState(false);
//   const [noData, setNoData] = useState(true);
//   const [historyLoading, setHistoryLoading] = useState(false);

//   useEffect(() => {
//     fetchTodayQueue({
//       date_gte: format("YYYY-MM-DD"),
//       date_lte: format("YYYY-MM-DD"),
//       doctor: selectedDoctor,
//     });
    
//   }, []);

//   // FETCH EQUEUE DATA
//   const fetchTodayQueue = (params = {}) => {
//     setTodayLoading(true);
//     axios
//       .get(`/apiV1/appointment-received/`, { params: { ...params } })
//       .then((res) => {
//         setTodayQueue(
//           res.data?.accepted?.filter(
//             ({ is_prescription_generated }) => !is_prescription_generated
//           )
//         );
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setTodayLoading(false));
//   };

//   const fetchRecentQueue = (params = {}) => {
//     setRecentLoading(true);
//     axios
//       .get(`/apiV1/appointment-received/`, { params: { ...params } })
//       .then((res) => {
//         setRecentQueue(
//           res.data?.accepted?.filter(
//             ({ is_prescription_generated }) => is_prescription_generated
//           )
//         );
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setRecentLoading(false));
//   };

//   const fetchAllQueue = (params = {}) => {
//     setAllLoading(true);
//     axios
//       .get(`/apiV1/appointment-received/`, { params: { ...params } })
//       .then((res) => {
//         setRecentQueue(res.data?.accepted);
//       })
//       .catch((error) => console.log(error))
//       .finally(() => setAllLoading(false));
//   };

//   const fetchPrescriptionHistory = (params = {}) => {
//     setHistoryLoading(true);
//     axios
//       .get(`apiV1/prescription/`, { params: { ...params } })
//       .then((res) => {
//         setHistory(res?.data);
//         if (res?.data?.length === 0) {
//           setNoData(true);
//         } else {
//           setNoData(false);
//         }
//       })
//       .catch((err) => {
//         message.error(err?.response?.data?.message ?? "Something Went Wrong!");
//       })
//       .finally(() => {
//         setHistoryLoading(false);
//       });
//   };

//   const columns = [
//     {
//       title: "Patient Name",
//       key: "patient__first_name",
//       render: (data) => (
//         <div className="">
//           <Avatar>{data?.patient__first_name?.substring(0, 1)}</Avatar>
//           <span className="pl-2">
//             {[
//               data?.patient__first_name ?? "",
//               data?.patient__middle_name ?? "",
//               data?.patient__last_name ?? "",
//             ]?.join(" ")}
//           </span>
//         </div>
//       ),
//     },
//     {
//       title: "Date",
//       key: "appointment_date",
//       dataIndex: "appointment_date",
//       render: (date) => formatDate(date), // This should fix the "Invalid Date" in the table
//     },
//     {
//       title: "Patient Age",
//       key: "patient__age",
//       dataIndex: "patient__age",
//     },
//     {
//       title: "Doctor Name",
//       key: "doctor__first_name",
//       render: (data) => [
//         data?.doctor__suffix ?? "",
//         data?.doctor__first_name ?? "",
//         data?.doctor__middle_name ?? "",
//         data?.doctor__last_name ?? "",
//       ]
//         .filter(Boolean)
//         .join(" "),
//     },
//     {
//       title: "Services Opted",
//       key: "services_opted",
//       dataIndex: "services_opted",
//       render: (services) => {
//         if (!services) return "N/A";
//         try {
//           const parsed = JSON.parse(services);
//           return Array.isArray(parsed) 
//             ? parsed.map(s => s.service).join(", ")
//             : "N/A";
//         } catch {
//           return "N/A";
//         }
//       },
//     },
//     {
//       title: "Action",
//       key: "action",
//       render: (data) => (
//         <Space>
//           <Tag
//             onClick={() => {
//               setPatient({
//                 appointment_id: data?.id,
//                 id: data?.patient,
//                 first_name: data?.patient__first_name,
//                 middle_name: data?.patient__middle_name,
//                 last_name: data?.patient__last_name,
//                 gender: data?.patient__gender,
//                 age: data?.patient__age,
//                 blood_group: data?.patient__blood_group,
//                 weight: data?.patient__weight,
//                 glucose_level: data?.patient__glucose_level,
//                 height: data?.patient__height,
//                 height_unit: data?.patient__height_unit,
//                 high_bp: data?.patient__high_bp,
//                 low_bp: data?.patient__low_bp,
//                 menstrual: data?.patient__menstrual,
//                 pulse: data?.patient__pulse,
//                 respiratory_rate: data?.patient__respiratory_rate,
//                 temperature: data?.patient__temperature,
//               });
//               setHistoryModal(true);
//               fetchPrescriptionHistory({
//                 patient: data?.patient,
//                 doctor: dataValue?.dataState?.selectedDoctor,
//               });
//             }}
//             icon={<HistoryOutlined />}
//             role="button"
//           >
//             History
//           </Tag>
//         </Space>
//       ),
//     },
//   ];

//   const getHistoryItems = () => {
//     const arr = [];
//     for (let i = 0; i < history?.length; i++) {
//       let obj = {
//         key: i + 1,
//         label: dayjs(history[i]?.created_at).format("D MMMM, YYYY"),
//         style: {
//           marginBottom: 24,
//           borderRadius: 10,
//           border: "none",
//         },
//       };

//       let children = null;
//       let { prescription } = history[i];
//       if (
//         history[i]?.prescription &&
//         typeof history[i]?.prescription === "object"
//       ) {
//         children = (
//           <div className="position-relative">
//             <div
//               className="text-right position-absolute"
//               style={{
//                 top: 10,
//                 right: 45,
//               }}
//             >
//               <Button
//                 type="primary"
//                 shape="circle"
//                 icon={<PrinterFilled />}
//                 onClick={() => {
//                   const printContents =
//                     document.getElementById("prescription").innerHTML;
//                   const newWindow = window.open("", "_blank");
//                   newWindow.document.write(`
//                 <html>
//                   <head>
//                     <title>Print Window</title>
//                     <link rel="stylesheet" type="text/css" href="./PrescriptionPreview/index.css">
//                     <style>
//                       /* Apply print-specific styles here */
//                       @page {
//                         size: ${pageSize};
//                       }                      
//                       @media print {
//                         body {
//                           background-color: white;
//                         }
//                         .container{
//                           /* border: 1px solid black; */
//                               width: 100%;
//                               /* height: 100vh; */
                      
//                       font-family: 'Inter', sans-serif;
//                             }
//                             .image-table {
//                           border-collapse: collapse;
//                           width: 100%;
//                           padding: 5%;
//                         }
                      
//                         .image-table tr td {
//                           padding: 10px;
//                           text-align: -webkit-right;
//                           vertical-align: bottom;
//                         }
                      
//                         .image-table tr td img {
//                           display: block;
//                           height: 100px;
//                           src:url(https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png);
//                         }
                      
//                         .image-table tr td h1{
//                             padding: 0;
//                             margin: 0;
//                         }

//                         .th-layout-margin{
//                           margin-top: ${layoutMargin}px;
//                         }
                      
//                         .bill-to-table{
//                             width: 100%;
//                             border: 1;
//                         }
                      
//                         .all-border{
//                           border: 1px solid black;
//                         }
                      
//                         .no-border{
//                           border: none;
//                         }
                      
//                         .left-border{
//                           border-left: 1px solid black;
//                         }
                      
//                         .right-border{
//                           border-right: 1px solid black;
//                         }
                      
//                         .bottom-border{
//                           border-bottom: 1px solid black;
//                         }
                      
//                         .top-border{
//                           border-top: 1px solid black;
//                         }
                      
//                         .no-left-border{
//                           border-left: none;
//                         }
                      
//                         .no-right-border{
//                           border-right: none;
//                         }
                      
//                         .no-top-border{
//                           border-top: none;
//                         }
                      
//                         .no-bottom-border{
//                           border-bottom: none;
//                         }
                      
//                         p{
//                           margin-top: 0.5rem !important;
//                           margin: 0px;
//                           font-size: 14px !important;
//                         }
                      
//                         .p-1{
//                           padding: 0.3rem !important;
//                           padding-right: 1.5rem !important;
//                         }
                      
//                         .bg-color{
//                           background: #f4f4f4;
//                         }
                      
//                         @media print {
//                           .bg-color{
//                           background: white;
//                         }
                      
//                         }
                      
//                         .th-red-line{
//                         /* margin-top: 20px; */
//                         background-color: #FE0000;
//                         height: 1.5px;
//                       }
//                       .th-blue-line{
//                         /* margin-bottom: 20px; */
//                         background-color: #01549A;
//                         height: 3px;
//                       }
                      
//                       .th-black-line{
//                         margin-top: 15px;
//                         margin-bottom: 15px;
//                         background-color: #ABABAB;
//                         height: 2px;
//                       }
//                       }
//                     </style>
//                   </head>
//                   <body>
//                     <!-- Add the content you want to print here -->
//                     ${ReactDOMServer.renderToString(
//                       <PrescriptionPreview
//                         layoutMargin={layoutMargin}
//                         patient={patient}
//                         doctor={dataValue?.dataState?.selectedDoctorDetails}
//                         vitalSigns={prescription?.vital_sign ?? patient}
//                         diagnosis={prescription?.diagnosis}
//                         summary={prescription?.summary}
//                         prescription={prescription?.prescription ?? []}
//                         clinicDetails={
//                           dataValue?.dataState?.selectedBranchDetails
//                         }
//                         selectedFormat={
//                           dataValue?.dataState?.prescriptionFormat
//                         }
//                         instruction={prescription?.instruction}
//                         tests={prescription?.lab_test?.map((e) => e.name)}
//                         revisit={prescription?.next_follow_up || "No Follow Up"}
//                         advice={prescription?.advice}
//                         layout={dataValue?.dataState?.prescriptionLayout}
//                         findings={prescription?.findings}
//                         observations={prescription?.observations}
//                         symptoms={prescription?.symptoms}
//                         date={dayjs(history[i]?.created_at).format(
//                           "D MMMM, YYYY"
//                         )}
//                         appointment_number={
//                           history[i]?.appointment__appointment_number
//                         }
//                         image={
//                           layoutLogo ??
//                           `https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png`
//                         }
//                         pageSize={pageSize}
//                       />
//                     )}
//                   </body>
//                 </html>
//               `);
//                   newWindow.document.close();
//                   newWindow.print();
//                   newWindow.close();
//                 }}
//               />
//             </div>
//             <PrescriptionPreview
//               appointment_number={history[i]?.appointment__appointment_number}
//               layoutMargin={layoutMargin}
//               patient={patient}
//               doctor={dataValue?.dataState?.selectedDoctorDetails}
//               vitalSigns={prescription?.vital_sign}
//               diagnosis={prescription?.diagnosis}
//               summary={prescription?.summary}
//               prescription={prescription?.prescription ?? []}
//               clinicDetails={dataValue?.dataState?.selectedBranchDetails}
//               selectedFormat={dataValue?.dataState?.prescriptionFormat}
//               instruction={prescription?.instruction}
//               tests={prescription?.lab_test?.map((e) => e.name)}
//               revisit={prescription?.next_follow_up || "No Follow Up"}
//               advice={prescription?.advice}
//               findings={prescription?.findings}
//               observations={prescription?.observations}
//               symptoms={prescription?.symptoms}
//               date={dayjs(history[i]?.created_at).format("D MMMM, YYYY")}
//               image={
//                 layoutLogo ??
//                 `https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png`
//               }
//               layout={dataValue?.dataState?.prescriptionLayout}
//             />
//           </div>
//         );
//       } else {
//         children = <span>No Data Found</span>;
//       }
//       obj.children = children;
//       arr.push(obj);
//     }
//     return arr;
//   };

//   return (
//     <React.Fragment>
//       <h6>Patient Procedure</h6>
//       <Tabs
//         onChange={(key) => {
//           setSelectedTab(key);
//           if (key == 0) {
//             fetchTodayQueue({
//               date_gte: format("YYYY-MM-DD"),
//               date_lte: format("YYYY-MM-DD"),
//               doctor: selectedDoctor,
//             });
//           } else if (key == 1) {
//             fetchRecentQueue({
//               date_gte: subtract(7, "days").format("YYYY-MM-DD"),
//               date_lte: format("YYYY-MM-DD"),
//               doctor: selectedDoctor,
//             });
//           } else {
//             fetchAllQueue({
//               doctor: selectedDoctor,
//             });
//           }
//         }}
//         activeKey={selectedTab}
//         defaultActiveKey="0"
//         size={"large"}
//       >
//         <Tabs.TabPane tab="Today " key={"0"}>
//           <Table
//             scroll={{ x: "max-content" }}
//             columns={columns}
//             loading={todayLoading}
//             dataSource={todayQueue}
//           />
//         </Tabs.TabPane>
//         <Tabs.TabPane tab="Recently Completed" key={"1"}>
//           <Table
//             scroll={{ x: "max-content" }}
//             columns={columns}
//             loading={recentLoading}
//             dataSource={recentQueue}
//           />
//         </Tabs.TabPane>
//         {/* <Tabs.TabPane tab="All" key={"2"}></Tabs.TabPane> */}
//       </Tabs>
//       <Modal
//         open={historyModal}
//         onCancel={() => {
//           setHistoryModal(false);
//         }}
//         title={
//           <Space>
//             <h5>Prescription History</h5>
//             <Button
//               onClick={() => {
//                 navigate(`/prescription`, {
//                   state: {
//                     patient: patient,
//                   },
//                 });
//               }}
//               type="primary"
//               icon={<PlusOutlined />}
//               size={"small"}
//             >
//               New Case Study
//             </Button>
//           </Space>
//         }
//         width={window.innerWidth}
//         className="th-full-screen-modal"
//         footer={null}
//       >
//         {!historyLoading ? (
//           noData ? (
//             <Empty />
//           ) : (
//             <Collapse
//               bordered={false}
//               defaultActiveKey={[]}
//               expandIcon={({ isActive }) => (
//                 <CaretRightOutlined rotate={isActive ? 90 : 0} />
//               )}
//               items={getHistoryItems(history)}
//             />
//           )
//         ) : (
//           <div
//             className="d-flex justify-content-center align-items-center w-100"
//             style={{
//               height: "200px",
//             }}
//           >
//             <Spin />
//           </div>
//         )}
//       </Modal>
//     </React.Fragment>
//   );
// }

// export default PatientProfile;



import {
  Avatar,
  Button,
  Collapse,
  Empty,
  Modal,
  Space,
  Spin,
  Table,
  Tabs,
  Tag,
  message,
} from "antd";
import React, { useEffect, useState } from "react";
import { useData } from "../../../context/data-context";
import dayjs from "dayjs";
import { format, subtract } from "../../utils/timeProvider";
import axios from "axios";
import {
  HistoryOutlined,
  PlusOutlined,
  PrinterFilled,
} from "@ant-design/icons";
import PrescriptionPreview from "../PrescriptionModel/PrescriptionPreview";
import { useNavigate } from "react-router-dom";
import ReactDOMServer from "react-dom/server";
import AccordionTriangleArrow from "../../assest/images/dashboard/accordion_triangle_arrow.svg";
function PatientProfile() {
  const dataValue = useData();
  // const authDate = useAuth();
  const navigate = useNavigate();
  const storedData = dataValue?.dataState;
  const { selectedDoctor, selectedBranch } = storedData;
  const layoutMargin = dataValue?.dataState?.layoutTopMargin;
  const layoutLogo = dataValue?.dataState?.layoutLogo;
  const pageSize = dataValue?.dataState?.pageSize;
  console.log({ pageSize });
  const [selectedTab, setSelectedTab] = useState("0");
  const [recentQueue, setRecentQueue] = useState([]);
  const [todayQueue, setTodayQueue] = useState([]);
  const [allQueue, setAllQueue] = useState([]);
  const [recentLoading, setRecentLoading] = useState(false);
  const [allLoading, setAllLoading] = useState(false);
  const [todayLoading, setTodayLoading] = useState(true);
  const [patient, setPatient] = useState();
  const [history, setHistory] = useState([]);
  const [historyModal, setHistoryModal] = useState(false);
  const [noData, setNoData] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  useEffect(() => {
    fetchTodayQueue({
      date_gte: format("YYYY-MM-DD"),
      date_lte: format("YYYY-MM-DD"),
      doctor: selectedDoctor,
    });
  }, []);
  // FETCH EQUEUE DATA
  const fetchTodayQueue = (params = {}) => {
    setTodayLoading(true);
    axios
      .get(`/apiV1/appointment-received/`, { params: { ...params } })
      .then((res) => {
        setTodayQueue(
          res.data?.accepted?.filter(
            ({ is_prescription_generated }) => !is_prescription_generated
          )
        );
      })
      .catch((error) => console.log(error))
      .finally(() => setTodayLoading(false));
  };

  const fetchRecentQueue = (params = {}) => {
    setRecentLoading(true);
    axios
      .get(`/apiV1/appointment-received/`, { params: { ...params } })
      .then((res) => {
        setRecentQueue(
          res.data?.accepted?.filter(
            ({ is_prescription_generated }) => is_prescription_generated
          )
        );
      })
      .catch((error) => console.log(error))
      .finally(() => setRecentLoading(false));
  };

  const fetchAllQueue = (params = {}) => {
    setAllLoading(true);
    axios
      .get(`/apiV1/appointment-received/`, { params: { ...params } })
      .then((res) => {
        setRecentQueue(res.data?.accepted);
      })
      .catch((error) => console.log(error))
      .finally(() => setAllLoading(false));
  };

  const fetchPrescriptionHistory = (params = {}) => {
    setHistoryLoading(true);
    axios
      .get(`apiV1/prescription/`, { params: { ...params } })
      .then((res) => {
        setHistory(res?.data);
        if (res?.data?.length === 0) {
          setNoData(true);
        } else {
          setNoData(false);
        }
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something Went Wrong!");
      })
      .finally(() => {
        setHistoryLoading(false);
      });
  };

  const handleRestoreSection = (section, prescription) => {
    const payload = { section };
    switch (section) {
      case 'symptoms': {
        payload.symptoms_data = prescription?.symptoms_data || [];
        payload.symptoms_json = prescription?.symptoms_json || [];
        break;
      }
      case 'observations': {
        const flat = Array.isArray(prescription?.observation) ? prescription.observation : [];
        const nested = Array.isArray(prescription?.observation_str) ? prescription.observation_str.flat() : [];
        payload.observations = (flat?.length ? flat : nested) || [];
        break;
      }
      case 'diagnosis': {
        payload.diagnosis_data = prescription?.diagnosis_data || [];
        break;
      }
      case 'medicines': {
        payload.medicine_data = prescription?.medicine_data || [];
        payload.medicine_json = prescription?.medicine_json || [];
        break;
      }
      case 'investigations': {
        payload.investigation = prescription?.investigation || [];
        break;
      }
      case 'advice': {
        payload.advice = prescription?.advice || '';
        break;
      }
      case 'instruction': {
        payload.instruction = prescription?.instruction || '';
        break;
      }
      case 'followup': {
        payload.next_follow_up = prescription?.next_follow_up || null;
        payload.followup_note = prescription?.followup_note || null;
        break;
      }
      default: break;
    }
    navigate(`/prescription`, { state: { restoreSection: payload, patient } });
  };

  const columns = [
    {
      title: "Patient Name",
      key: "patient__first_name",
      render: (data) => (
        <div className="">
          <Avatar>{data?.patient__first_name?.substring(0, 1)}</Avatar>
          <span className="pl-2">
            {[
              data?.patient__first_name ?? "",
              data?.patient__middle_name ?? "",
              data?.patient__last_name ?? "",
            ]?.join(" ")}
          </span>
        </div>
      ),
    },
    {
      title: "Date",
      key: "appointment_date",
      dataIndex: "appointment_date",
    },
    {
      title: "Patient Age",
      key: "patient__age",
      dataIndex: "patient__age",
    },
    {
      title: "Doctor Name",
      key: "doctor__first_name",
      dataIndex: "doctor__first_name",
    },
    {
      title: "Services Opted",
      key: "services_opted",
      dataIndex: "services_opted",
    },
    {
      title: "Action",
      key: "action",
      // fixed: "right",
      render: (data) => (
        <Space>
          <Tag
            onClick={() => {
              setPatient({
                appointment_id: data?.id,
                id: data?.patient,
                first_name: data?.patient__first_name,
                middle_name: data?.patient__middle_name,
                last_name: data?.patient__last_name,
                gender: data?.patient__gender,
                age: data?.patient__age,
                blood_group: data?.patient__blood_group,
                weight: data?.patient__weight,
                glucose_level: data?.patient__glucose_level,
                height: data?.patient__height,
                height_unit: data?.patient__height_unit,
                high_bp: data?.patient__high_bp,
                low_bp: data?.patient__low_bp,
                menstrual: data?.patient__menstrual,
                pulse: data?.patient__pulse,
                respiratory_rate: data?.patient__respiratory_rate,
                temperature: data?.patient__temperature,
              });
              setHistoryModal(true);
              fetchPrescriptionHistory({
                patient: data?.patient,
                doctor: dataValue?.dataState?.selectedDoctor,
              });
            }}
            icon={<HistoryOutlined />}
            role="button"
          >
            History
          </Tag>
        </Space>
      ),
    },
  ];

  const getHistoryItems = () => {
    const arr = [];
    for (let i = 0; i < history?.length; i++) {
      let obj = {
        key: i + 1,
        label: dayjs(history[i]?.created_at).format("D MMMM, YYYY"),
        style: {
          marginBottom: 24,
          borderRadius: 10,
          border: "none",
        },
      };

      let children = null;
      let { prescription } = history[i];
      if (
        history[i]?.prescription &&
        typeof history[i]?.prescription === "object"
      ) {
        children = (
          <div className="position-relative">
            <div
              className="text-right position-absolute"
              style={{
                top: 10,
                right: 45,
              }}
            >
              <Button
                type="primary"
                shape="circle"
                icon={<PrinterFilled />}
                onClick={() => {
                  const printContents =
                    document.getElementById("prescription").innerHTML;
                  const newWindow = window.open("", "_blank");
                  newWindow.document.write(`
                <html>
                  <head>
                    <title>Print Window</title>
                    <link rel="stylesheet" type="text/css" href="./PrescriptionPreview/index.css">
                    <style>
                      /* Apply print-specific styles here */
                      @page {
                        size: ${pageSize};
                      }                      
                      @media print {
                        body {
                          background-color: white;
                        }
                        .container{
                          /* border: 1px solid black; */
                              width: 100%;
                              /* height: 100vh; */
                      
                      font-family: 'Inter', sans-serif;
                            }
                            .image-table {
                          border-collapse: collapse;
                          width: 100%;
                          padding: 5%;
                        }
                      
                        .image-table tr td {
                          padding: 10px;
                          text-align: -webkit-right;
                          vertical-align: bottom;
                        }
                      
                        .image-table tr td img {
                          display: block;
                          height: 100px;
                          src:url(https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png);
                        }
                      
                        .image-table tr td h1{
                            padding: 0;
                            margin: 0;
                        }

                        .th-layout-margin{
                          margin-top: ${layoutMargin}px;
                        }
                      
                        .bill-to-table{
                            width: 100%;
                            border: 1;
                        }
                      
                        .all-border{
                          border: 1px solid black;
                        }
                      
                        .no-border{
                          border: none;
                        }
                      
                        .left-border{
                          border-left: 1px solid black;
                        }
                      
                        .right-border{
                          border-right: 1px solid black;
                        }
                      
                        .bottom-border{
                          border-bottom: 1px solid black;
                        }
                      
                        .top-border{
                          border-top: 1px solid black;
                        }
                      
                        .no-left-border{
                          border-left: none;
                        }
                      
                        .no-right-border{
                          border-right: none;
                        }
                      
                        .no-top-border{
                          border-top: none;
                        }
                      
                        .no-bottom-border{
                          border-bottom: none;
                        }
                      
                        p{
                          margin-top: 0.5rem !important;
                          margin: 0px;
                          font-size: 14px !important;
                        }
                      
                        .p-1{
                          padding: 0.3rem !important;
                          padding-right: 1.5rem !important;
                        }
                      
                        .bg-color{
                          background: #f4f4f4;
                        }
                      
                        @media print {
                          .bg-color{
                          background: white;
                        }
                      
                        }
                      
                        .th-red-line{
                        /* margin-top: 20px; */
                        background-color: #FE0000;
                        height: 1.5px;
                      }
                      .th-blue-line{
                        /* margin-bottom: 20px; */
                        background-color: #01549A;
                        height: 3px;
                      }
                      
                      .th-black-line{
                        margin-top: 15px;
                        margin-bottom: 15px;
                        background-color: #ABABAB;
                        height: 2px;
                      }
                      }
                    </style>
                  </head>
                  <body>
                    <!-- Add the content you want to print here -->
                    ${ReactDOMServer.renderToString(
                      <PrescriptionPreview
                        layoutMargin={layoutMargin}
                        patient={patient}
                        doctor={dataValue?.dataState?.selectedDoctorDetails}
                        vitalSigns={prescription?.vital_sign ?? patient}
                        diagnosis={prescription?.diagnosis}
                        summary={prescription?.summary}
                        prescription={prescription?.prescription ?? []}
                        clinicDetails={
                          dataValue?.dataState?.selectedBranchDetails
                        }
                        selectedFormat={
                          dataValue?.dataState?.prescriptionFormat
                        }
                        instruction={prescription?.instruction}
                        tests={prescription?.lab_test?.map((e) => e.name)}
                        revisit={prescription?.next_follow_up || "No Follow Up"}
                        advice={prescription?.advice}
                        layout={dataValue?.dataState?.prescriptionLayout}
                        findings={prescription?.findings}
                        observations={prescription?.observations}
                        symptoms={prescription?.symptoms}
                        date={dayjs(history[i]?.created_at).format(
                          "D MMMM, YYYY"
                        )}
                        appointment_number={
                          history[i]?.appointment__appointment_number
                        }
                        image={
                          layoutLogo ??
                          `https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png`
                        }
                        pageSize={pageSize}
                        onRestoreSection={(section) => handleRestoreSection(section, prescription)}
                      />
                    )}
                  </body>
                </html>
              `);
                  newWindow.document.close();
                  newWindow.print();
                  newWindow.close();
                }}
              />
            </div>
            <PrescriptionPreview
              appointment_number={history[i]?.appointment__appointment_number}
              layoutMargin={layoutMargin}
              patient={patient}
              doctor={dataValue?.dataState?.selectedDoctorDetails}
              vitalSigns={prescription?.vital_sign}
              diagnosis={prescription?.diagnosis}
              summary={prescription?.summary}
              prescription={prescription?.prescription ?? []}
              clinicDetails={dataValue?.dataState?.selectedBranchDetails}
              selectedFormat={dataValue?.dataState?.prescriptionFormat}
              instruction={prescription?.instruction}
              tests={prescription?.lab_test?.map((e) => e.name)}
              revisit={prescription?.next_follow_up || "No Follow Up"}
              advice={prescription?.advice}
              findings={prescription?.findings}
              observations={prescription?.observations}
              symptoms={prescription?.symptoms}
              date={dayjs(history[i]?.created_at).format("D MMMM, YYYY")}
              image={
                layoutLogo ??
                `https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png`
              }
              layout={dataValue?.dataState?.prescriptionLayout}
            />
          </div>
        );
      } else {
        children = <span>No Data Found</span>;
      }
      obj.children = children;
      arr.push(obj);
    }
    return arr;
  };

  return (
    <React.Fragment>
      <h6>Patient Procedure</h6>
      <Tabs
        onChange={(key) => {
          setSelectedTab(key);
          if (key == 0) {
            fetchTodayQueue({
              date_gte: format("YYYY-MM-DD"),
              date_lte: format("YYYY-MM-DD"),
              doctor: selectedDoctor,
            });
          } else if (key == 1) {
            fetchRecentQueue({
              date_gte: subtract(7, "days").format("YYYY-MM-DD"),
              date_lte: format("YYYY-MM-DD"),
              doctor: selectedDoctor,
            });
          } else {
            fetchAllQueue({
              doctor: selectedDoctor,
            });
          }
        }}
        activeKey={selectedTab}
        defaultActiveKey="0"
        size={"large"}
      >
        <Tabs.TabPane tab="Today " key={"0"}>
          <Table
            scroll={{ x: "max-content" }}
            columns={columns}
            loading={todayLoading}
            dataSource={todayQueue}
          />
        </Tabs.TabPane>
        <Tabs.TabPane tab="Recently Completed" key={"1"}>
          <Table
            scroll={{ x: "max-content" }}
            columns={columns}
            loading={recentLoading}
            dataSource={recentQueue}
          />
        </Tabs.TabPane>
        {/* <Tabs.TabPane tab="All" key={"2"}></Tabs.TabPane> */}
      </Tabs>
      <Modal
        open={historyModal}
        onCancel={() => {
          setHistoryModal(false);
        }}
        title={
          <Space>
            <h5>Prescription History</h5>
            <Button
              onClick={() => {
                navigate(`/prescription`, {
                  state: {
                    patient: patient,
                  },
                });
              }}
              type="primary"
              icon={<PlusOutlined />}
              size={"small"}
            >
              New Case Study
            </Button>
          </Space>
        }
        width={window.innerWidth}
        className="th-full-screen-modal"
        footer={null}
      >
        {!historyLoading ? (
          noData ? (
            <Empty />
          ) : (
            <Collapse
              bordered={false}
              defaultActiveKey={[]}
              expandIcon={({ isActive }) => (
                <img
                  src={AccordionTriangleArrow}
                  alt="toggle"
                  style={{
                    width: 20,
                    height: 20,
                    transform: `rotate(${isActive ? 180 : 0}deg)`,
                    transition: "transform 0.2s ease",
                  }}
                />
              )}
              items={getHistoryItems(history)}
            />
          )
        ) : (
          <div
            className="d-flex justify-content-center align-items-center w-100"
            style={{
              height: "200px",
            }}
          >
            <Spin />
          </div>
        )}
      </Modal>
    </React.Fragment>
  );
}

export default PatientProfile;