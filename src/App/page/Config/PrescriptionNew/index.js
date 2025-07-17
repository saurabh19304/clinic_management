import { Button, Col, Row, Space, Spin, message } from "antd";
import React, { useEffect, useRef, useState } from "react";
import PrescriptionPreview from "../../PrescriptionModel/PrescriptionPreview";
import { useData } from "../../../../context/data-context";
import logo from "../../../assest/images/welldone.png";
import axios from "axios";
import ConfigForm from "./configForm";
import { dummyData } from "./dummyPrescriptionData";
import { LoadingOutlined } from "@ant-design/icons";
import printPrescription from "../../../utils/printPrescription";
import { translateHandler } from "../../../utils/getTranslations";

const initialSetting = {
  fontSize: 14,
  customLayout: false,
  pageSize: "A4",
  topMargin: 0,
  bottomMargin: 0,
  format: "specialist",
  communicationLanguage: "en",
  showBackground: false,
  headerImage: null,
  footerImage: null,
  backgroundGraphics: null,
  signature: null,
  prescription_type: "digital", // New field
  analogImage: null, // New field
  analogDetails: { height: "", width: "" }, // New field
};

function Prescription() {
  const dataValue = useData();
  const [dummyPrescriptionData, setDummyPrescriptionData] = useState(dummyData);
  const { selectedDoctorDetails, selectedBranchDetails, selectedDoctor } =
    dataValue?.dataState;
  const printRef = useRef();
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [settings, setSettings] = useState(initialSetting);
  const [originalSetting, setOriginalSetting] = useState(initialSetting);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    fetchMasterSetting({ doctor: selectedDoctor });
  }, []);

  useEffect(() => {
    checkForChanges();
  }, [settings]);

  const checkForChanges = () => {
    setHasChanges(JSON.stringify(settings) !== JSON.stringify(originalSetting));
  };

  const discardChanges = () => {
    setSettings({ ...originalSetting });
    setDummyPrescriptionData(dummyData);
  };

  const handleSave = () => {
    setSubmitLoading(true);
    const formData = new FormData();
    const {
      fontSize,
      customLayout,
      pageSize,
      topMargin,
      bottomMargin,
      format,
      communicationLanguage,
      showBackground,
      headerImage,
      footerImage,
      backgroundGraphics,
      signature,
      prescription_type,
      analogImage,
      analogDetails,
    } = settings;

    formData.append("doctor", selectedDoctor);
    formData.append("font_size", fontSize);
    formData.append("custom_layout", customLayout);
    formData.append("page_size_type", pageSize);
    formData.append("top_margin", topMargin);
    formData.append("bottom_margin", bottomMargin);
    formData.append("prescription_formate", format);
    formData.append("communication_language", communicationLanguage);
    formData.append("show_background", showBackground);
    formData.append("prescription_type", prescription_type);

    if (analogImage && typeof analogImage === "object") {
      formData.append("analog_image", analogImage, analogImage?.name);
      formData.append("analog_details", JSON.stringify(analogDetails));
    }

    if (headerImage && typeof headerImage === "object") {
      formData.append("header_image", headerImage, headerImage?.name);
    } else if (headerImage == null) {
      formData.append("header_image", "");
    }

    if (footerImage && typeof footerImage === "object") {
      formData.append("footer_image", footerImage, footerImage?.name);
    } else if (footerImage == null) {
      formData.append("footer_image", "");
    }

    if (backgroundGraphics && typeof backgroundGraphics === "object") {
      formData.append(
        "background_graphics",
        backgroundGraphics,
        backgroundGraphics?.name
      );
    } else if (backgroundGraphics == null) {
      formData.append("background_graphics", "");
    }

    if (signature && typeof signature === "object") {
      formData.append("signature", signature, signature?.name);
    } else if (signature == null) {
      formData.append("signature", "");
    }

    if (settings?.id) {
      axios
        .put(`/apiV1/master-settings/${settings?.id}/`, formData)
        .then((response) => {
          if (response?.status == 200) {
            message?.success("Settings updated successfully!");
            fetchMasterSetting({ doctor: selectedDoctor });
          }
        })
        .catch((error) =>
          message.error(
            error?.response?.data?.message ?? "Something went wrong!"
          )
        )
        .finally(() => {
          setSubmitLoading(false);
        });
    } else {
      axios
        .post("/apiV1/master-settings/", formData)
        .then((response) => {
          message?.success("Added successfully");
          fetchMasterSetting({ doctor: selectedDoctor });
        })
        .catch((error) =>
          message.error(
            error?.response?.data?.message ?? "Something went wrong!"
          )
        )
        .finally(() => {
          setSubmitLoading(false);
        });
    }
  };

  const fetchMasterSetting = (params = {}) => {
    setLoading(true);
    axios
      .get("/apiV1/master-settings/", { params: { ...params } })
      .then((res) => {
        if (res?.data?.length > 0) {
          const data = res?.data[0];
          const settingsObj = {
            id: data?.id,
            fontSize: data?.font_size,
            customLayout: data?.custom_layout,
            pageSize: data?.page_size_type,
            topMargin: data?.top_margin,
            bottomMargin: data?.bottom_margin,
            format: data?.prescription_formate,
            language: data?.communication_language,
            showBackground: data?.show_background,
            headerImage: data?.header_image,
            footerImage: data?.footer_image,
            backgroundGraphics: data?.background_graphics,
            signature: data?.signature,
            communicationLanguage: data?.communication_language,
            prescription_type: data?.prescription_type,
            analogImage: data?.analog_image,
            analogDetails: data?.analog_details ?? {
              height: 2000,
              width: 1414,
            },
          };
          if (data?.communication_language !== "en") {
            translate(data?.communication_language, "en");
          }
          setSettings({
            ...settingsObj,
          });
          setOriginalSetting({
            ...settingsObj,
          });
          dataValue.dispatch({
            type: "SET_STATE",
            payload: {
              key: "settings",
              value: settingsObj,
            },
          });
        }
      })
      .catch((err) => console.log(err, "err of master setting"))
      .finally(() => {
        setLoading(false);
      });
  };

  const handleChangeSettings = (name, value) => {
    if (name === "communicationLanguage") {
      translate(value, settings?.communicationLanguage);
    } else {
      setSettings((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const print = () => {
    printPrescription({
      appointment_number: "WELL1410504-1",
      patient: dummyPrescriptionData?.patient,
      prescriptionDetails: dummyPrescriptionData,
      date: dummyPrescriptionData?.date,
      selectedDoctorDetails: selectedDoctorDetails,
      selectedBranchDetails: selectedBranchDetails,
      settings: {
        ...settings,
        signature: settings?.signature
          ? typeof settings?.signature === "object"
            ? URL.createObjectURL(settings?.signature)
            : settings?.signature
          : null,
        backgroundGraphics: settings?.backgroundGraphics
          ? typeof settings?.backgroundGraphics === "object"
            ? URL.createObjectURL(settings?.backgroundGraphics)
            : settings?.backgroundGraphics
          : null,
        headerImage: settings?.headerImage
          ? typeof settings?.headerImage === "object"
            ? URL.createObjectURL(settings?.headerImage)
            : settings?.headerImage
          : null,
        footerImage: settings?.footerImage
          ? typeof settings?.footerImage === "object"
            ? URL.createObjectURL(settings?.footerImage)
            : settings?.footerImage
          : null,
        analog_image: settings?.analog_image
          ? typeof settings?.analog_image === "object"
            ? URL.createObjectURL(settings?.analog_image)
            : settings?.analog_image
          : null,
      },
      callbackFunction: handleSave,
    });
  };

  const translate = async (changedLanguage, prevLanguage) => {
    const targetLanguage = changedLanguage;
    const sourceLanguage = prevLanguage;
    if (changedLanguage === "en") {
      setDummyPrescriptionData(dummyData);
      setSettings((prev) => ({
        ...prev,
        communicationLanguage: targetLanguage,
      }));
      return;
    }
    setLoading(true);
    try {
      const values = {
        prescription: dummyPrescriptionData?.prescription?.map((each) => ({
          frequency_obj: {
            title: each?.frequency_obj?.title,
          },
          Intake_obj: {
            title: each?.Intake_obj?.title,
          },
          route_obj: {
            title: [
              each?.route_obj?.title ?? "",
              each?.route_obj?.description ?? "",
            ]?.join("*"),
          },
        })),
        instruction: dummyPrescriptionData?.instruction?.join("*"),
        advice: dummyPrescriptionData?.advice?.join("*"),
      };
      
      let translationData = null;
      
      try {
        const translationRes = await translateHandler(
          values,
          sourceLanguage,
          targetLanguage
        );
        translationData = translationRes?.data?.result;
      } catch (translationError) {
        console.warn("Translation failed, continuing without translation:", translationError);
        // Continue without translation - just update the language setting
        setSettings((prev) => ({
          ...prev,
          communicationLanguage: targetLanguage,
        }));
        setLoading(false);
        return;
      }

      // Only proceed with translation updates if translation was successful
      if (translationData) {
        const prevMedicineData = JSON.parse(
          JSON.stringify(dummyPrescriptionData?.prescription)
        );

        prevMedicineData?.forEach((each, ind) => {
          let route_obj_og =
            translationData?.prescription[ind]?.route_obj?.title.split("*");
          let route_obj = {
            title: route_obj_og[0] ?? "",
            description: route_obj_og[1] ?? "",
          };
          each.frequency_obj = {
            ...each?.frequency_obj,
            ...translationData?.prescription[ind]?.frequency_obj,
          };
          each.Intake_obj = {
            ...each?.Intake_obj,
            ...translationData?.prescription[ind]?.Intake_obj,
          };
          each.route_obj = {
            ...each?.route_obj,
            ...route_obj,
          };
        });

        setDummyPrescriptionData((prev) => ({
          ...prev,
          prescription: prevMedicineData,
          advice: translationData?.advice?.split("*"),
          instruction: translationData?.instruction?.split("*"),
        }));
      }

      setSettings((prev) => ({
        ...prev,
        communicationLanguage: targetLanguage,
      }));
    } catch (error) {
      console.error("Unexpected error during translation process:", error);
      // Even in case of unexpected errors, update the language setting
      setSettings((prev) => ({
        ...prev,
        communicationLanguage: targetLanguage,
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Spin spinning={loading} indicator={<LoadingOutlined />} size="large">
      <Row gutter={24}>
        <Col md={10}>
          <div className="th-br-8 card th-hidden-scrollbar shadow-sm">
            <div className="px-3 pt-2">
              <h5 className="m-0 th-fw-500">Settings</h5>
            </div>
            <hr className="mt-2 m-0" />
            <div
              className="py-2 px-3 th-hidden-scrollbar"
              style={{
                maxHeight: "calc(100vh - 207px)",
                overflowY: "scroll",
              }}
            >
              <ConfigForm
                settings={settings}
                handleChangeSettings={handleChangeSettings}
              />
            </div>
            <hr className="mt-2 m-0" />
            <div className="px-3 py-2">
              <Button
                loading={submitLoading}
                onClick={print}
                className="w-100"
                type="primary"
              >
                Save Changes & Test Print
              </Button>
            </div>
          </div>
        </Col>
        <Col md={14}>
          <div 
            style={{
              width: "100%"
            }}
            className="th-br-8 card th-hidden-scrollbar shadow-sm">
            <div 
              style={{
                width: "100%"
              }}
              className="th-br-8 card th-hidden-scrollbar shadow-sm">
              <div 
                style={{
                  width: "100%"
                }}
                className="px-3 pt-2 d-flex justify-content-between align-items-center">
                <h5 
                  style={{
                    width: "100%"
                  }}
                  className="m-0 th-fw-500">Preview</h5>
                <Space>
                  <Button
                    size="small"
                    disabled={!hasChanges || submitLoading}
                    onClick={discardChanges}
                  >
                    Discard Changes
                  </Button>
                  <Button
                    loading={submitLoading}
                    onClick={handleSave}
                    size="small"
                    type="primary"
                  >
                    Save Changes
                  </Button>
                </Space>
              </div>
              <hr className="mt-2 m-0" />
              <div className="py-2 px-3">
                <div
                  className=""
                  style={{
                    maxHeight: "calc(100vh - 170px)",
                    overflowY: "scroll",
                  }}
                  ref={printRef}
                >
                  <PrescriptionPreview
                    key={settings}
                    appointment_number={"WELL1410504-1"}
                    patient={dummyPrescriptionData?.patient}
                    doctor={selectedDoctorDetails}
                    vitalSigns={dummyPrescriptionData?.vital_sign}
                    diagnosis={dummyPrescriptionData?.diagnosis}
                    summary={dummyPrescriptionData?.summary}
                    prescription={dummyPrescriptionData?.prescription}
                    clinicDetails={selectedBranchDetails}
                    instruction={dummyPrescriptionData?.instruction}
                    tests={dummyPrescriptionData?.tests}
                    format={settings?.format}
                    customLayout={settings?.customLayout}
                    topMargin={settings?.topMargin}
                    bottomMargin={settings?.bottomMargin}
                    observation={dummyPrescriptionData?.observation}
                    symptoms={dummyPrescriptionData?.symptoms}
                    revisit={dummyPrescriptionData?.revisit}
                    advice={dummyPrescriptionData?.advice}
                    date={dummyPrescriptionData?.date}
                    image={logo}
                    pageSize={settings?.pageSize}
                    fontSize={settings?.fontSize}
                    showBackground={settings?.showBackground}
                    signature={
                      settings?.signature
                        ? typeof settings?.signature === "object"
                          ? URL.createObjectURL(settings?.signature)
                          : settings?.signature
                        : null
                    }
                    backgroundGraphics={
                      settings?.backgroundGraphics
                        ? typeof settings?.backgroundGraphics === "object"
                          ? URL.createObjectURL(settings?.backgroundGraphics)
                          : settings?.backgroundGraphics
                        : null
                    }
                    headerImage={
                      settings?.headerImage
                        ? typeof settings?.headerImage === "object"
                          ? URL.createObjectURL(settings?.headerImage)
                          : settings?.headerImage
                        : null
                    }
                    footerImage={
                      settings?.footerImage
                        ? typeof settings?.footerImage === "object"
                          ? URL.createObjectURL(settings?.footerImage)
                          : settings?.footerImage
                        : null
                    }
                    analog_image={
                      settings?.analog_image
                        ? typeof settings?.analog_image === "object"
                          ? URL.createObjectURL(settings?.analog_image)
                          : settings?.analog_image
                        : null
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </Spin>
  );
}

export default Prescription;
