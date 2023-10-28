import React, { useRef, useEffect } from "react";

import { Button, Table, Tag } from "antd";
import { useData } from "../../../context/data-context";
import { EyeOutlined } from "@ant-design/icons";
import { useState } from "react";
import axios from "axios";
function PayOut() {
  const dataValue = useData();
  console.log(dataValue, "dataValue");
  const [payOutList, setPayOutList] = useState([]);

  const [loading, setLoading] = useState(false);

  //pagination states
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);

  useEffect(() => {
    fetchPayOut({ page: 1 });
  }, []);

  // Fetch fetchPayOut List
  const fetchPayOut = (params = {}) => {
    setLoading(true);
    axios
      .get(`/apiV1/payment-settlement/`, { params: { ...params } })
      .then((res) => {
        setPayOutList(res?.data?.results);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  const columns = [
    {
      title: "Id",
      key: "id",
      dataIndex: "id",
      width: "100px",
    },

    {
      title: "start Date",
      key: "start_date",
      dataIndex: "start_date",
      width: "150px",
      // render: (text) => <span className="">{text ? "Online" : "Counter"}</span>,
    },
    {
      title: "End Date",
      key: "end_date",
      dataIndex: "end_date",
      width: "150px",
      // render: (text) => <span className="">{text ? "Online" : "Counter"}</span>,
    },
    {
      title: "Status",
      key: "is_paid",
      dataIndex: "is_paid",
      width: "150px",
      render: (text) => <span className="">{text ? "Paid" : "UnPaid"}</span>,
    },
    {
      title: "Actual Amount",
      key: "actual_amount",
      dataIndex: "actual_amount",
      width: "150px",
    },
    {
      title: "Paid Amount",
      key: "paid_amount",
      dataIndex: "paid_amount",
      width: "150px",
      render: (data) => (
        <Tag
          role="button"
          color="blue"
          icon={<EyeOutlined />}
          // onClick={() => onUpdate(record)}
        >
          {data ? "Paid" : "Unpaid"}
        </Tag>
      ),
    },
    {
      title: "Total Online Booking",
      key: "total_online_booking",
      dataIndex: "total_online_booking",
      width: "150px",
    },

    {
      title: "Patient Name",
      key: "patient_info",
      dataIndex: "patient_info",
      width: "250px",
      render: (text) => (
        <span className="">
          {text?.first_name} {text?.last_name}
        </span>
      ),
    },

    {
      title: "Patient Number",
      key: "patient_info",
      dataIndex: "patient_info",
      width: "350px",
      render: (text) => <div className="">{text?.phone}</div>,
    },
    // {
    //   title: "Receipt",
    //   key: "action",
    //   render: (_, record) => (
    //     <Tag
    //       role="button"
    //       color="blue"
    //       icon={<EyeOutlined />}
    //       // onClick={() => onUpdate(record)}
    //     >
    //       View
    //     </Tag>
    //   ),
    // },
  ];
  return (
    <Table
      loading={loading}
      columns={columns}
      dataSource={payOutList}
      scroll={{ x: "max-content" }}
      pagination={{
        showSizeChanger: false,
        defaultPageSize: 20,
        total: totalCount,
        onChange: (current) => {
          setPage({ page: current });
          fetchPayOut({
            page: current,
          });
        },
      }}
    />
  );
}

export default PayOut;
