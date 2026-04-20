import {
  ReloadOutlined,
  RightOutlined,
  SearchOutlined,
  YoutubeFilled,
} from '@ant-design/icons';
import { Button, Drawer, Empty, Input, Skeleton, message } from 'antd';

import axios from 'axios';
import React, { useCallback, useEffect, useState } from 'react';
import TemplateCard from './templateCard';
import { useData } from '../../../context/data-context';
import { debounce } from 'lodash';

function TemplateDrawer({ open, onClose, handleSelectTemplate }) {
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState([]);
  const [search, setSearch] = useState('');
  const [tempSearch, setTempSearch] = useState('');
  const storedData = useData()?.dataState;
  const { selectedDoctor } = storedData;
  useEffect(() => {
    fetchTemplates({ doctor: selectedDoctor, search });
  }, [search]);
  function fetchTemplates(params = {}) {
    setLoading(true);
    axios
      .get(`/apiV1/prescription-template/`, {
        params: { ...params, is_medicine_template: false },
      })
      .then((res) => {
        setTemplates(res?.data);
      })
      .catch((err) => {
        message.error({
          content: err?.response?.data?.message ?? 'Something went wrong!',
          key: 'error-msg',
        });
      })
      .finally(() => {
        setLoading(false);
      });
  }
  function handleDeleteTemplate(id) {
    axios
      .delete(`/apiV1/prescription-template/${id}/`)
      .then((res) => {
        fetchTemplates();
      })
      .catch((err) => {
        message.error({
          content: err?.response?.data?.message ?? 'Something went wrong!',
          key: 'error-msg',
        });
      })
      .finally(() => {});
  }
  const debouncedSearch = useCallback(
    debounce((value) => {
      setSearch(value);
    }, 800),
    [],
  );
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={
        <div className='d-flex justify-content-between align-items-center'>
          <div className='mr-3'>Select template</div>
          <div className='d-flex align-items-center '>
            <Button
              icon={<ReloadOutlined spin={loading} />}
              type='primary'
              shape='circle'
              size='small'
              onClick={(e) => {
                fetchTemplates({ doctor: selectedDoctor });
              }}
            />

            <div style={{ fontSize: '13px' }} className=' ml-3'>
              <a
                href='https://www.youtube.com/watch?v=8h0RnWdvoeE'
                target='__blank'
                className=' '
              >
                <YoutubeFilled className='' style={{ color: '#FE0000' }} /> Need
                Help?
              </a>
            </div>
          </div>
        </div>
      }
    >
      <div>
        <Input
          placeholder='Search by template name'
          size='large'
          className='mb-3'
          value={tempSearch}
          onChange={(e) => {
            setTempSearch(e.target.value);
            debouncedSearch(e.target.value);
          }}
          suffix={<SearchOutlined />}
        />
        {loading ? (
          <div className='details_card p-2 th-br-4 mb-3'>
            <Skeleton.Input size='small' />
            <Skeleton.Input size='small' className='w-100 mt-2' />
            <Skeleton.Input size='small' className='w-100 mt-1' />
            <Skeleton.Input size='small' className='w-100 mt-1' />
            <Skeleton.Button className='w-100 mt-2' />
          </div>
        ) : (
          <>
            {templates?.length > 0 ? (
              templates?.map((template) => (
                <TemplateCard
                  key={template?.id}
                  {...template}
                  template={template}
                  handleSelectTemplate={handleSelectTemplate}
                  handleDeleteTemplate={handleDeleteTemplate}
                />
              ))
            ) : (
              <Empty description='No templates added' />
            )}
          </>
        )}
      </div>
    </Drawer>
  );
}

export default TemplateDrawer;
