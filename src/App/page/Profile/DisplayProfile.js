import React, { useEffect, useState, useRef } from "react";
import {
  Form,
  Input,
  DatePicker,
  Select,
  Button,
  Row,
  Col,
  Typography,
  Card,
  Radio,
  message,
  Modal,
  Avatar,
  Space,
  Upload,
  Slider,
  Popconfirm,
} from "antd";
import { useNavigate } from "react-router-dom";
import {
  BulbOutlined,
  PlusOutlined,
  UploadOutlined,
  CloseOutlined,
  RotateLeftOutlined,
  RotateRightOutlined,
  CheckOutlined,
  ReloadOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import axios from "axios";
import { useAuth } from "../../../context/auth-context";
import BackButton from "../../component/BackButton/BackButton";

const DisplayProfile = () => {
  const [form] = Form.useForm();
  const [id] = useState(JSON.parse(localStorage.getItem("selectedDoctor")));
  const [addressForm] = Form.useForm();
  const navigate = useNavigate();
  const { Title, Text } = Typography;
  const [loading, setLoading] = useState(false);
  const [pictureLoading, setPictureLoading] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);
  const [prefillData, setPrefillData] = useState(false);
  const [address, setAddress] = useState("");
  const [newAddress, setNewAddress] = useState({});
  const [isNewAddress, setIsNewAddress] = useState(false);
  const [professionList, setProfessionList] = useState([]);
  const [profilePicture, setProfilePicture] = useState();
  const [doctorData, setDoctorData] = useState(null);
  const authData = useAuth();
  const { refetchCurrentUser } = authData;

  // Cropping modal state
  const [croppingModalVisible, setCroppingModalVisible] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [cropType, setCropType] = useState("rect");
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [croppedImage, setCroppedImage] = useState(null);
  const [cropPosition, setCropPosition] = useState({ x: 50, y: 50 });
  const [cropSize, setCropSize] = useState(200);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const imageRef = useRef(null);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const [countryList, setCountryList] = useState([
    { id: 1, value: "India", label: "India" },
    { id: 2, value: "Other", label: "Other" },
  ]);
  const [stateList, setStateList] = useState([]);
  const [suffixList] = useState([
    { id: 1, value: "dr.", label: "Dr." },
    { id: 2, value: "mr.", label: "Mr." },
    { id: 3, value: "ms.", label: "Ms." },
    { id: 4, value: "mrs.", label: "Mrs." },
  ]);
  const [genderList] = useState([
    { id: 1, value: "male", label: "Male" },
    { id: 2, value: "female", label: "Female" },
    { id: 3, value: "other", label: "Prefer not to say" },
  ]);
  const [bloodGroupList] = useState([
    { id: 1, value: "a+", label: "A+" },
    { id: 2, value: "a-", label: "A-" },
    { id: 3, value: "b+", label: "B+" },
    { id: 4, value: "b-", label: "B-" },
    { id: 5, value: "ab+", label: "AB+" },
    { id: 6, value: "ab-", label: "AB-" },
    { id: 7, value: "o+", label: "O+" },
    { id: 8, value: "o-", label: "O-" },
  ]);

  useEffect(() => {
    getProfileData();
    getStateList();
    getProfessionList();
  }, []);

  const getStateList = () => {
    axios
      .get(`/apiV1/state/`)
      .then((res) => {
        setStateList(res?.data);
      })
      .catch((error) => console.log(error));
  };

  const getProfessionList = () => {
    axios
      .get(`/apiV1/profession/`)
      .then((res) => {
        setProfessionList(res?.data);
      })
      .catch((error) => console.log(error));
  };

  const handleSubmitProfileDetails = () => {
    const {
      suffix,
      first_name,
      last_name,
      middle_name,
      birth_date,
      gender,
      blood_group,
      profession,
    } = form.getFieldsValue();
    const normalizedSuffix = normalizeSuffixValue(suffix);
    const normalizedFirstName = formatTitleCase(first_name);
    const normalizedLastName = formatTitleCase(last_name);
    const normalizedMiddleName = formatTitleCase(middle_name);

    let formData = new FormData();
    formData.append("suffix", normalizedSuffix);
    formData.append("first_name", normalizedFirstName);
    formData.append("last_name", normalizedLastName);
    formData.append("middle_name", normalizedMiddleName);
    formData.append("dob", dayjs(birth_date).format("YYYY-MM-DD"));
    formData.append("gender", gender);
    formData.append("blood_group", blood_group);
    formData.append("is_completed", true);
    formData.append("profession", profession);
    
    // Add profile picture if it's a file
    if (profilePicture instanceof File) {
      formData.append("profile_picture", profilePicture);
    }
    
    submitData(formData);
  };

  const submitData = (data) => {
    setLoading(true);
    if (prefillData) {
      axios
        .put(`/apiV1/registration/${id}/`, data)
        .then((res) => {
          message.success("Profile updated successfully");
          getProfileData();
          refetchCurrentUser();
          navigate("/config/doctor-profile");
        })
        .catch((error) => {
          console.log(error);
          message.error("Failed to update profile");
        })
        .finally(() => setLoading(false));
    } else {
      axios
        .post(`/apiV1/registration/`, data)
        .then((res) => {
          message.success("Profile created successfully");
          refetchCurrentUser();
          getProfileData();
          navigate("/config/doctor-profile");
        })
        .catch((error) => {
          console.log(error);
          message.error("Failed to create profile");
        })
        .finally(() => setLoading(false));
    }
  };

  const getProfileData = () => {
    axios
      .get(`/apiV1/registration/`)
      .then((res) => {
        const profileData = res?.data[0];
        if (profileData) {
          const sortedAddresses = profileData.address.sort(
            (a, b) => b.is_current - a.is_current
          );
          profileData.address = sortedAddresses;

          // Normalize profile_picture: if it's a relative path (no protocol),
          // prefix with the API base so the img src is always absolute.
          if (profileData.profile_picture && !profileData.profile_picture.startsWith('http')) {
            const apiBase = axios.defaults.baseURL || window.location.origin;
            profileData.profile_picture = apiBase.replace(/\/$/, '') + (profileData.profile_picture.startsWith('/') ? '' : '/') + profileData.profile_picture;
          }

          prefillFormData(profileData);
          setPrefillData(true);
          setDoctorData(profileData);

          const currentAddress = sortedAddresses.find(
            (addr) => addr.is_current
          );
          if (currentAddress) {
            form.setFieldsValue({ address: currentAddress.id });
          }
        } else {
          setPrefillData(false);
        }
      })
      .catch((error) => console.log(error));
  };

  const prefillFormData = (profileData) => {
    setAddress(profileData?.address ?? []);
    form.setFieldsValue({
      suffix: profileData?.suffix ?? "",
      first_name: profileData?.first_name ?? "",
      last_name: profileData?.last_name ?? "",
      middle_name: profileData?.middle_name ?? "",
      birth_date: profileData?.dob ? dayjs(profileData?.dob) : "",
      gender: profileData?.gender ?? "",
      blood_group: profileData?.blood_group,
      address: profileData?.contact_address,
      profession: profileData?.profession,
    });
    setProfilePicture(profileData?.profile_picture);
  };

  const handleSubmitProfile = () => {
    if (profilePicture === null) {
      message.info("Deleting profile picture...");
      if (prefillData && id) {
        setPictureLoading(true);
        axios
          .delete(`/apiV1/registration/${id}/profile-picture/`)
          .then((res) => {
            message.success("Profile picture removed successfully");
            getProfileData();
            refetchCurrentUser();
          })
          .catch((error) => {
            console.error("Error deleting profile picture:", error);
            message.error("Failed to delete profile picture");
          })
          .finally(() => setPictureLoading(false));
      }
    } else if (profilePicture instanceof File) {
      let formData = new FormData();
      formData.append("profile_picture", profilePicture);
      message.info("Uploading new profile picture...");
      
      if (prefillData && id) {
        setPictureLoading(true);
        axios
          .post(`/apiV1/registration/${id}/profile-picture/`, formData)
          .then((res) => {
            message.success("Profile picture updated successfully");
            // Immediately update the displayed image with the full CDN URL
            // returned by the upload endpoint. getProfileData() returns the
            // relative path from the ImageField serializer which breaks the img src.
            const fullUrl = res?.data?.profile_picture_url;
            if (fullUrl) {
              setDoctorData((prev) => ({ ...prev, profile_picture: fullUrl }));
              setProfilePicture(fullUrl);
            }
            getProfileData();
            refetchCurrentUser();
          })
          .catch((error) => {
            console.error("Error updating profile picture:", error);
            message.error("Failed to update profile picture");
          })
          .finally(() => setPictureLoading(false));
      } else {
        setPictureLoading(true);
        axios
          .post(`/apiV1/registration/`, formData)
          .then((res) => {
            message.success("Profile picture updated successfully");
            const fullUrl = res?.data?.profile_picture_url;
            if (fullUrl) {
              setDoctorData((prev) => ({ ...prev, profile_picture: fullUrl }));
              setProfilePicture(fullUrl);
            }
            getProfileData();
            refetchCurrentUser();
          })
          .catch((error) => {
            console.error("Error updating profile picture:", error);
            message.error("Failed to update profile picture");
          })
          .finally(() => setPictureLoading(false));
      }
    } else {
      message.info("No changes to profile picture.");
      return;
    }
  };

  const handleSubmitAddress = () => {
    const formData = addressForm.getFieldsValue();
    const normalizedAddressData = {
      ...formData,
      apartment: formatTitleCase(formData?.apartment),
      area: formatTitleCase(formData?.area),
      landmark: formatTitleCase(formData?.landmark),
      city: formatTitleCase(formData?.city),
      country: formatTitleCase(formData?.country),
    };
    addNewAddressData(normalizedAddressData);
  };

  const addNewAddressData = (data = {}) => {
    setAddressLoading(true);
    axios
      .post(`/apiV1/registration-address/`, data)
      .then((res) => {
        message.success("Address added successfully");
        getProfileData();
        refetchCurrentUser();
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setAddressLoading(false);
        addressForm.resetFields();
        setIsNewAddress(false);
      });
  };

  const handleAddressChange = (addressId) => {
    const updatePromises = address.map((addr) =>
      axios.put(`/apiV1/registration-address/${addr.id}/`, {
        is_current: false,
      })
    );

    Promise.all(updatePromises)
      .then(() => {
        return axios.put(`/apiV1/registration-address/${addressId}/`, {
          is_current: true,
        });
      })
      .then((res) => {
        message.success("Address updated successfully");
        getProfileData();
      })
      .catch((error) => {
        console.error("Error updating address:", error);
        message.error("Failed to update address");
      });
  };

  const handleDeleteAddress = (addressId) => {
    setAddressLoading(true);
    axios
      .delete(`/apiV1/registration-address/${addressId}/`)
      .then(() => {
        message.success("Address deleted successfully");
        if (form.getFieldValue("address") === addressId) {
          form.setFieldsValue({ address: undefined });
        }
        getProfileData();
        refetchCurrentUser();
      })
      .catch((error) => {
        console.error("Error deleting address:", error);
        message.error("Failed to delete address");
      })
      .finally(() => {
        setAddressLoading(false);
      });
  };

  const handleImageChange = (info) => {
    if (info.file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImageSrc(e.target.result);
        setCroppingModalVisible(true);
        setRotation(0);
        setZoom(1);
        setCropType("square");
        setCropPosition({ x: 50, y: 50 });
        setCropSize(200);
      };
      reader.readAsDataURL(info.file);
    }
  };

  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({
      x: e.clientX - cropPosition.x,
      y: e.clientY - cropPosition.y
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    
    const containerRect = containerRef.current.getBoundingClientRect();
    const maxX = containerRect.width - cropSize;
    const maxY = containerRect.height - cropSize;
    
    let newX = e.clientX - dragStart.x;
    let newY = e.clientY - dragStart.y;
    
    // Constrain to container bounds
    newX = Math.max(0, Math.min(maxX, newX));
    newY = Math.max(0, Math.min(maxY, newY));
    
    setCropPosition({ x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -20 : 20;
    const newSize = Math.max(100, Math.min(400, cropSize + delta));
    setCropSize(newSize);
    
    // Adjust position to keep square centered if it goes out of bounds
    const containerRect = containerRef.current.getBoundingClientRect();
    const maxX = containerRect.width - newSize;
    const maxY = containerRect.height - newSize;
    
    setCropPosition({
      x: Math.max(0, Math.min(maxX, cropPosition.x)),
      y: Math.max(0, Math.min(maxY, cropPosition.y))
    });
  };

  const handleCrop = () => {
    if (!imageSrc) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const image = imageRef.current;
    
    // Set canvas size to desired output (300x300 for profile)
    canvas.width = 300;
    canvas.height = 300;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Calculate dimensions for square crop
    const containerRect = containerRef.current.getBoundingClientRect();
    const imgRect = image.getBoundingClientRect();
    
    const scaleX = image.naturalWidth / imgRect.width;
    const scaleY = image.naturalHeight / imgRect.height;
    
    const sourceX = (cropPosition.x - (imgRect.left - containerRect.left)) * scaleX;
    const sourceY = (cropPosition.y - (imgRect.top - containerRect.top)) * scaleY;
    const sourceSize = cropSize * Math.min(scaleX, scaleY);
    
    // Draw the cropped portion of the image
    ctx.drawImage(
      image,
      sourceX, sourceY, sourceSize, sourceSize, // source rectangle
      0, 0, canvas.width, canvas.height // destination rectangle
    );
    
    // Convert to blob and set as profile picture
    canvas.toBlob((blob) => {
      const file = new File([blob], "profile-picture.jpg", { type: "image/jpeg" });
      setProfilePicture(file);
      setCroppedImage(URL.createObjectURL(blob));
    }, "image/jpeg", 0.9);
  };

  const handleSaveCrop = () => {
    setCroppingModalVisible(false);
    message.success("Image cropped successfully");
  };

  const handleReset = () => {
    setRotation(0);
    setZoom(1);
    setCropPosition({ x: 50, y: 50 });
    setCropSize(200);
  };

  const suffixOptions = suffixList.map((each) => (
    <Select.Option key={each.id} value={each?.value}>
      {each?.label}
    </Select.Option>
  ));

  const genderOptions = genderList.map((each) => (
    <Select.Option key={each.id} value={each?.value}>
      {each?.label}
    </Select.Option>
  ));
  
  const bloodGroupOptions = bloodGroupList.map((each) => (
    <Select.Option key={each.id} value={each?.value}>
      {each?.label}
    </Select.Option>
  ));
  
  const countryOptions = countryList?.map((each) => (
    <Select.Option key={each.id} value={each?.value}>
      {each?.label}
    </Select.Option>
  ));
  
  const stateOptions = stateList?.map((each) => (
    <Select.Option key={each.id} value={each?.name}>
      {each?.name}
    </Select.Option>
  ));
  
  const professionOptions = professionList?.map((each) => (
    <Select.Option key={each.id} value={each?.id}>
      {each?.profession}
    </Select.Option>
  ));

  const nameValidationRule = {
    pattern: /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/,
    message: "Only letters, spaces, apostrophes, and hyphens are allowed",
  };

  const normalizeTextInput = (value) =>
    (value || "").replace(/\s+/g, " ").trimStart();

  const disableFutureDates = (current) =>
    current && current.endOf("day").isAfter(dayjs().endOf("day"));

  const formatTitleCase = (value = "") =>
    String(value)
      .trim()
      .replace(/\s+/g, " ")
      .split(" ")
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(" ");

  const normalizeSuffixValue = (suffix = "") => {
    const cleaned = String(suffix).trim().replace(/\.+/g, "").toLowerCase();
    return cleaned ? `${cleaned}.` : "";
  };

  const formatSuffix = (suffix = "") => {
    const cleaned = normalizeSuffixValue(suffix).replace(/\./g, "");
    if (!cleaned) return "";
    return `${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1).toLowerCase()}.`;
  };

  const commonButtonStyle = {
    minHeight: "42px",
    padding: "0 20px",
    borderRadius: "8px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  };
  const imageActionButtonStyle = {
    ...commonButtonStyle,
    width: "100%",
  };
  const fullWidthFormItemStyle = {
    width: "100%",
    marginBottom: "16px",
  };
  const addressOptionStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px",
    width: "100%",
    padding: "10px 12px",
    marginBottom: "8px",
    border: "1px solid #f0f0f0",
    borderRadius: "8px",
    backgroundColor: "#fff",
  };

  const getFormattedAddress = (addr = {}) =>
    [
      addr?.apartment,
      addr?.area,
      addr?.city,
      addr?.state,
      addr?.country,
      addr?.pincode,
    ]
      .filter(Boolean)
      .map((part) => formatTitleCase(part))
      .join(", ");
  
  // Function to get the full doctor name
  const getDoctorName = () => {
    if (!doctorData) return "Doctor Profile";
    
    const { suffix, first_name, middle_name, last_name } = doctorData;
    const nameParts = [];
    
    if (suffix) nameParts.push(formatSuffix(suffix));
    if (first_name) nameParts.push(formatTitleCase(first_name));
    if (middle_name) nameParts.push(formatTitleCase(middle_name));
    if (last_name) nameParts.push(formatTitleCase(last_name));
    
    return nameParts.join(" ");
  };

  // Render cropping modal
  const renderCroppingModal = () => (
    <Modal
      title="Edit Profile Picture"
      open={croppingModalVisible}
      onCancel={() => setCroppingModalVisible(false)}
      width={800}
      footer={[
        <Button key="reset" icon={<ReloadOutlined />} onClick={handleReset}>
          Reset
        </Button>,
        <Button 
          key="crop" 
          type="primary" 
          icon={<CheckOutlined />} 
          onClick={() => {
            handleCrop();
            handleSaveCrop();
          }}
        >
          Save
        </Button>,
      ]}
      closeIcon={<CloseOutlined />}
    >
      <Row gutter={[16, 16]}>
        <Col span={16}>
          <div 
            ref={containerRef}
            style={{ 
              position: 'relative', 
              overflow: 'hidden', 
              border: '1px solid #d9d9d9', 
              borderRadius: '8px',
              height: '400px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'move'
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
          >
            <img
              ref={imageRef}
              src={imageSrc}
              alt="Crop preview"
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                transform: `rotate(${rotation}deg) scale(${zoom})`,
              }}
              onLoad={handleCrop}
            />
            <div
              style={{
                position: 'absolute',
                left: `${cropPosition.x}px`,
                top: `${cropPosition.y}px`,
                width: `${cropSize}px`,
                height: `${cropSize}px`,
                border: '2px dashed #1890ff',
                boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)',
                pointerEvents: 'none',
              }}
            />
          </div>
          
          <div style={{ marginTop: '16px' }}>
            <Row gutter={16}>
              <Col span={8}>
                <span>Zoom: </span>
                <Slider 
                  min={0.5}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={setZoom}
                />
              </Col>
              <Col span={8}>
                <span>Rotation: </span>
                <Slider 
                  min={-180}
                  max={180}
                  value={rotation}
                  onChange={setRotation}
                />
              </Col>
              <Col span={8}>
                <span>Square Size: </span>
                <Slider 
                  min={100}
                  max={400}
                  value={cropSize}
                  onChange={setCropSize}
                />
              </Col>
            </Row>
          </div>
        </Col>
        
        <Col span={8}>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ marginBottom: '8px', fontWeight: '500' }}>Crop Shape</div>
            <Radio.Group 
              value={cropType} 
              onChange={(e) => setCropType(e.target.value)}
              optionType="button"
              buttonStyle="solid"
            >
              <Radio.Button value="rect">Rectangle</Radio.Button>
              <Radio.Button value="square">Square</Radio.Button>
            </Radio.Group>
          </div>
          
          <div style={{ marginBottom: '16px', padding: '10px', backgroundColor: '#f0f8ff', borderRadius: '6px' }}>
            <div style={{ fontWeight: '500', marginBottom: '8px' }}>Square Crop Instructions:</div>
            <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12px' }}>
              <li>Drag to move the square</li>
              <li>Scroll to resize the square</li>
              <li>Use the size slider for precise control</li>
            </ul>
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <div style={{ marginBottom: '8px', fontWeight: '500' }}>Rotate</div>
            <Space>
              <Button 
                icon={<RotateLeftOutlined />} 
                onClick={() => setRotation(rotation - 90)}
              >
                Left
              </Button>
              <Button 
                icon={<RotateRightOutlined />} 
                onClick={() => setRotation(rotation + 90)}
              >
                Right
              </Button>
            </Space>
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontWeight: '500', marginBottom: '8px' }}>Preview</div>
            <div style={{
              width: '100%',
              height: '150px',
              border: '1px solid #d9d9d9',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              backgroundColor: '#f5f5f5'
            }}>
              {croppedImage ? (
                <img 
                  src={croppedImage} 
                  alt="Cropped preview" 
                  style={{ 
                    width: '100%', 
                    height: '100%', 
                    objectFit: 'contain' 
                  }} 
                />
              ) : (
                <span style={{ color: '#bfbfbf' }}>Preview will appear here</span>
              )}
            </div>
          </div>
        </Col>
      </Row>
      
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </Modal>
  );

  return (
    <>
      <Row
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "10px",
          alignItems: "center",
          background: "#fff",
          borderRadius: "8px",
          marginBottom: "16px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <Col className="d-flex align-items-center">
          <Space size="middle">
            {doctorData?.profile_picture ? (
              <Avatar 
                size={80} 
                src={doctorData.profile_picture} 
                style={{ 
                  border: "3px solid #1890ff",
                  boxShadow: "0 4px 12px rgba(24, 144, 255, 0.3)"
                }}
              />
            ) : (
              <Avatar 
                size={80} 
                style={{ 
                  backgroundColor: '#1890ff', 
                  border: "3px solid #f0f0f0",
                  fontSize: "32px",
                  boxShadow: "0 4px 12px rgba(24, 144, 255, 0.3)"
                }}
              >
                {doctorData?.first_name?.[0]?.toUpperCase() || 'D'}
              </Avatar>
            )}
            <div>
              <Title level={2} style={{ margin: 0, color: "#1890ff" }}>
                {getDoctorName()}
              </Title>
              {doctorData?.profession_name && (
                <Text type="secondary" style={{ fontSize: "16px" }}>
                  {doctorData.profession_name}
                </Text>
              )}
            </div>
          </Space>
        </Col>
        <Col>
          <BackButton
            className="ml-4 my-2"
            onClick={() => {
              navigate("/config/doctor-profile");
            }}
          />
        </Col>
      </Row>
      <Card className="m-3 p-2" style={{ backgroundColor: "#FAFAFA" }}>
        <Row gutter={24}>
          <Col xs={24} sm={24} md={24} lg={12} xl={12}>
            <Form
              form={form}
              id="form"
              layout="vertical"
              onFinish={handleSubmitProfileDetails}
            >
              <Row gutter={[12, 0]} align="top">
                <Col xs={24} sm={12} md={12} lg={6} xl={6} style={{ display: "flex" }}>
                  <Form.Item
                    name={"suffix"}
                    label="Suffix"
                    rules={[
                      { required: true, message: "Please select suffix" },
                    ]}
                    style={fullWidthFormItemStyle}
                  >
                    <Select placeholder="Select Suffix">{suffixOptions}</Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12} lg={6} xl={6} style={{ display: "flex" }}>
                  <Form.Item
                    name={"first_name"}
                    label="First Name"
                    rules={[
                      { required: true, message: "Please enter first name" },
                      nameValidationRule,
                    ]}
                    normalize={normalizeTextInput}
                    style={fullWidthFormItemStyle}
                  >
                    <Input placeholder="First Name" maxLength={50} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={6} xl={6} style={{ display: "flex" }}>
                  <Form.Item
                    name={"last_name"}
                    label="Last Name"
                    rules={[
                      { required: true, message: "Please enter last name" },
                      nameValidationRule,
                    ]}
                    normalize={normalizeTextInput}
                    style={fullWidthFormItemStyle}
                  >
                    <Input placeholder="Last Name" maxLength={50} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={6} xl={6} style={{ display: "flex" }}>
                  <Form.Item
                    name={"middle_name"}
                    label="Middle Name"
                    rules={[
                      {
                        pattern: /^$|^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/,
                        message:
                          "Only letters, spaces, apostrophes, and hyphens are allowed",
                      },
                    ]}
                    normalize={normalizeTextInput}
                    style={fullWidthFormItemStyle}
                  >
                    <Input placeholder="Middle Name" maxLength={50} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12} xl={12} style={{ display: "flex" }}>
                  <Form.Item
                    name="birth_date"
                    label="Date of Birth"
                    rules={[
                      {
                        required: true,
                        message: "Please select date of birth",
                      },
                    ]}
                    style={fullWidthFormItemStyle}
                  >
                    <DatePicker
                      style={{ width: "100%" }}
                      disabledDate={disableFutureDates}
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12} xl={12} style={{ display: "flex" }}>
                  <Form.Item
                    name={"gender"}
                    label="Gender"
                    rules={[
                      { required: true, message: "Please select gender" },
                    ]}
                    style={fullWidthFormItemStyle}
                  >
                    <Select placeholder={"Select Gender"}>
                      {genderOptions}
                    </Select>
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12} xl={12} style={{ display: "flex" }}>
                  <Form.Item
                    name={"blood_group"}
                    label="Blood Group"
                    rules={[
                      {
                        required: true,
                        message: "Please select blood group",
                      },
                    ]}
                    style={fullWidthFormItemStyle}
                  >
                    <Select placeholder={"Select Blood Group"}>
                      {bloodGroupOptions}
                    </Select>
                  </Form.Item>
                </Col>
                <Col
                  xs={24}
                  sm={12}
                  md={12}
                  lg={12}
                  xl={12}
                  className="d-block "
                >
                  <Form.Item
                    name={"profession"}
                    label="Select Your Profession"
                    rules={[
                      { required: true, message: "Profession is required" },
                    ]}
                    style={fullWidthFormItemStyle}
                  >
                    <Select placeholder={"Select Profession"}>
                      {professionOptions}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  <div className="d-block">
                    {address?.length > 0 ? (
                      <Form.Item name={"address"} label="Address">
                        <Radio.Group
                          onChange={(e) => handleAddressChange(e.target.value)}
                          style={{ width: "100%" }}
                        >
                          {address.map((addr) => (
                            <div
                              key={addr?.id}
                              style={addressOptionStyle}
                            >
                              <Radio
                                value={addr?.id}
                                style={{ flex: 1, marginRight: 0, lineHeight: "20px" }}
                              >
                                {getFormattedAddress(addr)}
                              </Radio>
                              <Popconfirm
                                title="Delete this address?"
                                description="This action cannot be undone."
                                okText="Delete"
                                cancelText="Cancel"
                                onConfirm={() => handleDeleteAddress(addr?.id)}
                              >
                                <Button
                                  type="text"
                                  danger
                                  size="small"
                                  icon={<DeleteOutlined />}
                                  loading={addressLoading}
                                  style={{ minWidth: "32px", height: "32px", marginTop: "2px" }}
                                  onClick={(e) => e.stopPropagation()}
                                />
                              </Popconfirm>
                            </div>
                          ))}
                        </Radio.Group>
                      </Form.Item>
                    ) : null}
                    <div style={{ marginTop: address?.length > 0 ? "4px" : 0 }}>
                      <Button
                        icon={<PlusOutlined />}
                        onClick={() => setIsNewAddress(true)}
                        style={commonButtonStyle}
                      >
                        Add New Address
                      </Button>
                    </div>
                  </div>
                </Col>
                <Col span={24}>
                  <div className="d-flex justify-content-end mt-8">
                    <Form.Item>
                      <Button
                        type="primary"
                        htmlType="submit"
                        form={"form"}
                        loading={loading}
                        size="large"
                        style={commonButtonStyle}
                      >
                        Save Profile
                      </Button>
                    </Form.Item>
                  </div>
                </Col>
              </Row>
            </Form>
          </Col>
          <Col xs={24} sm={24} md={24} lg={12} xl={12}>
            <Card title={"Profile Picture"} style={{ border: "1px solid #d9d9d9" }}>
              <Row gutter={16}>
                <Col xs={24} sm={24} md={24} lg={24} xl={12}>
                  <div style={{ textAlign: "center", marginBottom: "16px" }}>
                    {doctorData?.profile_picture ? (
                      <img 
                        src={doctorData.profile_picture} 
                        alt="Doctor Profile"
                        style={{
                          width: "200px",
                          height: "250px",
                          objectFit: "cover",
                          borderRadius: "8px",
                          border: "2px solid #f0f0f0",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "200px",
                          height: "250px",
                          border: "2px dashed #d9d9d9",
                          borderRadius: "8px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: "#fafafa",
                          margin: "0 auto"
                        }}
                      >
                        <span style={{ color: "#bfbfbf" }}>No Image</span>
                      </div>
                    )}
                  </div>
                  <Form.Item>
                    <Upload
                      name="profile_picture"
                      listType="picture"
                      beforeUpload={() => false}
                      onChange={handleImageChange}
                      showUploadList={false}
                      style={{ width: "100%" }}
                    >
                      <Button
                        icon={<UploadOutlined />}
                        block
                        size="large"
                        style={imageActionButtonStyle}
                      >
                        Select Image
                      </Button>
                    </Upload>
                  </Form.Item>
                  <Button
                    type="primary"
                    block
                    disabled={!profilePicture}
                    loading={pictureLoading}
                    onClick={handleSubmitProfile}
                    size="large"
                    style={{ ...imageActionButtonStyle, marginTop: "12px" }}
                  >
                    Upload Picture
                  </Button>
                </Col>
                <Col xs={24} sm={24} md={24} lg={24} xl={12}>
                  <Card
                    title={
                      <div className="d-flex align-items-center" style={{ gap: "8px", margin: 0 }}>
                        <BulbOutlined style={{ color: "#faad14", fontSize: "18px" }} />
                        <span>Tips for Professional Photo</span>
                      </div>
                    }
                    headStyle={{ padding: "0 20px" }}
                    bodyStyle={{ padding: "16px 20px 20px 20px" }}
                    style={{ 
                      textAlign: "left",
                      backgroundColor: "#fffbe6",
                      border: "1px solid #ffe58f",
                      height: "100%"
                    }}
                  >
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: "20px",
                        lineHeight: "1.8",
                        listStylePosition: "outside",
                      }}
                    >
                      <li style={{ marginBottom: "8px" }}>Wear professional attire (apron with stethoscope)</li>
                      <li style={{ marginBottom: "8px" }}>Use good lighting and a neutral background</li>
                      <li style={{ marginBottom: "8px" }}>Ensure the image is clear and high-quality</li>
                      <li style={{ marginBottom: "8px" }}>Maintain a professional and approachable expression</li>
                      <li>This image will be visible to patients during appointments</li>
                    </ul>
                  </Card>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
        {isNewAddress && (
          <Form
            form={addressForm}
            id="addressForm"
            layout="vertical"
            onFinish={handleSubmitAddress}
          >
            <Card
              className="mt-4"
              title={"Add New Address"}
              actions={[
                <Button onClick={() => setIsNewAddress(false)}>Cancel</Button>,
                <Button
                  type="primary"
                  loading={addressLoading}
                  className="ml-1"
                  htmlType="submit"
                  form="addressForm"
                >
                  Add Address
                </Button>,
              ]}
              style={{ border: "1px solid #d9d9d9" }}
            >
              <Row gutter={18}>
                <Col xs={24} sm={12} md={12} lg={8} xl={6}>
                  <Form.Item
                    name={"apartment"}
                    label="Apartment/Building"
                    rules={[
                      { required: true, message: "This field is required" },
                    ]}
                  >
                    <Input placeholder="Apartment/Building" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12} lg={8} xl={6}>
                  <Form.Item
                    name={"area"}
                    label="Area/Locality"
                    rules={[
                      { required: true, message: "This field is required" },
                    ]}
                  >
                    <Input placeholder="Area/Locality" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12} lg={8} xl={6}>
                  <Form.Item
                    name={"landmark"}
                    label="Landmark"
                    rules={[
                      { required: true, message: "This field is required" },
                    ]}
                  >
                    <Input placeholder="Landmark" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12} lg={8} xl={6}>
                  <Form.Item
                    name={"city"}
                    label="City"
                    rules={[
                      { required: true, message: "This field is required" },
                    ]}
                  >
                    <Input placeholder="City" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12} lg={8} xl={6}>
                  <Form.Item
                    name={"state"}
                    label="State"
                    rules={[
                      { required: true, message: "This field is required" },
                    ]}
                  >
                    <Select placeholder={"Select State"} allowClear>
                      {stateOptions}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12} lg={8} xl={6}>
                  <Form.Item
                    name={"country"}
                    label="Country"
                    rules={[
                      { required: true, message: "This field is required" },
                    ]}
                  >
                    <Select placeholder="Select Country">
                      {countryOptions}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={12} lg={8} xl={6}>
                  <Form.Item
                    name={"pincode"}
                    label="Pincode"
                    rules={[
                      { required: true, message: "This field is required" },
                      {
                        pattern: /^\d{6}$/,
                        message: "Pincode must be exactly 6 digits",
                      },
                    ]}
                    normalize={(value) =>
                      (value || "").replace(/\D/g, "").slice(0, 6)
                    }
                  >
                    <Input
                      placeholder="Pincode"
                      maxLength={6}
                      inputMode="numeric"
                    />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item
                    name={"is_current"}
                    label="Set as current address?"
                    rules={[
                      { required: true, message: "This field is required" },
                    ]}
                  >
                    <Radio.Group>
                      <Radio value={true}>Yes</Radio>
                      <Radio value={false}>No</Radio>
                    </Radio.Group>
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Form>
        )}
      </Card>
      
      {renderCroppingModal()}
    </>
  );
};

export default DisplayProfile;
