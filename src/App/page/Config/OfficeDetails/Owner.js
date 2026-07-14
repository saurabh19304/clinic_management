import React, { useEffect, useMemo, useState } from "react";
import {
  Card,
  Typography,
  Row,
  Col,
  Button,
  Form,
  Input,
  Select,
  Checkbox,
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
import BackButton from "../../../component/BackButton/BackButton";
import { useForm } from "antd/es/form/Form";
import axios from "axios";
const { TextArea } = Input;

const Owner = () => {
  const { Title } = Typography;
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form] = useForm();
  const [checkboxForm] = useForm();
  const [registrationData, setRegistrationData] = useState("");
  const [ownerDetails, setOwnerDetails] = useState("");
  const [isPrefill, setIsPrefill] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [idProofOptionsList, setIdProofOptionsList] = useState([
    { name: "Aadhar Card", value: "aadhar_card" },
    { name: "Pan Card", value: "pan_card" },
    { name: "Voter Id", value: "voter_id" },
    { name: "Passport", value: "Passport" },
    { name: "Driving License", value: "driving_license" },
  ]);
  const [isSameAsClinicalEstablishment, setIsSameAsClinicalEstablishment] =
    useState(false);
  const [id, setId] = useState("");

  // ---------------------------------------------------------------------
  // LOCATION HANDLING
  // ---------------------------------------------------------------------
  const [locationOptions, setLocationOptions] = useState([]);
  const [locationSearchLoading, setLocationSearchLoading] = useState(false);
  const [selectedLocationOption, setSelectedLocationOption] = useState(null);

  // Normalizes one raw API location row into the shape the Select needs
  const buildLocationOption = (item) => {
    if (!item) return null;
    const state = item.state_name ?? item.state ?? "";
    const district = item.district ?? "";
    const pincode = item.pincode ?? "";
    const office_name = item.office_name ?? "";
    const rawId = item.id ?? item.value;
    if (rawId === undefined || rawId === null) return null;
    return {
      id: rawId,
      label: [office_name, district, state, pincode].filter(Boolean).join(", "),
      state,
      district,
      pincode,
      office_name,
    };
  };

  // Merge live search results with whatever is currently selected/prefilled
  // so the Select always has the option available to render its label.
  const mergedLocationOptions = useMemo(() => {
    if (
      selectedLocationOption &&
      !locationOptions.some((o) => o.id === selectedLocationOption.id)
    ) {
      return [selectedLocationOption, ...locationOptions];
    }
    return locationOptions;
  }, [locationOptions, selectedLocationOption]);

  const handleLocationSearch = async (query) => {
    if (!query) {
      setLocationOptions([]);
      return;
    }
    setLocationSearchLoading(true);
    try {
      const res = await axios.get("/apiV1/location-search/", {
        params: { query },
      });
      const options = (res?.data || [])
        .map(buildLocationOption)
        .filter(Boolean);
      setLocationOptions(options);
    } catch (error) {
      console.error(
        "Location search failed:",
        error?.response?.data || error.message
      );
      setLocationOptions([]);
    } finally {
      setLocationSearchLoading(false);
    }
  };

  const handleLocationChange = (value) => {
    const matched = mergedLocationOptions.find((o) => o.id === value);
    setSelectedLocationOption(matched || null);
    form.setFieldsValue({ location: value });
  };

  // Given whatever the backend returns for "location" (nested object or a
  // bare id), sets both the form value (id, for saving) and the display
  // option (for the Select to render a readable label on reload).
  const applyLocationFromApi = (loc) => {
    if (!loc) return;

    if (typeof loc === "object") {
      const option = buildLocationOption(loc);
      if (option) {
        setSelectedLocationOption(option);
        form.setFieldsValue({ location: option.id });
      }
      return;
    }

    // Bare id/string — no descriptive fields available from this payload.
    setSelectedLocationOption({
      id: loc,
      label: `Location #${loc}`,
      state: "",
      district: "",
      pincode: "",
      office_name: "",
    });
    form.setFieldsValue({ location: loc });
  };

  // ---------------------------------------------------------------------

  const digitsOnly = (value = "") => String(value).replace(/\D/g, "");
  const alphaNumericUpper = (value = "") =>
    String(value).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const sanitizeNumeric = (value = "", maxLength = 0) =>
    digitsOnly(value).slice(0, maxLength);
  const getProofMaxLength = (proofType) => {
    const maxLengthMap = {
      aadhar_card: 12,
      pan_card: 10,
      voter_id: 10,
      Passport: 8,
      driving_license: 20,
    };
    return maxLengthMap[proofType] || 20;
  };
  const sanitizeProofNumber = (value = "", proofType) =>
    alphaNumericUpper(value).slice(0, getProofMaxLength(proofType));

  const validateIdProofNumber = (_, value) => {
    const selectedIdProof = form.getFieldValue("id_proff");
    if (!value) {
      return Promise.reject(new Error("Please enter proof no."));
    }
    if (!selectedIdProof) {
      return Promise.reject(new Error("Please select ID proof type first."));
    }

    const normalizedValue = value.toUpperCase().trim();

    const validationMap = {
      aadhar_card: {
        regex: /^\d{12}$/,
        message: "Aadhaar number must be 12 digits",
      },
      pan_card: {
        regex: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
        message: "PAN must be in format AAAAA9999A",
      },
      voter_id: {
        regex: /^[A-Z]{3}[0-9]{7}$/,
        message: "Voter ID must be in format AAA9999999",
      },
      Passport: {
        regex: /^[A-Z]{1}[0-9]{7}$/,
        message: "Passport number must be in format A1234567",
      },
      driving_license: {
        regex: /^[A-Z0-9]{8,20}$/,
        message: "Driving license must be 8 to 20 alphanumeric characters",
      },
    };

    const selectedValidation = validationMap[selectedIdProof];
    if (!selectedValidation) {
      return Promise.resolve();
    }

    if (!selectedValidation.regex.test(normalizedValue)) {
      return Promise.reject(new Error(selectedValidation.message));
    }

    return Promise.resolve();
  };

  const handleSubmit = (values) => {
    setSubmitLoading(true);

    // values.location is already the location id (set via handleLocationChange
    // / applyLocationFromApi), so it can go straight into the payload.
    const payload = { ...values };

    const request = isPrefill
      ? axios.put(`/apiV1/owner-details/${id}/`, payload)
      : axios.post(`/apiV1/owner-details/`, payload);

    request
      .then((res) => {
        getRegistrationData();
        message.success("Successfully Submitted");
        navigate("/config/office-details", { state: "4" });
      })
      .catch((error) => {
        console.log(error);
        console.log(error?.response?.data);
        message.error(
          error?.response?.data?.location?.[0] ||
            error?.response?.data?.detail ||
            "Something went wrong while saving. Please check the form."
        );
      })
      .finally(() => {
        setSubmitLoading(false);
      });
  };

  useEffect(() => {
    getRegistrationData();
    getOwnersDetails();
  }, []);

  useEffect(() => {
    if (isSameAsClinicalEstablishment) {
      prefillData(registrationData);
    } else {
      form.resetFields();
      setSelectedLocationOption(null);
    }
  }, [isSameAsClinicalEstablishment]);

  const prefillData = (data) => {
    form.setFieldsValue({
      name: data?.establishment_name,
      address: data?.address,
      city: data?.city,
      std_code: digitsOnly(data?.std_code).slice(0, 6),
      telephone: digitsOnly(data?.telephone).slice(0, 12),
      email: data?.email,
    });
    applyLocationFromApi(data?.location);
  };

  const prefillOwnerData = (data) => {
    form.setFieldsValue({
      name: data?.name,
      address: data?.address,
      city: data?.city,
      pincode: digitsOnly(data?.pincode).slice(0, 6),
      phone: digitsOnly(data?.phone).slice(0, 10),
      std_code: digitsOnly(data?.std_code).slice(0, 6),
      telephone: digitsOnly(data?.telephone).slice(0, 12),
      email: data?.email,
      id_proff: data?.id_proff,
      id_number: alphaNumericUpper(data?.id_number).slice(0, 20),
    });
    applyLocationFromApi(data?.location);
  };

  const getRegistrationData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/government/`)
      .then((res) => {
        if (res.status === 200 && res?.data?.length > 0) {
          setRegistrationData(res?.data[0]);
        }
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const getOwnersDetails = () => {
    setLoading(true);
    axios
      .get(`/apiV1/owner-details/`)
      .then((res) => {
        if (res.status === 200 && res?.data?.length > 0) {
          setOwnerDetails(res?.data[0]);
          setIsPrefill(true);
          prefillOwnerData(res?.data[0]);
          setId(res?.data[0]?.id);
        }
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setLoading(false);
      });
  };

  const idProofOptions = idProofOptionsList?.map((each) => (
    <Select.Option key={each.value} value={each?.value}>
      {each?.name}
    </Select.Option>
  ));

  return (
    <>
      <Row className="m-3">
        <Col xs={22} sm={22} md={18}>
          <Title level={3}>Owner Details</Title>
        </Col>
        <Col xs={2} sm={2} md={6} className="d-flex justify-content-end">
          <BackButton
            className="ml-4 my-2"
            onClick={() => {
              navigate("/config/office-details", { state: "4" });
            }}
          />
        </Col>
      </Row>
      <Col span={24} className="ml-4">
        <Form
          form={checkboxForm}
          id="checkboxForm"
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item name="same_as_clinical" valuePropName="checked">
            <Checkbox
              onChange={(e) =>
                setIsSameAsClinicalEstablishment(e.target.checked)
              }
            >
              Same as Clinical Establishment
            </Checkbox>
          </Form.Item>
        </Form>
      </Col>
      <Card
        className="m-4"
        loading={loading}
        style={{ backgroundColor: "#FAFAFA" }}
      >
        <Form form={form} id="form" layout="vertical" onFinish={handleSubmit}>
          <Row gutter={12}>
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"name"}
                label="Name of the Owner"
                rules={[
                  { required: true, message: "Please enter owner name" },
                ]}
              >
                <Input placeholder="Name of the owner" />
              </Form.Item>
            </Col>

         
            {/* Replaces the old State + District dropdowns. Type a pincode,
                district, or office name to search. */}
            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="city"
                label="Enter  State / District /Pincode "
                rules={[
                  { required: true, message: "Please select location" },
                ]}
              >
                <Select
                  showSearch
                  placeholder="Search by pincode, district, office name"
                  filterOption={false}
                  onSearch={handleLocationSearch}
                  // onChange={handleLocationChange}
                  loading={locationSearchLoading}
                  notFoundContent={
                    locationSearchLoading ? "Searching..." : "No locations found"
                  }
                  allowClear
                  optionLabelProp="label"
                  onClear={() => {
                    setSelectedLocationOption(null);
                  }}
                >
                  {mergedLocationOptions.map((opt) => (
                    <Select.Option key={opt.id} value={`${opt.district},${opt.state},${opt.pincode} `} label={opt.label}>
                      <div style={{ lineHeight: "20px", padding: "6px 0" }}>
                        <div style={{ fontWeight: 600 }}>
                          {opt.office_name || opt.label}
                        </div>
                        {(opt.district || opt.state || opt.pincode) && (
                          <div style={{ color: "#888", fontSize: 12 }}>
                            {[opt.district, opt.state, opt.pincode]
                              .filter(Boolean)
                              .join(" • ")}
                          </div>
                        )}
                      </div>
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="city"
                label="Village / Town / City"
                rules={[{ required: true, message: "Please enter city" }]}
              >
                <Input placeholder="Enter city" />
              </Form.Item>
            </Col> */}

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="pincode"
                label="Pin code"
                validateTrigger={["onChange", "onBlur"]}
                rules={[
                  { required: true, message: "Please enter pincode" },
                  {
                    pattern: /^\d{6}$/,
                    message: "Pin code must be exactly 6 digits",
                  },
                ]}
                normalize={(value) => sanitizeNumeric(value, 6)}
              >
                <Input
                  placeholder="Enter pincode"
                  maxLength={6}
                  inputMode="numeric"
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="phone"
                label="Mobile Number"
                validateTrigger={["onChange", "onBlur"]}
                rules={[
                  { required: true, message: "Please enter mobile number" },
                  {
                    pattern: /^\d{10}$/,
                    message: "Mobile number must be exactly 10 digits",
                  },
                ]}
                normalize={(value) => sanitizeNumeric(value, 10)}
              >
                <Input
                  placeholder="Enter Mobile Number"
                  maxLength={10}
                  inputMode="numeric"
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="std_code"
                label="STD code"
                validateTrigger={["onChange", "onBlur"]}
                rules={[
                  {
                    pattern: /^$|^\d{2,6}$/,
                    message: "STD code must be 2 to 6 digits",
                  },
                ]}
                normalize={(value) => sanitizeNumeric(value, 6)}
              >
                <Input
                  placeholder="Enter STD code"
                  inputMode="numeric"
                  maxLength={6}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="telephone"
                label="Telephone"
                validateTrigger={["onChange", "onBlur"]}
                rules={[
                  {
                    pattern: /^$|^\d{5,12}$/,
                    message: "Telephone must be 5 to 12 digits",
                  },
                ]}
                normalize={(value) => sanitizeNumeric(value, 12)}
              >
                <Input
                  placeholder="Enter telephone"
                  inputMode="numeric"
                  maxLength={12}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="email"
                label="Email"
                rules={[{ required: true, message: "Please enter email" }]}
              >
                <Input type="email" placeholder="Enter email" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name={"id_proff"}
                label="ID Proof"
                rules={[
                  {
                    required: true,
                    message: "Please select id-proof option",
                  },
                ]}
              >
                <Select
                  placeholder={"Select ID Proof"}
                  onChange={() => {
                    form.setFieldsValue({ id_number: "" });
                    form.validateFields(["id_number"]);
                  }}
                >
                  {idProofOptions}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="id_number"
                label="Proof No."
                dependencies={["id_proff"]}
                validateTrigger={["onChange", "onBlur"]}
                rules={[{ validator: validateIdProofNumber }]}
                normalize={(value) =>
                  sanitizeProofNumber(value, form.getFieldValue("id_proff"))
                }
              >
                <Input
                  placeholder="Enter Proof No."
                  maxLength={getProofMaxLength(form.getFieldValue("id_proff"))}
                />
              </Form.Item>
            </Col>
               <Col xs={24} sm={12} md={12} lg={8} xl={8}>
              <Form.Item
                name="address"
                label="Enter full address"
                rules={[{ required: true, message: "Please enter address" }]}
              >
                <TextArea placeholder="Enter address" />
              </Form.Item>
            </Col>

          </Row>

          <div className="d-flex justify-content-end mt-4">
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
        </Form>
        <Typography>
          <span style={{ color: "red" }}>Important Note : </span>A person or
          organization that has legal authority or control over something
        </Typography>
      </Card>
    </>
  );
};
export default Owner;