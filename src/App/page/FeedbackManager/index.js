import React, { useState } from "react";
import {
  Card,
  Table,
  Button,
  Switch,
  Segmented,
  Statistic,
  message,
} from "antd";
import { StarFilled } from "@ant-design/icons";

const FeedbackManager = () => {
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  const togglePublic = (key) => {
    message.success(`Toggled public/private for feedback ID: ${key}`);
  };

  const columns = [
    {
      title: "Date",
      dataIndex: "date",
    },
    {
      title: "Rating",
      dataIndex: "rating",
      render: (rating) => (
        <span className="flex items-center">
          {Array.from({ length: 5 }).map((_, i) => (
            <StarFilled
              key={i}
              style={{
                color: i < rating ? "#fadb14" : "#d9d9d9",
                fontSize: "16px",
              }}
            />
          ))}
          <span className="ml-2 text-gray-600">{rating} stars</span>
        </span>
      ),
    },
    {
      title: "User",
      dataIndex: "user",
    },
    {
      title: "Comments",
      dataIndex: "comments",
    },
    {
      title: "Action",
      dataIndex: "isPublic",
      render: (isPublic, record) => (
        <Switch
          checked={isPublic}
          onChange={() => togglePublic(record.key)}
          checkedChildren="Public"
          unCheckedChildren="Private"
        />
      ),
    },
    {
      title: "Mask",
      render: (_, record) => (
        <Button
          size="small"
          danger
          type={record.masked ? "primary" : "default"}
        >
          {record.masked ? "Unmask All" : "Mask All"}
        </Button>
      ),
    },
  ];

  const data = [
    {
      key: "1",
      date: "11/01/2025",
      rating: 5,
      user: "Esther Howard",
      comments: "************",
      isPublic: true,
      masked: true,
    },
    {
      key: "2",
      date: "11/01/2025",
      rating: 2,
      user: "Jacob Jones",
      comments: "Poor amenities",
      isPublic: true,
      masked: false,
    },
    {
      key: "3",
      date: "11/01/2025",
      rating: 5,
      user: "Marvin McKinney",
      comments: "Very good. Loved the service",
      isPublic: false,
      masked: false,
    },
    {
      key: "4",
      date: "11/01/2025",
      rating: 1,
      user: "Devon Lane",
      comments: "*** amenities",
      isPublic: true,
      masked: true,
    },
  ];

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <h1 className="text-2xl font-bold">Feedback Manager</h1>
      <p className="text-gray-500">
        Detailed breakdown of your feedback performance over different time
        periods
      </p>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <Statistic title="Overall Rating" value={4.8} />
          <p className="text-gray-500 text-sm">84 total ratings</p>
        </Card>
        <Card>
          <Statistic title="Positive Feedback" value="95%" />
          <p className="text-green-500 text-sm">+36% ↑</p>
        </Card>
        <Card>
          <Statistic title="Recent Ratings" value={4} />
          <p className="text-gray-500 text-sm">Last 3 days</p>
        </Card>
        <Card>
          <Statistic title="Response Rate" value="100%" />
          <p className="text-gray-500 text-sm">All issues addressed</p>
        </Card>
      </div>

      {/* Info banner */}
      <div className="bg-blue-50 border border-blue-200 p-3 rounded-md text-blue-700">
        Displaying feedback from the last 365 days. For comprehensive reports
        and analysis, download the full feedback report
      </div>

      {/* Feedback filters & bulk actions */}
      <div className="flex flex-col md:flex-row justify-between items-center">
        <Segmented
          options={["All Ratings", "Positive", "Neutral", "Negative"]}
          className="mb-4 md:mb-0"
        />
        <div className="space-x-2">
          <Button type="primary">Make Public</Button>
          <Button>Make Private</Button>
          <Button danger>Clear Selector</Button>
        </div>
      </div>

      {/* Feedback Table */}
      <Table
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys,
        }}
        columns={columns}
        dataSource={data}
        pagination={false}
        className="bg-white rounded-lg shadow"
      />
    </div>
  );
};

export default FeedbackManager;
