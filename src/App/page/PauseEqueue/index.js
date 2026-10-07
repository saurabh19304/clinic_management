import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  DeleteOutlined,
  EditOutlined,
  UserOutlined,
  UploadOutlined,
  FileOutlined,
  EyeOutlined,
  HeartOutlined,
  FilePdfFilled,
  FilePdfOutlined,
  LeftCircleFilled,
  LeftOutlined,
  QrcodeOutlined,
  RedoOutlined,
  RightCircleFilled,
  RightOutlined,
  MoreOutlined,
  ClockCircleOutlined,
  FilterOutlined,
  MenuOutlined,
  CloseOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  SettingOutlined,
  DownOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Badge,
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  List,
  message,
  Modal,
  Select,
  Space,
  Steps,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Typography,
  Upload,
  notification,
  theme,
  Spin,
  Row,
  Col,
  Card,
  Divider,
  Grid,
  Dropdown,
  Drawer,
  Segmented,
  Collapse,
  Empty,
  FloatButton,
  Checkbox,
} from "antd";
import axios from "axios";
import { useData } from "../../../context/data-context";
import getRandomColor from "../../component/UtilComponents/getRandomColor";
import SuccessImage from "../../assest/images/success.jpg";
import timeProvider, { now, today, subtract, add, format, isSame } from "../../utils/timeProvider";
import dayjs from "dayjs";
import { set, toInteger } from "lodash";
import { useForm } from "antd/es/form/Form";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import MyDesktop from "../../component/UtilComponents/MyDesktop";
import MyMobile from "../../component/UtilComponents/MyMobile";
import VitalModal from "../../component/VitalModal";
import PaymentModal from "../../component/PaymentModal";
import EditPatientModal from "../../component/EditPatientModal";
import EqueueTvModal from "../../component/EqueueTvModal";
import { generateVitalsPdf } from "../../utils/generateVitalsPdf";
import generateQR from "../../utils/generateQr";
import calculateAge from "../../utils/calculateAge";
import { mapPatientPrefix } from "../../utils/constants";
import { generateWritingPadPdf } from "../../utils/generateWritingPadPdf";
import { getBMIClassification, calculateBMI } from "../../utils/calculateBMI";
import { formatUhidForDisplay, fuzzyFilterOption } from "../../utils/stringFunctions";

const { Dragger } = Upload;
const { Text } = Typography;
const { RangePicker } = DatePicker;
const { useBreakpoint } = Grid;
const { Option } = Select;
const { Panel } = Collapse;

