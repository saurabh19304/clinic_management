import {
  CloseOutlined,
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
import TemplateHeaderImage from '../../assest/images/prescription/TemplateHeaderImage.svg';

function MedicineTemplateDrawer({
  open,
  onClose,
  handleSelectTemplate,
  selectedMedicineGroups,
}) {
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState([]);
  const [search, setSearch] = useState('');
  const [tempSearch, setTempSearch] = useState('');
  const storedData = useData()?.dataState;
  const { selectedDoctor } = storedData;
  useEffect(() => {
    fetchTemplates({
      doctor: selectedDoctor,
      search,
    });
  }, [search]);
  function fetchTemplates(params = {}) {
    setLoading(true);
    axios
      .get(`/apiV1/prescription-template/`, {
        params: { ...params, is_medicine_template: true },
      })
      .then((res) => {
        setTemplates(res?.data);
      })
      .catch((err) => {
        message.error({
          content: err?.response?.data?.message ?? 'Something went wrong!',
          key: 'fetch-temp-err',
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
          key: 'temp-err',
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
      width={530}
      closable={false}
      styles={{ body: { height: '100%', overflow: 'hidden', padding: '24px' } }}
      title={
        <div className='d-flex justify-content-between align-items-center'>
          <div className='d-flex align-items-center'>
            <Button
              icon={<CloseOutlined style={{ fontSize: '14px', color: '#3B82F6', strokeWidth: '2.25px' }} />}
              onClick={onClose}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50px',
                border: '1px solid #BFDBFE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '10px',
                marginRight: '15px',
                backgroundColor: '#FFFFFF',
                transform: 'rotate(-90deg)',
              }}
            />
            <div style={{ fontSize: '18px', fontWeight: '600' }}>Select template</div>
          </div>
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
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <style>
          {`
            .hide-scrollbar::-webkit-scrollbar {
              display: none;
            }
            .hide-scrollbar {
              -ms-overflow-style: none;
              scrollbar-width: none;
            }
          `}
        </style>
        <div style={{ flexShrink: 0 }}>
          <div
            style={{
              background: 'linear-gradient(91.48deg, #FFA752 0%, #FFFFFF 100%)',
              width: '100%',
              height: '172px',
              borderRadius: '10px',
              padding: '20px',
              marginBottom: '20px',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '10px',
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h2
                style={{
                  fontSize: '32px',
                  fontWeight: 'bold',
                  margin: 0,
                  color: '#FFFFFF',
                }}
              >
                Templates
              </h2>
              <p
                style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  margin: 0,
                  maxWidth: '240px',
                  color: '#000000',
                }}
              >
                Create, save, and manage custom Rx protocols for faster workflows.
              </p>
            </div>
            <img
              src={TemplateHeaderImage}
              alt='Templates'
              style={{
                position: 'absolute',
                right: '0',
                top: '0',
                height: '100%',
                pointerEvents: 'none',
              }}
            />
          </div>
          <Input
            placeholder='Name of the Complaint, Symptoms, Disease, Disorder'
            size='large'
            className='mb-3'
            value={tempSearch}
            onChange={(e) => {
              setTempSearch(e.target.value);
              debouncedSearch(e.target.value);
            }}
            prefix={<SearchOutlined />}
          />
        </div>
        <div className="hide-scrollbar" style={{ flex: 1, overflowY: 'auto' }}>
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
                templates?.map((template) => {
                  const selectable = !selectedMedicineGroups.includes(
                    template.id,
                  );
                  return (
                    <TemplateCard
                      key={template?.id}
                      {...template}
                      template={template}
                      handleSelectTemplate={handleSelectTemplate}
                      handleDeleteTemplate={handleDeleteTemplate}
                      selectable={selectable}
                      isMedicine
                    />
                  );
                })
              ) : (
                <Empty description='No templates added' />
              )}
            </>
          )}
        </div>
      </div>
    </Drawer>
  );
}

export default MedicineTemplateDrawer;
