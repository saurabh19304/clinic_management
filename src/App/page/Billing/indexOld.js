import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Card,
  Table,
  Typography,
  Button,
  message,
  Space,
  Spin,
  Tag,
  Row,
  Col,
  Statistic,
} from 'antd';
import { useNavigate } from 'react-router-dom';
import { DashboardOutlined, ReloadOutlined } from '@ant-design/icons';
import axios from 'axios';
import { useData } from '../../../context/data-context';

const { Title, Text } = Typography;

const statusColorMap = {
  completed: 'green',
  paid: 'green',
  success: 'green',
  refunded: 'red',
  refund: 'red',
  reverted: 'red',
  rollback: 'red',
  failed: 'red',
  pending: 'orange',
  processing: 'blue',
};

const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const pickFirstValue = (record, keys = []) => {
  for (const key of keys) {
    const value = record?.[key];
    if (value !== undefined && value !== null && value !== '') {
      return value;
    }
  }
  return null;
};

const formatCurrency = (value) => `₹${toNumber(value).toFixed(2)}`;

const normalizeStatus = (record) => {
  const rawStatus = String(
    pickFirstValue(record, [
      'transaction_status',
      'status',
      'payment_status',
      'refund_status',
    ]) || '',
  ).toLowerCase();

  if (
    record?.is_refund ||
    record?.is_reverted ||
    rawStatus.includes('refund') ||
    rawStatus.includes('revert')
  ) {
    return 'Refunded';
  }

  if (
    rawStatus.includes('success') ||
    rawStatus.includes('complete') ||
    rawStatus.includes('paid')
  ) {
    return 'Completed';
  }

  if (rawStatus.includes('pending') || rawStatus.includes('process')) {
    return 'Pending';
  }

  if (rawStatus.includes('fail')) {
    return 'Failed';
  }

  return rawStatus
    ? rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1)
    : 'Completed';
};

const normalizeType = (record) => {
  const explicitType = String(
    pickFirstValue(record, ['transaction_type', 'type', 'payment_type']) || '',
  ).toLowerCase();

  if (record?.is_subscription || explicitType.includes('subscription')) {
    return 'Subscription';
  }

  if (
    record?.is_refund ||
    record?.is_reverted ||
    explicitType.includes('refund') ||
    explicitType.includes('revert')
  ) {
    return 'Refund';
  }

  return 'Payment';
};

