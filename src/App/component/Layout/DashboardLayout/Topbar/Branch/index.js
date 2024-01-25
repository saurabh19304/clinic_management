import { Select, message } from "antd";
import React, { useEffect, useState } from "react";
import { useData } from "../../../../../../context/data-context";
import { useAuth } from "../../../../../../context/auth-context";
import axios from "axios";

function Branch({ width }) {
  const authValue = useAuth();
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const [branchList, setBranchList] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(
    storedData?.selectedBranch
  );
  const [branchLoading, setBranchLoading] = useState(false);

  useEffect(() => {
    fetchBranchList();
  }, []);

  const fetchBranchList = () => {
    setBranchLoading(true);
    axios
      .get("apiV1/user-branch/")
      .then((res) => {
        setBranchList(res.data);
        if (storedData?.selectedBranch) {
          setSelectedBranch(storedData?.selectedBranch);
        } else {
          if (res.data[0]) {
            setSelectedBranch(res.data[0]?.id);
            dataValue.dispatch({
              type: "SET_STATE",
              payload: {
                key: "selectedBranch",
                value: res.data[0]?.id,
              },
            });
            dataValue.dispatch({
              type: "SET_STATE",
              payload: {
                key: "selectedBranchDetails",
                value: res.data[0],
              },
            });
          }
        }
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setBranchLoading(false);
      });
  };

  const handleBranch = (newBranch, branchDetails) => {
    setSelectedBranch(newBranch);
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "selectedBranch",
        value: newBranch,
      },
    });
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "selectedBranchDetails",
        value: branchDetails?.branch,
      },
    });
  };

  let branchOptions = branchList?.map((each) => (
    <Select.Option key={each?.id} value={each?.id} branch={each}>
      {each?.branch}
    </Select.Option>
  ));
  return (
    <Select
      loading={branchLoading}
      value={selectedBranch}
      style={{ width: width }}
      className="mr-3"
      placeholder="Branch"
      onChange={handleBranch}
    >
      {branchOptions}
    </Select>
  );
}

export default Branch;
