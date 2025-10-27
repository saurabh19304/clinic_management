import React, { useEffect, useState } from "react";
import {
  Card,
  Row,
  Col,
  Button,
  Table,
  Typography,
  Space,
  Statistic,
  Tag,
  Spin,
} from "antd";
import AddCreditsModal from "./AddCreditsModal";
import axios from "axios";

const { Title, Text } = Typography;

const WalletDashboard = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [walletData, setWalletData] = useState({
    available_credit: 0,
    monthly_spent: 0,
    total_spent: 0,
  });
  const [transactions, setTransactions] = useState([]);
  const [loadingWallet, setLoadingWallet] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 5,
    total: 0,
  });

  useEffect(() => {
    fetchWalletDashboard();
  }, []);

  useEffect(() => {
    fetchWalletTransactions(pagination.current);
  }, [pagination.current]);

  const fetchWalletDashboard = async () => {
    setLoadingWallet(true);
    try {
      const { data } = await axios.get(`/apiV1/welldone-wallet-dashboard/`);
      setWalletData(data);
    } catch (error) {
      console.error("Error fetching wallet dashboard:", error);
    } finally {
      setLoadingWallet(false);
    }
  };

  const fetchWalletTransactions = async (page) => {
    setLoadingTransactions(true);
    try {
      const { data } = await axios.get(`/apiV1/welldone-wallet/?page=${page}`);
      setTransactions(
        data.results.map((txn) => ({
          key: txn.id,
          date: new Date(txn.created_at).toLocaleDateString(),
          description:
            txn.transaction_type === "deposit" ? "Wallet Recharge" : "Withdrawal",
          type: txn.transaction_type,
          amount: txn.amount,
          status: txn.status,
        }))
      );
      setPagination((prev) => ({ ...prev, total: data.count }));
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoadingTransactions(false);
    }
  };

  const columns = [
    { title: "DATE", dataIndex: "date", key: "date" },
    { title: "DESCRIPTION", dataIndex: "description", key: "description" },
    { title: "TYPE", dataIndex: "type", key: "type" },
    {
      title: "AMOUNT",
      dataIndex: "amount",
      key: "amount",
      render: (amount) => (
        <Text style={{ color: amount > 0 ? "#52c41a" : "#f5222d" }}>
          {amount > 0 ? "+ " : "- "}₹{Math.abs(amount.toFixed(2))}
        </Text>
      ),
    },
    {
      title: "STATUS",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={status === "success" ? "green" : "red"}>{status}</Tag>
      ),
    },
  ];

  const handleTableChange = (newPagination) => {
    setPagination(newPagination);
  };

  return (
    <div style={{ padding: "20px" }}>
      <Title level={3}>Welldone Wallet</Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Spin spinning={loadingWallet}>
            <Card title="Main Balance">
              <Space
                direction="vertical"
                size="middle"
                style={{ width: "100%" }}
              >
                <Statistic
                  value={walletData.available_credit}
                  suffix="Welldone Credits"
                  valueStyle={{ fontSize: 24 }}
                />
                <Text type="secondary">
                  Available Credits* <i>(1 Welldone Credit = ₹1 INR)</i>
                </Text>
              </Space>
            </Card>
          </Spin>
        </Col>

        <Col xs={24} md={8}>
          <Spin spinning={loadingWallet}>
            <Card title="Quick Stats">
              <Space
                direction="vertical"
                size="middle"
                style={{ width: "100%" }}
              >
                <Row justify="space-between">
                  <Text>Monthly Spend</Text>
                  <Statistic
                    value={walletData.monthly_spent || 0}
                    suffix="Credits"
                    valueStyle={{ fontSize: 16 }}
                  />
                </Row>
                <Row justify="space-between">
                  <Text>Total Spent</Text>
                  <Statistic
                    value={walletData.total_spent || 0}
                    valueStyle={{ fontSize: 16 }}
                  />
                </Row>
              </Space>
            </Card>
          </Spin>
        </Col>

        <Col xs={24} md={8}>
          <Card title="Add Credits">
            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              <Button
                type="primary"
                block
                size="large"
                onClick={() => setModalVisible(true)}
              >
                Add Credits
              </Button>
              <Text
                type="secondary"
                style={{ fontSize: "12px", textAlign: "center" }}
              >
                Credits will be available instantly after successful transfer
              </Text>
            </Space>
          </Card>
        </Col>
      </Row>

      <Card title="Recent Transactions" style={{ marginTop: 16 }}>
        <Spin spinning={loadingTransactions}>
          <Table
            columns={columns}
            dataSource={transactions}
            pagination={pagination}
            onChange={handleTableChange}
            scroll={{ x: "max-content" }}
          />
        </Spin>
      </Card>

      <AddCreditsModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          fetchWalletDashboard();
          fetchWalletTransactions(pagination.current);
        }}
      />
    </div>
  );
};

