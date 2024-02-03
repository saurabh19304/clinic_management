import { Button, Form, Input, Modal, Table, message } from "antd";
import axios from "axios";
import React, { useState, useEffect } from "react";
import { useData } from "../../../context/data-context";
import { useForm } from "antd/es/form/Form";

function Doctors() {
  const [formRef] = useForm();

  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const [branchInfo, setBranchInfo] = useState([]);
  const [branchLoading, setBranchLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [doctorInfo, setDoctorInfo] = useState("");

  useEffect(() => {
    fetchBranchInfo();
  }, [storedData]);

  const fetchBranchInfo = () => {
    setBranchLoading(true);
    axios
      .get(`apiV1/doctors-in-branch/?branch_id=${storedData?.selectedBranch}`)

      .then((res) => {
        setBranchInfo(res.data);
        console.log(res?.data, "shubham");
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setBranchLoading(false);
      });
  };

  const columns = [
    {
      title: "Name",
      key: "name",
      render: (record) =>
        `${record.first_name} ${record.middle_name} ${record.last_name}`,
      width: "250px",
    },
    {
      title: "Experience",
      key: "total_experience",
      dataIndex: "total_experience",
      render: (data) => <span>{data} Years</span>,
      width: "25px",
    },
    {
      title: "Speciality",
      key: "practice_speciality__speciality",
      dataIndex: "practice_speciality__speciality",
    },
    {
      title: "Qualification",
      key: "qualification",
      dataIndex: "qualification",
    },
    {
      title: "Registration Authority",
      key: "registration_authority__name",
      dataIndex: "registration_authority__name",
      width: "250px",
    },
    {
      title: "Registration No",
      key: "registration",
      //   dataIndex: "registration_no",
      width: "250px",
      render: (record) => (
        <div className="d-flex  align-items-center">
          <p>{record.registration_no}</p>
          <p className="th-10"> ( {record.registration_date} ) </p>
        </div>
      ),
    },
    {
      title: "Action",
      key: "",
      width: "150px",
      render: (record) => (
        <Button
          className="d-flex  align-items-center"
          onClick={() => {
            setOpenModal(true);
            setDoctorInfo(record?.first_time_charge);
          }}
        >
          Click
        </Button>
      ),
    },
  ];
  console.log(doctorInfo, "DoctorInfo");
  return (
    <>
      <div>
        {" "}
        <h5 className="pb-3">Doctor List</h5>
        <Table
          scroll={{ x: "max-content" }}
          showHeader
          columns={columns}
          loading={branchLoading}
          dataSource={branchInfo}
          // pagination={{ pageSize: 3 }}
        />
      </div>
      <Modal
        open={openModal}
        closeIcon={null}
        title={<h5>Account Setting</h5>}
        footer={[
          <Button
            onClick={() => {
              setOpenModal(false);
              setDoctorInfo("");
            }}
          >
            Close
          </Button>,
          <Button htmlType="submit" form="remarkForm" type="primary">
            Submit
          </Button>,
        ]}
      >
        <Form
          ref={formRef}
          layout="vertical"
          id="remarkForm"
          // onFinish={(values) => {
          //   changeStatus(editId, false, values.reason);
          // }}
        >
          <Form.Item
            name={"changePassword"}
            value={doctorInfo}
            label={"Contact Number"}
            initialValue={doctorInfo}
          >
            <Input disabled className="w-100" />
          </Form.Item>
          <Form.Item
            name={"Password"}
            label={"Enter Password"}
            rules={[{ required: true, message: "Re-Enter New Password!" }]}
          >
            <Input className="w-100" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

export default Doctors;
