import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  Alert,
  Button,
  Card,
  Empty,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Spin,
  Table,
  Tabs,
  Typography,
} from 'antd';

const { Text, Title } = Typography;
const { TextArea } = Input;

const DEPARTMENT_OPTIONS = [
  'General Medicine',
  'Cardiology',
  'Orthopedics',
  'Reception',
  'Nursing',
  'Administration',
];

const LINKED_STATUSES = new Set(['declared', 'approved']);
const PENDING_STATUS = 'pending';

const normalizeStatus = (status) =>
  String(status || '')
    .trim()
    .toLowerCase();

const formatStatusLabel = (status) => {
  const normalizedStatus = normalizeStatus(status);
  if (!normalizedStatus) {
    return 'Unknown';
  }

  return normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1);
};

const normalizeProfessionalRecord = (professional, index = 0) => ({
  ...professional,
  id:
    professional?.professional_id ||
    professional?.id ||
    professional?.hpid ||
    `professional-${index}`,
  professional_id: professional?.professional_id || professional?.id,
  hpid: professional?.hpid || professional?.health_professional_id || '',
  name: professional?.name || professional?.full_name || '',
  mobile: professional?.mobile || professional?.mobile_number || '',
  designation: professional?.designation || '',
  department: professional?.department || '',
  email: professional?.email || '',
  status: normalizeStatus(professional?.status),
  source: professional?.source || '',
});

const getErrorMessage = (error, fallbackMessage) => {
  const data = error?.response?.data;

  // New field-wise error format
  if (data && typeof data === 'object') {
    const firstKey = Object.keys(data)[0];
    const firstError = data[firstKey];

    if (Array.isArray(firstError)) {
      return firstError[0];
    }

    if (typeof firstError === 'string') {
      return firstError;
    }
  }

  // fallback to old formats
  return data?.message || data?.detail || data?.error || fallbackMessage;
};

const extractRecordList = (payload) => {
  const records = payload?.results || payload?.data || payload || [];
  return Array.isArray(records) ? records : [records];
};