const normalizePaymentMethod = (record) => {
  const rawMethod = pickFirstValue(record, [
    'payment_method',
    'payment_mode',
    'method',
    'mode',
    'gateway',
  ]);

  if (!rawMethod) {
    return 'Not specified';
  }

  return String(rawMethod)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const normalizeAmount = (record, normalizedType) => {
  if (normalizedType === 'Refund') {
    return toNumber(
      pickFirstValue(record, [
        'refund',
        'refund_amount',
        'refunded_amount',
        'amount',
        'net_amount',
        'total',
      ]),
    );
  }

  return toNumber(
    pickFirstValue(record, [
      'net_amount',
      'paid_amount',
      'amount',
      'total',
      'charge',
    ]),
  );
};

const normalizeTransaction = (record, index) => {
  const type = normalizeType(record);
  const status = normalizeStatus(record);
  const amount = normalizeAmount(record, type);
  const orderId = pickFirstValue(record, [
    'order_id',
    'reference_id',
    'transaction_id',
    'appointment_or_order_id',
    'id',
  ]);

  return {
    ...record,
    key: record.id ?? `${orderId || 'transaction'}-${index}`,
    normalizedType: type,
    normalizedStatus: status,
    normalizedAmount: amount,
    normalizedPaymentMethod: normalizePaymentMethod(record),
    normalizedDate: pickFirstValue(record, [
      'date',
      'created_at',
      'updated_at',
    ]),
    normalizedReference: orderId || '—',
  };
};

const Billing = () => {
  const navigate = useNavigate();
  const dataValue = useData();
  const storedData = dataValue?.dataState || {};
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const selectedBranch =
    storedData?.selectedBranch ||
    JSON.parse(localStorage.getItem('selectedBranch')) ||
    JSON.parse(localStorage.getItem('selectedBranchDetails'))?.id ||
    JSON.parse(localStorage.getItem('selectedBranchDetails'))?.branch;
  const selectedDoctor =
    storedData?.selectedDoctor ||
    JSON.parse(localStorage.getItem('selectedDoctor'));

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        ...(selectedBranch ? { branch: selectedBranch } : {}),
        ...(selectedDoctor ? { doctor: selectedDoctor } : {}),
      };
      const response = await axios.get('/apiV1/dashboard/', { params });

      // logs to check the response
      console.log('FULL API RESPONSE:', response.data);
      console.log('RAW payment_over_view:', response?.data?.payment_over_view);
      console.log('TOTAL COUNT (if exists):', response?.data?.count);
      console.log('NEXT PAGE:', response?.data?.next);
      console.log('PREVIOUS PAGE:', response?.data?.previous);

      const normalizedTransactions = (
        response?.data?.payment_over_view || []
      ).map(normalizeTransaction);
      setTransactions(normalizedTransactions);
      console.log("Transaction is:", transactions);
      
    } catch (error) {
      console.error('Failed to load transaction history:', error);
      message.error(
        error?.response?.data?.message ||
          'Unable to load payment data. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, [selectedBranch, selectedDoctor]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    const handleVisibilityRefresh = () => {
      if (document.visibilityState === 'visible') {
        fetchTransactions();
      }
    };

    const handleFocusRefresh = () => {
      fetchTransactions();
    };

    document.addEventListener('visibilitychange', handleVisibilityRefresh);
    window.addEventListener('focus', handleFocusRefresh);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityRefresh);
      window.removeEventListener('focus', handleFocusRefresh);
    };
  }, [fetchTransactions]);

  const tableColumns = [
    {
      title: 'Date',
      dataIndex: 'normalizedDate',
      key: 'date',
      render: (value) =>
        value ? new Date(value).toLocaleString() : 'Not specified',
      width: 180,
    },

    {
      title: 'Order / Reference',
      dataIndex: 'normalizedReference',
      key: 'reference',
      render: (value) => value || '—',
      width: 170,
    },
    {
      title: 'Type',
      dataIndex: 'normalizedType',
      key: 'type',
      render: (value) => <Text strong>{value}</Text>,
      width: 130,
    },
    {
      title: 'Status',
      dataIndex: 'normalizedStatus',
      key: 'status',
      render: (value) => {
        const color = statusColorMap[String(value).toLowerCase()] || 'default';
        return <Tag color={color}>{value}</Tag>;
      },
      width: 140,
    },
    {
      title: 'Payment Method',
      dataIndex: 'normalizedPaymentMethod',
      key: 'paymentMethod',
      render: (value) => value || 'Not specified',
      width: 180,
    },
    {
      title: 'Amount',
      dataIndex: 'normalizedAmount',
      key: 'amount',
      align: 'right',
      render: (value, record) => {
        const isRefund = record.normalizedType === 'Refund';
        return (
          <Text strong style={{ color: isRefund ? '#D80808' : 'green' }}>
            {isRefund ? '-' : '+'}
            {formatCurrency(Math.abs(value))}
          </Text>
        );
      },
      width: 140,
    },
  ];

  const totals = useMemo(() => {
    return transactions.reduce(
      (acc, transaction) => {
        const amount = toNumber(transaction.normalizedAmount);

        if (transaction.normalizedType === 'Refund') {
          acc.refundAmount += amount;
        } else {
          acc.netAmount += amount;
        }

        if (transaction.normalizedType === 'Subscription') {
          acc.subscriptionAmount += amount;
        }

        return acc;
      },
      { netAmount: 0, refundAmount: 0, subscriptionAmount: 0 },
    );
  }, [transactions]);

  return (
    <div style={{ padding: '24px' }}>
      <Card
        title={
          <div style={{ width: '100%' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <Space direction='vertical' size='small'>
                <Title level={3} style={{ margin: 0 }}>
                  Transaction History
                </Title>
                <Text type='secondary'>
                  View payments, subscriptions, refunds, and reverted
                  transaction updates for the active doctor and branch.
                </Text>
              </Space>
              <Space>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={fetchTransactions}
                  loading={loading}
                >
                  Refresh
                </Button>
                <Button
                  type='primary'
                  size='large'
                  icon={<DashboardOutlined />}
                  onClick={() => navigate('/dashboard')}
                  style={{
                    borderRadius: '8px',
                    height: '40px',
                    padding: '0 16px',
                    background:
                      'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)',
                    border: 'none',
                    boxShadow: '0 2px 8px rgba(24, 144, 255, 0.4)',
                  }}
                >
                  Go to Dashboard
                </Button>
              </Space>
            </div>
          </div>
        }
      >
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} md={8}>
            <Card size='small'>
              <Statistic
                title='Net Amount'
                value={totals.netAmount}
                precision={2}
                prefix='₹'
              />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card size='small'>
              <Statistic
                title='Refund Amount'
                value={totals.refundAmount}
                precision={2}
                prefix='₹'
                valueStyle={{ color: '#D80808' }}
              />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card size='small'>
              <Statistic
                title='Subscription Amount'
                value={totals.subscriptionAmount}
                precision={2}
                prefix='₹'
              />
            </Card>
          </Col>
        </Row>

        <Spin spinning={loading}>
          <Table
            rowKey='key'
            columns={tableColumns}
            dataSource={transactions}
            pagination={{ pageSize: 8 }}
            locale={{
              emptyText: 'No transactions available yet.',
            }}
            scroll={{ x: 980 }}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default Billing;