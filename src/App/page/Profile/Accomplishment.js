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
  Tag,
  message,
  Image,
} from "antd";
import { useNavigate } from "react-router-dom";
import {
  BankOutlined,
  BookOutlined,
  EnvironmentOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import achievementsIcon from "../Profile/Images/achievements.png";
import axios from "axios";
import dayjs from "dayjs";
import BackButton from "../../component/BackButton/BackButton";

// Allows letters (including accented) and spaces only
const ALPHA_ONLY_REGEX = /^[A-Za-z\s]*$/;

// Allows letters, numbers, spaces, and common name punctuation
// ( . , - ' & ) — enough for real organization/sub-title names
// (e.g. "St. Mary's Hospital", "AIIMS-Delhi", "Apollo & Sons")
// while still blocking symbol junk.
const NAME_SAFE_REGEX = /^[A-Za-z0-9\s.,'&-]*$/;

// Throttle so rapid typing/pasting doesn't spam multiple toasts at once.
// Each warning also uses a fixed `key` so that even if it fires again,
// antd updates the same toast in place instead of stacking a new one.
let lastWarningShownAt = 0;
const warnSpecialCharBlocked = () => {
  const now = Date.now();
  if (now - lastWarningShownAt > 1500) {
    message.warning({
      content: "Special characters and numbers are not allowed. Only letters and spaces are permitted.",
      key: "accomplishment-alpha-warning",
      duration: 3,
    });
    lastWarningShownAt = now;
  }
};

let lastNameWarningShownAt = 0;
const warnUnsafeCharBlocked = () => {
  const now = Date.now();
  if (now - lastNameWarningShownAt > 1500) {
    message.warning({
      content: "That character isn't allowed here. Letters, numbers, spaces, and . , - ' & are permitted.",
      key: "accomplishment-name-safe-warning",
      duration: 3,
    });
    lastNameWarningShownAt = now;
  }
};

// Blocks a keystroke if it would introduce a non-alphabetic, non-space character
const blockNonAlphaKeyPress = (e) => {
  const char = String.fromCharCode(e.which || e.keyCode);
  if (!/^[A-Za-z\s]$/.test(char)) {
    e.preventDefault();
    warnSpecialCharBlocked();
  }
};

// Blocks a keystroke if it would introduce a character outside the
// name-safe set (letters, numbers, spaces, . , - ' &)
const blockUnsafeNameKeyPress = (e) => {
  const char = String.fromCharCode(e.which || e.keyCode);
  if (!/^[A-Za-z0-9\s.,'&-]$/.test(char)) {
    e.preventDefault();
    warnUnsafeCharBlocked();
  }
};

// Strips any non-alphabetic characters on paste
const sanitizeAlphaPaste = (e, form, fieldName) => {
  e.preventDefault();
  const pasted = (e.clipboardData || window.clipboardData).getData("text");
  const cleaned = pasted.replace(/[^A-Za-z\s]/g, "");
  if (cleaned !== pasted) {
    warnSpecialCharBlocked();
  }
  const current = form.getFieldValue(fieldName) || "";
  form.setFieldsValue({ [fieldName]: current + cleaned });
};

// Strips any characters outside the name-safe set on paste
const sanitizeNamePaste = (e, form, fieldName) => {
  e.preventDefault();
  const pasted = (e.clipboardData || window.clipboardData).getData("text");
  const cleaned = pasted.replace(/[^A-Za-z0-9\s.,'&-]/g, "");
  if (cleaned !== pasted) {
    warnUnsafeCharBlocked();
  }
  const current = form.getFieldValue(fieldName) || "";
  form.setFieldsValue({ [fieldName]: current + cleaned });
};

const Accomplishment = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { Title } = Typography;
  const { RangePicker } = DatePicker;
  const [loading, setLoading] = useState(false);
  const [accomplishmentList, setAccomplishmentList] = useState({});
  const [currentCard, setCurrentCard] = useState();
  const [statelist, setStatelist] = useState([]);
  const [searchValue, setSearchValue] = useState("");

  useEffect(() => {
    getAccomplishmentData();
    getStatelist();
  }, []);

  const getStatelist = async (value) => {
    if (!value) return;
    const location = await axios.get("/apiV1/location-search/", {
      params: { query: value },
    });
    const location_normalize = location.data.map((item) => ({
      id: item.id,
      state: item.state_name,
      district: item.district,
      pincode: item.pincode,
      office_name: item.office_name,
    }));
    setStatelist(location_normalize);
  };

  const handleRemoveAccomplishment = (id) => {
    axios
      .delete(`/apiV1/accomplishments/${id}/`)
      .then((res) => {
        message.success("Deleted Successfully");
        getAccomplishmentData();
      })
      .catch((error) => console.log(error))
      .finally(() => {
        setCurrentCard("");
        form.resetFields();
      });
  };

  const handleAddAccomplishment = () => {
    const { title, accomplishments_type, sub_title, organisation, city, year } =
      form.getFieldsValue();

    let obj = {
      title,
      accomplishments_type,
      sub_title,
      organisation,
      city,
      year: year ? dayjs(year).format("YYYY-MM-DD") : "",
    };

    if (currentCard) {
      axios
        .put(`/apiV1/accomplishments/${currentCard}/`, obj)
        .then((res) => {
          message.success("Updated Successfully");
          getAccomplishmentData();
        })
        .catch((error) => console.log(error))
        .finally(() => {
          setCurrentCard("");
          form.resetFields();
        });
    } else {
      axios
        .post(`/apiV1/accomplishments/`, obj)
        .then((res) => {
          message.success("Submitted Successfully");
          getAccomplishmentData();
        })
        .catch((error) => console.log(error))
        .finally(() => form.resetFields());
    }
  };

  const getAccomplishmentData = () => {
    setLoading(true);
    axios
      .get(`/apiV1/accomplishments/`)
      .then((res) => {
        setAccomplishmentList(res?.data);
      })
      .catch((error) => console.log(error))
      .finally(() => setLoading(false));
  };

  const handleCardClick = (data) => {
    setCurrentCard(data?.id);

    if (data?.city) {
      const [state, district, pincode, office_name] = data.city.split(",");
      setStatelist([{ id: "current", state, district, pincode, office_name }]);
    }

    form.setFieldsValue({
      title: data?.title ?? "",
      accomplishments_type: data?.accomplishments_type ?? "",
      sub_title: data?.sub_title ?? "",
      organisation: data?.organisation ?? "",
      city: data?.city ?? "",
      year: data?.year ? dayjs(data?.year) : "",
    });
  };

  return (
    <>
      <Row
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "10px",
        }}
      >
        <Col className="d-flex align-items-center">
          <Title level={3} className="ml-4 my-2">
            Literary Artistic & Scientific Accomplishments{" "}
          </Title>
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
      <Card
        className="m-4"
        loading={loading}
        style={{ backgroundColor: "#FAFAFA" }}
      >
        <Form
          form={form}
          id="form"
          layout="vertical"
          onFinish={handleAddAccomplishment}
        >
          <Row gutter={12}>
            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"title"}
                label="Title"
                normalize={(value) =>
                  typeof value === "string"
                    ? value.replace(/[^A-Za-z\s]/g, "")
                    : value
                }
                rules={[
                  {
                    required: true,
                    message: "Please enter accomplishment title",
                  },
                  {
                    pattern: ALPHA_ONLY_REGEX,
                    message: "Only alphabetic characters and spaces are allowed",
                  },
                ]}
              >
                <Input
                  placeholder="Title"
                  onKeyPress={blockNonAlphaKeyPress}
                  onPaste={(e) => sanitizeAlphaPaste(e, form, "title")}
                />
              </Form.Item>
              <div style={{ marginTop: "-16px", marginBottom: "8px", fontSize: "12px", color: "#94a3b8" }}>
                Only letters and spaces allowed
              </div>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"accomplishments_type"}
                label="Type"
                normalize={(value) =>
                  typeof value === "string"
                    ? value.replace(/[^A-Za-z\s]/g, "")
                    : value
                }
                rules={[
                  {
                    required: true,
                    message: "Please enter accomplishment type",
                  },
                  {
                    pattern: ALPHA_ONLY_REGEX,
                    message: "Only alphabetic characters and spaces are allowed",
                  },
                ]}
              >
                <Input
                  placeholder="Type"
                  onKeyPress={blockNonAlphaKeyPress}
                  onPaste={(e) => sanitizeAlphaPaste(e, form, "accomplishments_type")}
                />
              </Form.Item>
              <div style={{ marginTop: "-16px", marginBottom: "8px", fontSize: "12px", color: "#94a3b8" }}>
                Only letters and spaces allowed
              </div>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"sub_title"}
                label="Sub-Title"
                normalize={(value) =>
                  typeof value === "string"
                    ? value.replace(/[^A-Za-z0-9\s.,'&-]/g, "")
                    : value
                }
                rules={[
                  { required: true, message: "Please enter sub-title" },
                  {
                    pattern: NAME_SAFE_REGEX,
                    message: "Only letters, numbers, spaces, and . , - ' & are allowed",
                  },
                ]}
              >
                <Input
                  placeholder="Sub-Title"
                  onKeyPress={blockUnsafeNameKeyPress}
                  onPaste={(e) => sanitizeNamePaste(e, form, "sub_title")}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"organisation"}
                label="Name of Organization"
                normalize={(value) =>
                  typeof value === "string"
                    ? value.replace(/[^A-Za-z0-9\s.,'&-]/g, "")
                    : value
                }
                rules={[
                  { required: true, message: "Please enter organization" },
                  {
                    pattern: NAME_SAFE_REGEX,
                    message: "Only letters, numbers, spaces, and . , - ' & are allowed",
                  },
                ]}
              >
                <Input
                  placeholder="Name of Organization"
                  onKeyPress={blockUnsafeNameKeyPress}
                  onPaste={(e) => sanitizeNamePaste(e, form, "organisation")}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name={"city"}
                label=" Search City with State"
                rules={[
                  { required: true, message: "Please enter city-state" },
                ]}
              >
                <Select
                  style={{
                    width: "24rem",
                    height: "2.5rem",
                  }}
                  placeholder="Enter pincode/state/organization name"
                  onSearch={(value) => {
                    setSearchValue(value);
                    getStatelist(value);
                  }}
                  filterOption={false}
                  showSearch
                  optionFilterProp="children"
                >
                  {statelist.map((item) => (
                    <Select.Option
                      key={item.id}
                      value={`${item.state},${item.district},${item.pincode},${item.office_name}`}
                    >
                      <div
                        style={{
                          whiteSpace: "normal",
                          lineHeight: "20px",
                          paddingTop: "10px",
                          paddingBottom: "10px",
                        }}
                      >
                        <div style={{ fontWeight: 600 }}>
                          {item.office_name}, {item.district}
                        </div>

                        <div style={{ color: "#888", fontSize: 12 }}>
                          {item.state.toUpperCase()} • {item.pincode}
                        </div>
                      </div>
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12} md={8} lg={8} xl={8}>
              <Form.Item
                name="year"
                label="Year of Publication"
                rules={[
                  {
                    required: true,
                    message: "Please enter year of publication",
                  },
                ]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>

            <Col
              xs={24}
              sm={12}
              md={8}
              lg={8}
              xl={8}
              style={{ display: "flex", alignItems: "center" }}
            >
              <Button type="primary" htmlType="submit" form="form">
                ADD
              </Button>
            </Col>
          </Row>

          <Row className="mt-4" gutter={12}>
            {accomplishmentList?.length > 0 &&
              accomplishmentList?.map((each) => (
                <Col xs={24} sm={24} md={12} lg={8} xl={8}>
                  <Card
                    style={{ marginBottom: "10px" }}
                    className={`${
                      currentCard == each?.id
                        ? "border border-5 border-secondary"
                        : ""
                    }`}
                    onClick={() => handleCardClick(each)}
                  >
                    <Row>
                      <Col span={24} className="d-flex justify-content-end">
                        <DeleteOutlined
                          className="th-20 text-danger"
                          onClick={() => handleRemoveAccomplishment(each?.id)}
                        />
                      </Col>
                      <Col span={24} className="d-flex">
                        <Image
                          width={"50px"}
                          src={achievementsIcon}
                          preview={false}
                        />
                        <div className="ml-4">
                          <Title level={4}>{each?.title}</Title>
                          <p>{each?.sub_title}</p>
                        </div>
                      </Col>
                      <Col span={24} className="d-flex mt-2">
                        <BankOutlined className="mr-3 th-24 text-secondary" />
                        <Title level={5}>{each?.organisation}</Title>
                      </Col>
                      <Col span={24} className="d-flex mt-2">
                        <BookOutlined className="mr-3 th-24 text-secondary" />
                        <Title level={5}>{each?.accomplishments_type}</Title>
                      </Col>
                      <Col span={24} className="d-flex mt-2">
                        <EnvironmentOutlined className="mr-3 th-24 text-secondary" />
                        <Title level={5}>{each?.city}</Title>
                      </Col>
                      <Col span={24} className="d-flex mt-2">
                        <BookOutlined className="mr-3 th-24 text-secondary" />
                        <Title level={5}>{each?.year}</Title>
                      </Col>
                    </Row>
                  </Card>
                </Col>
              ))}
          </Row>
        </Form>
      </Card>
    </>
  );
};
export default Accomplishment;