export default WalletDashboard;


// import React, { useEffect, useState } from "react";
// import {
//   Card,
//   Row,
//   Col,
//   Button,
//   Table,
//   Typography,
//   Space,
//   Statistic,
//   Tag,
//   Spin,
// } from "antd";
// import AddCreditsModal from "./AddCreditsModal";
// import axios from "axios";
// // FIX: Add the missing import for the usePayment hook
// import usePayment from "../../../shared/hooks/usePayment";

// const { Title, Text } = Typography;

// const WalletDashboard = () => {
//   const [modalVisible, setModalVisible] = useState(false);
//   const [walletData, setWalletData] = useState({
//     available_credit: 0,
//     monthly_spent: 0,
//     total_spent: 0,
//   });
//   const [transactions, setTransactions] = useState([]);
//   const [loadingWallet, setLoadingWallet] = useState(true);
//   const [loadingTransactions, setLoadingTransactions] = useState(true);
//   const [pagination, setPagination] = useState({
//     current: 1,
//     pageSize: 5,
//     total: 0,
//   });

//   // GET the pendingOrderId from the usePayment hook
//   const { onPay, paymentLoading, statusLoading, paymentDetails, currentStep, pendingOrderId } = usePayment(() => {
//     setModalVisible(false);
//     fetchWalletDashboard();
//     fetchWalletTransactions(pagination.current);
//   });

//   useEffect(() => {
//     fetchWalletDashboard();
//   }, []);

//   useEffect(() => {
//     fetchWalletTransactions(pagination.current);
//   }, [pagination.current, pendingOrderId]); // Re-fetch when pendingOrderId changes

//   const fetchWalletDashboard = async () => {
//     setLoadingWallet(true);
//     try {
//       const { data } = await axios.get(`/apiV1/welldone-wallet-dashboard/`);
//       setWalletData(data);
//     } catch (error) {
//       console.error("Error fetching wallet dashboard:", error);
//     } finally {
//       setLoadingWallet(false);
//     }
//   };

//   const fetchWalletTransactions = async (page) => {
//     setLoadingTransactions(true);
//     try {
//       const { data } = await axios.get(`/apiV1/welldone-wallet/?page=${page}`);
//       const processedTransactions = data.results
//         .map((txn) => ({
//           key: txn.id,
//           date: new Date(txn.created_at).toLocaleDateString(),
//           description:
//             txn.transaction_type === "deposit" ? "Deposit" : "Withdrawal",
//           type: txn.transaction_type,
//           amount: txn.amount,
//           status: txn.status,
//           transaction_id: txn.transaction_id, // Ensure transaction_id is available
//         }))
//         // --- FILTER LOGIC ---
//         // Filter out pending transactions that are not the one currently being processed.
//         .filter(txn => {
//           if (txn.status === 'pending') {
//             // Only show the pending transaction if its ID matches the one we're tracking.
//             return txn.transaction_id === pendingOrderId;
//           }
//           // Always show non-pending transactions.
//           return true;
//         });

