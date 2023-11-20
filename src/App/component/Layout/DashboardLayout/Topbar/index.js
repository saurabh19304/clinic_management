import React, { useEffect, useState } from "react";
import {
  CalendarOutlined,
  FilterOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Layout,
  Button,
  Avatar,
  Dropdown,
  Space,
  Select,
  message,
  Drawer,
} from "antd";
import { useAuth } from "../../../../../context/auth-context";
import axios from "axios";
import { useData } from "../../../../../context/data-context";
const { Header } = Layout;
const Topbar = ({ colorBgContainer, setCollapsed, collapsed, modalOpen }) => {
  const authValue = useAuth();
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const currUserData = authValue?.currUser;

  const [branchList, setBranchList] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(
    storedData?.selectedBranch
  );
  const [branchLoading, setBranchLoading] = useState(false);
  const [docList, setDocList] = useState([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(storedData?.selctedDoctor);
  const [docLoading, setDocLoading] = useState(false);
  console.log(storedData, "storedData");
  useEffect(() => {
    if (authValue?.currUser) {
      console.log(authValue?.currUser, "oiuytr");
      fetchBranchList();
    }
  }, [authValue?.currUser]);

  useEffect(() => {
    if (selectedBranch)
      fetchDocList({
        branch_id: selectedBranch,
      });
  }, [selectedBranch]);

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

  const fetchDocList = (params = {}) => {
    setDocLoading(true);
    axios
      .get(`apiV1/doctors-in-branch/`, { params: { ...params } })
      .then((res) => {
        setDocList(res?.data);
        if (storedData?.selctedDoctor) {
          setSelectedDoc(storedData?.selctedDoctor);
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

  const menu = [
    {
      label: (
        <Button
          type="text"
          icon={<LogoutOutlined />}
          onClick={authValue?.logoutHandler}
        >
          Logout
        </Button>
      ),
      key: "1",
    },
  ];

  let branchOptions = branchList?.map((each) => (
    <Select.Option key={each?.id} value={each?.id} branch={each}>
      {each?.branch}
    </Select.Option>
  ));
  let docOptions = docList?.map((each) => (
    <Select.Option key={each?.id} value={each?.id} details={each}>
      {`Dr. ${each?.first_name ?? ""} ${each?.middle_name ?? ""} ${
        each?.last_name ?? ""
      }`}
    </Select.Option>
  ));

  const filterMenu = [
    {
      label: (
        <Select
          loading={branchLoading}
          value={selectedBranch}
          style={{ width: 150 }}
          className="mr-3"
          placeholder="Branch"
          size="small"
          onChange={handleBranch}
        >
          {branchOptions}
        </Select>
      ),
      key: "1",
    },
    {
      label: (
        <Select
          loading={docLoading}
          value={selectedDoc}
          onChange={handleDoc}
          style={{ width: 150 }}
          placeholder="Doctor"
          size="small"
        >
          {docOptions}
        </Select>
      ),
      key: "2",
    },
  ];
  return (
    <React.Fragment>
      <Header
        className="d-flex justify-content-between align-items-center px-3"
        style={{
          padding: 0,
          background: colorBgContainer,
        }}
      >
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={() => setCollapsed(!collapsed)}
          style={{
            fontSize: "16px",
            width: 64,
            height: 64,
          }}
        />
        <Space>
          {currUserData?.roles?.id !== 1 && (
            <>
              <div className="d-none d-md-block">
                <Select
                  loading={branchLoading}
                  value={selectedBranch}
                  style={{ width: 150 }}
                  className="mr-3"
                  placeholder="Branch"
                  onChange={handleBranch}
                >
                  {branchOptions}
                </Select>
                <Select
                  loading={docLoading}
                  value={selectedDoc}
                  onChange={handleDoc}
                  style={{ width: 150 }}
                  placeholder="Doctor"
                >
                  {docOptions}
                </Select>
              </div>
              <div className="d-block d-md-none">
                <Avatar
                  onClick={() => {
                    setFilterOpen(true);
                  }}
                  style={{ backgroundColor: "tomato" }}
                  size={35}
                  icon={<FilterOutlined />}
                />
              </div>
            </>
          )}
          {currUserData?.roles?.id !== 1 && (
            <>
              <div className="d-none d-md-block">
                <Button
                  onClick={modalOpen}
                  type="primary"
                  icon={<CalendarOutlined />}
                >
                  Add Appointment
                </Button>
              </div>
              <div className="d-block d-md-none">
                <Avatar
                  onClick={modalOpen}
                  type="primary"
                  style={{ backgroundColor: "#293648" }}
                  icon={<CalendarOutlined />}
                />
              </div>
            </>
          )}
          <Dropdown
            menu={{
              items: menu,
            }}
            trigger={["click"]}
            placement="bottomLeft"
          >
            <div style={{ padding: "4px 15px" }} role="button">
              <Avatar
                size={35}
                style={{ backgroundColor: "#87d068" }}
                icon={<UserOutlined />}
              />
            </div>
          </Dropdown>
        </Space>
      </Header>
      <Drawer
        open={filterOpen}
        onClose={() => {
          setFilterOpen(false);
        }}
        placement="top"
        title="Filters"
        closeIcon={null}
      >
        <Space direction="vertical" className="w-100">
          <Select
            loading={branchLoading}
            value={selectedBranch}
            style={{ width: 150 }}
            className="w-100"
            placeholder="Branch"
            onChange={handleBranch}
            size="large"
          >
            {branchOptions}
          </Select>
          <Select
            loading={docLoading}
            value={selectedDoc}
            onChange={handleDoc}
            className="w-100"
            style={{ width: 150 }}
            placeholder="Doctor"
            size="large"
          >
            {docOptions}
          </Select>
        </Space>
      </Drawer>
    </React.Fragment>
  );
};

export default Topbar;
