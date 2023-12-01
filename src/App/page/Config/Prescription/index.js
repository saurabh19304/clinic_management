import { Card, Checkbox, Image, InputNumber, Radio } from "antd";
import React, { useEffect, useState } from "react";
import GPPrescription from "../../../assest/images/prescription_gp.png";
import SPPrescription from "../../../assest/images/prescription_sp.png";
import MyDesktop from "../../../component/UtilComponents/MyDesktop";
import MyMobile from "../../../component/UtilComponents/MyMobile";
import { useData } from "../../../../context/data-context";
function PrescriptionConfig() {
  const dataValue = useData();
  const prescriptionFormat = dataValue?.dataState?.prescriptionFormat;
  const prescriptionLayout = dataValue?.dataState?.prescriptionLayout;
  const pageSize = dataValue?.dataState?.pageSize;
  const layoutTopMargin = dataValue?.dataState?.layoutTopMargin;
  const [selectedFormat, setSelectedFormat] = useState(prescriptionFormat);
  console.log({ prescriptionLayout, pageSize }, "helloooo");
  const [showLayout, setShowLayout] = useState(prescriptionLayout ?? true);
  const [page_size, setPageSize] = useState(pageSize ?? "A4");
  const [topMargin, setTopMargin] = useState(layoutTopMargin);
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
  }, []);
  const onChangeFormat = () => {};
  return (
    <React.Fragment>
      <Card className="th-bg-grey-1">
        <div className="mb-4">
          <h6>Have Your Own Layout?</h6>
          <Checkbox
            onChange={(e) => {
              dataValue.dispatch({
                type: "SET_STATE",
                payload: {
                  key: "prescriptionLayout",
                  value: !e.target.checked,
                },
              });
              setShowLayout(e.target.checked);
            }}
            value={!showLayout}
            className="mt-1"
          >
            Hide Header & Footer
          </Checkbox>
        </div>

        <div className="mb-4">
          <h6>Page Size</h6>
          <Radio.Group
            onChange={(e) => {
              setPageSize(e.target.value);
              dataValue.dispatch({
                type: "SET_STATE",
                payload: {
                  key: "pageSize",
                  value: e.target.value,
                },
              });
            }}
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
          <h6>Layout Top Margin</h6>
          <InputNumber
            className="mt-2"
            value={topMargin}
            onChange={(e) => {
              setTopMargin(e);
              dataValue.dispatch({
                type: "SET_STATE",
                payload: {
                  key: "layoutTopMargin",
                  value: e,
                },
              });
            }}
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
                  dataValue.dispatch({
                    type: "SET_STATE",
                    payload: {
                      key: "prescriptionFormat",
                      value: e.target.name,
                    },
                  });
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
                    dataValue.dispatch({
                      type: "SET_STATE",
                      payload: {
                        key: "prescriptionFormat",
                        value: e.target.name,
                      },
                    });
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
