import React, { useState } from "react";
import PerformanceIcon from "../../assest/images/dashboard/performance-icon.svg";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import IncreaseIcon from "../../assest/images/dashboard/performance-increase.svg";
import DecreaseIcon from "../../assest/images/dashboard/performance-decrease.svg";
import { Avatar, Space } from "antd";
import {
  AntDesignOutlined,
  ArrowRightOutlined,
  UserOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import _ from "lodash";
import { Link } from "react-router-dom";
const performcards = ["New Patients", "Online Services", "Daily Services"];
const PerformanceCard = ({ performanceData }) => {
  const [selectedPerformanceKey, setSelectedPerformanceKey] =
    useState("Online Services");

  const getPeformanceTabContent = () => {
    switch (selectedPerformanceKey) {
      case "Online Services":
        return <OnlineServicesCard performanceData={performanceData} />;
      case "New Patients":
        return <NewPatientsCard performanceData={performanceData} />;
      case "Daily Services":
        return <DailyServicesCard performanceData={performanceData} />;
      default:
        return null;
    }
  };
  return (
    <div className="shadow-sm px-3 py-3  th-br-20 detail-card h-100">
      <div className="d-flex align-items-center">
        <img className="mr-2" src={PerformanceIcon} height={18} alt="Performance icon" />
        <p className="m-0 th-18 th-fw-500">Performance</p>
      </div>
      <div
        className="w-100 mt-2 segmented-custom th-br-20 d-flex justify-content-between"
        style={{ background: "#F2F4F8" }}
      >
        {performcards.map((key) => {
          const selected = selectedPerformanceKey === key;
          return (
            <div
              key={key}
              onClick={() => {
                setSelectedPerformanceKey(key);
              }}
              className={
                "m-0  th-pointer th-14 segmented-item " +
                (selected ? "bg-white  th-br-10 " : "")
              }
            >
              {key}
            </div>
          );
        })}
      </div>
      {getPeformanceTabContent()}
    </div>
  );
};

export default PerformanceCard;

const OnlineServicesCard = ({ performanceData }) => {
  const monthlySales = performanceData?.online_service?.monthly_sales
    ?.map((e) => e?.total_paid)
    .reverse();
  const formattedData = performanceData?.online_service?.monthly_sales?.map(
    (sale) => [
      Date.UTC(
        new Date(sale?.month).getUTCFullYear(),
        new Date(sale?.month).getUTCMonth(),
        new Date(sale?.month).getUTCDate()
      ),
      Math.round(sale?.total_paid),
    ]
  );
  let percentage = 0;
  if (monthlySales?.length > 1) {
    let diff = monthlySales[0] - monthlySales[1];
    percentage = ((diff / monthlySales[1]) * 100).toFixed(2);
  }
  const totalPaid = _.sumBy(
    performanceData?.online_service?.monthly_sales,
    (e) => e?.total_paid
  );
  const chartOptions = {
    accessibility: { enabled: false },
    chart: {
      type: "spline",
      backgroundColor: null, // Transparent background
      height: 200, // Adjust height as needed
    },
    title: {
      text: null, // Hide title
    },
    subtitle: {
      text: null, // Hide subtitle
    },
    xAxis: {
      type: "datetime",
      labels: {
        style: {
          color: "#6e6e6e", // Subtle text color
        },
      },
      lineWidth: 0, // Hide axis line
    },
    yAxis: {
      visible: false, // Hide the left Y-axis
    },
    tooltip: {
      enabled: true, // Disable tooltips for a cleaner look
    },
    plotOptions: {
      spline: {
        lineWidth: 4,
        // marker: {
        //   enabled: false, // Disable markers for smooth lines
        // },
        color: "#955FFF", // Line color
        shadow: {
          color: "rgba(149, 95, 255, 0.5)",
          offsetX: 0,
          offsetY: 5,
          blur: 15,
        },
        states: {
          hover: {
            lineWidth: 5,
          },
        },
      },
    },
    legend: {
      enabled: false,
    },
    series: [
      {
        name: "Amount",
        data: formattedData,
      },
    ],
    navigation: {
      menuItemStyle: {
        fontSize: "10px",
      },
    },
    responsive: {
      rules: [
        {
          condition: {
            maxWidth: 500,
          },
          chartOptions: {
            plotOptions: {
              spline: {
                lineWidth: 3, // Adjust for smaller screens if needed
              },
            },
          },
        },
      ],
    },
  };
  return (
    <div>
      <div className="mt-3 detail-card p-2 shadow-sm">
        <div className="row px-3">
          <div className="col-6">
            <p className="m-0 th-12">Digital OPD</p>
            <div className="mt-1 d-flex align-items-center" style={{ gap: 5 }}>
              <img
                src={DecreaseIcon}
                style={{
                  height: 25,
                  width: 25,
                }}
                alt="Decrease icon"
              />
              <div className="th-28 th-fw-600">
                {performanceData?.online_service?.digital_opd}
              </div>
            </div>
          </div>
          <div className="col-6">
            <p className="m-0 th-12">Physical OPD</p>
            <div className="mt-1 d-flex align-items-center" style={{ gap: 5 }}>
              <img
                src={IncreaseIcon}
                style={{
                  height: 25,
                  width: 25,
                }}
                alt="Increase icon"
              />
              <div className="th-28 th-fw-600">
                {performanceData?.online_service?.physical_opd}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-2  detail-card pb-2 shadow-sm w-100">
        <div className="d-flex p-3 w-100 justify-content-between align-items-start">
          <div className="">
            <p className="m-0 th-14">Total Online Services</p>
            <div className="th-28 th-fw-600">₹{Math.round(totalPaid)}</div>
          </div>
          <div className="d-flex align-items-center" style={{ gap: 5 }}>
            {percentage !== 0 && (
              <img
                src={percentage > 0 ? IncreaseIcon : DecreaseIcon}
                style={{
                  height: 25,
                  width: 25,
                }}
                alt={percentage > 0 ? "Increase icon" : "Decrease icon"}
              />
            )}
            <p
              className="m-0 th-fw-500"
              style={{
                color:
                  percentage > 0 ? "#00A748" : percentage < 0 ? "#F57D00" : "",
              }}
            >
              {percentage}%
            </p>
          </div>
        </div>
        <HighchartsReact highcharts={Highcharts} options={chartOptions} />
      </div>
    </div>
  );
};

const NewPatientsCard = ({ performanceData }) => {
  return (
    <div>
      <div className="mt-3 detail-card p-3 shadow-sm">
        <Space>
          {/* <Avatar size={120} /> */}
          {/* <div className="">
            <div className="">
              <p className="m-0 th-14">Top Patient</p>
              <p className="th-fw-600 th-18">Rakesh Nandre</p>
            </div>
            <div className="m">
              <p className="m-0 th-14">Daily Procedure</p>
              <p className="th-fw-600 th-18">10 Services</p>
            </div>
          </div> */}
        </Space>
        {/* <hr /> */}
        <div className="d-flex p-3 w-100 justify-content-between align-items-start">
          <div className="">
            <p className="m-0 th-14">Total New Patients</p>
            <div className="th-28 th-fw-600">
              {performanceData?.new_patient?.new_patient_count}
            </div>
          </div>
          <div className="d-flex align-items-center" style={{ gap: 5 }}>
            <img
              src={IncreaseIcon}
              style={{
                height: 25,
                width: 25,
              }}
              alt="Increase icon"
            />
            <p className="m-0 th-fw-500" style={{ color: "#00A748" }}>
              {performanceData?.new_patient?.change_percentage}%
            </p>
          </div>
        </div>
        <div className="mt-2 w-100 d-flex justify-content-between align-items-center">
          <Avatar.Group>
            <Avatar src="https://api.dicebear.com/7.x/miniavs/svg?seed=1" />
            <Avatar
              style={{
                backgroundColor: "#f56a00",
              }}
            >
              K
            </Avatar>
            <Avatar
              style={{
                backgroundColor: "#87d068",
              }}
              icon={<UserOutlined />}
            />
            <Avatar
              style={{
                backgroundColor: "#1677ff",
              }}
              icon={<AntDesignOutlined />}
            />
          </Avatar.Group>
          <Link to={`/opd-register`}>
            <div className="th-bg-grey-1 th-br-8 px-3">
              View All <ArrowRightOutlined />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

const DailyServicesCard = ({ performanceData }) => {
  const graphData = performanceData?.daily_service?.daily_income;
  const maxValue = graphData?.length > 0
    ? _.sumBy(graphData, (e) => e?.total_paid) / graphData.length
    : 0; // Guard against division by zero


  const categories = graphData.map((item) => dayjs(item.day).format("ddd"));
  const netAmounts = graphData?.map((item) =>
    Math.round(Number(item?.total_paid))
  );
  const remainingData = netAmounts.map((value) => maxValue - value);
  const chartOptions = {
    accessibility: { enabled: false },
    chart: {
      type: "column",
      polar: false,
      height: 200, // Adjust height as needed
    },
    title: {
      text: null,
    },
    xAxis: {
      categories: categories,
      lineWidth: 0,
    },
    yAxis: {
      min: 0,
      max: maxValue,
      labels: {
        enabled: false,
      },
      gridLineWidth: 0,
      title: {
        text: null,
      },
    },
    legend: {
      enabled: false,
    },
    plotOptions: {
      column: {
        stacking: "normal", // Enables stacked column
        // pointPadding: 0.4,
        // borderWidth: 0,
        // groupPadding: 0,
        // borderRadius: 10,
        width: 10,
      },
    },
    series: [
      {
        name: "Remaining",
        data: remainingData,
        color: "#EBEEF4", // Light color for the remaining part
        enableMouseTracking: false, // Disable hover for the remaining part
      },
      {
        name: "Amount",
        data: netAmounts,
        color: "#9969FF", // Darker color for the filled part
      },
    ],
    credits: {
      enabled: false,
    },
    // tooltip: {
    //   enabled: false,
    // },
  };
  return (
    <div>
      <div className="mt-3 detail-card p-2 shadow-sm">
        <div className="row px-3">
          <div className="col-6">
            <p className="m-0 th-12">Digital OPD</p>
            <div className="mt-1 d-flex align-items-center" style={{ gap: 5 }}>
              <img
                src={DecreaseIcon}
                style={{
                  height: 25,
                  width: 25,
                }}
                alt="Decrease icon"
              />
              <div className="th-28 th-fw-600">
                {performanceData?.online_service?.digital_opd}
              </div>
            </div>
          </div>
          <div className="col-6">
            <p className="m-0 th-12">Physical OPD</p>
            <div className="mt-1 d-flex align-items-center" style={{ gap: 5 }}>
              <img
                src={IncreaseIcon}
                style={{
                  height: 25,
                  width: 25,
                }}
                alt="Increase icon"
              />
              <div className="th-28 th-fw-600">
                {performanceData?.online_service?.physical_opd}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-2  detail-card pb-2 shadow-sm w-100">
        <div className="d-flex p-3 w-100 justify-content-between align-items-start">
          <div className="">
            <p className="m-0 th-14">Average Weekly Services</p>
            <div className="th-28 th-fw-600">
              {/* ₹{Math.round(Number(maxValue))} */}
              ₹{Math.round(isNaN(Number(maxValue)) ? 0 : Number(maxValue))}

            </div>
          </div>
          {/* <div className="d-flex align-items-center" style={{ gap: 5 }}>
            <img
              src={DecreaseIcon}
              style={{
                height: 25,
                width: 25,
              }}
            />
            <p className="m-0 th-fw-500" style={{ color: "#F57D00" }}>
              15.52%
            </p>
          </div> */}
        </div>
        <HighchartsReact highcharts={Highcharts} options={chartOptions} />
      </div>
    </div>
  );
};