const AddHealthcareProfessionalsCard = ({
  theme,
  festivalMode,
  facilityName,
  facilityId = 'default-facility',
  onClose,
}) => {
  const [searchMode, setSearchMode] = useState('hpid');
  const [hpid, setHpid] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [selectedProfessional, setSelectedProfessional] = useState(null);
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [designation, setDesignation] = useState('');
  const [department, setDepartment] = useState(undefined);
  const [linkedProfessionals, setLinkedProfessionals] = useState([]);
  const [pendingDeclarations, setPendingDeclarations] = useState([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [professionalToReject, setProfessionalToReject] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    const fetchProfessionalsData = async () => {
      setTableLoading(true);

      try {
        const [declaredResponse, pendingResponse] = await Promise.all([
          axios.get('/apiV1/abdm/hpr/professionals/', {
            params: { branch_id: facilityId },
          }),
          axios.get('/apiV1/abdm/hpr/professionals/pending/', {
            params: { branch_id: facilityId },
          }),
        ]);

        const declaredRecords = extractRecordList(declaredResponse?.data)
          .map(normalizeProfessionalRecord)
          .filter(
            (record) => LINKED_STATUSES.has(record.status) || !record.status,
          );

        const pendingRecords = extractRecordList(pendingResponse?.data)
          .map(normalizeProfessionalRecord)
          .filter(
            (record) =>
              normalizeStatus(record.status) === PENDING_STATUS ||
              !record.status,
          );

        setLinkedProfessionals(declaredRecords);
        setPendingDeclarations(pendingRecords);
      } catch (error) {
        setActionError(
          getErrorMessage(error, 'Unable to load healthcare professionals.'),
        );
      } finally {
        setTableLoading(false);
      }
    };

    fetchProfessionalsData();
  }, [facilityId]);

  const addedHpids = linkedProfessionals.map(
    (professional) => professional.hpid,
  );
  const isDuplicate = selectedProfessional
    ? addedHpids.includes(selectedProfessional.hpid)
    : false;

  const resetFlowState = () => {
    setResults([]);
    setSelectedProfessional(null);
    setDesignation('');
    setDepartment(undefined);
    setSuccessMessage('');
    setActionError('');
  };

  const preventEnterSubmit = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
    }
  };

  const handleSearch = async () => {
    setSearchPerformed(true);
    setSearchError('');
    setSuccessMessage('');
    setActionError('');
    resetFlowState();

    const trimmedHpid = hpid.trim();
    const trimmedName = name.trim().toLowerCase();
    const trimmedMobile = mobile.trim();

    if (searchMode === 'hpid' && !trimmedHpid) {
      setSearchError('Please enter a Healthcare Professional ID to search.');
      return;
    }

    if (searchMode === 'name-mobile' && (!trimmedName || !trimmedMobile)) {
      setSearchError('Please enter both name and mobile number.');
      return;
    }

    setLoading(true);

    try {
      const response =
        searchMode === 'hpid'
          ? await axios.post('/apiV1/abdm/hpr/professionals/search/hpid/', {
              hpid: trimmedHpid,
            })
          : await axios.post(
              '/apiV1/abdm/hpr/professionals/search/name-mobile/',
              {
                name: name.trim(),
                mobile: trimmedMobile,
              },
            );

      const matchedResults = extractRecordList(response?.data).map(
        normalizeProfessionalRecord,
      );
      setResults(matchedResults.filter((record) => record.hpid || record.name));
    } catch (error) {
      setSearchError(
        getErrorMessage(
          error,
          'Unable to search healthcare professional right now.',
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProfessional = (professional) => {
    setSelectedProfessional(professional);
    setSuccessMessage('');
    setActionError('');
  };

  const validateDeclaration = () => {
    if (!selectedProfessional) {
      setActionError('Please select a healthcare professional first.');
      return false;
    }

    if (!designation.trim() || !department) {
      setActionError(
        'Please add designation and department before declaration.',
      );
      return false;
    }

    if (isDuplicate) {
      setActionError(
        'This healthcare professional is already linked to the facility.',
      );
      return false;
    }

    return true;
  };

  const handleDeclareProfessional = async () => {
    if (!validateDeclaration()) {
      return;
    }

    setLoading(true);
    setSuccessMessage('');
    setActionError('');

    try {
      await axios.post('/apiV1/abdm/hpr/professionals/declare/', {
        branch_id: facilityId,
        hpid: selectedProfessional.hpid,
        name: selectedProfessional.name,
        mobile: selectedProfessional.mobile,
        email: selectedProfessional.email || '',
        designation: designation.trim(),
        department,
      });

      const declaredResponse = await axios.get(
        '/apiV1/abdm/hpr/professionals/',
        {
          params: { branch_id: facilityId },
        },
      );
      const declaredRecords = extractRecordList(declaredResponse?.data)
        .map(normalizeProfessionalRecord)
        .filter(
          (record) => LINKED_STATUSES.has(record.status) || !record.status,
        );

      setLinkedProfessionals(declaredRecords);
      setSuccessMessage(
        `${selectedProfessional.name} has been declared successfully for ${
          facilityName || 'the facility'
        }.`,
      );
      setShowAddForm(false);
      setSelectedProfessional(null);
      setDesignation('');
      setDepartment(undefined);
    } catch (error) {
      setActionError(
        getErrorMessage(
          error,
          'Failed to declare healthcare professional. Please try again.',
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const refreshProfessionalLists = async () => {
    const [declaredResponse, pendingResponse] = await Promise.all([
      axios.get('/apiV1/abdm/hpr/professionals/', {
        params: { branch_id: facilityId },
      }),
      axios.get('/apiV1/abdm/hpr/professionals/pending/', {
        params: { branch_id: facilityId },
      }),
    ]);

    setLinkedProfessionals(
      extractRecordList(declaredResponse?.data)
        .map(normalizeProfessionalRecord)
        .filter(
          (record) => LINKED_STATUSES.has(record.status) || !record.status,
        ),
    );
    setPendingDeclarations(
      extractRecordList(pendingResponse?.data)
        .map(normalizeProfessionalRecord)
        .filter(
          (record) =>
            normalizeStatus(record.status) === PENDING_STATUS || !record.status,
        ),
    );
  };

  const handlePendingDeclaration = async (record, action, reason = '') => {
    setLoading(true);
    setSuccessMessage('');
    setActionError('');

    try {
      const payload = {
        professional_id: record.professional_id || record.id,
        action,
      };

      if (action === 'reject') {
        payload.rejection_reason = reason.trim();
      }

      await axios.post('/apiV1/abdm/hpr/professionals/action/', payload);
      await refreshProfessionalLists();

      setSuccessMessage(
        action === 'approve'
          ? `${record.name} declaration approved successfully.`
          : `${record.name} declaration rejected successfully.`,
      );
    } catch (error) {
      setActionError(
        getErrorMessage(
          error,
          'Unable to update declaration status right now.',
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const openRejectModal = (record) => {
    setProfessionalToReject(record);
    setRejectionReason('');
    setIsRejectModalOpen(true);
  };

  const closeRejectModal = () => {
    setIsRejectModalOpen(false);
    setProfessionalToReject(null);
    setRejectionReason('');
  };

  const handleRejectConfirmation = async () => {
    if (!rejectionReason.trim()) {
      setActionError('Rejection reason is required.');
      return;
    }

    const currentRecord = professionalToReject;
    const currentReason = rejectionReason;
    closeRejectModal();
    await handlePendingDeclaration(currentRecord, 'reject', currentReason);
  };

  const handleCreateHpid = () => {
    window.open(
      'https://sandbox.abdm.gov.in/',
      '_blank',
      'noopener,noreferrer',
    );
  };

  const searchResultColumns = useMemo(
    () => [
      { title: 'Name', dataIndex: 'name', key: 'name' },
      { title: 'HPID', dataIndex: 'hpid', key: 'hpid' },
      { title: 'Mobile', dataIndex: 'mobile', key: 'mobile' },
      {
        title: 'Action',
        key: 'action',
        render: (_, record) => (
          <Button
            type={
              selectedProfessional?.id === record.id ? 'primary' : 'default'
            }
            onClick={() => handleSelectProfessional(record)}
          >
            {selectedProfessional?.id === record.id ? 'Selected' : 'Select'}
          </Button>
        ),
      },
    ],
    [selectedProfessional],
  );

  const linkedProfessionalsColumns = useMemo(
    () => [
      { title: 'Name', dataIndex: 'name', key: 'name' },
      { title: 'HPID', dataIndex: 'hpid', key: 'hpid' },
      { title: 'Designation', dataIndex: 'designation', key: 'designation' },
      { title: 'Department', dataIndex: 'department', key: 'department' },
    ],
    [],
  );

  const pendingDeclarationColumns = useMemo(
    () => [
      { title: 'Name', dataIndex: 'name', key: 'name' },
      { title: 'HPID', dataIndex: 'hpid', key: 'hpid' },
      { title: 'Designation', dataIndex: 'designation', key: 'designation' },
      { title: 'Department', dataIndex: 'department', key: 'department' },
      {
        title: 'Action',
        key: 'action',
        render: (_, record) =>
          normalizeStatus(record.status) === PENDING_STATUS ||
          !record.status ? (
            <Space wrap>
              <Popconfirm
                title='Approve declaration'
                description='Click Yes to approve this declaration.'
                okText='Yes'
                cancelText='No'
                onConfirm={() => handlePendingDeclaration(record, 'approve')}
              >
                <Button type='primary'>Approve</Button>
              </Popconfirm>
              <Button danger onClick={() => openRejectModal(record)}>
                Reject
              </Button>
            </Space>
          ) : (
            <Text type='secondary'>{formatStatusLabel(record.status)}</Text>
          ),
      },
    ],
    [],
  );

  const activePendingDeclarations = pendingDeclarations.filter(
    (record) =>
      normalizeStatus(record.status) === PENDING_STATUS || !record.status,
  );

  return (
    <Card
      className='abd-card'
      style={{
        background: festivalMode ? theme?.colors?.lightGradient : '#ffffff',
        boxShadow: `0 10px 28px ${theme?.colors?.primary || '#01549A'}18`,
      }}
    >
      <div className='abd-card__header'>
        <div>
          <Title level={4} className='abd-card__title'>
            Add Healthcare Professionals
          </Title>
          <Text className='abd-card__subtitle'>
            Search, declare, and review healthcare professionals linked with{' '}
            {facilityName || 'this facility'}.
          </Text>
        </div>
        {onClose ? (
          <Button onClick={onClose} type='text' className='abd-card__close-btn'>
            Close
          </Button>
        ) : null}
      </div>

      {actionError ? (
        <Alert
          type='error'
          showIcon
          message={actionError}
          className='abd-card__alert'
        />
      ) : null}

      {successMessage ? (
        <Alert
          type='success'
          showIcon
          message={successMessage}
          className='abd-card__alert'
        />
      ) : null}

      <div className='abd-card__stats'>
        <div className='abd-card__stat'>
          <Text className='abd-card__stat-label'>Declared</Text>
          <Title level={3} className='abd-card__stat-value'>
            {linkedProfessionals.length}
          </Title>
        </div>
        <div className='abd-card__stat'>
          <Text className='abd-card__stat-label'>Pending</Text>
          <Title level={3} className='abd-card__stat-value'>
            {activePendingDeclarations.length}
          </Title>
        </div>
        <div className='abd-card__stat'>
          <Text className='abd-card__stat-label'>Search Modes</Text>
          <Title level={3} className='abd-card__stat-value'>
            2
          </Title>
        </div>
      </div>

      <div className='abd-card__result-block'>
        <div className='abd-card__section'>
          <div className='abd-card__section-header'>
            <div>
              <Text className='abd-card__section-step'>Step 1</Text>
              <Title level={5} className='abd-card__section-title'>
                Declared Healthcare Professionals
              </Title>
            </div>
            <Text className='abd-card__section-meta'>
              View already linked professionals on this facility. Click the
              button below to add another one.
            </Text>
          </div>
          {tableLoading ? (
            <div className='abd-card__loading'>
              <Spin />
              <Text>Loading declared healthcare professionals...</Text>
            </div>
          ) : linkedProfessionals.length > 0 ? (
            <Table
              columns={linkedProfessionalsColumns}
              dataSource={linkedProfessionals}
              pagination={false}
              rowKey={(record) =>
                `${record.hpid}-${record.professional_id || record.id}`
              }
              className='abd-card__table'
            />
          ) : (
            <div className='abd-card__empty-state abd-card__empty-state--boxed'>
              <Empty
                description='No healthcare professional declared yet'
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            </div>
          )}
          <Space className='abd-card__actions'>
            <Button
              type='primary'
              size='large'
              onClick={() => {
                setShowAddForm(true);
                setSearchPerformed(false);
                setSearchError('');
                setActionError('');
                setSuccessMessage('');
              }}
            >
              Add Healthcare Professional
            </Button>
          </Space>
        </div>

        {showAddForm ? (
          <div className='abd-card__section'>
            <div className='abd-card__section-header'>
              <div>
                <Text className='abd-card__section-step'>Step 2</Text>
                <Title level={5} className='abd-card__section-title'>
                  Add Healthcare Professional
                </Title>
              </div>
              <Text className='abd-card__section-meta'>
                Search by HPID or by name and mobile, then declare the selected
                professional.
              </Text>
            </div>
            <Tabs
              activeKey={searchMode}
              onChange={(activeKey) => {
                setSearchMode(activeKey);
                setSearchError('');
                setSearchPerformed(false);
                resetFlowState();
              }}
              items={[
                { key: 'hpid', label: 'Search by HPID' },
                { key: 'name-mobile', label: 'Search by Name & Mobile' },
              ]}
            />

            <div className='abd-card__search-panel'>
              {searchMode === 'hpid' ? (
                <div className='abd-card__search-grid abd-card__search-grid--single'>
                  <Input
                    value={hpid}
                    onChange={(event) => setHpid(event.target.value)}
                    onKeyDown={preventEnterSubmit}
                    placeholder='Enter Healthcare Professional ID'
                    size='large'
                  />
                  <Button
                    type='primary'
                    size='large'
                    loading={loading}
                    onClick={handleSearch}
                  >
                    Search
                  </Button>
                </div>
              ) : (
                <div className='abd-card__search-grid'>
                  <Input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    onKeyDown={preventEnterSubmit}
                    placeholder='Enter Name'
                    size='large'
                  />
                  <Input
                    value={mobile}
                    onChange={(event) => setMobile(event.target.value)}
                    onKeyDown={preventEnterSubmit}
                    placeholder='Enter Mobile Number'
                    size='large'
                  />
                  <Button
                    type='primary'
                    size='large'
                    loading={loading}
                    onClick={handleSearch}
                  >
                    Search
                  </Button>
                </div>
              )}

              {searchError ? (
                <Alert
                  type='error'
                  showIcon
                  message={searchError}
                  className='abd-card__alert'
                />
              ) : null}
            </div>

            <div className='abd-card__results'>
              {loading ? (
                <div className='abd-card__loading'>
                  <Spin />
                  <Text>Searching healthcare professionals...</Text>
                </div>
              ) : null}

              {!loading && results.length > 0 ? (
                <div className='abd-card__result-block'>
                  <Table
                    columns={searchResultColumns}
                    dataSource={results}
                    pagination={false}
                    rowKey={(record) => record.professional_id || record.id}
                    className='abd-card__table'
                  />

                  {selectedProfessional ? (
                    <div className='abd-card__selection-panel'>
                      <div className='abd-card__selection-header'>
                        <Text strong>Selected Professional</Text>
                        <Text type='secondary'>
                          {selectedProfessional.name} |{' '}
                          {selectedProfessional.hpid}
                        </Text>
                      </div>
                      <div className='abd-card__form-grid'>
                        <div>
                          <Text className='abd-card__field-label'>
                            Designation
                          </Text>
                          <Input
                            size='large'
                            placeholder='Enter designation'
                            value={designation}
                            onChange={(event) =>
                              setDesignation(event.target.value)
                            }
                            onKeyDown={preventEnterSubmit}
                          />
                        </div>
                        <div>
                          <Text className='abd-card__field-label'>
                            Department
                          </Text>
                          <Select
                            allowClear={false}
                            size='large'
                            placeholder='Select department'
                            value={department}
                            onChange={setDepartment}
                            options={DEPARTMENT_OPTIONS.map((option) => ({
                              label: option,
                              value: option,
                            }))}
                            style={{ width: '100%' }}
                          />
                        </div>
                      </div>
                    </div>
                  ) : null}

                  <Space className='abd-card__actions'>
                    <Popconfirm
                      title='Declare healthcare professional'
                      description='Click Yes to add this healthcare professional to the facility.'
                      okText='Yes'
                      cancelText='No'
                      onConfirm={handleDeclareProfessional}
                      disabled={!selectedProfessional || isDuplicate}
                    >
                      <Button
                        type='primary'
                        size='large'
                        loading={loading}
                        disabled={!selectedProfessional || isDuplicate}
                      >
                        Declare
                      </Button>
                    </Popconfirm>
                    <Button
                      size='large'
                      onClick={() => {
                        setShowAddForm(false);
                        setSearchPerformed(false);
                        resetFlowState();
                      }}
                    >
                      Cancel
                    </Button>
                    {isDuplicate ? (
                      <Text className='abd-card__duplicate-text'>
                        Already declared in this facility
                      </Text>
                    ) : null}
                  </Space>
                </div>
              ) : null}

              {!loading &&
              searchPerformed &&
              results.length === 0 &&
              !searchError ? (
                <div className='abd-card__empty-state abd-card__empty-state--boxed'>
                  <Empty
                    description='No healthcare professional found'
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                  <Button
                    type='default'
                    size='large'
                    onClick={handleCreateHpid}
                  >
                    Create HPID
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className='abd-card__section'>
          <div className='abd-card__section-header'>
            <div>
              <Text className='abd-card__section-step'>Step 3</Text>
              <Title level={5} className='abd-card__section-title'>
                Pending Healthcare Professional Declaration
              </Title>
            </div>
            <Text className='abd-card__section-meta'>
              Approve or reject self-declared requests from professionals.
            </Text>
          </div>
          {tableLoading ? (
            <div className='abd-card__loading'>
              <Spin />
              <Text>Loading pending declarations...</Text>
            </div>
          ) : activePendingDeclarations.length > 0 ? (
            <Table
              columns={pendingDeclarationColumns}
              dataSource={activePendingDeclarations}
              pagination={false}
              rowKey={(record) => record.professional_id || record.id}
              className='abd-card__table'
            />
          ) : (
            <div className='abd-card__empty-state abd-card__empty-state--boxed'>
              <Empty
                description='No pending declarations'
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            </div>
          )}
        </div>
      </div>
      <Modal
        open={isRejectModalOpen}
        title='Reject declaration'
        okText='Reject'
        cancelText='Cancel'
        okButtonProps={{ danger: true, loading }}
        onOk={handleRejectConfirmation}
        onCancel={closeRejectModal}
        destroyOnHidden
      >
        <Space direction='vertical' size='middle' style={{ width: '100%' }}>
          <Text>
            Add a rejection reason for{' '}
            {professionalToReject?.name || 'this healthcare professional'}.
          </Text>
          <TextArea
            rows={4}
            placeholder='Enter rejection reason'
            value={rejectionReason}
            onChange={(event) => setRejectionReason(event.target.value)}
          />
        </Space>
      </Modal>
    </Card>
  );
};

export default AddHealthcareProfessionalsCard;