function PauseEqueue() {
  const dataValue = useData();
  const [form] = useForm();
  const navigate = useNavigate();
  const storedData = dataValue?.dataState;
  const { selectedBranch, selectedBranchDetails, appointmentCounter } =
    storedData;
  const { token } = theme.useToken();
  const [queue, setQueue] = useState(null);
  const [selectedTab, setSelectedTab] = useState("1");
  const [selectedDate, setSelectedDate] = useState(today());
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState();

  const [patientVitals, setPatientVitals] = useState();
  const [vitalModal, setVitalModal] = useState(false);

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [totalPayment, setTotalPayment] = useState(0);
  const [selectedServices, setSelectedServices] = useState([]);
  const [extraServiceCharge, setExtraServiceCharge] = useState(null);
  const [current, setCurrent] = useState(0);
  const [selectedPaymentOption, setSelectedPaymentOption] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState();
  const [isDoctorFetched, setIsDoctorFetched] = useState(false); // Track if doctors have been fetched

  const [editPatientModal, setEditPatientModal] = useState({
    open: false,
    patient: null,
  });


  const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
  const [medicalHistory, setMedicalHistory] = useState([]);

  const [skipData, setSkipData] = useState({
    skip: false,
    skipFunction: null,
  });

  const [equeueTvModal, setEqueueTvModal] = useState(false);
  

  const [serverTime, setServerTime] = useState(null);
  const [serverTimeFormatted, setServerTimeFormatted] = useState(null);
  

  const [ehrModal, setEhrModal] = useState({
    open: false,
    patient: null,
    patientName: '',
    uploadFileList: [],
    allUploadedFiles: [],
    fileUploadLoading: false,
    filesLoading: false,
    recordId: null, // Add recordId to track the EHR record ID
  });


  const [delayConfirmationModal, setDelayConfirmationModal] = useState({
    open: false,
    patient: null,
  });


  const [actionDrawer, setActionDrawer] = useState({
    open: false,
    patient: null,
  });
  

  const [filterDrawer, setFilterDrawer] = useState(false);


  const [stopwatches, setStopwatches] = useState(() => {
    const key = `stopwatches_${selectedBranch}_${dayjs(selectedDate).format('YYYY-MM-DD')}`;
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        const restored = {};
        Object.keys(parsed).forEach(id => {
          const item = parsed[id];
          if (item.isRunning) {

            const timePassedSinceSave = Date.now() - item.lastSavedTimestamp;
            const newElapsedTime = item.accumulatedTime + timePassedSinceSave;
            
            restored[id] = {
              isRunning: true,
              startTime: Date.now() - newElapsedTime, // Reset anchor to now
              elapsedTime: newElapsedTime
            };
          } else {
            restored[id] = {
              isRunning: false,
              elapsedTime: item.accumulatedTime,
              startTime: null
            };
          }
        });
        return restored;
      }
    } catch (e) {
      console.error("Error loading stopwatch state:", e);
    }
    return {};
  });

  const [stopwatchIntervals, setStopwatchIntervals] = useState({});
  

  const [columnVisibility, setColumnVisibility] = useState({
    appointmentCreatedTime: true,
    stopwatch: true,
    uploadEHR: true,
  });

  // FIX: Track ID of specific settings record for current branch
  const [columnSettingsRecordId, setColumnSettingsRecordId] = useState(null);


  const [loadingColumnSettings, setLoadingColumnSettings] = useState(false);
  const [savingColumnSettings, setSavingColumnSettings] = useState(false);


  const lastFetchedBranchId = useRef(null);


  const screens = useBreakpoint();
  const isMobile = screens.xs;
  const isTablet = screens.sm && !screens.md;

  // FIX: Function to fetch column settings - HANDLES BOTH ARRAY AND OBJECT RESPONSE
  const fetchColumnSettings = useCallback(async (branchId) => {
    if (!branchId) return;
    
    setLoadingColumnSettings(true);
    try {
      const response = await axios.get(`/apiV1/equeue-column-settings/?branch=${branchId}`);
      
      let latestRecord = null;

      // FIX: Check if response is an Array or a single Object

      if (Array.isArray(response.data)) {
        if (response.data.length > 0) {

          const sortedData = response.data.sort((a, b) => b.id - a.id);
          latestRecord = sortedData[0];
        }
      } else if (response.data) {

        latestRecord = response.data;
      }

      if (latestRecord) {

        setColumnSettingsRecordId(latestRecord.id);
        
        const settings = latestRecord.settings_json;
        

        const parsedSettings = typeof settings === 'string' ? JSON.parse(settings) : settings;
        
        const columnVisibilityState = {};
        
        parsedSettings.forEach(setting => {
          columnVisibilityState[setting.column] = setting.show;
        });
        

        setColumnVisibility(prev => ({ ...prev, ...columnVisibilityState }));
      } else {

        setColumnVisibility({
          appointmentCreatedTime: true,
          stopwatch: true,
          uploadEHR: true,
        });
        setColumnSettingsRecordId(null);
      }
    } catch (error) {
      console.error("Error fetching column settings:", error);

      setColumnVisibility({
        appointmentCreatedTime: true,
        stopwatch: true,
        uploadEHR: true,
      });
      setColumnSettingsRecordId(null);
    } finally {
      setLoadingColumnSettings(false);
    }
  }, []);

  // FIX: Function to save column settings - ONLY USES POST AS REQUESTED
  const saveColumnSettings = useCallback(async (branchId, settings) => {
    if (!branchId) return;
    
    setSavingColumnSettings(true);
    try {
      const settingsArray = Object.entries(settings).map(([column, show]) => ({
        column,
        show
      }));
      
      const payload = {
        branch: branchId,
        settings_json: settingsArray,
        is_active: true
      };

      // FIX: Always use POST, do not use PUT.

      const response = await axios.post(`/apiV1/equeue-column-settings/`, payload);
      


      if (response.data && response.data.id) {
        setColumnSettingsRecordId(response.data.id);
      }
      
      message.success("Column settings saved successfully!");
    } catch (error) {
      console.error("Error saving column settings:", error);
      message.error("Failed to save column settings");
    } finally {
      setSavingColumnSettings(false);
    }
  }, [columnSettingsRecordId]);


  const fetchQueue = useCallback((params = {}) => {
    setLoadingQueue(true);
    axios
      .get(`/apiV1/appointment-received/`, { params: { ...params } })
      .then((res) => {
        setQueue(res.data);

        const newStopwatches = {};
        [...(res.data?.delayed || []), ...(res.data?.equeue || []), ...(res.data?.accepted || [])].forEach(patient => {
          if (!stopwatches[patient.id]) {
            newStopwatches[patient.id] = {
              isRunning: false,
              elapsedTime: 0,
              startTime: null,
            };
          }
        });
        if (Object.keys(newStopwatches).length > 0) {
          setStopwatches(prev => ({ ...prev, ...newStopwatches }));
        }
      })
      .catch((error) => console.log(error))
      .finally(() => setLoadingQueue(false));
  }, [stopwatches]);


  const hasFetchedData = useRef(false);


  const serverTimeOffset = useRef(0);
  const clockIntervalRef = useRef(null);

  const fetchServerTime = useCallback(() => {
    if (clockIntervalRef.current) return;

    axios
      .get('/apiV1/current-time/')
      .then((res) => {
        const timeData = res.data;
        const serverMs = dayjs(timeData.dateTime).valueOf();
        serverTimeOffset.current = serverMs - Date.now();
      })
      .catch((error) => {
        console.error("Error fetching server time:", error);
        serverTimeOffset.current = 0;
      })
      .finally(() => {
        clockIntervalRef.current = setInterval(() => {
          const currentTime = dayjs(Date.now() + serverTimeOffset.current);
          const newFormatted = currentTime.format('hh:mm A');
          setServerTimeFormatted(prev => {
            if (prev !== newFormatted) {
              setServerTime(currentTime);
              return newFormatted;
            }
            return prev;
          });
        }, 1000);
      });
  }, []);

  useEffect(() => {
    fetchServerTime();
    return () => {
      if (clockIntervalRef.current) {
        clearInterval(clockIntervalRef.current);
        clockIntervalRef.current = null;
      }
    };
  }, [fetchServerTime]);


  useEffect(() => {
    fetchDoctors({ roles: "4,7" });

    // FIX: Compare string IDs to be safe and handle undefined safely
    const currentBranchId = String(selectedBranch || "");
    const lastBranchId = String(lastFetchedBranchId.current || "");

    if (selectedBranch && currentBranchId !== lastBranchId) {
      fetchColumnSettings(selectedBranch);
      lastFetchedBranchId.current = selectedBranch;
    }
  }, [selectedBranch, fetchColumnSettings]);


  useEffect(() => {

    if (selectedBranch && lastFetchedBranchId.current === selectedBranch && !loadingColumnSettings) {

      const timeoutId = setTimeout(() => {
        saveColumnSettings(selectedBranch, columnVisibility);
      }, 500);
      
      return () => clearTimeout(timeoutId);
    }
  }, [columnVisibility, selectedBranch, loadingColumnSettings, saveColumnSettings]);

  useEffect(() => {

    if (selectedDate && !hasFetchedData.current) {
      hasFetchedData.current = true;
      fetchQueue({
        date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
        date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
        doctor: selectedDoctor,
      });
    }
  }, [selectedDate, selectedDoctor, selectedBranch, appointmentCounter, fetchQueue]);


  useEffect(() => {
    hasFetchedData.current = false;
  }, [selectedDate, selectedDoctor, selectedBranch]);


  useEffect(() => {
    return () => {
      Object.values(stopwatchIntervals).forEach(interval => {
        clearInterval(interval);
      });
    };
  }, [stopwatchIntervals]);






  const startStopwatch = (patientId) => {
    setStopwatches(prev => ({
      ...prev,
      [patientId]: {
        ...prev[patientId],
        isRunning: true,
        startTime: Date.now() - prev[patientId].elapsedTime,
      }
    }));
  };


  const pauseStopwatch = (patientId) => {
    setStopwatches(prev => ({
      ...prev,
      [patientId]: {
        ...prev[patientId],
        isRunning: false,
      }
    }));
  };


  const resetStopwatch = (patientId) => {
    setStopwatches(prev => ({
      ...prev,
      [patientId]: {
        isRunning: false,
        elapsedTime: 0,
        startTime: null,
      }
    }));
  };


  const lastStopwatchSaveRef = useRef(0);

  useEffect(() => {
    Object.entries(stopwatches).forEach(([patientId, timer]) => {
      if (timer.isRunning && !stopwatchIntervals[patientId]) {

        const interval = setInterval(() => {
          setStopwatches(prev => {
            if (!prev[patientId] || !prev[patientId].isRunning) {
              clearInterval(interval);
              return prev;
            }
            return {
              ...prev,
              [patientId]: {
                ...prev[patientId],
                elapsedTime: Date.now() - prev[patientId].startTime,
              }
            };
          });
        }, 1000); // 1000ms aligns with MM:SS display format and cuts re-renders by 90%

        setStopwatchIntervals(prev => ({
          ...prev,
          [patientId]: interval,
        }));
      } else if (!timer.isRunning && stopwatchIntervals[patientId]) {

        clearInterval(stopwatchIntervals[patientId]);
        setStopwatchIntervals(prev => {
          const newIntervals = { ...prev };
          delete newIntervals[patientId];
          return newIntervals;
        });
      }
    });
  }, [stopwatches]); // Only depends on stopwatches state


  useEffect(() => {
    const key = `stopwatches_${selectedBranch}_${dayjs(selectedDate).format('YYYY-MM-DD')}`;
    const now = Date.now();
    const hasRunning = Object.values(stopwatches).some(timer => timer?.isRunning);

    // Save immediately if no timer is running (e.g. paused/reset) or every 5s while running
    if (!hasRunning || now - lastStopwatchSaveRef.current >= 5000) {
      lastStopwatchSaveRef.current = now;
      const dataToSave = {};
      Object.entries(stopwatches).forEach(([id, timer]) => {
        dataToSave[id] = {
          isRunning: timer.isRunning,
          accumulatedTime: timer.elapsedTime,
          lastSavedTimestamp: now
        };
      });
      try {
        localStorage.setItem(key, JSON.stringify(dataToSave));
      } catch (e) {
        console.warn("Failed to persist stopwatches to localStorage", e);
      }
    }
  }, [stopwatches, selectedBranch, selectedDate]);





  const fetchDoctors = (params = {}) => {
    axios
      .get(`apiV1/team/`, { params: { ...params } })
      .then((res) => {
        setDoctors(res?.data);

        if (!selectedDoctor && res?.data?.length > 0 && !isDoctorFetched) {
          setSelectedDoctor(res.data[0]?.registration?.doctor);
          setIsDoctorFetched(true);
        }
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      });
  };


  const markPatientForReview = (apptDataOrId, reason = "Under review") => {
    try {
      const stored = JSON.parse(localStorage.getItem("welldone_review_patient_ids") || "[]");
      const list = new Set(stored.map(String));
      let apptId = null;
      if (typeof apptDataOrId === 'object' && apptDataOrId !== null) {
        const patientId = apptDataOrId?.patient || apptDataOrId?.patient_id || (typeof apptDataOrId?.patient === 'object' ? apptDataOrId?.patient?.id : null);
        apptId = apptDataOrId?.id || apptDataOrId?.appointment_id;
        if (patientId) list.add(String(patientId));
        if (apptId) list.add(String(apptId));
      } else if (apptDataOrId) {
        apptId = apptDataOrId;
        list.add(String(apptDataOrId));
      }
      localStorage.setItem("welldone_review_patient_ids", JSON.stringify(Array.from(list)));
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("review_patients_updated"));
      }

      // Sync with Backend API 5 (§5 PATCH)
      if (apptId) {
        axios
          .patch(`/apiV1/patient-appointments/${apptId}/status/`, {
            is_under_review: true,
            review_reason: reason,
          })
          .catch((patchErr) => {
            console.warn("Could not patch appointment review status to backend:", patchErr?.response?.data || patchErr?.message);
          });
      }
    } catch (_e) {}
  };

  const movePatient = (patient, value) => {
    const targetId = typeof patient === 'object' ? patient?.id : patient;
    if (value?.is_accepted) {
      markPatientForReview(patient, "Completed consultation");
    }

    // Sync status with Backend API 5 (§5 PATCH)
    if (targetId) {
      const patchPayload = {};
      if (value?.is_accepted) patchPayload.status = "completed";
      else if (value?.is_delayed) patchPayload.status = "delayed";
      if (Object.keys(patchPayload).length > 0) {
        axios
          .patch(`/apiV1/patient-appointments/${targetId}/status/`, patchPayload)
          .catch((err) => console.warn("Failed to patch status on appointment:", err));
      }
    }

    const payload = {
      branch: selectedBranch,
      doctor: selectedDoctor,
      id: targetId,
      ...value,
    };
    axios
      .put(`/apiV1/appointment-received/`, payload)
      .then((res) => {
        message.success("E-queue updated successfully!");
        fetchQueue({
          date_gte: timeProvider.dayjs(selectedDate).format("YYYY-MM-DD"),
          date_lte: timeProvider.dayjs(selectedDate).format("YYYY-MM-DD"),
          doctor: selectedDoctor,
        });
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      });
  };


  const parseTimeString = (timeString) => {
    if (!timeString) return null;
    

    try {
      return dayjs(timeString, "hh:mm A");
    } catch (error) {
      console.error("Error parsing time string:", error);
      return null;
    }
  };


  const formatAppointmentCreatedTime = (isoString) => {
    if (!isoString) return 'N/A';
    
    try {


      return dayjs(isoString).format('hh:mm:ss A');
    } catch (error) {
      console.error("Error formatting appointment created time:", error);
      return 'Invalid time';
    }
  };


  const formatTime = (milliseconds) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };


  const calculateTimeDifference = (expectedTimeString) => {
    if (!expectedTimeString || !serverTime) return null;
    
    const expectedTime = parseTimeString(expectedTimeString);
    if (!expectedTime) return null;
    

    const todayExpectedTime = serverTime
      .hour(expectedTime.hour())
      .minute(expectedTime.minute())
      .second(0)
      .millisecond(0);
    

    const diffInMinutes = serverTime.diff(todayExpectedTime, 'minute');
    

    if (diffInMinutes > 0) {
      return diffInMinutes;
    }
    
    return null;
  };


  const hasPatientExceededExpectedTime = (patient) => {
    if (!patient?.doctor_expected_visiting_time || !serverTime) {
      return false; // No expected time set or no server time, consider as not exceeded
    }
    
    const expectedTime = parseTimeString(patient.doctor_expected_visiting_time);
    
    if (!expectedTime) return false;
    

    const todayExpectedTime = serverTime
      .hour(expectedTime.hour())
      .minute(expectedTime.minute())
      .second(0)
      .millisecond(0);
    

    const bufferTime = todayExpectedTime.add(5, 'minute');
    
    return serverTime.isAfter(bufferTime);
  };


  const formatTimeForDisplay = (timeString) => {


    return timeString || 'Not set';
  };


  const handleDelayPatient = (patient) => {
    const hasExceededTime = hasPatientExceededExpectedTime(patient);
    
    if (!hasExceededTime) {

      Modal.error({
        title: 'Action Not Allowed',
        content: (
          <div style={{ textAlign: 'center' }}>
            <p style={{ marginBottom: '16px', fontWeight: 'bold', color: '#ff4d4f' }}>
              Cannot mark as delayed before the expected time ends.
            </p>
            <div style={{ 
              backgroundColor: '#fff2e8', 
              padding: '12px', 
              borderRadius: '6px',
              margin: '12px 0'
            }}>
              <p style={{ margin: '4px 0', fontSize: '14px' }}>
                <strong>Expected Time:</strong> {formatTimeForDisplay(patient.doctor_expected_visiting_time)}
              </p>
              <p style={{ margin: '4px 0', fontSize: '14px' }}>
                <strong>Current Time:</strong> {serverTimeFormatted || 'Loading...'}
              </p>
            </div>
            <p style={{ fontSize: '13px', color: '#666' }}>
              Please wait until the expected time has passed to delay this patient.
            </p>
          </div>
        ),
        okText: 'Understood',
        centered: true,
        width: isMobile ? '90%' : 450,
        okButtonProps: {
          style: { backgroundColor: '#ff4d4f', borderColor: '#ff4d4f' }
        }
      });
      return; // Prevent further execution
    }
    

    setDelayConfirmationModal({
      open: true,
      patient: patient,
    });
  };

  const showpaymentModal = () => {
    setIsPaymentModalOpen(true);
  };

  const handlePayment = (appointmentId, amount) => {
    const formData = new FormData();

    formData.append("patient", selectedPatient?.patient);
    formData.append("doctor", selectedDoctor);
    formData.append("branch", selectedBranch);
    formData.append("amount", toInteger(totalPayment + extraServiceCharge));
    formData.append("contact", selectedPatient?.patient__contact);
    formData.append("appointment", selectedPatient?.id);
    formData.append("url", "https://clinic.welldonehealth.in");
    formData.append("services_opted", JSON.stringify(selectedServices));

    axios
      .post(`apiV1/payment/`, formData)
      .then((res) => {
        if (res?.data?.success == true) {
          window.location.href =
            res?.data?.data?.instrumentResponse?.redirectInfo?.url;
        }
      })
      .catch((err) => {
        console.log("err", err);
      })
      .finally(() => {});
  };

  const handlePaymentCancel = () => {
    setIsPaymentModalOpen(false);
    setTotalPayment(0);
    setSelectedServices([]);
    setExtraServiceCharge(null);
    setSelectedPaymentOption(null);
    setCurrent(0);
  };

  const addHandler = (item) => {
    if (!selectedServices?.map((e) => e?.id)?.includes(item?.id)) {
      setTotalPayment((prev) => prev + item?.charge);
      setSelectedServices([...selectedServices, item]);
    } else {
      setTotalPayment((prev) => prev - item?.charge);
      setSelectedServices([
        ...selectedServices?.filter((e) => e?.id !== item?.id),
      ]);
    }
  };

  const allPatientDetailsAdded = (details) => {
    if (
      (details?.patient__age || details?.patient__dob) &&
      details?.patient__city &&
      details?.patient__gender
    ) {
      return true;
    }
    return false;
  };

  const paymentMode = [
    {
      name: "Scan QR Code",
      id: 1,
      icon: <QrcodeOutlined />,
    },
    {
      name: "Cash Payment",
      id: 2,
      icon: "₹",
    },
  ];

  const steps = [
    {
      title: "Services",
      content: (
        <div
          className="m-1"
          style={{
            lineHeight: 2,
          }}
        >
          {selectedBranchDetails?.service_charges?.map((each) => {
            let selected = selectedServices
              ?.map((e) => e?.id)
              ?.includes(each?.id);
            return (
              <div
                key={each?.id}
                className="d-flex rounded my-1 px-1 w-100 justify-content-between"
                style={{
                  border: selected ? "1px solid green" : "1px solid grey",
                  backgroundColor: selected ? "#DDF2D1" : "",
                }}
                onClick={() => addHandler(each)}
              >
                <p>{each?.service}</p>
                <p>₹ {each?.charge}</p>
              </div>
            );
          })}
          <div className="d-flex rounded my-2 px-1 w-100 justify-content-between">
            <p>Other charges for services</p>
            <p>
              ₹{" "}
              <InputNumber
                className=""
                value={extraServiceCharge}
                onChange={(e) => {
                  setExtraServiceCharge(e);
                }}
              />
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Mode",
      content: (
        <div
          className="m-1"
          style={{
            lineHeight: 2,
          }}
        >
          {paymentMode?.map((each) => (
            <div
              key={each?.id}
              className="d-flex rounded my-1 px-1 w-100 justify-content-between"
              style={{
                border:
                  selectedPaymentOption?.name == each?.name
                    ? "1px solid green"
                    : "1px solid grey",
                backgroundColor:
                  selectedPaymentOption?.name == each?.name ? "#DDF2D1" : "",
              }}
              onClick={() => setSelectedPaymentOption(each)}
            >
              <p>
                {each?.icon} {each?.name}
              </p>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Pay",
      content: (
        <div
          className="m-1"
          style={{
            lineHeight: 2,
          }}
        >
          {
            <>
              <p>
                Collect cash for Payment of
                {totalPayment + extraServiceCharge}
              </p>
              <img src={SuccessImage} alt="qr" width={"50%"} />
            </>
          }
        </div>
      ),
    },
  ];

  const next = () => {
    setCurrent(current + 1);
  };
  const prev = () => {
    setCurrent(current - 1);
  };
  const items = steps.map((item) => ({
    key: item.title,
    title: item.title,
  }));
  const contentStyle = {
    lineHeight: "260px",
    textAlign: "center",
    color: token.colorTextTertiary,
    backgroundColor: token.colorFillAlter,
    borderRadius: token.borderRadiusLG,
    border: `1px dashed ${token.colorBorder}`,
    marginTop: 16,
  };


  const openEHRModal = (patientId, patientName) => {
    setEhrModal({
      open: true,
      patient: patientId,
      patientName: patientName,
      uploadFileList: [],
      allUploadedFiles: [],
      fileUploadLoading: false,
      filesLoading: true,
      recordId: null,
    });
    fetchEHRFiles(patientId);
  };

  const closeEHRModal = () => {
    setEhrModal({
      open: false,
      patient: null,
      patientName: '',
      uploadFileList: [],
      allUploadedFiles: [],
      fileUploadLoading: false,
      filesLoading: false,
      recordId: null,
    });
  };

  const fetchEHRFiles = (patientId) => {
    setEhrModal(prev => ({ ...prev, filesLoading: true }));
    
    axios
      .get(`apiV1/electronics-health-record/?patient=${patientId}`)
      .then((res) => {
        console.log("EHR files response:", res.data);
        

        let files = [];
        let recordId = null;
        
        if (Array.isArray(res.data)) {
          if (res.data.length > 0) {
            recordId = res.data[0].id;
            files = res.data.flatMap(record => record.files || []);
          }
        } else if (res.data.files) {
          recordId = res.data.id;
          files = res.data.files;
        }
        
        console.log("Mapped files:", files);
        setEhrModal(prev => ({
          ...prev,
          allUploadedFiles: files,
          recordId: recordId,
          filesLoading: false,
        }));
      })
      .catch((err) => {
        console.error("Error fetching EHR files:", err);
        message.error("Failed to fetch EHR files");
        setEhrModal(prev => ({ 
          ...prev, 
          allUploadedFiles: [],
          filesLoading: false 
        }));
      });
  };

  const handleDirectFileUpload = async (files) => {
    setEhrModal(prev => ({ ...prev, fileUploadLoading: true }));
    
    try {

      const uploadPromises = files.map((file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "prescription");
        
        return axios.post("apiV1/upload-to-aws/", formData);
      });

      const uploadResponses = await Promise.all(uploadPromises);
      const uploadedFiles = uploadResponses.map((response, index) => ({
        file: response.data,
        file_url: response.data.url || response.data.location,
        file_name: files[index].name,
        date: format("YYYY-MM-DD"),
      }));


      setEhrModal(prev => ({
        ...prev,
        allUploadedFiles: [...uploadedFiles, ...prev.allUploadedFiles]
      }));


      const ehrFormData = { files: [...uploadedFiles, ...ehrModal.allUploadedFiles] };


      if (ehrModal.recordId) {

        await axios.put(`/apiV1/electronics-health-record/${ehrModal.recordId}/`, ehrFormData);
      } else {

        ehrFormData.patient = ehrModal.patient;
        const response = await axios.post(`/apiV1/electronics-health-record/`, ehrFormData);
        setEhrModal(prev => ({ ...prev, recordId: response.data.id }));
      }

      message.success("Files uploaded successfully!");
      setEhrModal(prev => ({
        ...prev,
        uploadFileList: [],
      }));
      

      fetchEHRFiles(ehrModal.patient);
    } catch (err) {
      console.error("Error uploading files:", err);
      message.error(
        err?.response?.data?.patient?.[0] ?? err?.response?.data?.message ?? "Something went wrong!"
      );
    } finally {
      setEhrModal(prev => ({ ...prev, fileUploadLoading: false }));
    }
  };

  const handleUploadFiles = () => {
    if (ehrModal.uploadFileList.length === 0) {
      message.warning("Please select files to upload");
      return;
    }
    handleDirectFileUpload(ehrModal.uploadFileList);
  };


  const getFileIdentifier = (file, index) => {
    if (typeof file?.file === 'string') {
      return `${file.file}_${file.date || index}`;
    } else if (file?.file && typeof file.file === 'object') {
      const url = file.file.url || file.file.src || file.file.path || file.file.href;
      return `${url}_${file.date || index}`;
    }
    return `file_${index}`;
  };


  const markFileAsViewed = (fileIdentifier) => {
    setEhrModal(prev => {
      const newViewedFiles = new Set(prev.viewedFiles || []);
      newViewedFiles.add(fileIdentifier);
      return { ...prev, viewedFiles: newViewedFiles };
    });
  };


  const isFileViewed = (fileIdentifier) => {
    return ehrModal.viewedFiles?.has(fileIdentifier) || false;
  };


  const handleMarkFileAsOpened = async (fileIndex, fileIdentifier) => {
    try {

      const fileToUpdate = ehrModal.allUploadedFiles[fileIndex];
      
      if (!fileToUpdate) return;
      

      const updatedFiles = ehrModal.allUploadedFiles.map((file, index) => {
        if (index === fileIndex) {
          return {
            ...file,
            is_opened: true,
            highlight: true
          };
        }
        return file;
      });
      

      const putData = {
        files: updatedFiles
      };
      

      await axios.put(`/apiV1/electronics-health-record/${ehrModal.recordId}/`, putData);
      

      setEhrModal(prev => ({
        ...prev,
        allUploadedFiles: updatedFiles
      }));
      
      message.success("File status updated successfully!");
      
    } catch (error) {
      console.error('Error marking file as opened:', error);
      message.error('Failed to update file status');
    }
  };


  const getFileUrl = (fileItem) => {

    console.log("getFileUrl called with:", fileItem);
    

    if (fileItem.file_url) return fileItem.file_url;
    if (fileItem.url) return fileItem.url;
    if (fileItem.location) return fileItem.location;
    

    if (fileItem.file) {
      if (typeof fileItem.file === 'string') {

        return fileItem.file;
      }
      if (fileItem.file.url) return fileItem.file.url;
      if (fileItem.file.location) return fileItem.file.location;
      if (fileItem.file.file_url) return fileItem.file.file_url;
    }
    

    if (fileItem.file?.file) {
      if (fileItem.file.file.url) return fileItem.file.file.url;
      if (fileItem.file.file.location) return fileItem.file.file.location;
    }
    

    if (fileItem.file?.response) {
      if (fileItem.file.response.url) return fileItem.file.response.url;
      if (fileItem.file.response.location) return fileItem.file.response.location;
    }
    

    if (fileItem.response) {
      if (fileItem.response.url) return fileItem.response.url;
      if (fileItem.response.location) return fileItem.response.location;
    }
    

    if (fileItem.data) {
      if (fileItem.data.url) return fileItem.data.url;
      if (fileItem.data.location) return fileItem.data.location;
    }
    

    if (fileItem.file_data) {
      if (fileItem.file_data.url) return fileItem.file_data.url;
      if (fileItem.file_data.location) return fileItem.file_data.location;
    }
    

    const urlPattern = /^https?:\/\/.+/;
    for (const key in fileItem) {
      const value = fileItem[key];
      if (typeof value === 'string' && urlPattern.test(value)) {
        return value;
      }
      if (typeof value === 'object' && value !== null) {
        for (const subKey in value) {
          const subValue = value[subKey];
          if (typeof subValue === 'string' && urlPattern.test(subValue)) {
            return subValue;
          }
        }
      }
    }
    
    console.warn("Could not find URL in file item:", fileItem);
    return null;
  };


  const getFileName = (fileItem) => {

    if (fileItem.file_name) return fileItem.file_name;
    if (fileItem.file?.name) return fileItem.file.name;
    if (fileItem.file?.originalName) return fileItem.file.originalName;
    if (fileItem.name) return fileItem.name;
    if (fileItem.originalName) return fileItem.originalName;
    

    if (fileItem.file && typeof fileItem.file === 'object') {
      if (fileItem.file.name) return fileItem.file.name;
      if (fileItem.file.originalName) return fileItem.file.originalName;
    }
    

    const fileUrl = getFileUrl(fileItem);
    if (fileUrl) {
      const urlParts = fileUrl.split('/');
      if (urlParts.length > 0) {
        const fileName = urlParts[urlParts.length - 1];

        const cleanFileName = fileName.split('?')[0];
        if (cleanFileName) return cleanFileName;
      }
    }
    

    return "File";
  };

  const uploadProps = {
    name: 'file',
    multiple: true,
    fileList: ehrModal.uploadFileList,
    beforeUpload: (file) => {
      if (file.size > 2 * 1024 * 1024) {
        message.error("Enter file with size less than 2MB");
        return false;
      }
      
      setEhrModal(prev => ({
        ...prev,
        uploadFileList: [...prev.uploadFileList, file]
      }));
      return false;
    },
    onRemove: (file) => {
      setEhrModal(prev => ({
        ...prev,
        uploadFileList: prev.uploadFileList.filter(item => item.uid !== file.uid)
      }));
    },
    accept: ".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt",
    showUploadList: {
      showPreviewIcon: true,
      showDownloadIcon: false,
      showRemoveIcon: true,
    },
    onPreview: async (file) => {
      if (file.url || file.preview) {
        window.open(file.url || file.preview);
        return;
      }
      
      if (file.originFileObj) {
        try {
          const reader = new FileReader();
          reader.onload = () => {
            const previewUrl = reader.result;
            window.open(previewUrl);
          };
          reader.readAsDataURL(file.originFileObj);
        } catch (error) {
          message.error("Could not preview file");
        }
      }
    }
  };


  const getMobileActionItems = (data, index) => {
    const items = [];
    
    if (data?.is_cancelled) {
      return items;
    }
    
    if (isSame(dayjs(data?.appointment_date), "day")) {

      items.push({
        key: 'vitals',
        label: (
          <span>
            <HeartOutlined /> Vitals
          </span>
        ),
        onClick: () => openVitalModal(data?.patient),
      });
      

      if (columnVisibility.uploadEHR) {
        items.push({
          key: 'ehr',
          label: (
            <span>
              <UploadOutlined /> Upload EHR
            </span>
          ),
          onClick: () => openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`),
        });
      }
      

      if (selectedTab === "0") {
        items.push({
          key: 'moveToQueue',
          label: (
            <span>
              Move to queue <RightCircleFilled />
            </span>
          ),
          onClick: () => movePatient(data?.id, {
            date: data?.appointment_date,
            is_accepted: false,
            is_delayed: false,
          }),
        });
      }
      

      if (selectedTab === "1" && index === 0) {
        items.push({
          key: 'delay',
          label: (
            <span>
              <LeftCircleFilled /> Delay Patient
            </span>
          ),
          onClick: () => handleDelayPatient(data),
        });
      }
      

      items.push({
        key: 'payment',
        label: (
          <span>
            {(data?.is_paid && data?.paid_amount === 0) ? "Free" : (data?.paid_amount ?? 0) > 0 ? `₹${data?.paid_amount} Paid` : "Unpaid"}
          </span>
        ),
        onClick: () => {
          setIsPaymentModalOpen(true);
          setSelectedAppointment(data);
        },
      });
      

      if (selectedTab === "1") {
        items.push({
          key: 'markAsDone',
          label: (
            <span>
              Mark as done <RightCircleFilled />
            </span>
          ),
          onClick: () => {
            if (!data?.is_paid) {
              setIsPaymentModalOpen(true);
              setSelectedAppointment(data);
              setSkipData({
                skip: true,
                skipFunction: () => {
                  markPatientForReview(data);
                  movePatient(data?.id, {
                    date: data?.appointment_date,
                    is_accepted: true,
                    is_delayed: false,
                  });
                },
              });
              return notification.error({
                message: "Please pay to proceed!",
              });
            }
            markPatientForReview(data);
            movePatient(data?.id, {
              date: data?.appointment_date,
              is_accepted: true,
              is_delayed: false,
            });
          },
        });
      }
    }
    
    return items;
  };


  const handleColumnVisibilityChange = (column, isVisible) => {
    setColumnVisibility(prev => ({
      ...prev,
      [column]: isVisible
    }));
  };


  const settingsMenuItems = [
    {
      key: 'appointmentCreatedTime',
      label: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: isMobile ? '160px' : '200px' }}>
          <span style={{ fontSize: isMobile ? '12px' : '14px' }}>Appointment Created Time</span>
          <Checkbox
            checked={columnVisibility.appointmentCreatedTime}
            onChange={(e) => handleColumnVisibilityChange('appointmentCreatedTime', e.target.checked)}
          />
        </div>
      ),
    },
    {
      key: 'stopwatch',
      label: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: isMobile ? '160px' : '200px' }}>
          <span style={{ fontSize: isMobile ? '12px' : '14px' }}>Stopwatch</span>
          <Checkbox
            checked={columnVisibility.stopwatch}
            onChange={(e) => handleColumnVisibilityChange('stopwatch', e.target.checked)}
          />
        </div>
      ),
    },
    {
      key: 'uploadEHR',
      label: (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: isMobile ? '160px' : '200px' }}>
          <span style={{ fontSize: isMobile ? '12px' : '14px' }}>Upload EHR</span>
          <Checkbox
            checked={columnVisibility.uploadEHR}
            onChange={(e) => handleColumnVisibilityChange('uploadEHR', e.target.checked)}
          />
        </div>
      ),
    },
  ];


  const getResponsiveColumns = () => {

    const baseColumns = [
      {
        title: "Patient Name",
        key: "patient__first_name",
        width: isMobile ? 180 : 250,
        render: (data, i, j) => (
          <div className="">
            <Badge
              size="small"
              color={getRandomColor(data?.equeue_no)}
              count={j + 1}
            >
              {data?.patient__avatar ? (
                <Avatar src={data?.patient__avatar} size={isMobile ? "small" : "default"} />
              ) : (
                <Avatar size={isMobile ? "small" : "default"}>
                  {data?.patient__first_name?.substring(0, 1)}
                </Avatar>
              )}
            </Badge>{" "}
            <span className="pl-2" style={{ fontSize: isMobile ? '12px' : '14px' }}>
              {data?.patient__first_name ?? ""} {data?.patient__middle_name ?? ""}{" "}
              {data?.patient__last_name ?? ""}
              {data?.patient__uhid && (
                <span style={{ fontSize: isMobile ? '10px' : '12px', color: '#666', marginLeft: '4px' }}>
                  ({formatUhidForDisplay(data?.patient__uhid)})
                </span>
              )}
              {data?.appointment_type === "SLOT" && (
                <Tag color="blue" style={{ marginLeft: '4px', fontSize: isMobile ? '10px' : '12px' }}>SLOT</Tag>
              )}
            </span>
            <Tooltip
              title={!allPatientDetailsAdded(data) && "Fill Mandatory Details"}
            >
              <Tag
                className={
                  "ml-2 th-pointer " +
                  (allPatientDetailsAdded(data) ? "" : "blinking-border")
                }
                style={{ fontSize: isMobile ? '12px' : '14px' }}
              >
                <EditOutlined
                  className=""
                  onClick={() => {
                    setEditPatientModal({ open: true, patient: data?.patient, isClinicBooking: data?.is_clinic_booking });
                  }}
                />
              </Tag>
            </Tooltip>
          </div>
        ),
      },
      {
        title: "Queue No",
        key: "equeue_no",
        dataIndex: "equeue_no",
        width: isMobile ? 60 : 100,
        render: (text) => <span style={{ fontSize: isMobile ? '12px' : '14px' }}>{text}</span>,
      },
      {
        title: "Expected Time",
        key: "doctor_expected_visiting_time",
        width: isMobile ? 100 : 120,
        render: (data) => {
          const timeDifference = calculateTimeDifference(data?.doctor_expected_visiting_time);
          return (
            <div>
              <span style={{ fontSize: isMobile ? '12px' : '14px' }}>
                {formatTimeForDisplay(data?.doctor_expected_visiting_time)}
              </span>
              {timeDifference && (
                <div style={{ 
                  color: '#ff4d4f', 
                  fontSize: isMobile ? '10px' : '12px', 
                  fontWeight: 'bold',
                  marginTop: '4px'
                }}>
                  <ClockCircleOutlined /> +{timeDifference} min
                </div>
              )}
            </div>
          );
        },
      },
    ];


    const conditionalColumns = [];
    

    if (columnVisibility.appointmentCreatedTime) {
      conditionalColumns.push({
        title: "Appointment Created Time",
        key: "queue_inserted_at",
        width: isMobile ? 120 : 150,
        render: (data) => (
          <span style={{ fontSize: isMobile ? '12px' : '14px' }}>
            {formatAppointmentCreatedTime(data?.queue_inserted_at)}
          </span>
        ),
      });
    }
    

    if (columnVisibility.stopwatch) {
      conditionalColumns.push({
        title: "Stopwatch",
        key: "stopwatch",
        width: isMobile ? 120 : 150,
        render: (data) => {
          const patientId = data.id;
          const stopwatch = stopwatches[patientId] || { isRunning: false, elapsedTime: 0 };
          
          return (
            <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '4px' : '8px' }}>
              <span style={{ 
                fontFamily: 'monospace', 
                fontSize: isMobile ? '14px' : '16px', 
                fontWeight: 'bold',
                minWidth: isMobile ? '50px' : '60px',
                textAlign: 'center'
              }}>
                {formatTime(stopwatch.elapsedTime)}
              </span>
              <div style={{ display: 'flex', gap: isMobile ? '2px' : '4px' }}>
                {stopwatch.isRunning ? (
                  <Button
                    type="primary"
                    shape="circle"
                    size={isMobile ? "small" : "small"}
                    icon={<PauseCircleOutlined />}
                    onClick={() => pauseStopwatch(patientId)}
                    title="Pause"
                  />
                ) : (
                  <Button
                    type="primary"
                    shape="circle"
                    size={isMobile ? "small" : "small"}
                    icon={<PlayCircleOutlined />}
                    onClick={() => startStopwatch(patientId)}
                    title="Start"
                  />
                )}
                <Button
                  type="default"
                  shape="circle"
                  size={isMobile ? "small" : "small"}
                  icon={<RedoOutlined />}
                  onClick={() => resetStopwatch(patientId)}
                  title="Reset"
                />
              </div>
            </div>
          );
        },
      });
    }
    

    conditionalColumns.push({
      title: "Action",
      key: "action",
      width: isMobile ? 200 : 400,
      render: (data, record, index) =>
        data?.is_cancelled ? (
          <Tag color="red-inverse" style={{ fontSize: isMobile ? '12px' : '14px' }}>
            Cancelled {data?.cancellation_reason?.split("_")?.join(" ")}
          </Tag>
        ) : (
          isSame(dayjs(data?.appointment_date), "day") && (
            <Space direction={isMobile ? "vertical" : "horizontal"} size={isMobile ? 2 : 4} wrap={true}>
              <Tag
                role="button"
                className="th-pointer"
                type="primary"
                color={
                  data?.patient__vital_updated_date &&
                  isSame(dayjs(data?.patient__vital_updated_date), "day")
                    ? "green"
                    : "purple"
                }
                onClick={() => {
                  openVitalModal(data?.patient);
                }}
                icon={<HeartOutlined />}
                style={{ fontSize: isMobile ? '12px' : '14px' }}
              >
                Vitals
              </Tag>
              
              {}
              {columnVisibility.uploadEHR && (
                <Tag
                  role="button"
                  className="th-pointer"
                  type="primary"
                  onClick={() => {
                    openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`);
                  }}
                  icon={<UploadOutlined />}
                  style={{ fontSize: isMobile ? '12px' : '14px' }}
                >
                  Upload EHR
                </Tag>
              )}
              
              {selectedTab === "0" && (
                <Tag
                  role="button"
                  className="th-pointer"
                  type="primary"
                  onClick={() => {
                    movePatient(data?.id, {
                      date: data?.appointment_date,
                      is_accepted: false,
                      is_delayed: false,
                    });
                  }}
                  style={{ fontSize: isMobile ? '12px' : '14px' }}
                >
                  Move to queue <RightCircleFilled />
                </Tag>
              )}
              {selectedTab === "1" && index === 0 && (
                <Tag
                  role="button"
                  className="th-pointer"
                  type="primary"
                  onClick={() => {
                    handleDelayPatient(data);
                  }}
                  icon={<LeftCircleFilled />}
                  style={{ fontSize: isMobile ? '12px' : '14px' }}
                >
                  Delay Patient
                </Tag>
              )}
              <Tag
                role="button"
                className="th-pointer"
                type="primary"
                color={`${(data?.is_paid && data?.paid_amount === 0) ? "orange" : (data?.paid_amount ?? 0) > 0 ? "green" : "red"}`}
                style={{ fontSize: isMobile ? '12px' : '14px' }}
              >
                <span
                  onClick={() => {
                    setIsPaymentModalOpen(true);
                    setSelectedAppointment(data);
                  }}
                >
                  {(data?.is_paid && data?.paid_amount === 0) ? "Free" : (data?.paid_amount ?? 0) > 0 ? `₹${data?.paid_amount} Paid` : "Unpaid"} | View Details
                
                </span>
              </Tag>
              {selectedTab === "1" && (
                <Tag
                  role="button"
                  className="th-pointer"
                  type="primary"
                  onClick={() => {
                    if (!data?.is_paid) {
                      setIsPaymentModalOpen(true);
                      setSelectedAppointment(data);
                      setSkipData({
                        skip: true,
                        skipFunction: () => {
                          markPatientForReview(data);
                          movePatient(data?.id, {
                            date: data?.appointment_date,
                            is_accepted: true,
                            is_delayed: false,
                          });
                        },
                      });
                      return notification.error({
                        message: "Please pay to proceed!",
                      });
                    }
                    markPatientForReview(data);
                    movePatient(data?.id, {
                      date: data?.appointment_date,
                      is_accepted: true,
                      is_delayed: false,
                    });
                  }}
                  style={{ fontSize: isMobile ? '12px' : '14px' }}
                >
                  Mark as done <RightCircleFilled />
                </Tag>
              )}
            </Space>
          )
        ),
    });

    return [...baseColumns, ...conditionalColumns];
  };

  const openVitalModal = (id) => {
    setVitalModal(true);
    setPatientVitals(id);
  };
  const closeVitalModal = () => {
    setVitalModal(false);
    setPatientVitals(null);
  };


  const handleConfirmDelay = () => {
    if (delayConfirmationModal.patient) {
      movePatient(delayConfirmationModal.patient.id, {
        date: delayConfirmationModal.patient.appointment_date,
        is_accepted: false,
        is_delayed: true,
      });
      setDelayConfirmationModal({ open: false, patient: null });
      message.success('Patient moved to delay queue successfully');
    }
  };

  const handleCancelDelay = () => {
    setDelayConfirmationModal({ open: false, patient: null });
  };
  

  const renderMobilePatientCard = (data, index) => {

    const isPaid = data?.is_paid;
    const paidAmount = data?.paid_amount ?? 0;
    const isFree = isPaid && paidAmount === 0;
    

    let paymentBadgeColor = '#ff4d4f'; // Red for unpaid
    let paymentText = 'Unpaid';
    
    if (isFree) {
      paymentBadgeColor = '#fa8c16'; // Orange for free
      paymentText = 'Free';
    } else if (isPaid && paidAmount > 0) {
      paymentBadgeColor = '#52c41a'; // Green for paid
      paymentText = `₹${paidAmount} Paid`;
    }
    

    const vitalsUpdatedToday = data?.patient__vital_updated_date && 
                              isSame(dayjs(data?.patient__vital_updated_date), "day");
    

    const isFirstPatientInQueue = selectedTab === "1" && index === 0;
    

    const isSlotAppointment = data?.appointment_type === "SLOT";
    

    const isClinicBooking = data?.is_clinic_booking;
    

    const timeDifference = calculateTimeDifference(data?.doctor_expected_visiting_time);
    

    const patientId = data.id;
    const stopwatch = stopwatches[patientId] || { isRunning: false, elapsedTime: 0 };
    
    return (
      <div 
        key={data.id} 
        className="patient-queue-card mb-3"
        style={{

          backgroundColor: (isSlotAppointment && !isClinicBooking) ? '#e6f7ff' : '#f0e6ff', // Light blue for non-clinic SLOT, light purple for others
          borderRadius: isMobile ? '8px' : '12px',
          padding: isMobile ? '12px' : '16px',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',

          border: (isSlotAppointment && !isClinicBooking) ? '1px solid #91d5ff' : '1px solid #e0d0ff', // Matching border colors
          margin: isMobile ? '0 4px 8px 4px' : '0 0 12px 0'
        }}
      >
        {}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          marginBottom: isMobile ? '8px' : '12px' 
        }}>
          {}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Badge
              size={isMobile ? "small" : "default"}
              color={getRandomColor(data?.equeue_no)}
              count={index + 1}
              style={{ marginRight: isMobile ? '8px' : '12px' }}
            >
              {data?.patient__avatar ? (
                <Avatar src={data?.patient__avatar} size={isMobile ? 32 : 40} />
              ) : (
                <Avatar size={isMobile ? 32 : 40}>
                  {data?.patient__first_name?.substring(0, 1)}
                </Avatar>
              )}
            </Badge>
            
            {}
            <div>
              <div style={{ 
                fontWeight: 'bold', 
                fontSize: isMobile ? '14px' : '16px',
                marginBottom: '2px',
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap'
              }}>
                {data?.patient__first_name} {data?.patient__last_name}
                {data?.patient__uhid && (
                  <span style={{ fontSize: isMobile ? '10px' : '12px', color: '#666', marginLeft: '4px' }}>
                    ({formatUhidForDisplay(data?.patient__uhid)})
                  </span>
                )}
                {isSlotAppointment && (
                  <Tag color="blue" size={isMobile ? "small" : "default"} style={{ marginLeft: '4px' }}>SLOT</Tag>
                )}
              </div>
              
              {}
              <div style={{ fontSize: isMobile ? '11px' : '12px', color: '#666' }}>
                #{data?.equeue_no} • Expected: {formatTimeForDisplay(data?.doctor_expected_visiting_time)}
                {timeDifference && (
                  <span style={{ color: '#ff4d4f', marginLeft: '4px', fontWeight: 'bold' }}>
                    (+{timeDifference} min)
                  </span>
                )}
              </div>
            </div>
          </div>
          
          {}
          <Tooltip
            title={!allPatientDetailsAdded(data) && "Fill Mandatory Details"}
          >
            <Tag
              className={
                "th-pointer " +
                (allPatientDetailsAdded(data) ? "" : "blinking-border")
              }
              style={{ fontSize: isMobile ? '12px' : '14px' }}
            >
              <EditOutlined
                onClick={() => {
                  setEditPatientModal({ open: true, patient: data?.patient, isClinicBooking: data?.is_clinic_booking });
                }}
              />
            </Tag>
          </Tooltip>
        </div>
        
        {}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          marginBottom: isMobile ? '8px' : '12px',
          padding: isMobile ? '8px 0' : '12px 0',
          borderTop: '1px solid #f0f0f0',
          borderBottom: '1px solid #f0f0f0'
        }}>
          {}
          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '8px' : '12px' }}>
            {}
            <Button
              type="text"
              icon={<HeartOutlined />}
              style={{
                padding: '0',
                color: vitalsUpdatedToday ? '#52c41a' : '#ff4d4f',
                fontSize: isMobile ? '16px' : '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onClick={() => openVitalModal(data?.patient)}
            />
            
            {}
            {columnVisibility.uploadEHR && (
              <Button
                type="text"
                icon={<UploadOutlined />}
                style={{
                  padding: '0',
                  color: '#1890ff',
                  fontSize: isMobile ? '16px' : '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onClick={() => openEHRModal(data.patient, `${data.patient__first_name} ${data.patient__last_name}`)}
              />
            )}
          </div>
          
          {}
          <div 
            style={{
              backgroundColor: paymentBadgeColor,
              color: 'white',
              borderRadius: isMobile ? '12px' : '16px',
              padding: isMobile ? '4px 8px' : '4px 12px',
              fontSize: isMobile ? '12px' : '14px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
            onClick={() => {
              setIsPaymentModalOpen(true);
              setSelectedAppointment(data);
            }}
          >
            {paymentText}
          </div>
        </div>
        
        {}
        {columnVisibility.appointmentCreatedTime && (
          <div style={{ 
            fontSize: isMobile ? '11px' : '12px', 
            color: '#666',
            textAlign: 'center',
            marginBottom: isMobile ? '8px' : '12px'
          }}>
            Created: {formatAppointmentCreatedTime(data?.queue_inserted_at)}
          </div>
        )}
        
        {}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          gap: isMobile ? '8px' : '12px'
        }}>
          {}
          {selectedTab === "1" && isFirstPatientInQueue ? (
            <Button
              type="primary"
              shape="circle"
              icon={<LeftOutlined />}
              style={{
                backgroundColor: '#1890ff',
                borderColor: '#1890ff',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: isMobile ? '36px' : '48px',
                height: isMobile ? '36px' : '48px',
                flexShrink: 0
              }}
              onClick={() => handleDelayPatient(data)}
            />
          ) : selectedTab === "0" ? (
            <div style={{ width: isMobile ? '36px' : '48px', height: isMobile ? '36px' : '48px' }} /> // Empty space for alignment
          ) : (
            <div style={{ width: isMobile ? '36px' : '48px', height: isMobile ? '36px' : '48px' }} /> // Empty space for alignment
          )}
          
          {}
          {columnVisibility.stopwatch && (
            <div style={{
              backgroundColor: '#f5f5f5',
              borderRadius: isMobile ? '6px' : '8px',
              padding: isMobile ? '6px 12px' : '8px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: isMobile ? '6px' : '8px',
              flex: 1
            }}>
              <span style={{ 
                fontFamily: 'monospace', 
                fontSize: isMobile ? '16px' : '20px', 
                fontWeight: 'bold'
              }}>
                {formatTime(stopwatch.elapsedTime)}
              </span>
              <div style={{ display: 'flex', gap: isMobile ? '4px' : '6px' }}>
                {stopwatch.isRunning ? (
                  <Button
                    type="primary"
                    shape="circle"
                    size={isMobile ? "small" : "small"}
                    icon={<PauseCircleOutlined />}
                    onClick={() => pauseStopwatch(patientId)}
                    title="Pause"
                  />
                ) : (
                  <Button
                    type="primary"
                    shape="circle"
                    size={isMobile ? "small" : "small"}
                    icon={<PlayCircleOutlined />}
                    onClick={() => startStopwatch(patientId)}
                    title="Start"
                  />
                )}
                <Button
                  type="default"
                  shape="circle"
                  size={isMobile ? "small" : "small"}
                  icon={<RedoOutlined />}
                  onClick={() => resetStopwatch(patientId)}
                  title="Reset"
                />
              </div>
            </div>
          )}
          
          {}
          {selectedTab === "0" ? (
            <Button
              type="primary"
              shape="circle"
              icon={<RightOutlined />}
              style={{
                backgroundColor: '#1890ff',
                borderColor: '#1890ff',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: isMobile ? '36px' : '48px',
                height: isMobile ? '36px' : '48px',
                flexShrink: 0
              }}
              onClick={() => {
                movePatient(data?.id, {
                  date: data?.appointment_date,
                  is_accepted: false,
                  is_delayed: false,
                });
              }}
            />
          ) : selectedTab === "1" ? (
            <Button
              type="primary"
              shape="circle"
              icon={<RightOutlined />}
              style={{
                backgroundColor: '#1890ff',
                borderColor: '#1890ff',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: isMobile ? '36px' : '48px',
                height: isMobile ? '36px' : '48px',
                flexShrink: 0
              }}
              onClick={() => {
                if (!data?.is_paid) {
                  setIsPaymentModalOpen(true);
                  setSelectedAppointment(data);
                  setSkipData({
                    skip: true,
                    skipFunction: () => {
                      movePatient(data?.id, {
                        date: data?.appointment_date,
                        is_accepted: true,
                        is_delayed: false,
                      });
                    },
                  });
                  return notification.error({
                    message: "Please pay to proceed!",
                  });
                }
                movePatient(data?.id, {
                  date: data?.appointment_date,
                  is_accepted: true,
                  is_delayed: false,
                });
              }}
            />
          ) : (
            <div style={{ width: isMobile ? '36px' : '48px', height: isMobile ? '36px' : '48px' }} /> // Empty space for alignment in Done tab
          )}
        </div>
      </div>
    );
  };
  
  return (
    <div style={{ 
      padding: isMobile ? '4px' : '0',
      maxWidth: '100%',
      overflow: 'hidden'
    }}>
      {}
      <div className={`d-flex justify-content-between align-items-center ${isMobile ? 'my-2' : 'my-3'}`}>
        <h5 style={{ 
          fontSize: isMobile ? '16px' : '20px', 
          fontWeight: 'bold',
          margin: 0
        }}>E-Queue</h5>
        <div className={`d-flex align-items-center ${isMobile ? '' : ''}`}>
          {}
          {isMobile && (
            <Button
              type="default"
              onClick={() => setFilterDrawer(true)}
              icon={<FilterOutlined />}
              size="small"
              className="mr-2"
            >
              Filter
            </Button>
          )}
          
          {}
          <Dropdown
            menu={{ items: settingsMenuItems }}
            trigger={['click']}
            placement="bottomRight"
          >
            <Button
              type="default"
              icon={<SettingOutlined />}
              size={isMobile ? "small" : "middle"}
              className={isMobile ? "mr-1" : "mr-2"}
              title="Column Settings"
              loading={savingColumnSettings}
            >
              {!isTablet && !isMobile && <span>Columns</span>}
            </Button>
          </Dropdown>
          
          {}
          <Button
            type="primary"
            onClick={() => {
              navigate("/equeue");
            }}
            icon={<i className={`fas fa-cog ${isMobile ? '' : 'mr-2'}`}></i>}
            size={isMobile ? "small" : "middle"}
          >
            {!isMobile && "Manage Equeue"}
          </Button>
        </div>
      </div>
      
      {}
      {!isMobile && (
        <Card className="mb-3" size="small">
          <Row gutter={[16, 8]} align="middle">
            <Col xs={24} sm={12} md={8}>
              <Select
                placeholder="Select Doctor"
                style={{ width: "100%" }}
                allowClear
                onClear={() => {
                  setSelectedDoctor();
                }}
                onChange={(e) => setSelectedDoctor(e)}
                showSearch
                filterOption={fuzzyFilterOption}
                size="middle"
                value={selectedDoctor}
              >
                {doctors?.map((doctor) => (
                  <Option key={doctor?.registration?.doctor} value={doctor?.registration?.doctor}>
                    <div className="d-flex align-items-center">
                      {doctor?.registration?.profile_picture ? (
                        <Avatar src={doctor?.registration?.profile_picture} size="small" className="mr-2" />
                      ) : (
                        <Avatar size="small" className="mr-2">
                          {doctor?.registration?.name?.substring(0, 1)}
                        </Avatar>
                      )}
                      <span>{doctor?.registration?.name}</span>
                    </div>
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <DatePicker
                onChange={(e) => {
                  setSelectedDate(e);
                }}
                defaultValue={today()}
                style={{ width: "100%" }}
                size="middle"
              />
            </Col>
            <Col xs={24} sm={24} md={8}>
              <Button
                type="primary"
                onClick={() => {
                  fetchQueue({
                    date_gte: format("YYYY-MM-DD"),
                    date_lte: format("YYYY-MM-DD"),
                    doctor: selectedDoctor,
                  });
                }}
                size="middle"
                style={{ width: "100%" }}
              >
                Today <i className="mx-1 fas fa-calendar"></i>
              </Button>
            </Col>
          </Row>
        </Card>
      )}

      {}
      <Drawer
        title="Filter Queue"
        placement="bottom"
        onClose={() => setFilterDrawer(false)}
        open={filterDrawer}
        height={isMobile ? "70%" : "60%"}
        style={{ borderRadius: '10px 10px 0 0' }}
      >
        <div className="mb-3">
          <label className="mb-2 d-block" style={{ fontSize: isMobile ? '14px' : '16px' }}>Select Doctor</label>
          <Select
            placeholder="Select Doctor"
            style={{ width: "100%" }}
            allowClear
            onClear={() => {
              setSelectedDoctor();
            }}
            onChange={(e) => setSelectedDoctor(e)}
            showSearch
            filterOption={fuzzyFilterOption}
            size="middle"
            value={selectedDoctor}
          >
            {doctors?.map((doctor) => (
              <Option key={doctor?.registration?.doctor} value={doctor?.registration?.doctor}>
                <div className="d-flex align-items-center">
                  {doctor?.registration?.profile_picture ? (
                    <Avatar src={doctor?.registration?.profile_picture} size="small" className="mr-2" />
                  ) : (
                    <Avatar size="small" className="mr-2">
                      {doctor?.registration?.name?.substring(0, 1)}
                    </Avatar>
                  )}
                  <span>{doctor?.registration?.name}</span>
                </div>
              </Option>
            ))}
          </Select>
        </div>
        
        <div className="mb-3">
          <label className="mb-2 d-block" style={{ fontSize: isMobile ? '14px' : '16px' }}>Select Date</label>
          <DatePicker
            onChange={(e) => {
              setSelectedDate(e);
            }}
            defaultValue={today()}
            style={{ width: "100%" }}
            size="middle"
          />
        </div>
        
        <div className="mb-3">
          <label className="mb-2 d-block" style={{ fontSize: isMobile ? '14px' : '16px' }}>Quick Filters</label>
          <Button
            type="primary"
            onClick={() => {
              fetchQueue({
                date_gte: format("YYYY-MM-DD"),
                date_lte: format("YYYY-MM-DD"),
                doctor: selectedDoctor,
              });
              setFilterDrawer(false);
            }}
            size="middle"
            style={{ width: "100%" }}
          >
            Today <i className="mx-1 fas fa-calendar"></i>
          </Button>
        </div>
      </Drawer>

      {}
      <div className="my-3">
        {isMobile ? (
          <Segmented
            options={[
              { label: 'Delay', value: '0' },
              { label: 'Queue', value: '1' },
              { label: 'Done', value: '2' },
            ]}
            value={selectedTab}
            onChange={setSelectedTab}
            size="large"
            block
            className="mb-3"
          />
        ) : (
          <Tabs
            onChange={(key) => {
              setSelectedTab(key);
            }}
            defaultActiveKey="1"
            activeKey={selectedTab}
            style={{ marginBottom: 16 }}
            type="card"
            className="mb-3"
            tabBarExtraContent={
              <Tooltip title="Reload Screen">
                <Button
                  shape="circle"
                  type="primary"
                  icon={<RedoOutlined />}
                  loading={loadingQueue}
                  onClick={() => {
                    fetchQueue({
                      date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
                      date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
                      doctor: selectedDoctor,
                    });
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                />
              </Tooltip>
            }
            items={[
              { label: "Delay", key: "0" },
              { label: "Queue", key: "1" },
              { label: "Done", key: "2" },
            ]}
          />
        )}
        
        {}
        {isMobile && (
          <div className="d-flex justify-content-end mb-3">
            <Button
              onClick={() =>
                fetchQueue({
                  date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
                  date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
                  doctor: selectedDoctor,
                })
              }
              loading={loadingQueue}
              shape="circle"
              type="primary"
              icon={<RedoOutlined />}
            />
          </div>
        )}
        
        {}
        {loadingQueue ? (
          <div style={{ textAlign: 'center', padding: isMobile ? '30px 0' : '50px 0' }}>
            <Spin size="large"><span style={{ marginTop: 8, display: 'block' }}>Loading queue data...</span></Spin>
          </div>
        ) : (
          <>
            {}
            {isMobile ? (
              <div style={{ padding: '0 4px' }}>
                {selectedTab === "0" && (
                  queue?.delayed?.length > 0 ? (
                    queue.delayed.map((data, index) => renderMobilePatientCard(data, index))
                  ) : (
                    <Empty
                      description="No patients in delay queue"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      style={{ margin: isMobile ? '20px 0' : '40px 0' }}
                    />
                  )
                )}
                {selectedTab === "1" && (
                  queue?.equeue?.length > 0 ? (
                    queue.equeue.map((data, index) => renderMobilePatientCard(data, index))
                  ) : (
                    <Empty
                      description="No patients in queue"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      style={{ margin: isMobile ? '20px 0' : '40px 0' }}
                    />
                  )
                )}
                {selectedTab === "2" && (
                  queue?.accepted?.length > 0 ? (
                    queue.accepted.map((data, index) => renderMobilePatientCard(data, index))
                  ) : (
                    <Empty
                      description="No completed appointments"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      style={{ margin: isMobile ? '20px 0' : '40px 0' }}
                    />
                  )
                )}
              </div>
            ) : (
              
              <div className="table-responsive">
                <Table
                  scroll={{ x: "max-content" }}
                  columns={getResponsiveColumns()}
                  loading={loadingQueue}
                  dataSource={
                    selectedTab === "0"
                      ? queue?.delayed
                      : selectedTab === "1"
                        ? queue?.equeue
                        : queue?.accepted
                  }
                  rowKey="id"
                  pagination={false}
                  rowClassName={(record, index) => {


                    if (record?.appointment_type === "SLOT" && !record?.is_clinic_booking) {
                      return "th-bg-slot";
                    }
                    return record?.is_clinic_booking ? "th-bg-clinic" : "th-bg-equeue";
                  }}
                  size="middle"
                  bordered
                />
              </div>
            )}
          </>
        )}
      </div>

      {}
      <VitalModal
        open={vitalModal}
        onClose={closeVitalModal}
        patient={patientVitals}
        afterSubmitCallback={() => {
          if (selectedDate) {
            fetchQueue({
              date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
              date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
              doctor: selectedDoctor,
            });
          }
        }}
      />
      
      {}
      <Modal
        open={ehrModal.open}
        title={`Upload EHR for ${ehrModal.patientName}`}
        onCancel={closeEHRModal}
        width={isMobile ? "95%" : 800}
        footer={[
          <Button
            danger
            onClick={() => {

              setEhrModal(prev => ({ 
                ...prev, 
                uploadFileList: [],
                allUploadedFiles: [] 
              }));
              message.info('All files cleared');
            }}
            icon={<DeleteOutlined />}
            key="clear"
            size={isMobile ? "small" : "middle"}
          >
            Clear All
          </Button>,
          <Button
            type="primary"
            loading={ehrModal.fileUploadLoading}
            disabled={ehrModal.uploadFileList.length === 0}
            onClick={handleUploadFiles}
            icon={<UploadOutlined />}
            key="upload"
            size={isMobile ? "small" : "middle"}
          >
            Upload Files ({ehrModal.uploadFileList.length})
          </Button>,
        ]}
      >
        <div
          style={{
            maxHeight: isMobile ? "60vh" : "400px",
            overflowY: "auto",
          }}
          className="p-3"
        >
          <div className="mb-3">
            <h6 style={{ fontSize: isMobile ? '14px' : '16px' }}>Upload Electronic Health Records</h6>
            <Text type="secondary" style={{ fontSize: isMobile ? '12px' : '14px' }}>
              Upload patient's medical documents, reports, prescriptions, etc.
              Supported formats: PDF, JPG, PNG, DOC, DOCX, TXT
            </Text>
          </div>
          
          <Dragger {...uploadProps} className="mb-3">
            <p className="ant-upload-drag-icon">
              <UploadOutlined style={{ fontSize: isMobile ? '36px' : '48px', color: '#1890ff' }} />
            </p>
            <p className="ant-upload-text" style={{ fontSize: isMobile ? '14px' : '16px' }}>
              Click or drag files to this area to upload
            </p>
            <p className="ant-upload-hint" style={{ fontSize: isMobile ? '12px' : '14px' }}>
              Support for single or bulk upload. You can select multiple files at once.
            </p>
          </Dragger>

          {ehrModal.uploadFileList.length > 0 && (
            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Text strong style={{ fontSize: isMobile ? '12px' : '14px' }}>
                  Selected Files ({ehrModal.uploadFileList.length})
                </Text>
                <Space>
                  <Button 
                    size="small"
                    onClick={() => setEhrModal(prev => ({ ...prev, uploadFileList: [] }))}
                  >
                    Clear Selected
                  </Button>
                </Space>
              </div>
              <div className="selected-files-list">
                {ehrModal.uploadFileList.map((file, index) => (
                  <div key={file.uid} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '4px 0',
                    fontSize: '12px'
                  }}>
                    <span>{file.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {}
          <div className="mt-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 style={{ fontSize: isMobile ? '14px' : '16px' }}>Uploaded Files:</h6>
              <Space>
                <Button 
                  size="small" 
                  icon={<RedoOutlined />} 
                  loading={ehrModal.filesLoading}
                  onClick={() => {
                    if (ehrModal.patient) {
                      fetchEHRFiles(ehrModal.patient);
                      message.info('Refreshing files...');
                    }
                  }}
                >
                  Refresh
                </Button>
              </Space>
            </div>
            
            {ehrModal.filesLoading ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <Spin><span style={{ marginTop: 8, display: 'block' }}>Loading files...</span></Spin>
              </div>
            ) : ehrModal.allUploadedFiles.length > 0 ? (
              <div className="uploaded-files-list">
                {ehrModal.allUploadedFiles.map((item, index) => {

                  const fileName = getFileName(item);
                  const displayName = fileName.length > 25 ? `${fileName.substring(0, 22)}...` : fileName;
                  const uploadDate = item.date || 'Unknown date';
                  const fileUrl = getFileUrl(item);
                  const fileIdentifier = getFileIdentifier(item, index);
                  const isViewed = isFileViewed(fileIdentifier);
                  
                  return (
                    <div 
                      key={index} 
                      className={`uploaded-file-item ${item.highlight ? 'highlighted-file' : ''}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '8px 12px',
                        border: '1px solid #f0f0f0',
                        borderRadius: '6px',
                        marginBottom: '8px',
                        backgroundColor: item.highlight ? '#e6f7ff' : '#fafafa',
                        borderLeft: item.highlight ? '3px solid #1890ff' : 'none',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                        <FileOutlined style={{ marginRight: '12px', color: '#1890ff', fontSize: '16px' }} />
                        <div style={{ flex: 1 }}>
                          <div 
                            style={{ 
                              fontWeight: isViewed || item.is_opened ? 'normal' : 'bold',
                              color: isViewed || item.is_opened ? '#666' : '#000'
                            }}
                          >
                            {displayName}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>Uploaded: {uploadDate}</div>
                        </div>
                      </div>
                      <Button 
                        type="link" 
                        icon={<EyeOutlined />} 
                        onClick={async () => {
                          if (fileUrl) {
                            markFileAsViewed(fileIdentifier);
                            

                            await handleMarkFileAsOpened(index, fileIdentifier);
                            
                            window.open(fileUrl, '_blank');
                          } else {

                            console.log("File item structure:", item);
                            message.warning('File URL not available. Check console for details.');
                          }
                        }}
                        style={{ color: '#1890ff', padding: '4px 8px' }}
                        title="View File"
                      >
                        View
                      </Button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ 
                textAlign: 'center', 
                padding: '20px', 
                color: '#999',
                border: '1px dashed #d9d9d9',
                borderRadius: '6px'
              }}>
                <FileOutlined style={{ fontSize: '24px', marginBottom: '8px' }} />
                <div>No files uploaded yet.</div>
              </div>
            )}
          </div>
        </div>
      </Modal>
      
      {}
      <Modal
        title="Confirm Delay Patient"
        open={delayConfirmationModal.open}
        onCancel={handleCancelDelay}
        centered
        footer={[
          <Button key="cancel" onClick={handleCancelDelay} size={isMobile ? "small" : "middle"}>
            Cancel
          </Button>,
          <Button key="confirm" type="primary" onClick={handleConfirmDelay} size={isMobile ? "small" : "middle"}>
            Confirm Delay
          </Button>,
        ]}
        width={isMobile ? "90%" : 400}
      >
        <div style={{ textAlign: 'center', margin: '20px 0' }}>
          <div style={{ fontSize: '48px', color: '#ffa940', marginBottom: '16px' }}>
            ⚠️
          </div>
          <p style={{ fontWeight: 'bold', marginBottom: '8px' }}>
            Move Patient to Delay Queue?
          </p>
          <p style={{ color: '#666', fontSize: '14px' }}>
            This patient has exceeded their expected visiting time and will be moved to delay queue.
          </p>
          <div style={{ 
            backgroundColor: '#fff2e8', 
            padding: '12px', 
            borderRadius: '6px',
            marginTop: '12px'
          }}>
            <p style={{ margin: '0', fontSize: '13px' }}>
              <strong>Expected:</strong> {formatTimeForDisplay(delayConfirmationModal.patient?.doctor_expected_visiting_time)}
            </p>
            <p style={{ margin: '4px 0 0 0', fontSize: '13px' }}>
              <strong>Current:</strong> {serverTimeFormatted || 'Loading...'}
            </p>
          </div>
        </div>
      </Modal>
      
      {}
      <Drawer
        title="Patient Actions"
        placement="bottom"
        onClose={() => setActionDrawer({ open: false, patient: null })}
        open={actionDrawer.open}
        height={isMobile ? "70%" : "60%"}
        style={{ borderRadius: '10px 10px 0 0' }}
      >
        {actionDrawer.patient && (
          <div>
            <div className="d-flex align-items-center mb-3">
              {actionDrawer.patient?.patient__avatar ? (
                <Avatar src={actionDrawer.patient?.patient__avatar} size="large" />
              ) : (
                <Avatar size="large">
                  {actionDrawer.patient?.patient__first_name?.substring(0, 1)}
                </Avatar>
              )}
              <div className="ml-3">
                <h5 className="mb-0">
                  {actionDrawer.patient?.patient__first_name} {actionDrawer.patient?.patient__last_name}
                </h5>
                <p className="text-muted mb-0">
                  Queue No: {actionDrawer.patient?.equeue_no}
                </p>
              </div>
            </div>
            <Divider />
            <div className="action-buttons">
              {getMobileActionItems(actionDrawer.patient, actionDrawer.index).map(item => (
                <Button
                  key={item.key}
                  type="default"
                  block
                  size="large"
                  className="mb-2 text-left"
                  onClick={item.onClick}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
        )}
      </Drawer>
      
      {isPaymentModalOpen && (
        <PaymentModal
          open={isPaymentModalOpen}
          onClose={() => {
            setIsPaymentModalOpen(false);
          }}
          appointment={selectedAppointment}
          showAppointmentType={selectedAppointment?.is_clinic_booking}
          successCallBack={() => {
            fetchQueue({
              date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
              date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
              doctor: selectedDoctor,
            });
          }}
          skip={skipData.skip}
          skipCallback={skipData.skipFunction}
        />
      )}
      {editPatientModal.open && (
        <EditPatientModal
          open={editPatientModal.open}
          patient={editPatientModal.patient}
          isClinicBooking={editPatientModal?.isClinicBooking}
          onClose={() => {
            setEditPatientModal({ open: false, patient: null });
          }}
          successCallBack={() => {
            fetchQueue({
              date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
              date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
              doctor: selectedDoctor,
            });
          }}
        />
      )}
      {equeueTvModal && (
        <EqueueTvModal
          open={equeueTvModal}
          onClose={() => {
            setEqueueTvModal(false);
          }}
        />
      )}
      
      {}
      <style>{`
        .th-bg-slot {
          background-color: #e6f7ff !important; 
        }
        .th-bg-clinic {
          background-color: #f0f8ff;
        }
        .th-bg-equeue {
          background-color: #ffffff;
        }
        .clinic-booking-card {
          background-color: #f0f8ff;
        }
        .equeue-card {
          background-color: #ffffff;
        }
        .highlighted-file {
          animation: highlight 2s ease-in-out;
        }
        @keyframes highlight {
          0% { background-color: #e6f7ff; }
          100% { background-color: #fafafa; }
        }
        .blinking-border {
          animation: blink 1s infinite;
        }
        @keyframes blink {
          0% { border-color: #ff4d4f; }
          50% { border-color: transparent; }
          100% { border-color: #ff4d4f; }
        }
        .patient-queue-card {
          transition: transform 0.2s ease-in-out;
        }
        .patient-queue-card:active {
          transform: scale(0.98);
        }
        
        
        @media (max-width: 576px) {
          .ant-table-tbody > tr > td {
            padding: 8px 4px !important;
          }
          .ant-table-thead > tr > th {
            padding: 8px 4px !important;
            font-size: 12px !important;
          }
          .ant-tag {
            font-size: 10px !important;
            padding: 0 4px !important;
            line-height: 18px !important;
          }
          .ant-btn-sm {
            font-size: 12px !important;
            padding: 0 8px !important;
            height: 24px !important;
          }
          .ant-btn-circle.ant-btn-sm {
            min-width: 24px !important;
            padding: 0 !important;
          }
        }
        
        @media (max-width: 768px) {
          .ant-table-tbody > tr > td {
            padding: 10px 6px !important;
          }
          .ant-table-thead > tr > th {
            padding: 10px 6px !important;
            font-size: 13px !important;
          }
          .ant-tag {
            font-size: 11px !important;
            padding: 0 6px !important;
            line-height: 20px !important;
          }
        }
      `}</style>
    </div>
  );
}

export default PauseEqueue;
