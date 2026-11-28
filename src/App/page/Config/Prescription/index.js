import {
  Button,
  Card,
  Checkbox,
  Image,
  Input,
  InputNumber,
  Radio,
  message,
} from "antd";
import React, { useEffect, useState } from "react";
import GPPrescription from "../../../assest/images/prescription_gp.png";
import SPPrescription from "../../../assest/images/prescription_sp.png";
import MyDesktop from "../../../component/UtilComponents/MyDesktop";
import MyMobile from "../../../component/UtilComponents/MyMobile";
import { useData } from "../../../../context/data-context";
import axios from "axios";
function PrescriptionConfig() {
  const dataValue = useData();
  const prescriptionFormat = dataValue?.dataState?.prescriptionFormat;
  const prescriptionLayout = dataValue?.dataState?.prescriptionLayout;
  const pageSize = dataValue?.dataState?.pageSize;
  const layoutTopMargin = dataValue?.dataState?.layoutTopMargin;
  const [docSetting, setDocSetting] = useState([]);

  const [file, setFile] = useState(null);
  const [showLayout, setShowLayout] = useState(prescriptionLayout ?? true);
  const [page_size, setPageSize] = useState(pageSize ?? "A4");
  const [topMargin, setTopMargin] = useState(layoutTopMargin);
  const [selectedFormat, setSelectedFormat] = useState(prescriptionFormat);

  useEffect(() => {
    if (prescriptionFormat) {
      setSelectedFormat(prescriptionFormat);
    } else {
      dataValue.dispatch({
        type: "SET_STATE",
        payload: {
          key: "prescriptionFormat",
          value: selectedFormat,
        },
      });
    }
    if (prescriptionLayout) {
      setShowLayout(prescriptionLayout);
    }
    if (pageSize) {
      setPageSize(pageSize);
    }
    if (layoutTopMargin) {
      setTopMargin(layoutTopMargin);
    }

    fetchMasterSetting({ doctor: dataValue?.dataState?.selectedDoctor });
  }, []);

  const onSave = (params = {}) => {
    const formData = new FormData();
    formData.append("doctor", dataValue?.dataState?.selectedDoctor);
    formData.append("hide_header_footer", showLayout);
    formData.append("page_size_type", page_size);
    formData.append("top_margin", topMargin / 0.0264583333);
    formData.append("presciption_formate", selectedFormat);
    formData.append("status", true);
    if (file) {
      formData.append("logo", file, file?.name);
    } else if (file === "") {
      formData.append("logo", "");
    }

    if (docSetting?.id) {
      axios
        .put(`/apiV1/master-settings/${docSetting?.id}/`, formData)
        .then((response) => {
          if (response?.status == 200) {
            message?.success("Edit successfully");
            setFile(null);
            settingResponseInContext(response?.data);
          }
        })
        .catch((error) => {
          if (error?.response?.status === 404) {
            axios
              .post("/apiV1/master-settings/", formData)
              .then((response) => {
                message?.success("Edit successfully");
                setFile(null);
                settingResponseInContext(response?.data);
              })
              .catch((err) =>
                message.error(
                  err?.response?.data?.message ?? "Something went wrong!"
                )
              );
          } else {
            message.error(
              error?.response?.data?.message ?? "Something went wrong!"
            );
          }
        });
    } else {
      axios
        .post("/apiV1/master-settings/", formData)
        .then((response) => {
          message?.success("Added successfully");
          settingResponseInContext(response?.data);
        })
        .catch((error) =>
          message.error(
            error?.response?.data?.message ?? "Something went wrong!"
          )
        );
    }
  };

  const settingResponseInContext = (data) => {
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "prescriptionLayout",
        value: data?.hide_header_footer,
      },
    });
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "pageSize",
        value: data?.page_size_type,
      },
    });
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "prescriptionFormat",
        value: data?.presciption_formate,
      },
    });
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "layoutTopMargin",
        value: data?.top_margin,
      },
    });
    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "logo",
        value: data?.logo,
      },
    });
  };
  const fetchMasterSetting = (params = {}) => {
    axios
      .get("/apiV1/master-settings/", { params: { ...params } })
      .then((res) => {
        setDocSetting(res?.data[0]);
      })
      .catch((err) => console.log(err, "err of master setting"));
  };
  return (
    <React.Fragment>
      <Card className="th-bg-grey-1">
        <div className="mb-4">
          <div className="w-100 d-flex justify-content-between align-items-center">
            <h6>Have Your Own Layout?</h6>
            <Button type="primary" onClick={onSave}>
              Save Settings
            </Button>
          </div>
          <Checkbox
            onChange={(e) => {
              // dataValue.dispatch({
              //   type: "SET_STATE",
              //   payload: {
              //     key: "prescriptionLayout",
              //     value: !e.target.checked,
              //   },
              // });
              setShowLayout(e.target.checked);
            }}
            value={prescriptionLayout}
            checked={showLayout}
            className="mt-1"
          >
            Show Header & Footer
          </Checkbox>
        </div>

        <div className="mb-4">
          <h6>Page Size</h6>
          <Radio.Group
            onChange={(e) => {
              setPageSize(e.target.value);
              // dataValue.dispatch({
              //   type: "SET_STATE",
              //   payload: {
              //     key: "pageSize",
              //     value: e.target.value,
              //   },
              // });
            }}
            value={page_size}
            className="pt-2"
          >
            <Radio value={"A4"} key={"A4"}>
              A4
            </Radio>
            <Radio value={"A5"} key={"A5"}>
              A5
            </Radio>
          </Radio.Group>
        </div>

        <div className="mb-4">
          <h6>Layout Top Margin (cm)</h6>
          <InputNumber
            className="mt-2"
            value={topMargin}
            maxLength={2}
            onChange={(e) => {
              setTopMargin(e);
              // dataValue.dispatch({
              //   type: "SET_STATE",
              //   payload: {
              //     key: "layoutTopMargin",
              //     value: e,
              //   },
              // });
            }}
          />
        </div>
        <div className="col-md-4 d-flex p-0 m-0 my-2 flex-column">
          <h6>Clinic Logo</h6>
          <div className="my-3 d-flex align-items-center gap-2">
            {(file || docSetting?.logo) && (
              <>
                <Image
                  src={file ? (typeof file === 'object' ? URL.createObjectURL(file) : file) : docSetting?.logo}
                  style={{ height: "80px", width: "auto" }}
                />
                <Button
                  danger
                  size="small"
                  onClick={() => {
                    setFile("");
                    setDocSetting(prev => ({ ...prev, logo: null }));
                  }}
                  style={{ marginLeft: 10 }}
                >
                  Remove Logo
                </Button>
              </>
            )}
          </div>
          <Input
            onChange={(e) => {
              setFile(e.target.files[0] || "");
            }}
            placeholder="Change Logo"
            type="file"
          />
        </div>
        <h6>Select Prescription Format</h6>
        <div className="d-flex flex-wrap mt-5 ">
          <div className="position-relative mr-md-5 mb-5">
            <div className="">
              <MyDesktop>
                <Image src={GPPrescription} height={500} />
              </MyDesktop>
              <MyMobile>
                <Image src={GPPrescription} />
              </MyMobile>
            </div>
            <div
              className="th-bg-primary text-white position-absolute w-100 py-1 pb-2 px-2"
              style={{ top: "-25px", borderRadius: "10px 10px 0px 0px" }}
            >
              <Radio
                onChange={(e) => {
                  setSelectedFormat(e.target.name);
                  // dataValue.dispatch({
                  //   type: "SET_STATE",
                  //   payload: {
                  //     key: "prescriptionFormat",
                  //     value: e.target.name,
                  //   },
                  // });
                }}
                name="general"
                value={"general"}
                checked={selectedFormat === "general"}
              >
                <div className="text-white">General Practitioner</div>
              </Radio>
            </div>
          </div>
          <div className="">
            <div className="position-relative">
              <div className="">
                <MyDesktop>
                  <Image src={SPPrescription} height={500} />
                </MyDesktop>
                <MyMobile>
                  <Image src={SPPrescription} />
                </MyMobile>
              </div>
              <div
                className="th-bg-primary text-white position-absolute w-100 py-1 pb-2 px-2"
                style={{ top: "-25px", borderRadius: "10px 10px 0px 0px" }}
              >
                <Radio
                  onChange={(e) => {
                    setSelectedFormat(e.target.name);
                    // dataValue.dispatch({
                    //   type: "SET_STATE",
                    //   payload: {
                    //     key: "prescriptionFormat",
                    //     value: e.target.name,
                    //   },
                    // });
                  }}
                  name="specialist"
                  value={"specialist"}
                  checked={selectedFormat === "specialist"}
                >
                  <div className="text-white">Specialist</div>
                </Radio>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </React.Fragment>
  );
}

export default PrescriptionConfig;
