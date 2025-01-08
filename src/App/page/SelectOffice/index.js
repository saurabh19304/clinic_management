import React, { useEffect, useState } from "react";
import {
  Button,
  Avatar,
  message,
  Space,
  Dropdown,
  Tabs,
  Empty,
  notification,
} from "antd";
import Logo from "../../assest/images/welldone.png";
import axios from "axios";
import { useAuth } from "../../../context/auth-context";
import BranchLoading from "./BranchLoading";
import { useData } from "../../../context/data-context";
import { useNavigate } from "react-router-dom";
import BranchPlaceHolder from "../../assest/images/branch_placeholder.png";
import {
  PlusOutlined,
  EllipsisOutlined,
  UserOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import TabPane from "antd/es/tabs/TabPane";
import MiniOnboardingModal from "../../component/Dashboard/MiniOnboardingModal";
function SelectOffice() {
  const authValue = useAuth();
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedBranch } = storedData;
  const [branchList, setBranchList] = useState([]);
  const [branchLoading, setBranchLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("1");
  const [miniOnboarding, setMiniOnboarding] = useState(false);
  const [createBranchModal, setCreateBranchModal] = useState(false);
  const navigate = useNavigate();
  const currUserData = authValue?.currUser;
  const role = currUserData?.roles?.id;
  console.log({ authValue });
  useEffect(() => {
    if (selectedTab == 2) {
      fetchBranchRequests();
    } else {
      fetchBranchList();
    }
  }, [selectedTab]);
  const fetchBranchRequests = () => {
    setBranchLoading(true);
    axios
      .get("apiV1/pending-invites/")
      .then((res) => {
        setBranchList(res.data);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setBranchLoading(false);
      });
  };

  const fetchBranchList = () => {
    setBranchLoading(true);
    axios
      .get("apiV1/user-branch/")
      .then((res) => {
        setBranchList((prev) => res.data);
        if (res?.data?.length == 0) {
          setMiniOnboarding(true);
        }
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setBranchLoading(false);
      });
  };

  function handleSelectBranch(branch) {
    const currUserData = authValue.currUser;
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "globalLoading",
        value: true,
      },
    });

    axios
      .post(`/apiV1/change-branch/`, {
        current_branch: branch?.id,
      })
      .then((res) => {
        let updatedCurrUserData = {
          ...currUserData,
          roles: branch?.roles,
        };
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
            key: "selectedBranchDetails",
            value: branch,
          },
        });
        dataValue.dispatch({
          type: "SET_STATE",
          payload: {
            key: "globalLoading",
            value: false,
          },
        });
        authValue.dispatch({
          type: "SET_STATE",
          payload: {
            key: "user",
            value: updatedCurrUserData,
          },
        });
        if (updatedCurrUserData?.roles?.id == 6) {
          window.location.replace("/pause-equeue");
        } else {
          window.location.replace("/");
        }
      })
      .catch((err) => {
        notification.error({
          message: err?.response?.data?.message ?? "Something went wrong!",
        });
      })
      .finally(() => {
        dataValue.dispatch({
          type: "SET_STATE",
          payload: {
            key: "globalLoading",
            value: false,
          },
        });
      });
  }
  function handleInvitation(id, response) {
    let payload = { invitation_id: id };
    if (response == true) {
      payload.is_accepted = true;
    } else {
      payload.is_rejected = true;
    }
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "globalLoading",
        value: true,
      },
    });
    axios
      .put(`apiV1/pending-invites/`, payload)
      .then((res) => {
        fetchBranchRequests();
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        dataValue.dispatch({
          type: "SET_STATE",
          payload: {
            key: "globalLoading",
            value: false,
          },
        });
        setSelectedTab("1");
      });
  }
  function handleMakeDefault(branch) {
    const obj = { default_branch: branch, current_branch: branch };
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "globalLoading",
        value: true,
      },
    });
    axios
      .put(`/apiV1/user/${authValue?.currUser?.id}/`, obj)
      .then(() => {
        message.success("Default branch saved!");
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        dataValue.dispatch({
          type: "SET_STATE",
          payload: {
            key: "globalLoading",
            value: false,
          },
        });
      });
  }
  return (
    <React.Fragment>
      <div className="bg-white" style={{ height: "100vh" }}>
        <div className="py-2 px-5  d-flex justify-content-between align-items-center ">
          <img
            src={Logo}
            style={{ cursor: "pointer" }}
            onClick={() => navigate("/")}
            alt="welldone"
            height={55}
          />
          <div>
            <Dropdown
              menu={{
                items: [
                  {
                    key: 1,
                    label: (
                      <div>
                        <div className="th-fw-500">
                          {authValue?.currUser?.name}
                        </div>
                        <div className="th-12">
                          {authValue?.currUser?.email}
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: 2,
                    label: (
                      <div className="d-flex justify-content-between th-12">
                        {/* <Link to={`/my-account`} className="th-primary">
                          My Account
                        </Link> */}
                        <Button
                          onClick={authValue?.logoutHandler}
                          danger
                          className="w-100"
                        >
                          <LogoutOutlined /> Sign Out
                        </Button>
                      </div>
                    ),
                  },
                ],
              }}
              arrow={{ pointAtCenter: true }}
              trigger={["click"]}
              className="th-pointer"
            >
              <Avatar icon={<UserOutlined size={40} />} size={35} />
            </Dropdown>
          </div>
        </div>
        <div className="mt-3 px-2">
          <div className="h-100 w-100 d-flex align-items-center justify-content-center">
            <div className="col-md-8">
              <div className="d-flex justify-content-between align-items-center">
                <div className="">
                  <div className="th-18 th-fw-500 ">
                    Hii, {authValue?.currUser?.name}
                  </div>
                  <div className="row">
                    <p className="m-0 th-14 col-md-10">
                      You are a part of the following Clinic/Hospitals. Go to
                      the Clinic/Hospital which you wish to access now.
                    </p>
                  </div>
                </div>
                {/* {role !== 6 && ( */}
                <Button
                  icon={<PlusOutlined />}
                  onClick={() => setCreateBranchModal(true)}
                  type="primary"
                >
                  New Clinic/ Hospital
                </Button>
                {/* )} */}
              </div>
              <Tabs activeKey={selectedTab} onChange={(e) => setSelectedTab(e)}>
                <TabPane tab="Your Clinics" key={"1"} />
                <TabPane tab="Pending Requests" key={"2"} />
              </Tabs>
              <div
                className="th-hidden-scrollbar"
                style={{
                  maxHeight: "calc(100vh - 250px)",
                  overflowY: "scroll",
                }}
              >
                {branchLoading ? (
                  [0, 1, 2]?.map((each) => (
                    <>
                      <BranchLoading />
                      {each != 2 && <hr className="m-0" />}
                    </>
                  ))
                ) : branchList?.length == 0 ? (
                  <Empty className="mt-3" description="No Offices" />
                ) : (
                  branchList?.map((branch) => {
                    let accessList = branch?.roles?.name?.split("_");
                    let accessString =
                      accessList?.length > 2
                        ? [accessList[2], accessList[1]]?.join(" + ")
                        : accessList?.pop();
                    return (
                      <>
                        <div className="card py-3 px-3 bg-transparent th-br-8 mb-3 shadow-sm">
                          <div className="d-flex justify-content-between align-items-start">
                            <div className="d-flex align-items-start">
                              <Avatar
                                src={
                                  branch?.page_logo ??
                                  branch?.logo ??
                                  BranchPlaceHolder
                                }
                                size={90}
                                shape="square"
                                className="shadow-sm"
                              />
                              <div className="mx-3 ">
                                <div className="th-14 ">
                                  Branch -{" "}
                                  <span className="th-fw-500">
                                    {selectedTab == 2
                                      ? branch?.branch_data
                                      : branch?.branch}
                                  </span>
                                </div>
                                <div className="th-14 th-fw-500">
                                  {branch?.establishment_name}
                                </div>
                                <div className="th-14 ">
                                  {selectedTab == 2
                                    ? branch?.address
                                    : branch?.owner_details_address?.address}
                                </div>
                                <p className="m-0 th-14">
                                  You are a{" "}
                                  <span className="th-fw-600">
                                    {accessString?.toLowerCase()}
                                  </span>{" "}
                                  here.
                                </p>
                                {/* {selectedTab == 1 && (
                                <div className="mt-2">
                                  <div className="d-flex flex-wrap">
                                    <Tag
                                      className="th-br-50"
                                      color="geekblue"
                                      icon={<PlusOutlined />}
                                    >
                                      More Info
                                    </Tag>
                                    <Tag className="th-br-50" color="blue">
                                      Add Doctor
                                    </Tag>
                                  </div>
                                </div>
                              )} */}
                              </div>
                            </div>
                            <Space>
                              {selectedTab == 2 ? (
                                <>
                                  <Button
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleInvitation(branch?.id, true);
                                    }}
                                  >
                                    Accept
                                  </Button>
                                  <Button
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleInvitation(branch?.id, false);
                                    }}
                                    danger
                                  >
                                    Reject
                                  </Button>
                                </>
                              ) : (
                                <>
                                  <Button
                                    type="primary"
                                    onClick={() => {
                                      handleSelectBranch(branch);
                                    }}
                                  >
                                    Go to office
                                  </Button>
                                  {selectedBranch != branch?.id && (
                                    <Dropdown
                                      menu={{
                                        items: [
                                          {
                                            key: 1,
                                            label: "Mark as default",
                                            icon: (
                                              <i className="far fa-bookmark" />
                                            ),
                                            onClick: (data) => {
                                              handleMakeDefault(branch?.id);
                                            },
                                          },
                                        ],
                                      }}
                                      placement="bottomRight"
                                      trigger={["click"]}
                                    >
                                      <Button
                                        className=""
                                        icon={<EllipsisOutlined rotate={90} />}
                                      />
                                    </Dropdown>
                                  )}
                                </>
                              )}
                            </Space>
                          </div>
                        </div>
                      </>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <MiniOnboardingModal
        ONBOARDING_NOT_COMPLETE={createBranchModal}
        closable={true}
        onClose={() => setCreateBranchModal(false)}
        onlyClinic={true}
        callBackFunction={
          selectedTab == 2 ? fetchBranchRequests : fetchBranchList
        }
      />
      <MiniOnboardingModal
        ONBOARDING_NOT_COMPLETE={miniOnboarding}
        onClose={() => setCreateBranchModal(false)}
      />
    </React.Fragment>
  );
}

export default SelectOffice;
