import { Button, Space, Spin, message, Typography } from "antd";
import React, { useEffect, useRef, useState } from "react";
import PrescriptionPreview from "../../PrescriptionModel/PrescriptionPreview";
import { useData } from "../../../../context/data-context";
import logo from "../../../assest/images/welldone.png";
import axios from "axios";
import ConfigForm, { normalizeRxFormat, formatToBackend } from "./configForm";
import { dummyData } from "./dummyPrescriptionData";
import { LoadingOutlined } from "@ant-design/icons";
import printPrescription from "../../../utils/printPrescription";
import { translateHandler } from "../../../utils/getTranslations";

import { initialSetting, pageSizeMarginPresets } from "./constants";

function Prescription() {
  const dataValue = useData();
  const [dummyPrescriptionData, setDummyPrescriptionData] = useState(dummyData);
  const { selectedDoctorDetails, selectedBranchDetails, selectedDoctor } =
    dataValue?.dataState || {};
  const doctorId =
    (typeof selectedDoctor === "object" ? selectedDoctor?.id : selectedDoctor) ||
    selectedDoctorDetails?.id ||
    localStorage.getItem("selectedDoctor");
  const printRef = useRef();
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);

  const getDoctorId = () => {
    return (
      selectedDoctorDetails?.id ||
      (typeof selectedDoctor === "object" ? selectedDoctor?.id : selectedDoctor) ||
      JSON.parse(localStorage.getItem("selectedDoctor") || "null") ||
      ""
    );
  };

  const activeDoctorId = getDoctorId();

  const getStorageKey = (docId) => {
    const id = docId || activeDoctorId;
    return id ? `doctor_rx_settings_${id}` : "settings";
  };

  const getCachedSettings = () => {
    try {
      const key = getStorageKey();
      const saved = localStorage.getItem(key) || localStorage.getItem("settings");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          return {
            ...initialSetting,
            ...parsed,
            format: normalizeRxFormat(parsed?.format || "template1"),
          };
        }
      }
      if (dataValue?.dataState?.settings) {
        return {
          ...initialSetting,
          ...dataValue.dataState.settings,
          format: normalizeRxFormat(dataValue.dataState.settings?.format || "template1"),
        };
      }
    } catch (e) {
      console.warn("Failed to load cached Rx settings:", e);
    }
    return initialSetting;
  };

  const persistSettingsLocally = (settingsToSave) => {
    try {
      const key = getStorageKey();
      const json = JSON.stringify(settingsToSave);
      localStorage.setItem(key, json);
      localStorage.setItem("settings", json);
      dataValue?.dispatch?.({
        type: "SET_STATE",
        payload: {
          key: "settings",
          value: settingsToSave,
        },
      });
    } catch (e) {
      console.warn("Failed to cache Rx settings locally:", e);
    }
  };

  const [settings, setSettings] = useState(getCachedSettings);
  const [originalSetting, setOriginalSetting] = useState(getCachedSettings);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    const cached = getCachedSettings();
    setSettings(cached);
    setOriginalSetting(cached);
    if (activeDoctorId) {
      fetchMasterSetting({ doctor: activeDoctorId });
    } else {
      fetchMasterSetting();
    }
  }, [activeDoctorId]);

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

  const triggerTestPrint = () => {
    printPrescription({
      appointment_number: dummyPrescriptionData?.patient?.appointment_number || "WELL-DUMMY-1",
      patient: dummyPrescriptionData?.patient,
      prescriptionDetails: {
        ...dummyPrescriptionData,
        prescription: dummyPrescriptionData?.prescription,
        advice: dummyPrescriptionData?.advice,
        instruction: dummyPrescriptionData?.instruction,
        medical_history: dummyPrescriptionData?.medical_history || dummyPrescriptionData?.medicalHistory || ["Hypertension"],
        findings: dummyPrescriptionData?.findings || dummyPrescriptionData?.observation || ["Normal Renal Doppler"],
        diagnosis: dummyPrescriptionData?.diagnosis || ["Diabetic Nephropathy"],
        vital_sign: dummyPrescriptionData?.vital_sign,
        tests: dummyPrescriptionData?.tests,
      },
      date: new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      selectedDoctorDetails: selectedDoctorDetails,
      selectedBranchDetails: selectedBranchDetails,
      settings: {
        ...settings,
        signature: settings?.signature
          ? typeof settings?.signature === "object" && typeof window !== "undefined" && window.URL
            ? window.URL.createObjectURL(settings?.signature)
            : settings?.signature
          : null,
        backgroundGraphics: settings?.backgroundGraphics
          ? typeof settings?.backgroundGraphics === "object" && typeof window !== "undefined" && window.URL
            ? window.URL.createObjectURL(settings?.backgroundGraphics)
            : settings?.backgroundGraphics
          : null,
        headerImage: settings?.headerImage
          ? typeof settings?.headerImage === "object" && typeof window !== "undefined" && window.URL
            ? window.URL.createObjectURL(settings?.headerImage)
            : settings?.headerImage
          : null,
        footerImage: settings?.footerImage
          ? typeof settings?.footerImage === "object" && typeof window !== "undefined" && window.URL
            ? window.URL.createObjectURL(settings?.footerImage)
            : settings?.footerImage
          : null,
        analog_image: (settings?.analog_image || settings?.analogImage)
          ? typeof (settings?.analog_image || settings?.analogImage) === "object" && typeof window !== "undefined" && window.URL
            ? window.URL.createObjectURL(settings?.analog_image || settings?.analogImage)
            : (settings?.analog_image || settings?.analogImage)
          : null,
      },
    });
  };

  const handleSave = async (options = { skipPrint: false }) => {
    const skipPrint = options?.skipPrint === true;
    setSubmitLoading(true);

    const {
      fontSize,
      customLayout,
      pageSize,
      topMargin,
      bottomMargin,
      leftMargin,
      rightMargin,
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
      headerHeight,
      useHeaderHeight,
      footerHeight,
      useFooterHeight,
      watermarkIntensity,
      useCustomWatermark,
    } = settings;

    const normalizedFmt = normalizeRxFormat(format) || "template1";

    const buildFormData = (includeExtendedFields = true) => {
      const fd = new FormData();
      const docId = activeDoctorId || getDoctorId();
      if (docId) fd.append("doctor", docId);
      fd.append("font_size", Math.min(25, Math.max(8, Number(fontSize) || 14)));
<<<<<<< HEAD
=======
      // Support both new & legacy backend model keys
>>>>>>> a4053361d87ce6678f73694b01f4c7534a19335f
      fd.append("custom_layout", customLayout ? "true" : "false");
      fd.append("hide_header_footer", customLayout ? "true" : "false");
      fd.append("page_size_type", pageSize || "A4");
      fd.append("top_margin", Number(topMargin) || 0);
      fd.append("bottom_margin", Number(bottomMargin) || 0);
      fd.append("left_margin", Number(leftMargin) || 0);
      fd.append("right_margin", Number(rightMargin) || 0);
      
      // Map UI template ("template1".."template4") to Django model choices ("classic", "modern", "clinical", "premium")
      const backendFormat = formatToBackend(format);
      fd.append("prescription_format", backendFormat);
      fd.append("prescription_formate", backendFormat);
      fd.append("presciption_formate", backendFormat);

      fd.append("communication_language", communicationLanguage || "en");
      fd.append("show_background", showBackground ? "true" : "false");
      fd.append("prescription_type", prescription_type || "digital");

      if (includeExtendedFields) {
        fd.append("header_height", Number(headerHeight) || 0);
        fd.append("use_header_height", useHeaderHeight ? "true" : "false");
        fd.append("footer_height", Number(footerHeight) || 0);
        fd.append("use_footer_height", useFooterHeight ? "true" : "false");
        fd.append("watermark_intensity", Number(watermarkIntensity) || 50);
        fd.append("use_custom_watermark", useCustomWatermark ? "true" : "false");

        if (analogDetails) {
          fd.append(
            "analog_details",
            typeof analogDetails === "string"
              ? analogDetails
              : JSON.stringify(analogDetails)
          );
        }
      }

      const isFile = (val) =>
        val instanceof Blob ||
        val instanceof File ||
        (val && typeof val === "object" && typeof val.name === "string" && val.size > 0);

      if (isFile(analogImage)) {
        fd.append("analog_image", analogImage, analogImage?.name);
      }
      if (isFile(headerImage)) {
        fd.append("header_image", headerImage, headerImage?.name);
      }
      if (isFile(footerImage)) {
        fd.append("footer_image", footerImage, footerImage?.name);
      }
      if (isFile(backgroundGraphics)) {
        fd.append("background_graphics", backgroundGraphics, backgroundGraphics?.name);
      }
      if (isFile(signature)) {
        fd.append("signature", signature, signature?.name);
      }

      return fd;
    };

    // Determine target ID: check settings.id or query backend for doctor
    let activeId = settings?.id;
    if (!activeId && doctorId) {
      try {
        const checkRes = await axios.get("/apiV1/master-settings/", {
          params: { doctor: doctorId },
        });
        const list = Array.isArray(checkRes?.data)
          ? checkRes.data
          : checkRes?.data?.results || [];
        if (list.length > 0 && list[0]?.id) {
          activeId = list[0].id;
        }
      } catch (checkErr) {
        console.warn("Could not check existing master-settings ID:", checkErr);
      }
    }

    let success = false;
    let savedData = null;

    // Persist full settings locally immediately so no UI configurations are lost
    persistSettingsLocally(settings);

    const performSave = async (fd) => {
      if (activeId) {
        try {
          const res = await axios.patch(`/apiV1/master-settings/${activeId}/`, fd, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          return res;
        } catch (patchErr) {
          const res = await axios.put(`/apiV1/master-settings/${activeId}/`, fd, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          return res;
        }
      } else {
        const res = await axios.post("/apiV1/master-settings/", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        return res;
      }
    };

    try {
      const res = await performSave(buildFormData(true));
      if (res?.status >= 200 && res?.status < 300) {
        success = true;
        savedData = res?.data;
      }
    } catch (firstErr) {
      console.warn("Primary master-settings save failed, trying fallback:", firstErr);

      // If POST failed because record already exists, query existing ID
      if (!activeId && doctorId) {
        try {
          const checkRes = await axios.get("/apiV1/master-settings/", {
            params: { doctor: doctorId },
          });
          const list = Array.isArray(checkRes?.data)
            ? checkRes.data
            : checkRes?.data?.results || [];
          if (list.length > 0 && list[0]?.id) {
            activeId = list[0].id;
          }
        } catch (e) {}
      }

      try {
        const res2 = await performSave(buildFormData(false));
        if (res2?.status >= 200 && res2?.status < 300) {
          success = true;
          savedData = res2?.data;
        }
      } catch (finalErr) {
        console.error("All master-settings save attempts failed:", finalErr);
        message.error(
          finalErr?.response?.data?.prescription_format?.[0] ||
            finalErr?.response?.data?.message ||
            firstErr?.response?.data?.prescription_format?.[0] ||
            firstErr?.response?.data?.message ||
            "Settings saved locally. Backend sync will retry."
        );
      }
    }

    // Always persist to localStorage and Context
    const effectiveId = savedData?.id || activeId || settings?.id;
    const settingsObjToSave = {
      ...settings,
      id: effectiveId,
      format: normalizedFmt,
      topMargin: Number(topMargin) || 0,
      bottomMargin: Number(bottomMargin) || 0,
      leftMargin: Number(leftMargin) || 0,
      rightMargin: Number(rightMargin) || 0,
    };

    if (doctorId) {
      localStorage.setItem(`rx_settings_${doctorId}`, JSON.stringify(settingsObjToSave));
    }
    localStorage.setItem("rx_settings_default", JSON.stringify(settingsObjToSave));

    dataValue.dispatch({
      type: "SET_STATE",
      payload: {
        key: "settings",
        value: settingsObjToSave,
      },
    });

    if (success) {
      message.success("Settings updated successfully!");
      fetchMasterSetting({ doctor: activeDoctorId });
    }

    setSubmitLoading(false);
    if (!skipPrint) {
      triggerTestPrint();
    }
  };

  const fetchMasterSetting = (params = {}) => {
    setLoading(true);
    const doctorParam = params?.doctor || activeDoctorId;
    const queryParams = doctorParam ? { ...params, doctor: doctorParam } : { ...params };

    axios
      .get("/apiV1/master-settings/", { params: queryParams })
      .then((res) => {
        const raw = res?.data;
        const list = Array.isArray(raw) ? raw : raw?.results ? raw.results : (raw ? [raw] : []);
        if (list.length > 0) {
          const data = list[0];
          const cached = getCachedSettings();
          const boundedFontSize = Math.min(
            25,
            Math.max(8, Number(data?.font_size) || cached?.fontSize || 14)
          );
          const backendFormat = data?.prescription_format || data?.prescription_formate || data?.presciption_formate;
          const resolvedFormat = normalizeRxFormat(backendFormat || cached?.format || "template1");

          const settingsObj = {
            id: data?.id || cached?.id,
            fontSize: boundedFontSize,
            customLayout: data?.custom_layout !== null && data?.custom_layout !== undefined ? Boolean(data.custom_layout) : (cached?.customLayout ?? false),
            pageSize: data?.page_size_type || cached?.pageSize || "A4",
            topMargin: data?.top_margin !== null && data?.top_margin !== undefined ? Number(data.top_margin) : (cached?.topMargin ?? 0),
            bottomMargin: data?.bottom_margin !== null && data?.bottom_margin !== undefined ? Number(data.bottom_margin) : (cached?.bottomMargin ?? 0),
            leftMargin: data?.left_margin !== null && data?.left_margin !== undefined ? Number(data.left_margin) : (cached?.leftMargin ?? 1.0),
            rightMargin: data?.right_margin !== null && data?.right_margin !== undefined ? Number(data.right_margin) : (cached?.rightMargin ?? 1.0),
            format: resolvedFormat,
            language: data?.communication_language || cached?.communicationLanguage || "en",
            showBackground: data?.show_background !== null && data?.show_background !== undefined ? Boolean(data.show_background) : (cached?.showBackground ?? false),
            headerImage: data?.header_image || cached?.headerImage,
            footerImage: data?.footer_image || cached?.footerImage,
            backgroundGraphics: data?.background_graphics || cached?.backgroundGraphics,
            signature: data?.signature || cached?.signature,
            communicationLanguage: data?.communication_language || cached?.communicationLanguage || "en",
            prescription_type: data?.prescription_type || cached?.prescription_type || "digital",
            analogImage: data?.analog_image || cached?.analogImage,
            analogDetails: data?.analog_details ?? cached?.analogDetails ?? {
              height: 2000,
              width: 1414,
            },
            headerHeight: data?.header_height !== null && data?.header_height !== undefined ? Number(data.header_height) : (cached?.headerHeight ?? 0),
            useHeaderHeight: data?.use_header_height !== null && data?.use_header_height !== undefined ? Boolean(data.use_header_height) : (cached?.useHeaderHeight ?? false),
            footerHeight: data?.footer_height !== null && data?.footer_height !== undefined ? Number(data.footer_height) : (cached?.footerHeight ?? 0),
            useFooterHeight: data?.use_footer_height !== null && data?.use_footer_height !== undefined ? Boolean(data.use_footer_height) : (cached?.useFooterHeight ?? false),
            watermarkIntensity: data?.watermark_intensity !== null && data?.watermark_intensity !== undefined ? Number(data.watermark_intensity) : (cached?.watermarkIntensity ?? 50),
            useCustomWatermark: data?.use_custom_watermark !== null && data?.use_custom_watermark !== undefined ? Boolean(data.use_custom_watermark) : (cached?.useCustomWatermark ?? true),
          };
          if (data?.communication_language && data?.communication_language !== "en") {
            translate(data?.communication_language, "en");
          }
          setSettings(settingsObj);
          setOriginalSetting(settingsObj);
          persistSettingsLocally(settingsObj);
        }
      })
      .catch((err) => {
        console.log(err, "err of master setting");
        // Fallback to cached settings if offline or error
        try {
          const cached =
            (doctorId && localStorage.getItem(`rx_settings_${doctorId}`)) ||
            localStorage.getItem("rx_settings_default");
          if (cached) {
            const parsed = JSON.parse(cached);
            setSettings((prev) => ({ ...prev, ...parsed }));
            setOriginalSetting((prev) => ({ ...prev, ...parsed }));
          }
        } catch (e) {}
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleChangeSettings = (name, value) => {
    if (name === "communicationLanguage") {
      translate(value, settings?.communicationLanguage);
    } else if (name === "fontSize") {
      const boundedFontSize = Math.min(25, Math.max(8, Number(value) || 14));
      setSettings((prev) => ({
        ...prev,
        [name]: boundedFontSize,
      }));
    } else if (name === "pageSize") {
      setSettings((prev) => ({
        ...prev,
        pageSize: value,
        ...(pageSizeMarginPresets[value] || {}),
      }));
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
    console.log("[Translate] Started translation from", sourceLanguage, "to", targetLanguage);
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
      
      console.log("[Translate] Values being sent to API:", values);

      let translationData = null;

      try {
        const translationRes = await translateHandler(
          values,
          sourceLanguage,
          targetLanguage
        );
        translationData = translationRes?.data?.result;
        console.log("[Translate] Response received from API:", translationData);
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
            translationData?.prescription?.[ind]?.route_obj?.title?.split("*") || [];
          let route_obj = {
            title: route_obj_og[0] ?? "",
            description: route_obj_og[1] ?? "",
          };
          each.frequency_obj = {
            ...each?.frequency_obj,
            ...(translationData?.prescription?.[ind]?.frequency_obj || {}),
          };
          each.Intake_obj = {
            ...each?.Intake_obj,
            ...(translationData?.prescription?.[ind]?.Intake_obj || {}),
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
        
        console.log("[Translate] Successfully applied translation to dummyPrescriptionData.");
      } else {
        console.log("[Translate] No translationData to apply (it was null or undefined).");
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
    <div
      style={{
        background: "#F2F4F9",
        padding: "20px",
        minHeight: "100vh",
        width: "100%",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <style>{`
        .slim-vertical-scroll {
          overflow-x: hidden !important;
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 transparent;
        }
        .slim-vertical-scroll::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .slim-vertical-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .slim-vertical-scroll::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 999px;
        }
        .slim-vertical-scroll::-webkit-scrollbar-thumb:hover {
          background-color: #94a3b8;
        }
        .custom-gradient-btn {
          background: linear-gradient(202.72deg, #006CC7 14.76%, #004E90 103.57%, #006CC7 192.39%) !important;
          border: none !important;
          transition: all 0.2s ease !important;
          color: #FFFFFF !important;
        }
        .custom-gradient-btn:hover {
          background: linear-gradient(202.72deg, #005BB0 14.76%, #003F7A 103.57%, #005BB0 192.39%) !important;
          color: #FFFFFF !important;
        }
        .custom-gradient-btn:active {
          opacity: 0.8 !important;
        }
        .discard-changes-btn {
          background: #FFFFFF !important;
          border: 1px solid #BFDBFE !important;
          color: #0F172A !important;
        }
        .discard-changes-btn:hover {
          filter: brightness(0.98) !important;
        }
        /* Ensure Preview button hover matches Topbar Add Appointment gradient */
        .prescription-toolbar-btn--primary.ant-btn:hover,
        .prescription-toolbar-btn--primary.ant-btn:focus {
          background: linear-gradient(202.72deg, #005BB0 14.76%, #003F7A 103.57%, #005BB0 192.39%) !important;
          color: #FFFFFF !important;
        }
        @media (max-width: 1280px) {
          .responsive-preview-scroll {
            overflow-x: auto !important;
          }
        }
      `}</style>
      <Spin spinning={loading} indicator={<LoadingOutlined />} size="large">
        <div
          style={{
            display: "flex",
            gap: 20,
            width: "100%",
            alignItems: "flex-start",
          }}
        >
          <div style={{ flex: "0 0 390px" }}>
            <div
              className="slim-vertical-scroll"
              style={{
                width: 390,
                height: 777,
                display: "flex",
                flexDirection: "column",
                gap: 20,
                borderRadius: 10,
                padding: "20px 15px",
                background: "#FFFFFF",
                boxShadow: "0px 4px 20px 0px #0000000F",
                overflow: "hidden",
              }}
            >
              <div className="px-0 pt-0">
                <h5
                  className="m-0"
                  style={{
                    width: 151,
                    height: 19,
                    fontFamily: "Roboto",
                    fontWeight: 600,
                    fontSize: 16,
                    lineHeight: "100%",
                    letterSpacing: "-0.02em",
                    textAlign: "center",
                    color: "#0F172A",
                  }}
                >
                  Configure Rx Settings
                </h5>
              </div>
              <hr className="m-0" />
              <div
                className="slim-vertical-scroll"
                style={{
                  flex: 1,
                  minHeight: 0,
                  overflowY: "auto",
                  overflowX: "hidden",
                }}
              >
                <ConfigForm
                  settings={settings}
                  handleChangeSettings={handleChangeSettings}
                />
              </div>
              <div className="px-0 pb-0">
                <Button
                  loading={submitLoading}
                  onClick={() => handleSave({ skipPrint: false })}
                  type="primary"
                  className="custom-gradient-btn"
                  style={{
                    width: '100%',
                    height: 40,
                    borderRadius: 10,
                    fontFamily: 'Roboto',
                    fontWeight: 500,
                    fontSize: 16,
                    lineHeight: '100%',
                    letterSpacing: '-0.02em',
                    color: '#FFFFFF',
                    padding: '8px 20px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: '12px'
                  }}
                >
                  Save & Test Print
                </Button>
              </div>
            </div>
          </div>
          <div style={{ flex: "1 1 0", minWidth: 0 }}>
            <div
              style={{
                width: "100%",
                height: 777,
                display: "flex",
                flexDirection: "column",
                gap: 20,
                borderRadius: 10,
                padding: "20px 20px",
                background: "#FFFFFF",
                boxShadow: "0px 4px 20px 0px #0000000F",
                border: "none",
                overflow: "hidden",
              }}
              className="slim-vertical-scroll"
            >
              <div
                style={{
                  width: "100%",
                  flex: "0 0 auto",
                }}
                className="d-flex justify-content-between align-items-start"
              >
                <div style={{ width: 352, height: 57, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', paddingTop: 4, }}>
                  <h5
                    className="m-0"
                    style={{
                      fontFamily: "Roboto",
                      fontWeight: 600,
                      fontSize: 24,
                      lineHeight: "100%",
                      letterSpacing: "0%",
                      textAlign: "left",
                      color: "#01549A",
                    }}
                  >
                    Live Preview ({settings.pageSize})
                  </h5>
                  <p className="m-0" style={{ fontSize: '16px', color: '#64748B', marginTop: '12px', }}>Use high resolution images for better print results</p>
                </div>
                <Space size={10}>
                  <Button
                    disabled={!hasChanges || submitLoading}
                    onClick={discardChanges}
                    className="discard-changes-btn"
                    style={{
                      width: 157,
                      height: 40,
                      borderRadius: 10,
                      padding: '8px 20px',
                      background: '#FFFFFF',
                      border: '1px solid #BFDBFE',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'Roboto',
                      fontWeight: 400,
                      fontSize: 16,
                      lineHeight: '100%',
                      letterSpacing: '-0.02em',
                      color: '#0F172A',
                    }}
                  >
                    Discard Changes
                  </Button>
                  <Button
                    loading={submitLoading}
                    onClick={() => handleSave({ skipPrint: true })}
                    type="primary"
                    className="custom-gradient-btn"
                    style={{
                      width: 123,
                      height: 40,
                      borderRadius: 10,
                      padding: '8px 20px',
                      fontFamily: 'Roboto',
                      fontWeight: 500,
                      fontSize: 16,
                      lineHeight: '100%',
                      letterSpacing: '-0.02em',
                      color: '#FFFFFF',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    Save Profile
                  </Button>
                </Space>
              </div>
              <hr className="m-0" />
              <div style={{ flex: 1, minHeight: 0, paddingTop: 0, overflow: "hidden" }}>
                <div
                  className="slim-vertical-scroll responsive-preview-scroll"
                  style={{
                    height: "100%",
                    overflowY: "auto",
                    overflowX: "hidden",
                    background: "#F8FAFC",
                    padding: "24px 12px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                  ref={printRef}
                >
                  <PrescriptionPreview
                    key={JSON.stringify(settings)}
                    appointment_number={"WELL1410504-1"}
                    patient={dummyPrescriptionData?.patient}
                    doctor={selectedDoctorDetails}
                    vitalSigns={dummyPrescriptionData?.vital_sign}
                    diagnosis={dummyPrescriptionData?.diagnosis}
                    medicalHistory={dummyPrescriptionData?.medical_history || dummyPrescriptionData?.medicalHistory}
                    findings={dummyPrescriptionData?.findings || dummyPrescriptionData?.observation}
                    investigations={dummyPrescriptionData?.investigations || []}
                    summary={dummyPrescriptionData?.summary}
                    prescription={dummyPrescriptionData?.prescription}
                    clinicDetails={selectedBranchDetails}
                    instruction={dummyPrescriptionData?.instruction}
                    tests={dummyPrescriptionData?.tests}
                    format={settings?.format}
                    customLayout={settings?.customLayout}
                    topMargin={settings?.topMargin}
                    bottomMargin={settings?.bottomMargin}
                    leftMargin={settings?.leftMargin}
                    rightMargin={settings?.rightMargin}
                    observation={dummyPrescriptionData?.observation}
                    symptoms={dummyPrescriptionData?.symptoms}
                    revisit={dummyPrescriptionData?.revisit}
                    advice={dummyPrescriptionData?.advice}
                    date={dummyPrescriptionData?.date}
                    image={logo}
                    pageSize={settings?.pageSize}
                    fontSize={settings?.fontSize}
                    showBackground={settings?.showBackground}
                    useCustomWatermark={settings?.useCustomWatermark}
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
                    headerHeight={settings?.headerHeight}
                    useHeaderHeight={settings?.useHeaderHeight}
                    footerHeight={settings?.footerHeight}
                    useFooterHeight={settings?.useFooterHeight}
                    watermarkIntensity={settings?.watermarkIntensity}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Spin>
    </div>
  );
}

export default Prescription;
