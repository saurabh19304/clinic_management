import React, { useEffect, useState } from "react";
import "./index.css";
import {
  dashboardChartTitle,
  dashboardDateFilters,
} from "../../utils/constants";
import DateRangeModal from "./dateRangeModal";
import dayjs from "dayjs";
import {
  Card,
  Col,
  Progress,
  Row,
  Select,
  Skeleton,
  Statistic,
  Typography,
} from "antd";
import HighchartsReact from "highcharts-react-official";
import Highcharts from "highcharts";
import axios from "axios";
import { useData } from "../../../context/data-context";
import { ArrowUpOutlined, PieChartOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import MiniOnboardingModal from "../../component/Dashboard/MiniOnboardingModal";
import ChangePasswordModal from "../../component/Dashboard/ResetPassword";
import { useAuth } from "../../../context/auth-context";
const ONBOARDING_NOT_COMPLETE = true;
function Dashboard() {
  const navigate = useNavigate();

  const [selectedFilter, setSelectedFilter] = useState("today");
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [selectedDateRange, setSelectedDateRange] = useState([
    dayjs(),
    dayjs(),
  ]);
  const [queueData, setQueueData] = useState(null);
  const [queueDataLoading, setQueueDataLoading] = useState(true);
  const [billingData, setBillingData] = useState();
  const [billingDataLoading, setBillingDataLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState("all");

  const dataValue = useData();
  const authData = useAuth();
  const storedData = dataValue?.dataState;
  const { selectedDoctor, selectedBranch } = storedData;
  const { changePassword, changePasswordHandler } = authData;
  useEffect(() => {
    fetchQueueData({
      date_gte: dayjs().format("YYYY-MM-DD"),
      date_lte: dayjs().format("YYYY-MM-DD"),
      doctor: selectedDoctor,
    });
    fetchBilling({
      doctor: selectedDoctor,
      page: 1,
      appointment_date__gte: dayjs().format("YYYY-MM-DD"),
      appointment_date__lte: dayjs().format("YYYY-MM-DD"),
      payment_method: paymentMethod,
    });
  }, []);

  const fetchQueueData = (params = {}) => {
    setQueueDataLoading(true);
    axios
      .get(`/apiV1/appointment-recieved/`, { params: { ...params } })
      .then((res) => {
        setQueueData(res.data);
      })
      .catch((error) => console.log(error))
      .finally(() => setQueueDataLoading(false));
  };

  const fetchBilling = (params = {}) => {
    setBillingDataLoading(true);
    if (params.payment_method == "all") {
      delete params["payment_method"];
    }
    axios
      .get(`/apiV1/patient-billed-info/`, { params: { ...params } })
      .then((res) => {
        setBillingData(res.data);
      })
      .catch((error) => console.log(error))
      .finally(() => setBillingDataLoading(false));
  };

  const handleFilterChange = (value) => {
    setSelectedFilter(value);

    if (value == "date-range") {
      setDatePickerVisible(true);
    } else if (value == "today") {
      setSelectedDateRange([dayjs(), dayjs()]);
      fetchQueueData({
        date_gte: dayjs().format("YYYY-MM-DD"),
        date_lte: dayjs().format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
      fetchBilling({
        doctor: selectedDoctor,
        page: 1,
        appointment_date__gte: dayjs().format("YYYY-MM-DD"),
        appointment_date__lte: dayjs().format("YYYY-MM-DD"),
        payment_method: paymentMethod,
      });
    } else if (value == "week") {
      setSelectedDateRange([dayjs().subtract(7, "day"), dayjs()]);
      fetchQueueData({
        date_gte: dayjs().subtract(7, "day").format("YYYY-MM-DD"),
        date_lte: dayjs().format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
      fetchBilling({
        doctor: selectedDoctor,
        page: 1,
        appointment_date__gte: dayjs().subtract(7, "day").format("YYYY-MM-DD"),
        appointment_date__lte: dayjs().format("YYYY-MM-DD"),
        payment_method: paymentMethod,
      });
    } else if (value == "month") {
      setSelectedDateRange([dayjs().subtract(30, "day"), dayjs()]);
      fetchQueueData({
        date_gte: dayjs().subtract(30, "day").format("YYYY-MM-DD"),
        date_lte: dayjs().format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
      fetchBilling({
        doctor: selectedDoctor,
        page: 1,
        appointment_date__gte: dayjs().subtract(30, "day").format("YYYY-MM-DD"),
        appointment_date__lte: dayjs().format("YYYY-MM-DD"),
        payment_method: paymentMethod,
      });
    }
  };

  const handleDateRangeChange = (values) => {
    setSelectedDateRange(values);
    fetchQueueData({
      date_gte: dayjs(values[0]).format("YYYY-MM-DD"),
      date_lte: dayjs(values[1]).format("YYYY-MM-DD"),
      doctor: selectedDoctor,
    });
    fetchBilling({
      doctor: selectedDoctor,
      page: 1,
      appointment_date__gte: dayjs(values[0]).format("YYYY-MM-DD"),
      appointment_date__lte: dayjs(values[1]).format("YYYY-MM-DD"),
      payment_method: paymentMethod,
    });
  };

  const chartOptions = {
    chart: {
      type: "pie",
      height: 270,
    },
    title: {
      text:
        dashboardChartTitle[selectedFilter] ??
        `${dayjs(selectedDateRange[0]).format("DD MMM YY")} to ${dayjs(
          selectedDateRange[1]
        ).format("DD MMM YY")}`,
      align: "left",
      fontSize: "16px",
    },
    tooltip: {
      headerFormat: "",
      pointFormat:
        '<span style="color:{point.color}">\u25CF</span> <b> {point.name}</b><br/>' +
        "Count: <b>{point.y}</b><br/>",
    },
    credits: {
      enabled: false,
    },
    series: [
      {
        minPointSize: 10,
        innerSize: "40%",
        zMin: 0,
        name: "Patient Count",
        borderRadius: 5,
        data: [
          {
            name: "Attended",
            y: queueData?.accepted_count,
          },
          {
            name: "Delays",
            y: queueData?.delayed_count,
          },
          {
            name: "In Queue",
            y: queueData?.equeue_count,
          },
        ],
        colors: ["#1E4DB6", "#02C9D6", "#E39E33", "#14BCC7"],
      },
    ],
  };

  return (
    <div className="row w-100 ">
      {/* //? Left Panel Start */}
      <div className="col-lg-4 col-md-4 col-sm-12 mt-3">
        <Card
          className="th-bg-primary d-grid th-pointer"
          style={{ minHeight: "200px" }}
          onClick={() => {
            navigate(`/patient-profile`);
          }}
        >
          <div className="d-flex align-items-center">
            <h5 className="m-0">
              <i className="fas fa-clinic-medical px-2 text-white"></i>
            </h5>
            <Typography.Title level={4} className="text-white m-0">
              Enter Clinic
            </Typography.Title>
          </div>
        </Card>
        <Card
          className="mt-3"
          style={{ background: "#faf9f9", borderColor: "#e5e2e2" }}
        >
          <h5>Congratulations !</h5>
          <p className="mt-3 th-12 text-justify">
            About joining our EMR software team! Your expertise will be
            invaluable in advancing our mission. Eager to collaborate and
            innovate together for better patient care. Welcome aboard!"
          </p>
          <div className="p-2 th-br-5 h-100" style={{ background: "#DAE8FF" }}>
            <Row>
              <Col span={20} style={{ color: "#777F8C" }}>
                Profile Completion
              </Col>
              <Col span={4} style={{ textAlign: "end" }}>
                <i
                  className="th-24 fas fa-user-md pr-2"
                  style={{ fontSize: "24px", color: "#1677FF" }}
                ></i>
              </Col>
            </Row>
            <div className="mt-3">
              <Progress className="w-100" percent={20} />
            </div>
          </div>
        </Card>
      </div>
      {/* //? Left Panel End */}

      {/* //? Right Panel Start */}
      <div className="col-lg-8 col-md-8 col-sm-12 mt-2">
        {/* //? ------DATE FILTERS START------ */}
        <div
          onClick={(e) => {
            //USING EVENT DELEGATION
            if (e?.target?.attributes["1"]?.value) {
              handleFilterChange(e?.target?.attributes["1"]?.value);
            }
          }}
          className="date-filters d-flex flex-wrap align-items-between "
        >
          {dashboardDateFilters?.map(({ value, label }) => (
            <div
              className={
                selectedFilter == value
                  ? "date-filters__button-selected"
                  : "date-filters__button"
              }
              value={value}
              key={value}
            >
              <div
                className="date-filters__button__content d-flex align-items-center"
                value={value}
              >
                {value == "date-range" && selectedFilter == "date-range"
                  ? selectedDateRange?.length > 0
                    ? `${dayjs(selectedDateRange[0]).format(
                        "DD MMM YY"
                      )} to ${dayjs(selectedDateRange[1]).format("DD MMM YY")}`
                    : label
                  : label}{" "}
                <i className="mx-2 fas fa-calendar-week" value={value}></i>
              </div>
            </div>
          ))}
        </div>
        {/* //? ------DATE FILTERS END-------- */}
        {/* //? ----CHART START----- */}
        <Card className="mt-3" style={{ borderWidth: "2px" }}>
          {queueDataLoading ? (
            <div>
              <Skeleton.Input />
              <Skeleton.Node
                className="w-100 mt-2"
                style={{ textAlign: "center", minHeight: "240px" }}
                active={queueDataLoading}
              >
                <PieChartOutlined style={{ fontSize: 40, color: "#bfbfbf" }} />
              </Skeleton.Node>
              <div className="row mt-3">
                <div className="col-md-6">
                  <Skeleton.Input
                    style={{ minHeight: "80px" }}
                    className="w-100"
                  />
                </div>
                <div className="col-md-6">
                  <Skeleton.Input
                    style={{ minHeight: "80px" }}
                    className="w-100"
                  />
                </div>
              </div>
            </div>
          ) : (
            <>
              <HighchartsReact highcharts={Highcharts} options={chartOptions} />
              <div className="row">
                <div className="col-md-6">
                  <Statistic
                    className="p-2 th-br-5 h-100"
                    style={{ background: "#DAE8FF" }}
                    title={
                      <Row>
                        <Col span={20}>Total Patients</Col>
                        <Col span={4} style={{ textAlign: "end" }}>
                          <i
                            className="th-24 fas fa-user-injured pr-2"
                            style={{ fontSize: "24px", color: "#1677FF" }}
                          ></i>
                        </Col>
                      </Row>
                    }
                    value={
                      queueData?.equeue_count +
                      queueData?.accepted_count +
                      queueData?.delayed_count
                    }
                    valueStyle={{
                      color: "#1677FF",
                    }}
                  ></Statistic>
                </div>
                <div className="col-md-6">
                  <Statistic
                    className="p-2 th-br-5 h-100"
                    style={{ background: "#F8F0FF" }}
                    title={
                      <Row>
                        <Col span={20}>Incoming Dues</Col>
                        <Col span={4} style={{ textAlign: "end" }}>
                          <i
                            className="th-24 fas fa-rupee-sign pr-2"
                            style={{ fontSize: "24px", color: "#521DA9" }}
                          ></i>
                        </Col>
                      </Row>
                    }
                    value={queueData?.accepted_income ?? 0}
                    valueStyle={{
                      color: "#521DA9",
                    }}
                  ></Statistic>
                </div>
              </div>
            </>
          )}
        </Card>
        {/* //? ----CHART END----- */}

        {/* //? ----TRANSACTION START----- */}
        <Card className="mt-3" style={{ borderWidth: "2px" }}>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <Typography.Title level={4}>Transaction</Typography.Title>
            <Select
              placeholder="Payment Method"
              size="small"
              style={{ minWidth: "100px" }}
              onChange={(e) => {
                setPaymentMethod(e);
                fetchBilling({
                  doctor: selectedDoctor,
                  page: 1,
                  appointment_date__gte: dayjs(selectedDateRange[0]).format(
                    "YYYY-MM-DD"
                  ),
                  appointment_date__lte: dayjs(selectedDateRange[0]).format(
                    "YYYY-MM-DD"
                  ),
                  payment_method: e,
                });
              }}
              value={paymentMethod}
            >
              <Select.Option value={"all"}>All</Select.Option>
              <Select.Option value="cash">Cash</Select.Option>
              <Select.Option value="online">Online</Select.Option>
            </Select>
          </div>
          <div className="row">
            {billingDataLoading ? (
              <>
                <div className="col-md-6">
                  <Skeleton.Input
                    style={{ minHeight: "80px" }}
                    className="w-100 h-100"
                  />
                </div>
                <div className="col-md-6">
                  <Skeleton.Input
                    style={{ minHeight: "80px" }}
                    className="w-100 h-100"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="col-md-6">
                  <Statistic
                    className="p-2 th-br-5 h-100"
                    style={{ background: "#F8EADC" }}
                    title={
                      <Row>
                        <Col span={20}>Transaction Count</Col>
                        <Col span={4} style={{ textAlign: "end" }}>
                          <ArrowUpOutlined
                            style={{ fontSize: "24px", color: "#FA8B15" }}
                          />
                        </Col>
                      </Row>
                    }
                    value={billingData?.count ?? 0}
                    valueStyle={{
                      color: "#FA8B15",
                    }}
                  ></Statistic>
                </div>
                <div className="col-md-6">
                  <Statistic
                    className="p-2 th-br-5 h-100"
                    style={{ background: "#E9FBDF" }}
                    title={
                      <Row>
                        <Col span={20}>Total Transaction Amount</Col>
                        <Col span={4} style={{ textAlign: "end" }}>
                          <i
                            className="th-24 fas fa-rupee-sign pr-2"
                            style={{ fontSize: "24px", color: "#52C41A" }}
                          ></i>
                        </Col>
                      </Row>
                    }
                    value={
                      billingData?.count?.length > 0
                        ? billingData?.results[0]?.total_amount
                        : 0
                    }
                    valueStyle={{
                      color: "#52C41A",
                    }}
                  ></Statistic>
                </div>
              </>
            )}
          </div>
        </Card>
        {/* //? ----TRANSACTION END----- */}
      </div>
      {/* //? Right Panel End */}

      <DateRangeModal
        visible={datePickerVisible}
        setVisible={setDatePickerVisible}
        dateRange={selectedDateRange}
        setDateRange={handleDateRangeChange}
        setSelectedFilter={setSelectedFilter}
      />
      {/* .....................Mini Onboarding Modal....................... */}

      <MiniOnboardingModal
        ONBOARDING_NOT_COMPLETE={!selectedBranch ?? ONBOARDING_NOT_COMPLETE}
      />

      {/* ...........Cange Password Modal................ */}

      <ChangePasswordModal
        openchangePasswordModal={changePassword}
        setOpenChangePasswordModal={changePasswordHandler}
      />
    </div>
  );
}

export default Dashboard;
