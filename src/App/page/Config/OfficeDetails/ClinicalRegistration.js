import React, { useEffect, useState } from "react";
import {
  Card,
  Typography,
  Row,
  Col,
  Button,
  Form,
  Input,
  DatePicker,
  Select,
  Segmented,
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
import { CloseOutlined } from "@ant-design/icons";
import { useForm } from "antd/es/form/Form";
import axios from "axios";
import dayjs from "dayjs";
import BackButton from "../../../component/BackButton/BackButton";

const ClinicalRegistration = () => {
  const { Title, Text } = Typography;
  const [loading, setLoading] = useState(false);
  const [form] = useForm();
  const navigate = useNavigate();
  const [isPrefill, setIsPrefill] = useState(false);
  const [stateList, setStateList] = useState([]);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [id, setId] = useState(null);
  const [selectedBranchDetails] = useState(
    JSON.parse(localStorage.getItem("selectedBranchDetails")) ?? {}
  );
  const [isPreview, setIsPreview] = useState(false);
  const [registrationTypes, setRegistrationTypes] = useState([]);
  const [branchValues, setBranchValues] = useState({
    establishment_name: "",
    branch_name: "",
    address: "",
    state: "",
    state_name: "",
    district: "",
    city: "",
    pincode: "",
  });
  const branchId =
    selectedBranchDetails?.id ||
    selectedBranchDetails?.branch_id ||
    selectedBranchDetails?.branch;

  const handleNumericInput = (e, fieldName, maxLength) => {
    const value = e.target.value;
    const numericValue = value.replace(/[^0-9]/g, '');
    const limitedValue = numericValue.substring(0, maxLength);

    form.setFieldsValue({
      [fieldName]: limitedValue
    });

    if (fieldName === 'pincode') {
      handleBranchValues(fieldName, limitedValue);
      handlePincodeLookup(limitedValue);
    }

    return limitedValue;
  };

  const handleTextInput = (e, fieldName) => {
    const value = e.target.value;
    const textValue = value.replace(/[0-9]/g, '');

    form.setFieldsValue({
      [fieldName]: textValue
    });

    if (fieldName === 'district' || fieldName === 'city') {
      handleBranchValues(fieldName, textValue);
    }

    return textValue;
  };

  const handleNumericKeyPress = (e) => {
    const charCode = e.which ? e.which : e.keyCode;

    if (charCode === 8 || charCode === 46 || charCode === 9 || charCode === 27 || charCode === 13) {
      return;
    }

    if (charCode >= 48 && charCode <= 57) {
      return;
    }

    e.preventDefault();
  };

  const handleTextKeyPress = (e) => {
    const charCode = e.which ? e.which : e.keyCode;

    if (charCode === 8 || charCode === 46 || charCode === 9 || charCode === 27 || charCode === 13) {
      return;
    }

    if (charCode === 32 || charCode === 45 || charCode === 39) {
      return;
    }

    if ((charCode >= 65 && charCode <= 90) || (charCode >= 97 && charCode <= 122)) {
      return;
    }

    e.preventDefault();
  };

  const handleNumericPaste = (e, maxLength) => {
    e.preventDefault();

    const pastedData = e.clipboardData.getData('text/plain');
    const numericData = pastedData.replace(/[^0-9]/g, '');
    const limitedData = numericData.substring(0, maxLength);

    const input = e.target;
    const startPos = input.selectionStart;
    const endPos = input.selectionEnd;
    const currentValue = input.value;

    const remainingLength = maxLength - currentValue.length + (endPos - startPos);
    const finalData = limitedData.substring(0, remainingLength);

    const newValue = currentValue.substring(0, startPos) + finalData + currentValue.substring(endPos);
    input.value = newValue;

    const fieldName = input.getAttribute('data-field-name');
    form.setFieldsValue({
      [fieldName]: newValue
    });

    if (fieldName === 'pincode') {
      handleBranchValues(fieldName, newValue);
    }

    const newPosition = startPos + finalData.length;
    setTimeout(() => {
      input.selectionStart = newPosition;
      input.selectionEnd = newPosition;
    }, 0);
  };

  const handleTextPaste = (e) => {
    e.preventDefault();

    const pastedData = e.clipboardData.getData('text/plain');
    const textData = pastedData.replace(/[0-9]/g, '');

    const input = e.target;
    const startPos = input.selectionStart;
    const endPos = input.selectionEnd;
    const currentValue = input.value;

    const newValue = currentValue.substring(0, startPos) + textData + currentValue.substring(endPos);
    input.value = newValue;

    const fieldName = input.getAttribute('data-field-name');
    form.setFieldsValue({
      [fieldName]: newValue
    });

    if (fieldName === 'district' || fieldName === 'city') {
      handleBranchValues(fieldName, newValue);
    }

    const newPosition = startPos + textData.length;
    setTimeout(() => {
      input.selectionStart = newPosition;
      input.selectionEnd = newPosition;
    }, 0);
  };

  const handleBranchValues = (name, value) => {
    setBranchValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const getStateNameById = (stateId) => {
    const state = stateList.find(item => item.id === stateId);
    return state ? state.name : stateId;
  };

  useEffect(() => {
    getRegistrationData();
    getStateList();
    getRegistrationList();
  }, []);

  const handlePreviewClick = () => {
    let values = form.getFieldsValue();
    const stateName = getStateNameById(values.state);

    setBranchValues(prev => ({
      ...prev,
      ...values,
      state_name: stateName
    }));
    setIsPreview(true);
  };

  const closePreview = () => {
    setIsPreview(false);
  };

  const handlePincodeLookup = async (pincodeValue) => {
    if (!/^\d{6}$/.test(pincodeValue)) {
      return;
    }

    try {
      const res = await axios.get(`/apiV1/abdm/hfr/pincode/`, {
        params: { pincode: pincodeValue },
      });

      const lookup = res?.data?.data || res?.data || {};
      const stateValue = lookup?.state_id || lookup?.state || "";
      const stateName = lookup?.state_name || lookup?.state || getStateNameById(stateValue);

      form.setFieldsValue({
        state: stateValue,
        district: lookup?.district || "",
        city: lookup?.city || "",
      });
      handleBranchValues("state", stateValue);
      handleBranchValues("state_name", stateName);
      handleBranchValues("district", lookup?.district || "");
      handleBranchValues("city", lookup?.city || "");
    } catch (error) {
      console.log(error);
    }
  };

  const getStateList = () => {
    axios
      .get(`/apiV1/state/`)
      .then((res) => {
        setStateList(res?.data);
      })
      .catch((error) => console.log(error));
  };

  const getRegistrationList = () => {
    axios
      .get(`/apiV1/registration-type/`)
      .then((res) => {
        setRegistrationTypes(res?.data);
      })
      .catch((error) => console.log(error));
  };

  const getRegistrationData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/government/`)
      .then((res) => {
        if (res.status === 200) {
          prefillFormData(res?.data[0]);
          setId(res?.data[0]?.id);
          setIsPrefill(true);
        } else {
          setIsPrefill(false);
        }
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const prefillFormData = (data) => {
    form.setFieldsValue({
      certificate_number: data?.certificate_number,
      establishment_name: data?.establishment_name,
      branch_name: data?.branch_name,
      address: data?.address,
      state: data?.state,
      district: data?.district,
      phone: data?.phone,
      city: data?.city,
      pincode: data?.pincode,
      std_code: data?.std_code,
      telephone: data?.telephone,
      email: data?.email,
      registration_type: data?.registration_type,
      working_area: data?.non_muncipal_corporation
        ? "Non-Municipal Corporation"
        : "Municipal Corporation",
    });
    if (data?.expiry_date) {
      form.setFieldsValue({
        expiry_date: dayjs(data?.expiry_date)
      })
    }

    const stateName = getStateNameById(data?.state);
    setBranchValues(prev => ({
      ...prev,
      state: data?.state,
      state_name: stateName,
      establishment_name: data?.establishment_name,
      branch_name: data?.branch_name,
      address: data?.address,
      district: data?.district,
      city: data?.city,
      pincode: data?.pincode
    }));
  };

  const handleSubmitDetails = async () => {
    const {
      certificate_number,
      registration_type,
      expiry_date,
      working_area,
      establishment_name,
      branch_name,
      address,
      state,
      district,
      city,
      pincode,
      std_code,
      telephone,
      email,
      phone,
    } = form.getFieldsValue();

    let obj = {
      certificate_number,
      registration_type,
      establishment_name,
      address,
      state,
      district,
      city,
      pincode,
      std_code,
      telephone,
      email,
      branch: branchId,
      branch_name,
      phone,
    };
    if (expiry_date && dayjs(expiry_date).isValid()) {
      obj.expiry_date = dayjs(expiry_date).format("YYYY-MM-DD");
    } else {
      obj.expiry_date = null
    }
    if (working_area == "Municipal Corporation") {
      obj.muncipal_corporation = true;
      obj.non_muncipal_corporation = false;
    }
    if (working_area == "Non-Municipal Corporation") {
      obj.non_muncipal_corporation = true;
      obj.muncipal_corporation = false;
    }

    setSubmitLoading(true);
    if (isPrefill && id) {
      axios
        .put(`/apiV1/government/${id}/`, obj)
        .then((res) => {
          getRegistrationData();
          message.success("Data update sucessfully!")
        })
        .catch((error) => console.log(error))
        .finally(() => setSubmitLoading(false));
    } else {
      axios
        .post(`/apiV1/government/`, obj)
        .then((res) => {
          getRegistrationData();
        })
        .catch((error) => console.log(error))
        .finally(() => setSubmitLoading(false));
        
    }
  };

  const getBranchPreview = () => {
    return (
      <div
        className="th-br-8 p-2 m-4"
        style={{
          background: "#F5F5F5",
          border: "1px solid #e5e2e2",
        }}
      >
        <div className="w-full d-flex" style={{ justifyContent: "space-between" }}>
          <div className="th-primary th-14 th-fw-500">Preview :</div>
          <Button
            onClick={closePreview}
            icon={<CloseOutlined />}
            size="small"
          />
        </div>
        {branchValues?.establishment_name && branchValues?.branch_name && (
          <div className="th-fw-600 th-grey">
            {branchValues?.establishment_name}, {branchValues?.branch_name}
          </div>
        )}
        {branchValues?.address && (
          <div className="">
            {branchValues?.address}, {branchValues?.city},{" "}
            {branchValues?.district}, {branchValues?.state_name} - {" "}
            {branchValues.pincode}
          </div>
        )}
      </div>
    );
  };

  const stateOptions = stateList?.map((each) => (
    <Select.Option key={each.id} value={each.id}>
      {each.name}
    </Select.Option>
  ));

  const registrationOptions = registrationTypes?.map((each) => (
    <Select.Option key={each.id} value={each.id}>
      {each.registration_type}
    </Select.Option>
  ));

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const role = user?.roles?.id;

  return (
    <>
      <Row className="text-center m-2">
        <Col span={24} className="d-flex justify-content-end">
          <BackButton
            className="ml-4 my-2"
            onClick={() => {
              navigate('/config/office-details', { state: "4" });
            }}
          />
        </Col>
        <Col span={24}>
          <Title level={4}>
            Clinical Establishments (Registration and Regulation) Act, 2010{" "}
          </Title>
        </Col>
        <Col span={24}>
          <Typography>
            (Ministry of Health and Family Welfare, Government of India){" "}
          </Typography>
        </Col>
        <Col span={24}>
          <Typography>And</Typography>
        </Col>
        <Col span={24}>
          <Title level={4}>
            Act under Clause (1) of Article 252 of the Constitution{" "}
          </Title>
        </Col>
        <Col span={24}>
          <Typography>(All states of India) (Follow This) </Typography>
        </Col>
      </Row>
      <Form
        form={form}
        id="form"
        layout="vertical"
        onFinish={handleSubmitDetails}
        loading={submitLoading}
      >
        <Card
          className="m-4"
          loading={loading}
          style={{ backgroundColor: "#FAFAFA" }}
          title="Clinical Registration"
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"certificate_number"}
                label="Certificate of Registration Number"
              >
                <Input placeholder="MMC Reg no." />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="registration_type" label="Type of Registration">
                <Select placeholder={"Select Type of Registration"}>
                  {registrationOptions}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item name="expiry_date" label="Expiry Date of Registration">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={18} lg={8} xl={8}>
              <Form.Item name="working_area" label="Working Area">
                <Segmented
                  block={true}
                  layout={"vertical"}
                  options={[
                    "Municipal Corporation",
                    "Non-Municipal Corporation",
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>
        <Card
          className="m-4"
          loading={loading}
          style={{ backgroundColor: "#FAFAFA" }}
          title="Office Details"
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"establishment_name"}
                label="Establishment Name"
                rules={[
                  {
                    required: true,
                    message: "Please enter establishment name",
                  },
                ]}
              >
                <Input placeholder="eg. Sai Hospital, Sai Clinic, Sai Nursing Home etc"
                  onChange={(e) => handleBranchValues("establishment_name", e.target.value)} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="branch_name"
                label="Branch"
                rules={[{ required: true, message: "Please enter branch" }]}
              >
                <Input placeholder="Enter area name or city name" onChange={(e) => handleBranchValues("branch_name", e.target.value)} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="address"
                label="Address"
                rules={[{ required: true, message: "Please enter address" }]}
              >
                <Input placeholder="Enter address" onChange={(e) => handleBranchValues("address", e.target.value)} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"state"}
                label="State"
                rules={[{ required: true, message: "Please select state" }]}
              >
                <Select
                  placeholder="Select State"
                  showSearch
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                  onChange={(value) => {
                    handleBranchValues("state", value);
                    const stateName = getStateNameById(value);
                    handleBranchValues("state_name", stateName);
                  }}
                >
                  {stateOptions}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"district"}
                label="District"
                rules={[
                  { required: true, message: "Please select district" },
                  {
                    pattern: /^[a-zA-Z\s\-']*$/,
                    message: "Please enter text only (no numbers)."
                  }
                ]}
              >
                <Input
                  placeholder="District"
                  data-field-name="district"
                  onChange={(e) => handleTextInput(e, "district")}
                  onKeyDown={handleTextKeyPress}
                  onPaste={handleTextPaste}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="city"
                label="Village / Town / City"
                rules={[
                  { required: true, message: "Please enter city" },
                  {
                    pattern: /^[a-zA-Z\s\-']*$/,
                    message: "Please enter text only (no numbers)."
                  }
                ]}
              >
                <Input
                  placeholder="Enter city"
                  data-field-name="city"
                  onChange={(e) => handleTextInput(e, "city")}
                  onKeyDown={handleTextKeyPress}
                  onPaste={handleTextPaste}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="pincode"
                label="Pin code"
                rules={[
                  { required: true, message: "Please enter pincode" },
                  {
                    pattern: /^[0-9]{6}$/,
                    message: "Please enter a valid 6-digit pin code."
                  }
                ]}
              >
                <Input
                  placeholder="Enter pincode"
                  maxLength={6}
                  data-field-name="pincode"
                  onChange={(e) => handleNumericInput(e, "pincode", 6)}
                  onKeyDown={handleNumericKeyPress}
                  onPaste={(e) => handleNumericPaste(e, 6)}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="std_code"
                label="STD code"
                rules={[
                  {
                    pattern: /^[0-9]*$/,
                    message: "Please enter numbers only."
                  }
                ]}
              >
                <Input
                  placeholder="Enter STD code"
                  data-field-name="std_code"
                  onChange={(e) => handleNumericInput(e, "std_code", 6)}
                  onKeyDown={handleNumericKeyPress}
                  onPaste={(e) => handleNumericPaste(e, 6)}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="telephone"
                label="Telephone"
                rules={[
                  {
                    pattern: /^[0-9]*$/,
                    message: "Please enter numbers only."
                  }
                ]}
              >
                <Input
                  placeholder="Enter telephone"
                  data-field-name="telephone"
                  onChange={(e) => handleNumericInput(e, "telephone", 15)}
                  onKeyDown={handleNumericKeyPress}
                  onPaste={(e) => handleNumericPaste(e, 15)}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: role === 1, message: "Please enter email" },
                  { type: "email", message: "Please enter a valid email address." },
                ]}
              >
                <Input type="email" placeholder="Enter email" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="phone"
                label="Mobile (Public Contact Number)"
                rules={[
                  { required: true, message: "Please enter mobile number" },
                  {
                    pattern: /^[0-9]{10}$/,
                    message: "Please enter a valid 10-digit mobile number."
                  }
                ]}
              >
                <Input
                  placeholder="Enter mobile number"
                  maxLength={10}
                  data-field-name="phone"
                  onChange={(e) => handleNumericInput(e, "phone", 10)}
                  onKeyDown={handleNumericKeyPress}
                  onPaste={(e) => handleNumericPaste(e, 10)}
                />
              </Form.Item>
            </Col>

            <Col
              xs={24}
              sm={12}
              md={12}
              lg={8}
              xl={8}
              style={{ display: "flex", alignItems: "center" }}
            >
              <Button type="primary" onClick={handlePreviewClick}>
                Preview
              </Button>
            </Col>
          </Row>
        </Card>

        {isPreview && getBranchPreview()}
        <div className="d-flex justify-content-end m-4">
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              form={"form"}
              loading={submitLoading}
            >
              Submit
            </Button>
          </Form.Item>
        </div>
        <Typography>
          <span style={{ color: "red" }}>Important Note : </span>
          This information should be as per the Council Register as it cannot be
          changed once it is fully authorized. (Follow Registration Authority
          Documents)
        </Typography>
      </Form >
    </>
  );
};

export default ClinicalRegistration;