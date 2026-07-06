import React, { useEffect, useMemo, useState, useRef} from 'react';
import {
  Alert,
  Button,
  Card,
  Checkbox,
  Col,
  Divider,
  Input,
  Row,
  Select,
  Space,
  Typography,
  message,
} from 'antd';
import { DatabaseOutlined, LinkOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import BackButton from '../../../component/BackButton/BackButton';

const { Title, Text, Paragraph } = Typography;

const LINKED_PROGRAM_OPTIONS = [
  { label: 'NIN', value: 'NIN' },
  { label: 'PMJAY', value: 'PMJAY' },
  { label: 'NHRR', value: 'NHRR' },
];

const STORAGE_KEY = 'basic-details-linked-id-hmis';
const DEFAULT_PUBLIC_DISPLAY_SETTINGS = {
  phone: true,
  email: false,
  address: true,
  timings: true,
};

const readLocalDraft = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
};

const writeLocalDraft = (value) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
};

const extractErrorMessage = (error, fallbackMessage) =>
  error?.response?.data?.message ||
  error?.response?.data?.detail ||
  error?.response?.data?.error ||
  fallbackMessage;

const LinkedIdsAndHmis = () => {
  const navigate = useNavigate();
  const preview_cardRef = useRef(null);
  const display_config_cardref = useRef(null)
  const selectedBranch = localStorage.getItem('selectedBranch');
  const [linkedProgramType, setLinkedProgramType] = useState('');
  const [linkedProgramId, setLinkedProgramId] = useState('');
  const [usesHmis, setUsesHmis] = useState('no');
  const [hmisName, setHmisName] = useState('');
  const [lookupMessage, setLookupMessage] = useState('');
  const [draftSnapshot, setDraftSnapshot] = useState({});
  const [showPreview, setShowPreview] = useState(false);
  const [showPublicDisplaySettings, setShowPublicDisplaySettings] =
    useState(false);
  const [publicDisplaySettings, setPublicDisplaySettings] = useState(
    DEFAULT_PUBLIC_DISPLAY_SETTINGS,
  );
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publicDisplaySaving, setPublicDisplaySaving] = useState(false);
  const [linkedProgramIdError, setLinkedProgramIdError] = useState('');

  const canSearch = useMemo(
    () => Boolean(linkedProgramType && linkedProgramId.trim()),
    [linkedProgramId, linkedProgramType],
  );

  useEffect(() => {
    const hydrate = async () => {
      const localDraft = readLocalDraft();
      setLinkedProgramType(localDraft.linkedProgramType || '');
      setLinkedProgramId(localDraft.linkedProgramId || '');
      setUsesHmis(localDraft.usesHmis || 'no');
      setHmisName(localDraft.hmisName || '');

      if (!selectedBranch) {
        return;
      }

      setLoading(true);
      try {
        const draftRes = await axios.get(`/apiV1/abdm/hfr/facility/draft/`, {
          params: { branch_id: selectedBranch },
        });
        const draft = draftRes?.data?.data || draftRes?.data || {};
        setDraftSnapshot(draft);

        setLinkedProgramType(
          draft?.linked_program_type || localDraft.linkedProgramType || '',
        );
        setLinkedProgramId(
          draft?.linked_program_id || localDraft.linkedProgramId || '',
        );
        setUsesHmis(draft?.hmis_enabled ? 'yes' : localDraft.usesHmis || 'no');
        setHmisName(draft?.hmis_name || localDraft.hmisName || '');
        setPublicDisplaySettings(
          draft?.public_display_settings ||
            localDraft.publicDisplaySettings ||
            DEFAULT_PUBLIC_DISPLAY_SETTINGS,
        );
      } catch (error) {
        if (error?.response?.status !== 404) {
          message.error({
            content: extractErrorMessage(
              error,
              'Unable to load linked ID and HMIS details.',
            ),
            key: 'load-error',
          });
        }
      } finally {
        setLoading(false);
      }
    };

    hydrate();
  }, [selectedBranch]);

  const persistDraft = (nextDraft) => {
    writeLocalDraft(nextDraft);
  };

  const handleLinkedProgramSearch = async () => {
    if (!canSearch) {
      message.error({
        content:
          'Please select a linked program and enter the registration ID.',
        key: 'reg-id-err',
      });
      return;
    }

    if (linkedProgramIdError) {
      message.error({
        content: linkedProgramIdError,
        key: 'reg-id-error',
      });
      return;
    }

    setSearching(true);
    setLookupMessage('');
    try {
      const res = await axios.get(`/apiV1/abdm/hfr/facility/linked-program/`, {
        params: {
          program_type: linkedProgramType,
          program_id: linkedProgramId.trim(),
        },
      });

      const lookup = res?.data?.data || res?.data || {};
      const foundMessage =
        lookup?.facility_name || lookup?.establishment_name
          ? `Linked program details found for ${lookup.facility_name || lookup.establishment_name}.`
          : 'Linked program details found.';
      setLookupMessage(foundMessage);
      message.success({
        content: 'Linked program details found.',
        key: 'linked-success',
      });
    } catch (error) {
      const msg = extractErrorMessage(
        error,
        'No linked program data found for the entered registration ID.',
      );
      setLookupMessage(msg);
      message.error({
        content: msg,
        key: 'no-data-err',
      });
    } finally {
      setSearching(false);
    }
  };

  const handleSave = async () => {
    const nextDraft = {
      linkedProgramType,
      linkedProgramId: linkedProgramId.trim(),
      usesHmis,
      hmisName: usesHmis === 'yes' ? hmisName.trim() : '',
      publicDisplaySettings,
    };

    if (linkedProgramType && !linkedProgramId.trim()) {
      message.error({
        content: 'Please enter the linked program registration ID.',
        key: 'reg-id-err',
      });
      return;
    }

    if (linkedProgramIdError) {
      message.error({
        content: linkedProgramIdError,
        key: 'reg-id-error',
      });
      return;
    }

    if (usesHmis === 'yes' && !hmisName.trim()) {
      message.error({
        content: 'Please enter the HMIS name.',
        key: 'name-error',
      });
      return;
    }

    persistDraft(nextDraft);

    if (!selectedBranch) {
      message.success({
        content: 'Linked IDs and HMIS details saved locally.',
        key: 'saved-success',
      });
      return;
    }

    setSaving(true);
    try {
      await axios.post(`/apiV1/abdm/hfr/facility/linked-program/`, {
        branch_id: selectedBranch,
        linked_program_type: linkedProgramType,
        linked_program_id: linkedProgramId.trim(),
        hmis_enabled: usesHmis === 'yes',
        hmis_name: usesHmis === 'yes' ? hmisName.trim() : '',
      });
      await axios.post(`/apiV1/abdm/hfr/facility/public-display/`, {
        branch_id: selectedBranch,
        public_display_settings: publicDisplaySettings,
      });

      message.success({
        content: 'Linked IDs and HMIS details saved successfully.',
        key: 'saved-success',
      });
    } catch (error) {
      message.error({
        content: extractErrorMessage(
          error,
          'Unable to save linked IDs and HMIS details. Local draft has been preserved.',
        ),
        key: 'save-error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePublicDisplaySubmit = async () => {
    const nextDraft = {
      linkedProgramType,
      linkedProgramId: linkedProgramId.trim(),
      usesHmis,
      hmisName: usesHmis === 'yes' ? hmisName.trim() : '',
      publicDisplaySettings,
    };

    persistDraft(nextDraft);

    if (!selectedBranch) {
      message.success({
        content: 'Public display settings saved locally.',
        key: 'saved-success',
      });
      return;
    }

    setPublicDisplaySaving(true);
    try {
      await axios.post(`/apiV1/abdm/hfr/facility/public-display/`, {
        branch_id: selectedBranch,
        public_display_settings: publicDisplaySettings,
      });
      message.success({
        content: 'Public display settings submitted successfully.',
        key: 'submit-success',
      });
    } catch (error) {
      message.error({
        content: extractErrorMessage(
          error,
          'Unable to submit public display settings. Local draft has been preserved.',
        ),
        key: 'submit-error',
      });
    } finally {
      setPublicDisplaySaving(false);
    }
  };

  const previewRows = [
    {
      label: 'Facility Name',
      value:
        draftSnapshot?.facility_name ||
        draftSnapshot?.establishment_name ||
        'Not available yet',
    },
    {
      label: 'Branch',
      value:
        draftSnapshot?.branch ||
        draftSnapshot?.branch_name ||
        'Not available yet',
    },
    {
      label: 'Address',
      value:
        [
          draftSnapshot?.address,
          draftSnapshot?.city,
          draftSnapshot?.district,
          draftSnapshot?.state_name || draftSnapshot?.state,
          draftSnapshot?.pincode,
        ]
          .filter(Boolean)
          .join(', ') || 'Not available yet',
    },
    {
      label: 'Linked Database',
      value: linkedProgramType || 'No linked database selected',
    },
    {
      label: 'Linked Registration ID',
      value: linkedProgramId.trim() || 'Not provided',
    },
    {
      label: 'HMIS In Use',
      value: usesHmis === 'yes' ? 'Yes' : 'No',
    },
    {
      label: 'HMIS Name',
      value:
        usesHmis === 'yes'
          ? hmisName.trim() || 'Not provided'
          : 'Not applicable',
    },
  ];

  return (
    <div style={{ padding: '24px', maxWidth: '1100px', margin: '0 auto' }}>
      <Row
        style={{
          padding: '10px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <Col style={{ flex: 1 }}>
          <Title level={3} className='m-0'>
            Linked IDs And HMIS
          </Title>

          <Paragraph type='secondary' style={{ marginTop: 8, marginBottom: 0 }}>
            Update the Linked ID fields if you are registered in any database.
            Select YES if the facility is using any HMIS, otherwise select NO,
            and mention the HMIS name if applicable.
          </Paragraph>
        </Col>

        <Col>
          <BackButton onClick={() => navigate('/config/basic-details')} />
        </Col>
      </Row>

      <Alert
        type='info'
        showIcon
        icon={<LinkOutlined />}
        style={{ marginBottom: 24 }}
        message='Linked IDs and HMIS details'
        description='Update external linked ID details and specify HMIS usage for the facility.'
      />

      <Card
        style={{ borderRadius: 14, marginBottom: 24, background: '#fffdf5' }}
        bodyStyle={{ paddingBottom: 16 }}
      >
        <Paragraph style={{ marginBottom: 8 }}>
          Review the information you have entered by clicking{' '}
          <Button
            type='link'
            style={{ padding: 0, color: '#1677ff', fontWeight: 600 }}
            onClick={() => {
              setShowPreview((prev) => !prev)
               setTimeout(() => {
              preview_cardRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }, 100);

            }}
           
           
          >
            click here
          </Button>
          .
        </Paragraph>
        <Paragraph style={{ marginBottom: 0 }}>
          Manage public display settings by clicking{' '}
          <Button
            type='link'
            style={{ padding: 0, color: '#cf1322', fontWeight: 600 }}
            onClick={() => {
              setShowPublicDisplaySettings((prev) => !prev)
               setTimeout(() => {
              display_config_cardref.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }, 100);
            }}
          >
            click here
          </Button>
          .
        </Paragraph>
      </Card>

      <Card loading={loading} style={{ borderRadius: 14 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Text strong>Linked Program Type</Text>
            <Select
              style={{ width: '100%', marginTop: 8 }}
              placeholder='Select linked program'
              value={linkedProgramType || undefined}
              onChange={setLinkedProgramType}
              allowClear
              options={LINKED_PROGRAM_OPTIONS}
            />
          </Col>

          <Col xs={24} md={8}>
            <Text strong>Linked Registration ID</Text>
            <Input
              value={linkedProgramId}
              status={linkedProgramIdError ? 'error' : ''}
              onChange={(event) => {
                const value = event.target.value;

                if (/^[a-zA-Z0-9]*$/.test(value)) {
                  setLinkedProgramId(value);
                  setLinkedProgramIdError('');
                } else {
                  setLinkedProgramIdError(
                    'Linked Registration ID must contain only alphanumeric characters (no special characters).',
                  );
                }
              }}
              placeholder='Enter registration ID'
              style={{ marginTop: 8 }}
            />
            {linkedProgramIdError && (
              <Text type='danger'>{linkedProgramIdError}</Text>
            )}
          </Col>

          <Col xs={24} md={8}>
            <Text strong>Search Linked Program</Text>
            <Space style={{ width: '100%', marginTop: 8 }}>
              <Button
                icon={<DatabaseOutlined />}
                loading={searching}
                onClick={handleLinkedProgramSearch}
              >
                Search
              </Button>
            </Space>
          </Col>

          <Col xs={24} md={8}>
            <Text strong>Using HMIS?</Text>
            <Select
              style={{ width: '100%', marginTop: 8 }}
              value={usesHmis}
              onChange={setUsesHmis}
              options={[
                { label: 'No', value: 'no' },
                { label: 'Yes', value: 'yes' },
              ]}
            />
          </Col>

          {usesHmis === 'yes' ? (
            <Col xs={24} md={16}>
              <Text strong>HMIS Name</Text>
              <Input
                value={hmisName}
                onChange={(event) => setHmisName(event.target.value)}
                placeholder='Enter HMIS name'
                style={{ marginTop: 8 }}
              />
            </Col>
          ) : null}

          {lookupMessage ? (
            <Col xs={24}>
              <Alert
                type={
                  lookupMessage.toLowerCase().includes('found')
                    ? 'success'
                    : 'warning'
                }
                showIcon
                message={lookupMessage}
              />
            </Col>
          ) : null}
        </Row>

        <Space style={{ marginTop: 24 }}>
          <Button onClick={() => navigate('/config/basic-details')}>
            Cancel
          </Button>
          <Button type='primary' loading={saving} onClick={handleSave}>
            Save Linked IDs And HMIS
          </Button>
        </Space>
      </Card>

      {showPreview ? (
        <Card
          title='Preview Details'
          ref={preview_cardRef}
          style={{ borderRadius: 14, marginTop: 24 }}
          extra={
            <Button type='link' onClick={() => setShowPreview(false)}>
              Hide Preview
            </Button>
          }
          className='#show_preview'
        >
          <Row gutter={[16, 16]}>
            {previewRows.map((item) => (
              <Col xs={24} md={12} key={item.label}>
                <div
                  style={{
                    border: '1px solid #f0f0f0',
                    borderRadius: 12,
                    padding: 16,
                    height: '100%',
                    background: '#fafafa',
                  }}
                >
                  <Text type='secondary'>{item.label}</Text>
                  <div style={{ marginTop: 6 }}>
                    <Text strong>{item.value}</Text>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </Card>
      ) : null}

      {showPublicDisplaySettings ? (
        <Card
          title='Public Display Settings'
          ref={display_config_cardref}
          style={{ borderRadius: 14, marginTop: 24 }}
          extra={
            <Button
              type='link'
              danger
              onClick={() => setShowPublicDisplaySettings(false)}
            >
              Hide Settings
            </Button>
          }
        >
          <Alert
            type='info'
            showIcon
            message='Public display settings'
            description='Mandatory fields remain visible on the public search page. Optional fields can be unchecked before submitting the settings.'
          />
          <Divider />
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Checkbox
                checked={publicDisplaySettings.phone}
                onChange={(event) =>
                  setPublicDisplaySettings((prev) => ({
                    ...prev,
                    phone: event.target.checked,
                  }))
                }
              >
                Display public contact number
              </Checkbox>
            </Col>
            <Col xs={24} md={12}>
              <Checkbox
                checked={publicDisplaySettings.email}
                onChange={(event) =>
                  setPublicDisplaySettings((prev) => ({
                    ...prev,
                    email: event.target.checked,
                  }))
                }
              >
                Display email
              </Checkbox>
            </Col>
            <Col xs={24} md={12}>
              <Checkbox
                checked={publicDisplaySettings.address}
                onChange={(event) =>
                  setPublicDisplaySettings((prev) => ({
                    ...prev,
                    address: event.target.checked,
                  }))
                }
              >
                Display address
              </Checkbox>
            </Col>
            <Col xs={24} md={12}>
              <Checkbox
                checked={publicDisplaySettings.timings}
                onChange={(event) =>
                  setPublicDisplaySettings((prev) => ({
                    ...prev,
                    timings: event.target.checked,
                  }))
                }
              >
                Display facility timings
              </Checkbox>
            </Col>
          </Row>
          <Space style={{ marginTop: 24 }}>
            <Button onClick={() => setShowPublicDisplaySettings(false)}>
              Cancel
            </Button>
            <Button
              type='primary'
              loading={publicDisplaySaving}
              onClick={handlePublicDisplaySubmit}
            >
              Submit
            </Button>
          </Space>
        </Card>
      ) : null}
    </div>
  );
};

export default LinkedIdsAndHmis;
