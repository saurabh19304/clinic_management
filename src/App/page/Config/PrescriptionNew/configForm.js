import {
  Col,
  Divider,
  Form,
  InputNumber,
  Radio,
  Row,
  Select,
  Slider,
  Switch,
} from "antd";
import React from "react";
import UploadImage from "../../../component/UploadImage";

const languages = [
  {
    label: "English",
    value: "en",
  },
  {
    label: "हिन्दी",
    value: "hi",
  },
  {
    label: "मराठी",
    value: "mr",
  },
  {
    label: "ಕನ್ನಡ",
    value: "kn",
  },
  {
    label: "বাংলা",
    value: "bn",
  },
];

const templates = [
  {
    label: "General Practitioner",
    value: "general",
  },
  {
    label: "Specialist",
    value: "specialist",
  },
];

const prescriptionTypeOptions = [
  { label: "Digital Prescription", value: "digital" },
  { label: "Analog Prescription", value: "analog" },
];

function ConfigForm({ settings, handleChangeSettings }) {
  const languageOptions = languages.map(({ value, label }) => (
    <Select.Option value={value} key={value}>
      {label}
    </Select.Option>
  ));

  const fontOptions = Array.from({ length: 10 }, (_, index) => index + 1)?.map(
    (each) => (
      <Select.Option value={each + 10} key={each + 10}>
        {`${each + 10} px`}
      </Select.Option>
    )
  );

  const templateOptions = templates?.map(({ label, value }) => (
    <Select.Option value={value} key={value}>
      {label}
    </Select.Option>
  ));

  const prescriptionTypeSelectOptions = prescriptionTypeOptions.map(
    ({ label, value }) => (
      <Select.Option value={value} key={value}>
        {label}
      </Select.Option>
    )
  );

  const {
    pageSize,
    customLayout,
    showBackground,
    topMargin,
    bottomMargin,
    format,
    fontSize,
    headerImage = null,
    footerImage = null,
    backgroundGraphics = null,
    signature = null,
    prescription_type,
    analogImage,
  } = settings;

  const handleImageLoad = (file) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      handleChangeSettings("analogDetails", {
        height: img.height,
        width: img.width,
      });
    };
  };
  return (
    <Form layout="vertical">
      <div className="row">
        <div className="col-md-6">
          <Form.Item
            label="Default Language"
            initialValue={settings?.communicationLanguage}
          >
            <Select
              placeholder="Select Default Language"
              value={settings?.communicationLanguage}
              onChange={(e) => handleChangeSettings("communicationLanguage", e)}
            >
              {languageOptions}
            </Select>
          </Form.Item>
        </div>
        <div className="col-md-6">
         <Form.Item label="Font Size" initialValue={settings?.fontSize}>
  <Select
    value={fontSize}
    onChange={(e) => handleChangeSettings("fontSize", e)}
    placeholder="Select Font Sizes"
    showSearch
    filterOption={(input, option) =>
      option.children.toLowerCase().includes(input.toLowerCase())
    }
  >
    {fontOptions}
  </Select>
</Form.Item>
        </div>
        <div className="col-md-12">
          <Form.Item label="Prescription Template">
            <Select
              value={format}
              onChange={(e) => handleChangeSettings("format", e)}
              placeholder="Select Template"
            >
              {templateOptions}
            </Select>
          </Form.Item>
        </div>
        <div className="col-md-12">
          <Form.Item label="Prescription Type">
            <Select
              value={prescription_type}
              onChange={(e) => handleChangeSettings("prescription_type", e)}
              placeholder="Select Prescription Type"
              disabled
            >
              {prescriptionTypeSelectOptions}
            </Select>
          </Form.Item>
        </div>
        {prescription_type === "analog" && (
          <>
            <div className="col-md-12">
              <UploadImage
                value={analogImage}
                handleDeleteImage={() => {
                  handleChangeSettings("analogImage", null);
                  handleChangeSettings("analog_details", {
                    height: "",
                    width: "",
                  });
                }}
                maxSizeInMB={2}
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    handleImageLoad(file);
                    handleChangeSettings("analogImage", file);
                  }
                }}
                viewOnly
              />
            </div>
          </>
        )}
      </div>

      <hr className="m-0" />
      <Row gutter={24} className="mt-3">
        <Col md={24}>
          <Form.Item label="Paper Size">
            <Radio.Group
              value={pageSize}
              onChange={(e) => handleChangeSettings("pageSize", e.target.value)}
            >
              <Radio value={"A4"}>A4</Radio>
              <Radio value={"A5"}>A5</Radio>
            </Radio.Group>
          </Form.Item>
        </Col>
      </Row>
      <hr className="m-0" />
      <div className="row mt-3">
        <div className="col-md-12">
          <Row justify={"space-between"} align={"middle"}>
            <h6 className="m-0">Headers and Footers</h6>
            <Switch
              size="small"
              key={customLayout}
              defaultChecked={customLayout ? true : false}
              onChange={(e) => handleChangeSettings("customLayout", e)}
            />
          </Row>
        </div>
        <div className="col-md-12 mt-3">
          <Row
            style={{ padding: "0 0 8px", margin: 0 }}
            justify={"space-between"}
          >
            <div>Header Height (in cm)</div>
            <InputNumber
              value={topMargin}
              onChange={(e) => handleChangeSettings("topMargin", e)}
              max={4}
              min={0}
              placeholder="Height"
              step={0.1}
            />
          </Row>
          <Form.Item label="">
            <Slider
              value={topMargin}
              onChange={(e) => handleChangeSettings("topMargin", e)}
              step={0.1}
              max={4}
              min={0}
            />
          </Form.Item>
        </div>
        <div className="col-md-12 ">
          <UploadImage
            value={headerImage}
            handleDeleteImage={() => {
              handleChangeSettings("headerImage", null);
            }}
            maxSizeInMB={2}
            onChange={(e) => {
              handleChangeSettings("headerImage", e.target.files[0]);
            }}
          />
        </div>
      </div>
      <Divider className="m-0 mt-3" />
      <div className="row mt-3">
        <div className="col-md-12 mt-3">
          <Row
            style={{ padding: "0 0 8px", margin: 0 }}
            justify={"space-between"}
          >
            <div>Footer Height (in cm)</div>
            <InputNumber
              value={bottomMargin}
              onChange={(e) => handleChangeSettings("bottomMargin", e)}
              max={4}
              min={0}
              placeholder="Height"
              step={0.1}
            />
          </Row>
          <Form.Item label="">
            <Slider
              value={bottomMargin}
              onChange={(e) => handleChangeSettings("bottomMargin", e)}
              step={0.1}
              max={4}
              min={0}
            />
          </Form.Item>
        </div>
        <div className="col-md-12">
          <UploadImage
            value={footerImage}
            handleDeleteImage={() => {
              handleChangeSettings("footerImage", null);
            }}
            maxSizeInMB={2}
            onChange={(e) => {
              console.log(e);
              handleChangeSettings("footerImage", e.target.files[0]);
            }}
          />
        </div>
      </div>
      <Divider className="m-0 mt-3" />
      <div className="row mt-3">
        <div className="col-md-12">
          <Row className="mb-2" justify={"space-between"} align={"middle"}>
            <h6 className="m-0">Background Graphics</h6>
            <Switch
              size="small"
              key={showBackground}
              defaultChecked={showBackground ? true : false}
              onChange={(e) => handleChangeSettings("showBackground", e)}
            />
          </Row>
        </div>
        <div className="col-md-12">
          <UploadImage
            showDescription={false}
            style={{ maxWidth: "250px" }}
            value={backgroundGraphics}
            handleDeleteImage={() => {
              handleChangeSettings("backgroundGraphics", null);
            }}
            maxSizeInMB={2}
            onChange={(e) => {
              console.log(e);
              handleChangeSettings("backgroundGraphics", e.target.files[0]);
            }}
          />
        </div>
      </div>

      <Divider className="m-0 mt-4" />
      <div className="row mt-3">
        <div className="col-md-12">
          <Row className="mb-2" justify={"space-between"} align={"middle"}>
            <h6 className="m-0">Signature</h6>
          </Row>
        </div>
        <div className="col-md-12">
          <UploadImage
            showDescription={false}
            style={{ maxWidth: "250px" }}
            value={signature}
            handleDeleteImage={() => {
              handleChangeSettings("signature", null);
            }}
            maxSizeInMB={2}
            onChange={(e) => {
              handleChangeSettings("signature", e.target.files[0]);
            }}
          />
        </div>
      </div>
    </Form>
  );
}

export default ConfigForm;
