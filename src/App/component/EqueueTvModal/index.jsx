import { LoadingOutlined, RightCircleFilled } from '@ant-design/icons';
import { Avatar, Empty, Modal, Row, Space, Spin, message } from 'antd';
import axios from 'axios';
import React, { useEffect, useState } from 'react';

const EqueueTvModal = ({ open, onClose }) => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const fetchDoctors = (params = {}) => {
    setLoading(true);
    axios
      .get(`apiV1/team/`, { params: { ...params } })
      .then((res) => {
        setDoctors(res?.data);
      })
      .catch((err) => {
        message.error({
          content: err?.response?.data?.message ?? 'Something went wrong!',
          key: 'fetch-error',
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };
  useEffect(() => {
    fetchDoctors({ roles: '4,7' });
  }, []);

  return (
    <Modal open={open} onCancel={onClose} footer={null}>
      <Spin spinning={loading}>
        <div className='th-16 th-fw-500 mb-2'>Select Doctor</div>
        {doctors?.length > 0 ? (
          doctors?.map((each) => {
            let avatar = each?.user?.name?.split(' ');
            return (
              <Row
                className='mb-2 p-2 border th-br-5 th-pointer w-100'
                justify={'space-between'}
                align={'middle'}
                onClick={() => {
                  window.open(
                    `/tv?doctorId=${each?.registration?.doctor}&userId=${each?.user?.id}`,
                    '__blank',
                  );
                }}
              >
                <Space>
                  <Avatar className='mr-2' src={each?.user?.avatar}>
                    {!each?.user?.avatar &&
                      [
                        avatar[0]?.substring(0, 1)?.toUpperCase(),
                        avatar[avatar.length - 1]
                          ?.substring(0, 1)
                          ?.toUpperCase() ?? '',
                      ]?.join('')}
                  </Avatar>
                  <div className=''>
                    <div className=''>Dr. {each?.registration?.name}</div>
                    <div className='th-12'>{each?.user?.contact}</div>
                  </div>
                </Space>
                <RightCircleFilled
                  className='th-primary'
                  style={{ fontSize: '20px' }}
                />
              </Row>
            );
          })
        ) : (
          <Empty description='No doctors in branch' />
        )}
      </Spin>
    </Modal>
  );
};

export default EqueueTvModal;
