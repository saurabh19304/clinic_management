import React, { useEffect, useMemo, useState } from 'react';
import {
  Typography,
  Card,
  Upload,
  Button,
  Row,
  Col,
  Space,
  message,
  Select,
  Spin,
} from 'antd';
import {
  InboxOutlined,
  DeleteOutlined,
  HomeOutlined,
  EnvironmentOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ClinicPremises.css';
import BackButton from '../../../component/BackButton/BackButton';

const { Dragger } = Upload;
const { Title, Text, Paragraph } = Typography;

const MAX_FILE_SIZE_MB = 5;
const IMAGE_ACCEPT = '.png,.jpg,.jpeg';
const ADDRESS_PROOF_ACCEPT = '.png,.jpg,.jpeg,.pdf';
const ADDRESS_PROOF_OPTIONS = [
  'Electricity Bill',
  'Water Bill',
  'Property Tax Receipt',
  'Rent Agreement',
];


const UPLOAD_META = {
  buildingPhoto: {
    title: 'Facility Building Photograph',
    description: 'Upload a clear photo of the building or premises.',
    icon: <HomeOutlined />,
    accept: IMAGE_ACCEPT,
    helper: 'Maximum size allowed is 5MB. Supported formats: PNG/JPEG/JPG',
    backendType: 'outdoor',
  },
  boardPhoto: {
    title: 'Facility Board Photograph',
    description: 'Upload the facility board or nameplate image.',
    icon: <EnvironmentOutlined />,
    accept: IMAGE_ACCEPT,
    
    helper: 'Maximum size allowed is 5MB. Supported formats: PNG/JPEG/JPG',
    backendType: 'indoor',
  },
  addressProofFile: {
    title: 'Address Proof Upload',
    description: 'Upload the selected address proof document.',
    icon: <FileTextOutlined />,
    accept: ADDRESS_PROOF_ACCEPT,
    helper: 'Maximum size allowed is 5MB. Supported formats: PNG/JPEG/JPG/PDF',
  },
};

const getStoredValue = (key) => {
  const value = localStorage.getItem(key);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    return value;
  }
};

const getSelectedBranchId = () => {
  const selectedBranchDetails = getStoredValue('selectedBranchDetails');
  const selectedBranch = getStoredValue('selectedBranch');

  return selectedBranchDetails?.id || selectedBranch || null;
};

