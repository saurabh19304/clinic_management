import React from "react";
import ReceptionIcon from "../../assest/images/dashboard/reception-icon.svg";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
const colors = {
  booked: "#0881D8",
  reviewed: "#FFC000",
  cancelled: "#D80808",
  completed: "#01A400",
  delay: "#CD07FF",
};
const ReceptionCard = () => {
  const chartOptions = {
    chart: {
      type: "pie",
      height: 240,
    },
    title: {
      text: null, // No chart title needed
    },
    plotOptions: {
      pie: {
        innerSize: "65%", // To create the donut effect
        dataLabels: {
          enabled: false, // Disable labels on each segment
        },
        showInLegend: true, // Show legend below the chart
      },
    },
    series: [
      {
        name: "Patients",
        colorByPoint: true,
        data: [
          {
            name: "Booked",
            y: 50,
            color: colors["booked"], // Blue
          },
          {
            name: "Reviewed",
            y: 10,
            color: colors["reviewed"], // Yellow
          },
          {
            name: "Cancelled",
            y: 5,
            color: colors["cancelled"], // Red
          },
          {
            name: "Completed",
            y: 40,
            color: colors["completed"], // Green
          },
          {
            name: "Delay",
            y: 5,
            color: colors["delay"], // Purple
          },
        ],
      },
    ],
    tooltip: {
      enabled: true,
    },
    legend: {
      enabled: false, // Disable tooltips
    },
    responsive: {
      rules: [
        {
          condition: {
            maxWidth: 500,
          },
          chartOptions: {},
        },
      ],
    },
  };
  return (
    <div className="shadow-sm px-3 py-3  th-br-20 detail-card h-100">
      <div className="d-flex align-items-center">
        <img className="mr-2" src={ReceptionIcon} height={18} />
        <p className="m-0 th-18 th-fw-500">Reception Status</p>
      </div>
      <div className="mt-3">
        <HighchartsReact highcharts={Highcharts} options={chartOptions} />
      </div>
      <div className="mt-3 col-md-12">
        <div className="row">
          <div className="col-6 p-1">
            <div className="d-flex align-items-start" style={{ gap: 5 }}>
              <div
                className="p-2 th-br-50 mt-1"
                style={{ background: colors["booked"] }}
              />
              <div className="">
                <div className="">Booked</div>
                <div className="th-fw-500">50</div>
              </div>
            </div>
          </div>
          <div className="col-6 p-1">
            <div className="d-flex align-items-start" style={{ gap: 5 }}>
              <div
                className="p-2 th-br-50 mt-1"
                style={{ background: colors["reviewed"] }}
              />
              <div className="">
                <div className="">Reviewed</div>
                <div className="th-fw-500">10</div>
              </div>
            </div>
          </div>
          <div className="col-6 p-1">
            <div className="d-flex align-items-start" style={{ gap: 5 }}>
              <div
                className="p-2 th-br-50 mt-1"
                style={{ background: colors["cancelled"] }}
              />
              <div className="">
                <div className="">Cancelled</div>
                <div className="th-fw-500">5</div>
              </div>
            </div>
          </div>
          <div className="col-6 p-1">
            <div className="d-flex align-items-start" style={{ gap: 5 }}>
              <div
                className="p-2 th-br-50 mt-1"
                style={{ background: colors["completed"] }}
              />
              <div className="">
                <div className="">Completed</div>
                <div className="th-fw-500">40</div>
              </div>
            </div>
          </div>
          <div className="col-6 p-1">
            <div className="d-flex align-items-start" style={{ gap: 5 }}>
              <div
                className="p-2 th-br-50 mt-1"
                style={{ background: colors["delay"] }}
              />
              <div className="">
                <div className="">Delay</div>
                <div className="th-fw-500">5</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceptionCard;
