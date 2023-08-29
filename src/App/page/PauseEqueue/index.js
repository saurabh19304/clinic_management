import axios from "axios";
import React, { useEffect, useState } from "react";
import { useData } from "../../../context/data-context";
import { message, Switch, Table } from "antd";

function PauseEqueue() {
  const dataValue = useData();
  const storedData = dataValue?.dataState;

  const [allDateEqueueInfo, setAllDateEqueueInfo] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchEQueueInfo();
    console.log(storedData, "storedDatastoredData");
  }, [storedData]);

  const fetchEQueueInfo = () => {
    setLoading(true);

    axios
      .get(`/apiV1/e-queue/?doctor=${storedData?.selectedDoctor}`)
      .then((res) => {
        console.log(res?.data, "res of get equeue");
        setAllDateEqueueInfo(res?.data);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const changeStatus = (record, status) => {
    setLoading(true);

    axios
      .put(`/apiV1/e-queue/${record}/`, { is_active: status })
      .then((res) => {
        fetchEQueueInfo();
        message.success("Status updated successfully!");
      })
      .catch((error) =>
        message.error(error?.response?.data?.message ?? "Something went wrong!")
      )
      .finally(() => setLoading(false));
  };

  const columns = [
    {
      title: "date",
      key: "date",
      dataIndex: "date",
    },
    {
      title: "limit",
      key: "limit",
      dataIndex: "limit",
    },

    {
      title: "Current Equeue",
      key: "current_equeue",
      dataIndex: "current_equeue",
      width: "225px",
    },
    {
      title: "Pause",
      key: "is_active",
      render: (record) => (
        <Switch
          onChange={() => changeStatus(record?.id, !record?.is_active)}
          checked={record?.is_active}
        />
      ),
    },
  ];
  console.log(allDateEqueueInfo, "allDateEqueueInfo");
  return (
    <div>
      <Table
        scroll={{ x: "max-content" }}
        showHeader
        columns={columns}
        loading={loading}
        dataSource={allDateEqueueInfo}
      />
    </div>
  );
}

export default PauseEqueue;