const ClinicPremises = () => {
  const navigate = useNavigate();
  const [pageSetupId, setPageSetupId] = useState(null);
  const [facilityId, setFacilityId] = useState(null); // NEW
  const [loading, setLoading] = useState(true);
  const [uploadingField, setUploadingField] = useState('');
  const [uploads, setUploads] = useState({
    buildingPhoto: null,
    boardPhoto: null,
    addressProofType: '',
    addressProofFile: null,
  });

  useEffect(() => {
    fetchClinicImages();
  }, []);

  const addressProofReady = useMemo(
    () => Boolean(uploads.addressProofType && uploads.addressProofFile),
    [uploads.addressProofFile, uploads.addressProofType],
  );

  const getFileExtension = (fileName = '') => {
    const parts = fileName.split('.');
    return parts.length > 1 ? `.${parts.pop().toLowerCase()}` : '';
  };

  const isAllowedFile = (file, accept) => {
    const allowed = accept.split(',').map((item) => item.trim().toLowerCase());
    return allowed.includes(getFileExtension(file.name));
  };

  const updateUpload = (key, value) => {
    setUploads((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const fetchClinicImages = async () => {
    try {
      setLoading(true);
      const selectedBranch = getSelectedBranchId();

      if (!selectedBranch) {
        message.error('No branch selected. Please select a branch first.');
        return;
      }

      const response = await axios.get('/apiV1/page-setup/', {
        params: { branch: selectedBranch },
      });
      const draftResponse = await axios
        .get(`/apiV1/abdm/hfr/facility/draft/`, {
          params: { branch_id: selectedBranch },
        })
        .catch(() => null);

      if (response.data && response.data.length > 0) {
        const pageSetup = response.data[0];
        setPageSetupId(pageSetup.id);

        const outdoorImage = pageSetup?.clinic_images?.outdoor?.[0];
        const indoorImage = pageSetup?.clinic_images?.indoor?.[0];

        if (outdoorImage) {
          updateUpload('buildingPhoto', {
            uid: outdoorImage.id,
            name: `building-${outdoorImage.id}`,
            status: 'done',
            url: outdoorImage.image,
            id: outdoorImage.id,
            image_type: 'outdoor',
          });
        }

        if (indoorImage) {
          updateUpload('boardPhoto', {
            uid: indoorImage.id,
            name: `board-${indoorImage.id}`,
            status: 'done',
            url: indoorImage.image,
            id: indoorImage.id,
            image_type: 'indoor',
          });
        }
      } else {
        setPageSetupId(null);
      }

     const draftData = draftResponse?.data;
if (draftData?.id) {
  setFacilityId(draftData.id); // NEW — capture the facility record's own id
}
if (
  draftData?.address_proof_type ||
  draftData?.address_proof_name ||
  draftData?.address_proof
) {
  updateUpload('addressProofType', draftData?.address_proof_type || '');
  updateUpload('addressProofFile', {
    uid: `address-proof-${selectedBranch}`,
    name: draftData?.address_proof_name || 'Uploaded address proof',
    status: 'done',
    url: draftData?.address_proof || null,
    uploaded: true,
  });
}
    } catch (error) {
      console.error('Error fetching clinic images:', error);
      message.error('Failed to fetch facility uploads');
    } finally {
      setLoading(false);
    }
  };

  const ensurePageSetupId = async () => {
    if (pageSetupId) {
      return pageSetupId;
    }

    const selectedBranch = getSelectedBranchId();
    if (!selectedBranch) {
      throw new Error('No branch selected. Please select a branch first.');
    }

    const formData = new FormData();
    formData.append('branch', selectedBranch);

    const response = await axios.post('/apiV1/page-setup/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    const createdPageSetupId = response?.data?.id;
    if (!createdPageSetupId) {
      throw new Error('Page setup could not be created.');
    }

    setPageSetupId(createdPageSetupId);
    return createdPageSetupId;
  };

  const uploadToBackend = async (file, fieldKey) => {
    const selectedBranch = getSelectedBranchId();
    if (!selectedBranch) {
      message.error('No branch selected. Please select a branch first.');
      return Upload.LIST_IGNORE;
    }

    const meta = UPLOAD_META[fieldKey];
    if (!meta?.backendType) {
      return true;
    }

    setUploadingField(fieldKey);
    const formData = new FormData();
    formData.append('page_setup', pageSetupId);
    formData.append('image_type', meta.backendType);
    formData.append('images', file);

    try {
      const resolvedPageSetupId = await ensurePageSetupId();
      formData.set('page_setup', resolvedPageSetupId);

      const existing = uploads[fieldKey];
      if (existing?.id) {
        try {
          await axios.delete('/apiV1/page-setup-images/', {
            params: { image_id: existing.id },
          });
        } catch (deleteError) {
          console.error('Error replacing existing image:', deleteError);
        }
      }

      // const response = await axios.post('/apiV1/page-setup-images/', formData, {
      //   headers: {
      //     'Content-Type': 'multipart/form-data',
      //   },
      // });

    const response = await  axios
  .post(`/apiV1/abdm/hfr/facility/${facilityId}/upload/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

      updateUpload(fieldKey, {
        uid: response?.data?.id || Date.now(),
        name: file.name,
        status: 'done',
        url: URL.createObjectURL(file),
        id: response?.data?.id,
        image_type: meta.backendType,
      });
      message.success(`${meta.title} uploaded successfully`);
    } catch (error) {
      console.error('Error uploading file:', error);
      message.error(
        error?.response?.data?.message ||
          error?.message ||
          `Failed to upload ${meta.title}`,
      );
    } finally {
      setUploadingField('');
    }

    return Upload.LIST_IGNORE;
  };

  const handleFileSelect = async (file, fieldKey) => {
    const meta = UPLOAD_META[fieldKey];
    if (!isAllowedFile(file, meta.accept)) {
      message.error(meta.helper);
      return Upload.LIST_IGNORE;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      message.error(`File must be smaller than ${MAX_FILE_SIZE_MB}MB`);
      return Upload.LIST_IGNORE;
    }

    if (fieldKey === 'addressProofFile') {
      updateUpload(fieldKey, {
        uid: Date.now(),
        name: file.name,
        status: 'done',
        originFileObj: file,
      });
      return Upload.LIST_IGNORE;
    }

    return uploadToBackend(file, fieldKey);
  };

  const handleRemove = async (fieldKey) => {
    const currentFile = uploads[fieldKey];
    if (!currentFile) {
      return;
    }

    if (fieldKey === 'addressProofFile' || !currentFile.id) {
      updateUpload(fieldKey, null);
      return;
    }

    try {
      await axios.delete('/apiV1/page-setup-images/', {
        params: { image_id: currentFile.id },
      });
      updateUpload(fieldKey, null);
      message.success('File removed successfully');
    } catch (error) {
      console.error('Error removing file:', error);
      message.error('Failed to remove file');
    }
  };

  const handleAddAddressProof = () => {
    const selectedBranch = getSelectedBranchId();
    if (!selectedBranch) {
      message.error('No branch selected. Please select a branch first.');
      return;
    }

    if (!uploads.addressProofType || !uploads.addressProofFile?.originFileObj) {
      message.error(
        'Please select address proof type and upload the address proof.',
      );
      return;
    }

    setUploadingField('addressProofFile');

    const formData = new FormData();
    formData.append('branch_id', selectedBranch);
    formData.append('upload_type', 'address_proof');
    formData.append('address_proof_type', uploads.addressProofType)   // address proof type  is missing
    formData.append('file', uploads.addressProofFile.originFileObj);


    axios
      .post(`/apiV1/abdm/hfr/facility/upload/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((response) => {
        updateUpload('addressProofFile', {
          uid: response?.data?.id || `address-proof-${selectedBranch}`,
          name: uploads.addressProofFile?.name || 'Uploaded address proof',
          status: 'done',
          url: response?.data?.file || response?.data?.url || null,
          uploaded: true,
        });
        message.success('Address proof uploaded successfully');
      })
      .catch((error) => {
        console.error('Error uploading address proof:', error);
        message.error(
          error?.response?.data?.message || 'Failed to upload address proof',
        );
      })
      .finally(() => {
        setUploadingField('');
      });
  };

const handleSave = async (isDraft) => {
  try {
    const selectedBranch = getSelectedBranchId();

    if (!facilityId) {
      message.error('Facility draft not found. Please upload facility documents first.');
      return;
    }

    await axios.post(`/apiV1/abdm/hfr/facility/${facilityId}/publish/`, {
      branch_id: selectedBranch,
      is_draft: isDraft,
    });

    message.success(isDraft ? 'Saved as draft' : 'Saved successfully');
  } catch (err) {
    console.error('Error saving facility:', err);
    message.error(err?.response?.data?.message || 'Failed to save');
  }
};
  const renderUploadBox = (fieldKey) => {
    const meta = UPLOAD_META[fieldKey];
    const currentFile = uploads[fieldKey];
    const isUploading = uploadingField === fieldKey;

    return (
      <Card className='facility-upload-card' bordered={false}>
        <Space className='facility-upload-header' size={12}>
          <div className='facility-upload-icon'>{meta.icon}</div>
          <div>
            <Title level={5} className='facility-upload-title'>
              {meta.title}
            </Title>
            <Text type='secondary'>{meta.description}</Text>
          </div>
        </Space>

        <Dragger
          className='facility-upload-dropzone'
          accept={meta.accept}
          multiple={false}
          showUploadList={false}
          beforeUpload={(file) => handleFileSelect(file, fieldKey)}
          disabled={isUploading}
        >
          <p className='ant-upload-drag-icon'>
            <InboxOutlined />
          </p>
          <p className='ant-upload-text'>Drag and drop files, or Browse</p>
          <p className='ant-upload-hint'>{meta.helper}</p>
          {isUploading && <Spin size='small' />}
        </Dragger>

        {currentFile && (
          <div className='facility-upload-file'>
            <div>
              <Text strong>{currentFile.name}</Text>
              {currentFile.url && (
                <div className='facility-upload-preview-link'>
                  <a href={currentFile.url} target='_blank' rel='noreferrer'>
                    View uploaded file
                  </a>
                </div>
              )}
            </div>
            <Button
              type='text'
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleRemove(fieldKey)}
            >
              Remove
            </Button>
          </div>
        )}
      </Card>
    );
  };

  return (
    <div className='clinic-premises-container'>
      <Row
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '10px',
        }}
      >
        <Col className='d-flex align-items-center'>
          <Title level={3} className='m-0'>
            Upload Facility Documents
          </Title>
        </Col>
        <Col>
          <BackButton
            onClick={() => navigate('/config/basic-details')}
            className='ml-4 my-2'
          />
        </Col>
      </Row>

      <div
        className='header-section'
        style={{ textAlign: 'left', padding: '0 10px' }}
      >
        <Paragraph type='secondary'>
          Upload facility photographs and address proof documents for
          verification.
        </Paragraph>
      </div>

      {loading ? (
        <div className='loading-container'>
          <Spin size='large' />
        </div>
      ) : (
        <>
          <Row gutter={[20, 20]}>
            <Col xs={24} md={12}>
              {renderUploadBox('buildingPhoto')}
            </Col>
            <Col xs={24} md={12}>
              {renderUploadBox('boardPhoto')}
            </Col>
            <Col xs={24} md={12}>
              <Card className='facility-upload-card' bordered={false}>
                <Space className='facility-upload-header' size={12}>
                  <div className='facility-upload-icon'>
                    <FileTextOutlined />
                  </div>
                  <div>
                    <Title level={5} className='facility-upload-title'>
                      Address Proof Type
                    </Title>
                    <Text type='secondary'>
                      Select the document you are uploading.
                    </Text>
                  </div>
                </Space>

                <Select
                  className='facility-upload-select'
                  placeholder='Select address proof'
                  value={uploads.addressProofType || undefined}
                  onChange={(value) => updateUpload('addressProofType', value)}
                  options={ADDRESS_PROOF_OPTIONS.map((item) => ({
                    label: item,
                    value: item,
                  }))}
                />
              </Card>
            </Col>
            <Col xs={24} md={12}>
              {renderUploadBox('addressProofFile')}
            </Col>
          </Row>

          <div className='facility-upload-footer'>
            <Button
              type='default'
              size='large'
              disabled={!addressProofReady}
              onClick={handleAddAddressProof}
            >
              Add Address Proof
            </Button>
          </div>

          <div className='action-buttons'>
            <Space size='middle'>
              <Button
                type='default'
                size='large'
                onClick={() => handleSave(true)}
              >
                Save as Draft
              </Button>
              <Button
                type='primary'
                size='large'
                onClick={() => handleSave(false)}
              >
                Save & Publish
              </Button>
            </Space>
          </div>
        </>
      )}
    </div>
  );
};

export default ClinicPremises;
