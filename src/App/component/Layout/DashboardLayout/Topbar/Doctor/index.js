import { Select } from "antd";
import React, { useEffect, useState } from "react";
import { useData } from "../../../../../../context/data-context";
import axios from "axios";

function Doctor({ width }) {
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const branchId = storedData?.selectedBranch || JSON.parse(localStorage.getItem("selectedBranch") || "null");
  const cacheKey = `cached_doctors_${branchId}`;

  const [docList, setDocList] = useState(() => {
    try {
      const cached = sessionStorage.getItem(cacheKey);
      return cached ? JSON.parse(cached) : [];
    } catch (_) {
      return [];
    }
  });
  const [docLoading, setDocLoading] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(storedData?.selctedDoctor);

  useEffect(() => {
    const currentBranchId = JSON.parse(localStorage.getItem("selectedBranch") || "null");
    fetchDocList({
      branch_id: currentBranchId,
    });
  }, [storedData?.selectedBranch]);

  const fetchDocList = (params = {}, force = false) => {
    const bId = params.branch_id || branchId;
    const bCacheKey = `cached_doctors_${bId}`;
    const cachedTs = Number(sessionStorage.getItem(`${bCacheKey}_ts`) || 0);
    const hasCache = docList.length > 0;

    if (!force && hasCache && Date.now() - cachedTs < 5 * 60 * 1000) {
      return;
    }

    if (!hasCache) setDocLoading(true);
    axios
      .get(`apiV1/doctors-in-branch/`, { params: { ...params } })
      .then((res) => {
        setDocList(res?.data);
        try {
          sessionStorage.setItem(bCacheKey, JSON.stringify(res?.data));
          sessionStorage.setItem(`${bCacheKey}_ts`, Date.now().toString());
        } catch (_) {}
        if (storedData?.selectedDoctor) {
          setSelectedDoc(storedData?.selectedDoctor);
        } else {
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
