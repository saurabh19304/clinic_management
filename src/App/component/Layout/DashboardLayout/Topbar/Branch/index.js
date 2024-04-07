import { Select, message, Input, Button, Drawer, Space, Avatar } from "antd";
import React, { useEffect, useState } from "react";
import { useData } from "../../../../../../context/data-context";
import { useAuth } from "../../../../../../context/auth-context";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./index.css";
import { SettingOutlined, CloseOutlined } from "@ant-design/icons";
function Branch({ width }) {
  const authValue = useAuth();
  const dataValue = useData();
  const navigate = useNavigate();
  const storedData = dataValue?.dataState;
  const { selectedBranchDetails } = storedData;
  const [branchList, setBranchList] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(
    storedData?.selectedBranch
  );
  const [branchLoading, setBranchLoading] = useState(false);
  const [branchDrawer, setBranchDrawer] = useState(false);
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

  const handleBranch = (branch) => {
    setSelectedBranch(branch?.id);
    setBranchDrawer(false);
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "selectedBranch",
        value: branch?.id,
      },
    });
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "globalLoading",
        value: true,
      },
    });
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "selectedBranchDetails",
        value: branch,
      },
    });
    setTimeout(() => {
      dataValue.dispatch({
        type: "SET_STATE",
        payload: {
          key: "globalLoading",
          value: false,
        },
      });
      window.location.reload();
    }, 1000);
  };

  let branchOptions = branchList?.map((each) => (
    <Select.Option key={each?.id} value={each?.id} branch={each}>
      {each?.branch}
    </Select.Option>
  ));
  return (
    <>
      <Button
        // loading={branchLoading}
        // value={selectedBranchDetails?.establishment_name}
        // style={{ width: width }}
        className="mr-3 th-pointer"
        // placeholder="Branch"
        // onChange={handleBranch}
        // readOnly
        onClick={() => {
          setBranchDrawer(true);
        }}
        icon={<i className="fas fa-random th-primary" />}
      >
        {selectedBranchDetails?.establishment_name}
      </Button>
      <Drawer
        bodyStyle={{ padding: 0 }}
        title={
          <div className="d-flex justify-content-between align-items-center">
            <div>My Practice Offices</div>
            <div className="d-flex align-items-center">
              <Button
                className="th-primary"
                type="text"
                icon={<SettingOutlined />}
                onClick={() => {
                  navigate("/select-office");
                }}
              >
                Manage
              </Button>
              <CloseOutlined
                className="th-pointer"
                onClick={() => {
                  setBranchDrawer(false);
                }}
              />
            </div>
          </div>
        }
        closeIcon={null}
        open={branchDrawer}
        onClose={() => {
          setBranchDrawer(false);
        }}
      >
        {branchList?.map((branch, ind) => (
          <div
            className={
              "card d-flex flex-row justify-content-between align-items-center py-2 th-pointer px-2 " +
              (selectedBranch == branch?.id ? " selected-branch" : "")
            }
            onClick={() => {
              handleBranch(branch);
            }}
          >
            <div className="d-flex align-items-center">
              <div className="">
                <Avatar shape="square" />
              </div>
              <div className="ml-2">
                <div className="th-12">
                  {branch?.establishment_name} &#8226; {branch?.branch}
                </div>
                <div className="th-10">{branch?.owner_details__address}</div>
              </div>
            </div>
            {selectedBranch == branch?.id && (
              <div className="th-14">
                <i className="fas fa-check-circle text-success"></i>
              </div>
            )}
          </div>
        ))}
      </Drawer>
    </>
  );
}

export default Branch;
