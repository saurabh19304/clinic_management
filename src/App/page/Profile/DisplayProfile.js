import React, { useEffect, useState } from "react";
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
} from "antd";
import { useNavigate } from "react-router-dom";
import { BulbOutlined, PlusOutlined, ToTopOutlined, UploadOutlined } from "@ant-design/icons";

import dayjs from "dayjs";
import axios from "axios";
import UploadImage from "../../component/UploadImage";
import { useAuth } from "../../../context/auth-context";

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

  const [countryList, setCountryList] = useState([
    { id: 1, value: "india", label: "India" },
    { id: 2, value: "other", label: "Other" },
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

    let formData = new FormData();
    formData.append("suffix", suffix);
    formData.append("first_name", first_name);
    formData.append("last_name", last_name);
    formData.append("middle_name", middle_name);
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
    let formData = new FormData();

    if (profilePicture === null) {
      formData.append("profile_picture", "");
      message.info("Deleting profile picture...");
    } else if (profilePicture instanceof File) {
      formData.append("profile_picture", profilePicture);
      message.info("Uploading new profile picture...");
    } else {
      message.info("No changes to profile picture.");
      return;
    }
    
    if (prefillData && id) {
      setPictureLoading(true);
      axios
        .put(`/apiV1/registration/${id}/`, formData)
        .then((res) => {
          message.success("Profile picture updated successfully");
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
          getProfileData();
          refetchCurrentUser();
        })
        .catch((error) => {
          console.error("Error updating profile picture:", error);
          message.error("Failed to update profile picture");
        })
        .finally(() => setPictureLoading(false));
    }
  };

  const handleSubmitAddress = () => {
    const formData = addressForm.getFieldsValue();
    addNewAddressData(formData);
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

  const handleImageChange = (info) => {
    if (info.file) {
      setProfilePicture(info.file);
    }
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
  
  // Function to get the full doctor name
  const getDoctorName = () => {
    if (!doctorData) return "Doctor Profile";
    
    const { suffix, first_name, middle_name, last_name } = doctorData;
    const nameParts = [];
    
    if (suffix) nameParts.push(suffix.charAt(0).toUpperCase() + suffix.slice(1) + ".");
    if (first_name) nameParts.push(first_name);
    if (middle_name) nameParts.push(middle_name);
    if (last_name) nameParts.push(last_name);
    
    return nameParts.join(" ");
  };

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
          <Button
            className="ml-4 my-2"
            type={"primary"}
            onClick={() => {
              navigate("/config/doctor-profile");
            }}
          >
            Go Back
          </Button>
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
              <Row gutter={12}>
                <Col xs={24} sm={12} md={12} lg={12} xl={12} className="d-flex">
                  <Form.Item
                    name={"suffix"}
                    label="Suffix"
                    className="w-[100] mr-2"
                    rules={[
                      { required: true, message: "Please select suffix" },
                    ]}
                  >
                    <Select placeholder="Select Suffix">{suffixOptions}</Select>
                  </Form.Item>
                  <Form.Item
                    name={"first_name"}
                    label="First Name"
                    style={{ width: "100%" }}
                    rules={[
                      { required: true, message: "Please enter first name" },
                    ]}
                  >
                    <Input placeholder="First Name" />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12} xl={12}>
                  <Form.Item
                    name={"last_name"}
                    label="Last Name"
                    rules={[
                      { required: true, message: "Please enter last name" },
                    ]}
                  >
                    <Input placeholder="Last Name" />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12} xl={12}>
                  <Form.Item name={"middle_name"} label="Middle Name(optional)">
                    <Input placeholder="Middle Name" />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12} xl={12}>
                  <Form.Item
                    name="birth_date"
                    label="Date of Birth"
                    rules={[
                      { required: true, message: "Please enter birth date" },
                    ]}
                  >
                    <DatePicker style={{ width: "100%" }} />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12} xl={12}>
                  <Form.Item
                    name={"gender"}
                    label="Gender"
                    rules={[
                      { required: true, message: "Please select gender" },
                    ]}
                  >
                    <Select placeholder={"Select Gender"}>
                      {genderOptions}
                    </Select>
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={12} lg={12} xl={12}>
                  <Form.Item
                    name={"blood_group"}
                    label="Blood Group"
                    rules={[
                      {
                        required: true,
                        message: "Please select blood group",
                      },
                    ]}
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
                  >
                    <Select placeholder={"Select Profession"}>
                      {professionOptions}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row>
                <Col span={24}>
                  {address?.length > 0 ? (
                    <Col className="d-block">
                      <Form.Item name={"address"} label="Address">
                        <Radio.Group
                          onChange={(e) => handleAddressChange(e.target.value)}
                        >
                          {address.map((addr) => (
                            <Radio key={addr?.id} value={addr?.id}>
                              {`${addr?.apartment}, ${addr?.area}, ${addr?.city}, ${addr?.state}, ${addr?.country}, ${addr?.pincode}`}
                            </Radio>
                          ))}
                        </Radio.Group>
                      </Form.Item>
                      <Button
                        icon={<PlusOutlined />}
                        onClick={() => setIsNewAddress(true)}
                      >
                        Add New Address
                      </Button>
                    </Col>
                  ) : (
                    <Button
                      icon={<PlusOutlined />}
                      onClick={() => setIsNewAddress(true)}
                    >
                      Add New Address
                    </Button>
                  )}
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
            <Card className="mt-4" title={"Profile Picture"} style={{ border: "1px solid #d9d9d9" }}>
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
                    >
                      <Button icon={<UploadOutlined />} block>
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
                    style={{ marginTop: "8px" }}
                  >
                    Upload Picture
                  </Button>
                </Col>
                <Col xs={24} sm={24} md={24} lg={24} xl={12}>
                  <Card
                    title={"Tips for Professional Photos"}
                    extra={
                      <BulbOutlined
                        style={{ color: "#faad14", fontSize: "20px" }}
                      />
                    }
                    style={{ 
                      textAlign: "justify",
                      backgroundColor: "#fffbe6",
                      border: "1px solid #ffe58f"
                    }}
                  >
                    <Text>
                      <ul style={{ paddingLeft: "20px", margin: 0 }}>
                        <li>Wear professional attire (apron with stethoscope)</li>
                        <li>Use good lighting and a neutral background</li>
                        <li>Ensure the image is clear and high-quality</li>
                        <li>Maintain a professional and approachable expression</li>
                        <li>This image will be visible to patients during appointments</li>
                      </ul>
                    </Text>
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
                    ]}
                  >
                    <Input placeholder="Pincode" maxLength={6} />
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
    </>
  );
};

export default DisplayProfile;