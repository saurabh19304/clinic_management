import { Select } from "antd";
import React, { useEffect, useState } from "react";
import { useData } from "../../../../../../context/data-context";
import axios from "axios";

function Doctor({ width }) {
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const [docList, setDocList] = useState([]);
  const [docLoading, setDocLoading] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(storedData?.selctedDoctor);
  useEffect(() => {
    fetchDocList({
      branch_id: JSON.parse(localStorage.getItem("selectedBranch")),
    });
  }, [storedData?.selectedBranch]);
  const fetchDocList = (params = {}) => {
    setDocLoading(true);
    axios
      .get(`apiV1/doctors-in-branch/`, { params: { ...params } })
      .then((res) => {
        setDocList(res?.data);
        if (storedData?.selectedDoctor) {
          console.log({ hello: "Doctor here!" });
          setSelectedDoc(storedData?.selectedDoctor);
        } else {
          console.log({ hello: "No Doctor here!" });
          if (res.data[0]) {
            setSelectedDoc(res.data[0]?.id);
            dataValue.dispatch({
              type: "SET_STATE",
              payload: {
                key: "selectedDoctor",
                value: res.data[0]?.id,
              },
            });
            dataValue.dispatch({
              type: "SET_STATE",
              payload: {
                key: "selectedDoctorDetails",
                value: res.data[0],
              },
            });
          }
        }
      })
      .catch((err) => console.log(err))
      .finally(() => setDocLoading(false));
  };
  const handleDoc = (newDoc, details) => {
    setSelectedDoc(newDoc);
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "selectedDoctor",
        value: newDoc,
      },
    });
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "selectedDoctorDetails",
        value: details?.details,
      },
    });
  };
  let docOptions = docList?.map((each) => (
    <Select.Option key={each?.id} value={each?.id} details={each}>
      {`Dr. ${each?.first_name ?? ""} ${each?.middle_name ?? ""} ${
        each?.last_name ?? ""
      }`}
    </Select.Option>
  ));
  return (
    <Select
      loading={docLoading}
      value={selectedDoc}
      onChange={handleDoc}
      style={{ width: width }}
      placeholder="Doctor"
    >
      {docOptions}
    </Select>
  );
}

export default Doctor;
