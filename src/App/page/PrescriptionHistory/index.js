import {
  CaretRightOutlined,
  HistoryOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Collapse,
  DatePicker,
  Empty,
  Input,
  Modal,
  Table,
  message,
} from "antd";
import axios from "axios";
import React, { useEffect, useState } from "react";
import PrescriptionPreview from "../PrescriptionModel/PrescriptionPreview";
import { useData } from "../../../context/data-context";
import moment from "moment";
import dayjs from "dayjs";

function PrescriptionHistory() {
  const { RangePicker } = DatePicker;

  const [search, setSearch] = useState();
  const [patientLoading, setPatientLoading] = useState();
  const [patientList, setPatientList] = useState([]);
  const [patient, setPatient] = useState();
  const [history, setHistory] = useState([]);
  const [historyModal, setHistoryModal] = useState(false);
  const [noData, setNoData] = useState(true);
  const [selectedDate, setSelectedDate] = useState([]);

  const dataValue = useData();
  console.log(dataValue?.dataState?.selectedDoctor, "dataValue");
  useEffect(() => {}, []);
  const handleSearchPatient = (params = {}) => {
    setPatientLoading(true);
    axios
      .get(`/apiV1/patient-basic-info/`, { params: { ...params } })
      .then((res) => {
        setPatientList(res?.data?.result);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setPatientLoading(false);
      });
  };
  const fetchPrescriptionHistory = (params = {}) => {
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
      });
  };
  const getHistoryItems = () => {
    const arr = [];
    for (let i = 0; i < history?.length; i++) {
      let obj = {
        key: i + 1,
        label: moment(history[i]?.created_at).format("Do MMMM, YYYY"),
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
          <PrescriptionPreview
            patient={patient}
            doctor={dataValue?.dataState?.selectedDoctorDetails}
            vitalSigns={prescription?.vital_sign}
            diagnosis={prescription?.diagnosis}
            summary={prescription?.summary}
            prescription={prescription?.prescription ?? []}
            clinicDetails={dataValue?.dataState?.selectedBranchDetails}
            selectedFormat={dataValue?.dataState?.prescriptionFormat}
            instruction={prescription?.instruction}
            tests={prescription?.lab_test}
            revisit={prescription?.next_follow_up}
            advice={prescription?.advice}
            image={`https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png`}
          />
        );
      } else {
        children = <span>No Data Found</span>;
      }
      obj.children = children;
      arr.push(obj);
    }
    return arr;
  };
  const columns = [
    {
      title: "Name",
      key: "Name",
      render: (data) => (
        <span>
          <Avatar>{data?.first_name?.substring(0, 1)}</Avatar>
          <span className="pl-2">
            {data?.first_name + " " + data?.first_name + " " + data?.last_name}
          </span>
        </span>
      ),
    },
    {
      title: "Gender",
      key: "gender",
      dataIndex: "gender",
      render: (data) => <span className="text-capitalize">{data}</span>,
    },
    {
      title: "Age",
      key: "age",
      dataIndex: "age",
    },
    {
      title: " ",
      key: "action",
      render: (data) => (
        <Button
          size="small"
          onClick={() => {
            setPatient(data);
            setHistoryModal(true);
            fetchPrescriptionHistory({
              patient: data?.id,
              doctor: dataValue?.dataState?.selectedDoctor,
            });
          }}
          type="primary"
          icon={<HistoryOutlined />}
        >
          History
        </Button>
      ),
    },
  ];
  return (
    <React.Fragment>
      <div className="row my-3">
        <div className="my-2 col-md-6">
          <Input
            onChange={(e) => {
              setSearch(e.target.value);
            }}
            onKeyPress={(e) => {
              if ((e.key === "Enter") & (e.target.value?.length === 10)) {
                // e.preventDefault();

                handleSearchPatient({
                  date_gte: dayjs(selectedDate[0]).format("YYYY-MM-DD"),
                  date_lte: dayjs(selectedDate[1]).format("YYYY-MM-DD"),
                  contact: search,
                  doctor: dataValue?.dataState?.selectedDoctor,
                });
              }
            }}
            placeholder="Search by contact"
            suffix={
              <Button
                className=""
                icon={<SearchOutlined />}
                onClick={() =>
                  handleSearchPatient({
                    date_gte: dayjs(selectedDate[0]).format("YYYY-MM-DD"),
                    date_lte: dayjs(selectedDate[1]).format("YYYY-MM-DD"),
                    contact: search,
                    doctor: dataValue?.dataState?.selectedDoctor,
                  })
                }
                type="primary"
                size="small"
              >
                Search
              </Button>
            }
          />
        </div>

        {/* API is not Accepting any date rage that's wht commenting it */}

        {/* <div className="my-2 col-md-6">
          <RangePicker
            onChange={(e) => {
              setSelectedDate(e);
              handleSearchPatient({
                date_gte: dayjs(e[0]).format("YYYY-MM-DD"),
                date_lte: dayjs(e[1]).format("YYYY-MM-DD"),
                contact: search,
                doctor: dataValue?.dataState?.selectedDoctor,
              });
            }}
            defaultValue={[dayjs(), dayjs()]}
          />
        </div> */}
      </div>
      <Table
        className="my-3"
        dataSource={patientList}
        loading={patientLoading}
        columns={columns}
        pagination={{ pageSize: 6 }}
      />
      <Modal
        open={historyModal}
        onCancel={() => {
          setHistoryModal(false);
        }}
        title={"Prescription History"}
        width={window.innerWidth}
        className="th-full-screen-modal"
        footer={null}
      >
        {noData ? (
          <Empty />
        ) : (
          <Collapse
            bordered={false}
            defaultActiveKey={["1"]}
            expandIcon={({ isActive }) => (
              <CaretRightOutlined rotate={isActive ? 90 : 0} />
            )}
            items={getHistoryItems(history)}
          />
        )}
      </Modal>
    </React.Fragment>
  );
}

export default PrescriptionHistory;
