import React, { useEffect, useState } from "react";
import { useData } from "../../../context/data-context";
import dayjs from "dayjs";
import axios from "axios";
import { Avatar, Badge, Divider, Spin } from "antd";

function EqueueOnTv() {
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctor } = storedData;

  const [queue, setQueue] = useState(null);
  const [firstEqeueLoad, setFirstEqeueLoad] = useState(true);
  const [loadingQueue, setLoadingQueue] = useState(false);

  useEffect(() => {
    if (firstEqeueLoad) {
      fetchQueue({
        date_gte: dayjs().format("YYYY-MM-DD"),
        date_lte: dayjs().format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
    }
    setFirstEqeueLoad(false);

    const equeTimeOut = setInterval(() => {
      fetchQueue({
        date_gte: dayjs().format("YYYY-MM-DD"),
        date_lte: dayjs().format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
    }, 100000);

    return () => clearInterval(equeTimeOut);
  }, []);

  const fetchQueue = (params = {}) => {
    setLoadingQueue(true);
    axios
      .get(`/apiV1/appointment-recieved/`, { params: { ...params } })
      .then((res) => {
        setQueue(res.data?.equeue);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoadingQueue(false));
  };

  return (
    <div className="d-flex flex-column justify-content-center align-items-center mt-5">
      <div
        className="d-flex flex-column justify-content-center align-items-center border th-br-10 "
        style={{
          width: "50%",
          backgroundColor: "#edf7fc",
        }}
      >
        {loadingQueue ? (
          <Spin />
        ) : (
          queue?.map((each) => (
            <>
              <div className="d-flex align-items-center">
                <Badge
                  size="large"
                  // color={getRandomColor(each?.equeue_no)}
                  count={each?.equeue_no}
                >
                  <Avatar className="" size="large">
                    {each?.patient__first_name?.substring(0, 1)}
                  </Avatar>
                </Badge>{" "}
                <div className="px-3">
                  <h3 className="p-0  m-0">
                    {each?.patient__first_name} {each?.patient__middle_name}{" "}
                    {each?.patient__last_name}
                  </h3>
                  <span>
                    <p>{each?.reason}</p>
                  </span>
                  <Divider className="my-2" />
                </div>
              </div>
            </>
          ))
        )}
      </div>
    </div>
  );
}

export default EqueueOnTv;
