import React, { useState } from "react";
import PerformanceIcon from "../../assest/images/dashboard/performance-icon.svg";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import IncreaseIcon from "../../assest/images/dashboard/performance-increase.svg";
import DecreaseIcon from "../../assest/images/dashboard/performance-decrease.svg";
const performcards = ["New Patients", "Online Services", "Daily Services"];
const PerformanceCard = ({performanceData}) => {
  const chartOptions = {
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
      enabled: false, // Disable tooltips for a cleaner look
    },
    plotOptions: {
      spline: {
        lineWidth: 4,
        marker: {
          enabled: false, // Disable markers for smooth lines
        },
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
    series: [
      {
        name: "Data Series",
        data: [
          // Replace this with your data points
          [Date.UTC(2024, 5, 1), 4],
          [Date.UTC(2024, 6, 1), 6],
          [Date.UTC(2024, 7, 1), 9],
          [Date.UTC(2024, 8, 1), 8],
          [Date.UTC(2024, 9, 1), 7],
          [Date.UTC(2024, 10, 1), 9],
          [Date.UTC(2024, 11, 1), 6],
        ],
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

  const [selectedPerformanceKey, setSelectedPerformanceKey] =
    useState("Online Services");
  return (
    <div className="shadow-sm px-3 py-3  th-br-20 detail-card h-100">
      <div className="d-flex align-items-center">
        <img className="mr-2" src={PerformanceIcon} height={18} />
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
              />
              <div className="th-28 th-fw-600">{performanceData?.online_service?.digital_opd}</div>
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
              />
              <div className="th-28 th-fw-600">{performanceData?.online_service?.physical_opd}</div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-2  detail-card pb-2 shadow-sm w-100">
        <div className="d-flex p-3 w-100 justify-content-between align-items-start">
          <div className="">
            <p className="m-0 th-14">Total Online Services</p>
            <div className="th-28 th-fw-600">₹59,410</div>
          </div>
          <div className="d-flex align-items-center" style={{ gap: 5 }}>
            <img
              src={IncreaseIcon}
              style={{
                height: 25,
                width: 25,
              }}
            />
            <p className="m-0 th-fw-500" style={{ color: "#00A748" }}>
              15.52%
            </p>
          </div>
        </div>
        <HighchartsReact highcharts={Highcharts} options={chartOptions} />
      </div>
    </div>
  );
};

export default PerformanceCard;
