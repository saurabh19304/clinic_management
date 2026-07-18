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

// FIX: backendType values must match what the API validates:
// "Must be one of: building_photo, board_photo, address_proof"
const UPLOAD_META = {
  buildingPhoto: {
    title: 'Facility Building Photograph',
    description: 'Upload a clear photo of the building or premises.',
    icon: <HomeOutlined />,
    accept: IMAGE_ACCEPT,
    helper: 'Maximum size allowed is 5MB. Supported formats: PNG/JPEG/JPG',
    backendType: 'building_photo', // was 'outdoor'
  },
  boardPhoto: {
    title: 'Facility Board Photograph',
    description: 'Upload the facility board or nameplate image.',
    icon: <EnvironmentOutlined />,
    accept: IMAGE_ACCEPT,
    helper: 'Maximum size allowed is 5MB. Supported formats: PNG/JPEG/JPG',
    backendType: 'board_photo', // was 'indoor'
  },
  addressProofFile: {
    title: 'Address Proof Upload',
    description: 'Upload the selected address proof document.',
    icon: <FileTextOutlined />,
    accept: ADDRESS_PROOF_ACCEPT,
    helper: 'Maximum size allowed is 5MB. Supported formats: PNG/JPEG/JPG/PDF',
    backendType: 'address_proof', // was missing entirely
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

// FIX: response id shape isn't guaranteed to be `data.id`.
// This tries the common shapes backends use so upload/save doesn't
// silently store `undefined` if the key name differs.
// Once you confirm the exact key from the Network tab, you can simplify
// this back down to `response?.data?.id`.
const extractRecordId = (responseData) => {
  if (!responseData) return undefined;
  return (
    responseData.id ??
    responseData.data?.id ??
    responseData.document_id ??
    responseData.file_id ??
    responseData.image_id ??
    responseData.facility_document_id ??
    undefined
  );
};

const ClinicPremises = () => {
  const navigate = useNavigate();
  const [pageSetupId, setPageSetupId] = useState(null);
  const [facilityId, setFacilityId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadingField, setUploadingField] = useState('');
  const [branch_id, setBranchId] = useState([]);
  
  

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
        message.destroy();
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

      // FIX: handleSave() posts to this endpoint, but nothing ever read
      // from it on load — so a saved record never showed up again when
      // the page was reopened. Fetch it here and use it to prefill.
      const facilityDocumentsResponse = await axios
        .get(`/apiV1/abdm/hfr/facility-documents/${selectedBranch}/`)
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
            image_type: 'building_photo',
          });
        }

        if (indoorImage) {
          updateUpload('boardPhoto', {
            uid: indoorImage.id,
            name: `board-${indoorImage.id}`,
            status: 'done',
            url: indoorImage.image,
            id: indoorImage.id,
            image_type: 'board_photo',
          });
        }
      } else {
        setPageSetupId(null);
      }

      const draftData = draftResponse?.data;
      if (draftData?.id) {
        setFacilityId(draftData.id);
      }
      if (
        draftData?.address_proof_type ||
        draftData?.address_proof_name ||
        draftData?.address_proof
      ) {
        updateUpload('addressProofType', draftData?.address_proof_type || '');
        updateUpload('addressProofFile', {
          uid: `address-proof-${pageSetupId}`,
          // FIX: prefilled draft data also needs an `id` so a later save
          // doesn't send `undefined` if the user doesn't re-upload.
          id: draftData?.address_proof_id || draftData?.id,
          name: draftData?.address_proof_name || 'Uploaded address proof',
          status: 'done',
          url: draftData?.address_proof || null,
          uploaded: true,
        });
      }

      // FIX: prefill from the saved facility-documents record (this is
      // what handleSave() actually writes to), so building/board/address
      // show up again after a page reload instead of appearing empty.
      const savedDocs = facilityDocumentsResponse?.data;
      if (savedDocs?.building_photograph) {
        updateUpload('buildingPhoto', {
          uid: `building-${selectedBranch}`,
          name: 'Uploaded building photo',
          status: 'done',
          url: savedDocs.building_photograph,
          image_type: 'building_photo',
        });
      }
      if (savedDocs?.board_photograph) {
        updateUpload('boardPhoto', {
          uid: `board-${selectedBranch}`,
          name: 'Uploaded board photo',
          status: 'done',
          url: savedDocs.board_photograph,
          image_type: 'board_photo',
        });
      }
      if (savedDocs?.address_proof_document) {
        updateUpload('addressProofType', savedDocs?.address_proof_type || '');
        updateUpload('addressProofFile', {
          uid: `address-proof-${selectedBranch}`,
          name: 'Uploaded address proof',
          status: 'done',
          url: savedDocs.address_proof_document,
          uploaded: true,
        });
      }
    } catch (error) {
      console.error('Error fetching clinic images:', error);
      message.destroy();
      message.error('Failed to fetch facility uploads');
    } finally {
      setLoading(false);
    }
  };

  const uploadToBackend = async (file, fieldKey) => {
    const selectedBranch = getSelectedBranchId();

    if (!selectedBranch) {
      message.destroy();
      message.error('No branch selected. Please select a branch first.');
      return Upload.LIST_IGNORE;
    }

    const meta = UPLOAD_META[fieldKey];
    if (!meta?.backendType) {
      return true;
    }

    setUploadingField(fieldKey);

    // Backend validates: "upload_type and file are required" — the binary
    // part must be sent under the field name "file".
    const formData = new FormData();
    formData.append('branch_id', selectedBranch);
    formData.append('upload_type', meta.backendType); // 'building_photo' | 'board_photo'
    formData.append('file', file);

    try {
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

    
      const response = await axios.post(
        `/apiV1/abdm/hfr/facility/upload/`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );


    
    
      

      // DEBUG: keep this until you've confirmed the real key name, then remove.
      console.log(`[uploadToBackend:${fieldKey}] response.data =`, response?.data);

      const recordId = extractRecordId(response?.data);

      if (response?.data?.facility_id) {
        setFacilityId(response.data.facility_id);
      } else if (response?.data?.id) {
        setFacilityId(response.data.id);
      }

    updateUpload(fieldKey, {
  uid: Date.now(),
  name: file.name,
  status: 'done',
  url: response?.data?.url,   // use the real returned S3 url
  id: recordId,
  image_type: meta.backendType,

});   
      message.destroy();

setTimeout(() => {
  message.success(`${meta.title} uploaded successfully`);
}, 100);
    } catch (error) {
      console.error('Error uploading file:', error);
       message.destroy();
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
      message.destroy();
      message.error(meta.helper);
      return Upload.LIST_IGNORE;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      message.destroy();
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
       message.destroy();
      message.success('File removed successfully');
    } catch (error) {
      console.error('Error removing file:', error);
       message.destroy();
      message.error('Failed to remove file');
    }
  };

  const handleAddAddressProof = () => {
    const selectedBranch = getSelectedBranchId();
    if (!selectedBranch) {
      message.destroy();
      message.error('No branch selected. Please select a branch first.');
      return;
    }

  if (
  !uploads.addressProofType ||
  (!uploads.addressProofFile?.originFileObj &&
   !uploads.addressProofFile?.url)
) {
  message.destroy();
  message.error(
    "Please select address proof type and upload the address proof."
  );
  return;
}
    setUploadingField('addressProofFile');

    // Backend validates: "upload_type and file are required" — the binary
    // part must be sent under the field name "file".
    const formData = new FormData();
    formData.append('branch_id', selectedBranch);
    formData.append('upload_type', UPLOAD_META.addressProofFile.backendType); // 'address_proof'
    formData.append('address_proof_type', uploads.addressProofType);
    formData.append('file', uploads.addressProofFile.originFileObj);

    axios
      .post(`/apiV1/abdm/hfr/facility/upload/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((response) => {
        // DEBUG: keep this until you've confirmed the real key name, then remove.
        console.log('[handleAddAddressProof] response.data =', response?.data);

        const recordId = extractRecordId(response?.data);

        if (response?.data?.facility_id) {
          setFacilityId(response.data.facility_id);
        } else if (response?.data?.id) {
          setFacilityId(response.data.id);
        }

        updateUpload('addressProofFile', {
          uid: recordId || `address-proof-${selectedBranch}`,
          id: recordId, // FIX: this was completely missing before — root cause of `address` being undefined
          name: uploads.addressProofFile?.name || 'Uploaded address proof',
          status: 'done',
          url: response?.data?.file || response?.data?.url || null,
          uploaded: true,
        });
        message.success('Address proof uploaded successfully');
      })
      .catch((error) => {
        console.error('Error uploading address proof:', error);
        message.destroy();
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
        message.destroy();
        message.error('Facility draft not found. Please upload facility documents first.');
        return;
      }

      if (!selectedBranch) {
        message.destroy();
        message.error('No branch selected. Please select a branch first.');
        return;
      }

      const building = uploads.buildingPhoto?.url;
const board = uploads.boardPhoto?.url;
const address = uploads.addressProofFile?.url;
const address_type = uploads.addressProofType;

if (!building || !board || !address) {
  message.destroy();
  message.error('One or more documents are missing. Please re-upload before saving.');
  return;
}

const formData = new FormData();
formData.append('building_url', building);
formData.append('board_url', board);
formData.append('address_url', address);
formData.append('address_type', address_type);
formData.append('isDraft', isDraft);

await axios.post(
  `/apiV1/abdm/hfr/facility-documents/${selectedBranch}/`,
  formData,
);
       message.destroy();
      message.success(isDraft ? 'Saved as draft' : 'Saved successfully');
      
    } catch (err) {
      console.error('Error saving facility:', err);
      message.destroy();
      message.error(err?.response?.data?.message || 'Failed to save');
    }
  };

  const renderUploadBox = (fieldKey) => {
    const meta = UPLOAD_META[fieldKey];
    const currentFile = uploads[fieldKey];
    const isUploading = uploadingField === fieldKey;

    return (
      <Card className='facility-upload-card' variant={false}>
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
              <Card className='facility-upload-card'variant={false}>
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
  className="facility-upload-select"
  placeholder="Select address proof"
  value={uploads.addressProofType || undefined}
  onChange={(value) => {
    setUploads((prev) => ({
      ...prev,
      addressProofType: value,
      addressProofFile: null, // Remove previous uploaded file
    }));
  }}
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
                onClick={() =>{
                   handleSave(true);
                   navigate('/config/basic-details');

                  }}
              >
                Save as Draft
              </Button>
              <Button
                type='primary'
                size='large'
                onClick={() =>{
                   handleSave(false);
                   navigate('/config/basic-details');

                  }}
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