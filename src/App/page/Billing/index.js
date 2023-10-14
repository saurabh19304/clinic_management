import React, { useRef, useEffect } from "react";

import { Button, Table, Tag } from "antd";
import { useData } from "../../../context/data-context";
import { EyeOutlined } from "@ant-design/icons";
import { useState } from "react";
import axios from "axios";
function Billing() {
  const dataValue = useData();

  const [billingList, setBillingList] = useState([]);

  const [loading, setLoading] = useState(false);

  //pagination states
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(null);

  useEffect(() => {
    fetchBilling({ doctor: dataValue?.dataState?.selectedDoctor, page: 1 });
  }, []);

  // Fetch Billing List
  const fetchBilling = (params = {}) => {
    setLoading(true);
    axios
      .get(`/apiV1/patient-billed-info/`, { params: { ...params } })
      .then((res) => {
        setBillingList(res?.data?.results);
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
      title: "Payment Mode",
      key: "gateway_transaction_id",
      dataIndex: "gateway_transaction_id",
      width: "150px",
      render: (text) => <span className="">{text ? "Online" : "Counter"}</span>,
    },
    {
      title: "Amount",
      key: "amount",
      dataIndex: "amount",
      width: "150px",
    },

    // {
    //   title: "Receipt No",
    //   key: "Receipt No",
    //   dataIndex: "Receipt No",
    //   width: "250px",
    // },

    {
      title: "Appointment Date",
      key: "appointment_date",
      dataIndex: "appointment_date",
      width: "150px",
    },

    // {
    //   title: "Bank Ref / UTR No",
    //   key: "Bank Ref / UTR No",
    //   dataIndex: "Bank Ref / UTR No",
    //   width: "350px",
    // },

    {
      title: "Transaction Id",
      key: "transaction_id",
      dataIndex: "transaction_id",
      width: "250px",
    },
    {
      title: "Gateway Transaction Id",
      key: "gateway_transaction_id",
      dataIndex: "gateway_transaction_id",
      width: "250px",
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
      render: (text) => <span className="">{text?.phone}</span>,
    },
    // {
    //   title: "Receipt",
    //   key: "action",
    //   render: (_, record) => (
    //     <Tag
    //       role="button"
    //       color="warning"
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
      dataSource={billingList}
      scroll={{ x: "max-content" }}
      pagination={{
        showSizeChanger: false,
        defaultPageSize: 20,
        total: totalCount,
        onChange: (current) => {
          setPage({ page: current });
          fetchBilling({
            doctor: dataValue?.dataState?.selectedDoctor,
            page: current,
          });
        },
      }}
    />
  );
}

export default Billing;
