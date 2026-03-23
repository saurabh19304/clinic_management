import React, { useState, useEffect } from 'react';
import { 
  Typography, 
  Card, 
  Upload, 
  Button, 
  Row, 
  Col, 
  Space, 
  message,
  Divider,
  Image,
  Spin
} from 'antd';
import { 
  InboxOutlined, 
  DeleteOutlined, 
  EditOutlined,
  CameraOutlined,
  HomeOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ClinicPremises.css';
import BackButton from "../../../component/BackButton/BackButton";

const { Dragger } = Upload;
const { Title, Text, Paragraph } = Typography;
const MAX_FILE_SIZE_MB = 10;
const MAX_IMAGES_PER_SECTION = 10;

const ClinicPremises = () => {
  const navigate = useNavigate();
  const [outdoorPhotos, setOutdoorPhotos] = useState([]);
  const [indoorPhotos, setIndoorPhotos] = useState([]);
  const [pageSetupId, setPageSetupId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadingOutdoor, setUploadingOutdoor] = useState(false);
  const [uploadingIndoor, setUploadingIndoor] = useState(false);

  // Fetch existing images on component mount
  useEffect(() => {
    fetchClinicImages();
  }, []);

  const fetchClinicImages = async () => {
    try {
      setLoading(true);
      const selectedBranch = localStorage.getItem('selectedBranch');
      
      if (!selectedBranch) {
        message.error('No branch selected. Please select a branch first.');
        setLoading(false);
        return;
      }

      const response = await axios.get(`https://apidemo.welldonehealth.in/apiV1/page-setup/?branch=${selectedBranch}`);
      
      if (response.data && response.data.length > 0) {
        const pageSetup = response.data[0];
        setPageSetupId(pageSetup.id);
        
        // Process indoor images
        if (pageSetup.clinic_images && pageSetup.clinic_images.indoor) {
          const indoorImages = pageSetup.clinic_images.indoor.map(img => ({
            uid: img.id,
            name: `indoor-${img.id}`,
            status: 'done',
            url: img.image,
            id: img.id,
            image_type: img.image_type
          }));
          setIndoorPhotos(indoorImages);
        }
        
        // Process outdoor images
        if (pageSetup.clinic_images && pageSetup.clinic_images.outdoor) {
          const outdoorImages = pageSetup.clinic_images.outdoor.map(img => ({
            uid: img.id,
            name: `outdoor-${img.id}`,
            status: 'done',
            url: img.image,
            id: img.id,
            image_type: img.image_type
          }));
          setOutdoorPhotos(outdoorImages);
        }
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching clinic images:', error);
      message.error('Failed to fetch clinic images');
      setLoading(false);
    }
  };

  const handleUpload = async (file, type) => {
    const currentPhotos = type === 'outdoor' ? outdoorPhotos : indoorPhotos;

    if (!pageSetupId) {
      message.error('Page setup ID not found. Please refresh the page.');
      return false;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      message.error(`Each image must be smaller than ${MAX_FILE_SIZE_MB}MB`);
      return Upload.LIST_IGNORE;
    }

    if (currentPhotos.length >= MAX_IMAGES_PER_SECTION) {
      message.error(`You can upload a maximum of ${MAX_IMAGES_PER_SECTION} ${type} photos.`);
      return Upload.LIST_IGNORE;
    }

    const setUploadingState = type === 'outdoor' ? setUploadingOutdoor : setUploadingIndoor;

    setUploadingState(true);
    const formData = new FormData();
    formData.append('page_setup', pageSetupId);
    formData.append('image_type', type);
    formData.append('images', file);

    try {
      const response = await axios.post(
        'https://apidemo.welldonehealth.in/apiV1/page-setup-images/',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data) {
        // Add the new image to the state
        const newImage = {
          uid: response.data.id || Date.now(),
          name: file.name,
          status: 'done',
          url: URL.createObjectURL(file),
          id: response.data.id,
          image_type: type,
          isNew: true // Flag to indicate this is a newly uploaded image
        };

        if (type === 'outdoor') {
          setOutdoorPhotos(prev => [...prev, newImage]);
        } else {
          setIndoorPhotos(prev => [...prev, newImage]);
        }

        message.success(`${file.name} uploaded successfully`);
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      message.error(`Failed to upload ${file.name}`);
    } finally {
      setUploadingState(false);
    }

    return false;
  };

  const handleRemove = async (uid, type) => {
    const photoToRemove = type === 'outdoor' 
      ? outdoorPhotos.find(photo => photo.uid === uid)
      : indoorPhotos.find(photo => photo.uid === uid);
    
    if (!photoToRemove) {
      message.error('Image not found');
      return;
    }

    // If it's a newly uploaded image that hasn't been saved to the server yet
    if (photoToRemove.isNew) {
      if (type === 'outdoor') {
        setOutdoorPhotos(prev => prev.filter(photo => photo.uid !== uid));
      } else {
        setIndoorPhotos(prev => prev.filter(photo => photo.uid !== uid));
      }
      message.success('Image removed');
      return;
    }

    try {
      await axios.delete(`https://apidemo.welldonehealth.in/apiV1/page-setup-images/?image_id=${photoToRemove.id}`);
      
      if (type === 'outdoor') {
        setOutdoorPhotos(prev => prev.filter(photo => photo.uid !== uid));
      } else {
        setIndoorPhotos(prev => prev.filter(photo => photo.uid !== uid));
      }
      
      message.success('Image removed successfully');
    } catch (error) {
      console.error('Error removing image:', error);
      message.error('Failed to remove image');
    }
  };

  const handleReplace = (file, type) => {
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      message.error(`Each image must be smaller than ${MAX_FILE_SIZE_MB}MB`);
      return;
    }

    handleUpload(file, type);
  };

  const uploadProps = (type) => ({
    name: 'file',
    multiple: true,
    accept: 'image/*',
    beforeUpload: (file) => handleUpload(file, type),
    showUploadList: false,
  });

  const handleSave = (isDraft) => {
    if (outdoorPhotos.length === 0 && indoorPhotos.length === 0) {
      message.warning('Please upload at least one photo');
      return;
    }
    
    if (isDraft) {
      message.success('Saved as draft');
    } else {
      message.success('Photos published successfully');
    }
  };

  return (
    <div className="clinic-premises-container">
      <Row
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px",
        }}
      >
        <Col className="d-flex align-items-center">
          <Title level={3} className="m-0">
            Upload Clinic Photos
          </Title>
        </Col>
        <Col>
          <BackButton
            onClick={() => navigate('/config/basic-details')}
            className="ml-4 my-2"
          />
        </Col>
      </Row>

      <div className="header-section" style={{ textAlign: "left", padding: "0 10px" }}>
        <Paragraph type="secondary">
          Uploaded images will automatically include the clinic's logo as a subtle watermark.
        </Paragraph>
      </div>

      {loading ? (
        <div className="loading-container">
          <Spin size="large" />
        </div>
      ) : (
        <>
          <Row gutter={[24, 24]}>
            <Col xs={24} lg={12}>
              <Card 
                className="photo-upload-card"
                title={
                  <Space>
                    <EnvironmentOutlined />
                    <span>Outdoor Photos</span>
                  </Space>
                }
              >
                <Paragraph type="secondary" className="section-description">
                  Upload photos of the clinic exterior, entrance, or signage to help patients recognize your location.
                </Paragraph>
                
                <Dragger {...uploadProps('outdoor')} className="upload-area" disabled={uploadingOutdoor}>
                  <p className="ant-upload-drag-icon">
                    <InboxOutlined />
                  </p>
                  <p className="ant-upload-text">Click or drag file to this area to upload</p>
                  <p className="ant-upload-hint">
                    Support for single or bulk upload of outdoor clinic photos. Maximum {MAX_IMAGES_PER_SECTION} images, up to {MAX_FILE_SIZE_MB}MB each.
                  </p>
                  {uploadingOutdoor && <Spin tip="Uploading..." />}
                </Dragger>
                
                {outdoorPhotos.length > 0 && (
                  <div className="photo-preview-grid">
                    <Title level={5}>Preview ({outdoorPhotos.length})</Title>
                    <Row gutter={[16, 16]}>
                      {outdoorPhotos.map(photo => (
                        <Col span={12} key={photo.uid}>
                          <div className="photo-preview-item">
                            <div className="photo-preview-container">
                              <Image
                                src={photo.url}
                                alt={photo.name}
                                className="preview-image"
                                preview={false}
                              />
                              <div className="watermark">Clinic Logo</div>
                            </div>
                            <div className="photo-actions">
                              <Button 
                                type="text" 
                                icon={<EditOutlined />} 
                                size="small"
                                onClick={() => document.getElementById(`replace-outdoor-${photo.uid}`).click()}
                              >
                                Replace
                              </Button>
                              <Button 
                                type="text" 
                                danger 
                                icon={<DeleteOutlined />} 
                                size="small"
                                onClick={() => handleRemove(photo.uid, 'outdoor')}
                              >
                                Remove
                              </Button>
                              <input
                                id={`replace-outdoor-${photo.uid}`}
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={(e) => {
                                  if (e.target.files && e.target.files[0]) {
                                    handleReplace(e.target.files[0], 'outdoor');
                                  }
                                }}
                              />
                            </div>
                          </div>
                        </Col>
                      ))}
                    </Row>
                  </div>
                )}
              </Card>
            </Col>
            
            <Col xs={24} lg={12}>
              <Card 
                className="photo-upload-card"
                title={
                  <Space>
                    <HomeOutlined />
                    <span>Indoor Photos</span>
                  </Space>
                }
              >
                <Paragraph type="secondary" className="section-description">
                  Upload photos of reception areas, treatment rooms, and equipment to showcase your clinic's facilities.
                </Paragraph>
                
                <Dragger {...uploadProps('indoor')} className="upload-area" disabled={uploadingIndoor}>
                  <p className="ant-upload-drag-icon">
                    <InboxOutlined />
                  </p>
                  <p className="ant-upload-text">Click or drag file to this area to upload</p>
                  <p className="ant-upload-hint">
                    Support for single or bulk upload of indoor clinic photos. Maximum {MAX_IMAGES_PER_SECTION} images, up to {MAX_FILE_SIZE_MB}MB each.
                  </p>
                  {uploadingIndoor && <Spin tip="Uploading..." />}
                </Dragger>
                
                {indoorPhotos.length > 0 && (
                  <div className="photo-preview-grid">
                    <Title level={5}>Preview ({indoorPhotos.length})</Title>
                    <Row gutter={[16, 16]}>
                      {indoorPhotos.map(photo => (
                        <Col span={12} key={photo.uid}>
                          <div className="photo-preview-item">
                            <div className="photo-preview-container">
                              <Image
                                src={photo.url}
                                alt={photo.name}
                                className="preview-image"
                                preview={false}
                              />
                              <div className="watermark">Clinic Logo</div>
                            </div>
                            <div className="photo-actions">
                              <Button 
                                type="text" 
                                icon={<EditOutlined />} 
                                size="small"
                                onClick={() => document.getElementById(`replace-indoor-${photo.uid}`).click()}
                              >
                                Replace
                              </Button>
                              <Button 
                                type="text" 
                                danger 
                                icon={<DeleteOutlined />} 
                                size="small"
                                onClick={() => handleRemove(photo.uid, 'indoor')}
                              >
                                Remove
                              </Button>
                              <input
                                id={`replace-indoor-${photo.uid}`}
                                type="file"
                                accept="image/*"
                                style={{ display: 'none' }}
                                onChange={(e) => {
                                  if (e.target.files && e.target.files[0]) {
                                    handleReplace(e.target.files[0], 'indoor');
                                  }
                                }}
                              />
                            </div>
                          </div>
                        </Col>
                      ))}
                    </Row>
                  </div>
                )}
              </Card>
            </Col>
          </Row>

          <Divider />
          
          <div className="info-section">
            <Paragraph type="secondary" className="watermark-info">
              <CameraOutlined style={{ marginRight: 8 }} />
              The watermark is applied automatically in a consistent position and low opacity for a professional look.
            </Paragraph>
          </div>

          <div className="action-buttons">
            <Space size="middle">
              <Button 
                type="default" 
                size="large"
                onClick={() => handleSave(true)}
              >
                Save as Draft
              </Button>
              <Button 
                type="primary" 
                size="large"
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