//       setTransactions(processedTransactions);
//       // NOTE: The total count might be slightly inaccurate if you filter out pending items.
//       // For a perfect count, the backend should handle filtering.
//       setPagination((prev) => ({ ...prev, total: data.count }));
//     } catch (error) {
//       console.error("Error fetching transactions:", error);
//     } finally {
//       setLoadingTransactions(false);
//     }
//   };

//   const columns = [
//     { title: "DATE", dataIndex: "date", key: "date" },
//     { title: "DESCRIPTION", dataIndex: "description", key: "description" },
//     { title: "TYPE", dataIndex: "type", key: "type" },
//     {
//       title: "AMOUNT",
//       dataIndex: "amount",
//       key: "amount",
//       render: (amount) => (
//         <Text style={{ color: amount > 0 ? "#52c41a" : "#f5222d" }}>
//           {amount > 0 ? "+ " : "- "}₹{Math.abs(amount.toFixed(2))}
//         </Text>
//       ),
//     },
//     {
//       title: "STATUS",
//       dataIndex: "status",
//       key: "status",
//       render: (status) => (
//         <Tag color={status === "success" ? "green" : status === "pending" ? "orange" : "red"}>{status}</Tag>
//       ),
//     },
//   ];

//   const handleTableChange = (newPagination) => {
//     setPagination(newPagination);
//   };

//   return (
//     <div style={{ padding: "20px" }}>
//       <Title level={3}>Welldone Wallet</Title>

//       <Row gutter={[16, 16]}>
//         <Col xs={24} md={8}>
//           <Spin spinning={loadingWallet}>
//             <Card title="Main Balance">
//               <Space
//                 direction="vertical"
//                 size="middle"
//                 style={{ width: "100%" }}
//               >
//                 <Statistic
//                   value={walletData.available_credit}
//                   suffix="Welldone Credits"
//                   valueStyle={{ fontSize: 24 }}
//                 />
//                 <Text type="secondary">
//                   Available Credits* <i>(1 Welldone Credit = ₹1 INR)</i>
//                 </Text>
//               </Space>
//             </Card>
//           </Spin>
//         </Col>

//         <Col xs={24} md={8}>
//           <Spin spinning={loadingWallet}>
//             <Card title="Quick Stats">
//               <Space
//                 direction="vertical"
//                 size="middle"
//                 style={{ width: "100%" }}
//               >
//                 <Row justify="space-between">
//                   <Text>Monthly Spend</Text>
//                   <Statistic
//                     value={walletData.monthly_spent || 0}
//                     suffix="Credits"
//                     valueStyle={{ fontSize: 16 }}
//                   />
//                 </Row>
//                 <Row justify="space-between">
//                   <Text>Total Spent</Text>
//                   <Statistic
//                     value={walletData.total_spent || 0}
//                     valueStyle={{ fontSize: 16 }}
//                   />
//                 </Row>
//               </Space>
//             </Card>
//           </Spin>
//         </Col>

//         <Col xs={24} md={8}>
//           <Card title="Add Credits">
//             <Space direction="vertical" size="middle" style={{ width: "100%" }}>
//               <Button
//                 type="primary"
//                 block
//                 size="large"
//                 onClick={() => setModalVisible(true)}
//                 loading={paymentLoading || statusLoading}
//               >
//                 Add Credits
//               </Button>
//               <Text
//                 type="secondary"
//                 style={{ fontSize: "12px", textAlign: "center" }}
//               >
//                 Credits will be available instantly after successful transfer
//               </Text>
//             </Space>
//           </Card>
//         </Col>
//       </Row>

//       <Card title="Recent Transactions" style={{ marginTop: 16 }}>
//         <Spin spinning={loadingTransactions}>
//           <Table
//             columns={columns}
//             dataSource={transactions}
//             pagination={pagination}
//             onChange={handleTableChange}
//             scroll={{ x: "max-content" }}
//           />
//         </Spin>
//       </Card>

//       <AddCreditsModal
//         visible={modalVisible}
//         onClose={() => {
//           setModalVisible(false);
//           fetchWalletDashboard();
//           fetchWalletTransactions(pagination.current);
//         }}
//       />
//     </div>
//   );
// };

// export default WalletDashboard;