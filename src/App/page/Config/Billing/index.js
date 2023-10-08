import React, { useRef, useEffect } from "react";
// import { QRCode } from "antd";

// import QrIcon from "../../assest/images/favIcon.png";
import QrIcon from "../../../assest/images/favIcon.png";

import QRCode from "qrcode.react";
import { Button, Table, Tag } from "antd";
import { useData } from "../../../../context/data-context";
import { EyeOutlined } from "@ant-design/icons";
function Billing() {
  const dataValue = useData();
  const columns = [
    {
      title: "Bank id",
      key: "grade_name",
      dataIndex: "grade_name",
      width: "200px",
    },

    {
      title: "Bank Ref / UTR No",
      key: "Bank Ref / UTR No",
      dataIndex: "Bank Ref / UTR No",
      width: "350px",
    },

    {
      title: "Receipt No",
      key: "Receipt No",
      dataIndex: "Receipt No",
      width: "250px",
    },

    {
      title: "Payment Mode",
      key: "Payment Mode",
      dataIndex: "Payment Mode",
      width: "250px",
    },
    {
      title: "Amount",
      key: "Amount",
      dataIndex: "Amount",
      width: "150px",
    },
    {
      title: "Date",
      key: "Date",
      dataIndex: "Date",
      width: "250px",
    },

    {
      title: "Receipt",
      key: "action",
      render: (_, record) => (
        <Tag
          role="button"
          color="warning"
          icon={<EyeOutlined />}
          // onClick={() => onUpdate(record)}
        >
          View
        </Tag>
      ),
    },
  ];
  return (
    <Table
      // loading={loading}
      columns={columns}
      // dataSource={gradeList}
      // scroll={{ x: "max-content" }}
    />
  );
}

export default Billing;
