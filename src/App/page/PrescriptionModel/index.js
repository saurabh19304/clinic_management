import {
  CalendarOutlined,
  CaretRightOutlined,
  CloseCircleFilled,
  CloseOutlined,
  DeleteOutlined,
  DollarCircleOutlined,
  EditOutlined,
  EnterOutlined,
  FilePdfOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  LeftOutlined,
  LogoutOutlined,
  PlusOutlined,
  RightOutlined,
  SearchOutlined,
  SendOutlined,
  YoutubeFilled,
} from "@ant-design/icons";
import {
  Input,
  Button,
  Select,
  Tag,
  Divider,
  AutoComplete,
  Upload,
  message,
  InputNumber,
  Form,
  Modal,
  Table,
  Space,
  Image,
  Collapse,
  Empty,
  Drawer,
  Tooltip,
  Spin,
  Card,
  Calendar,
  Popconfirm,
  Steps,
} from "antd";

import { UploadOutlined, UserOutlined } from "@ant-design/icons";
import axios from "axios";
import React, { useEffect, useState, useRef } from "react";
import dayjs from "dayjs";
import { Avatar } from "antd";
import { useData } from "../../../context/data-context";
import PrescriptionPreview from "./PrescriptionPreview";

import PdfImg from "../../assest/images/pdf.png";
import { useLocation, useNavigate } from "react-router-dom";
import moment from "moment";
import TextArea from "antd/es/input/TextArea";
import MedicineMetrics from "./MedicineMetrics";
import MyDesktop from "../../component/UtilComponents/MyDesktop";
import getRandomColor from "../../component/UtilComponents/getRandomColor";
import _ from "lodash";
import AnatomyDrawer from "../../component/AnatomyDrawer";
import "./index.css";
import "../Dashboard/index.css";
import PrescriptionViewStep from "./PrescriptionViewStep";
import TemplateDrawer from "../../component/TemplateDrawer";
import printPrescription from "../../utils/printPrescription";
import getPrescriptionBody from "./getPrescriptionBody";
import LimitExceedModal from "./LimitExceedModal";
import PaymentModal from "../../component/PaymentModal";
import PostPrescriptionGenerationModal from "./PostPrescriptionGenerationModal";
import { getAllTranslated } from "../../utils/getTranslations";
import SymptomSeverityModal from "./SymptomSeverityModal";
import { followupOptions, mapPatientPrefix } from "../../utils/constants";
import calculateAge from "../../utils/calculateAge";
import SectionHeader from "./components/SectionHeader";
import PrescriptionStep from "./components/PrescriptionStep";
import MedicineTemplateDrawer from "../../component/MedicineTemplateDrawer";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";

// import Webcam from "react-webcam";

function PrescriptionModel() {
  const [form] = Form.useForm();
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const dataValue = useData();
  const {
    selectedBranchDetails,
    selectedDoctorDetails,
    selectedDoctor,
    settings,
  } = dataValue?.dataState;
  const [paymentModal, setPaymentModal] = useState(false);
  const [noData, setNoData] = useState(false);
  const [patient, setPatient] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [patientModal, setPatientModal] = useState(false);
  const [search, setSearch] = useState();
  const [patientList, setPatientList] = useState([]);
  const [patientLoading, setPatientLoading] = useState();
  const [submitLoading, setSubmitLoading] = useState(false);
  const [previewModal, setPreviewModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [historyModal, setHistoryModal] = useState(false);
  const [history, setHistory] = useState([]);
  const [templateDrawer, setTemplateDrawer] = useState(false);
  const [referredDoctor, setReferredDoctor] = useState();
  const [medicinalNote, setMedicinalNote] = useState({
    note: "",
    show: false,
  });
  const [showMedicineGroup, setShowMedicineGroup] = useState(false);
  const [selectedMedicineGroup, setSelectedMedicineGroup] = useState([]);

  const [vitalSign, setVitalSign] = useState({
    weight: "",
    high_bp: "",
    low_bp: "",
    temperature: "",
    pulse: "",
    respiratory_rate: "",
    height: "",
    height_unit: "",
    menstrual: "",
    glucose_level: "",
    blood_group: "",
    referred_by: "",
    medical_history: "",
    allergy: "",
  });
  const [medicineTemplates, setMedicineTemplates] = useState([]);
  const [templateSelected, setTemplateSelected] = useState(false);
  const [medicalHistoryInput, setMedicalHistoryInput] = useState("");
  const [newSymptom, setNewSymptom] = useState();
  const [symptomFieldValue, setSymptomFieldValue] = useState("");
  const [symptomLoading, setSymptomLoading] = useState(false);
  const [symptomOptions, setSymptomOptions] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [symptomsTagList, setSymptomsTagList] = useState([]);
  const [prefilledDiagnosis, setPrefilledDiagnosis] = useState([]);
  const [prefilledObservations, setPrefilledObservations] = useState([]);

  const [symptomFile, setSymptomsFile] = useState([]);

  const [summaryField, setSummaryField] = useState("");
  const [summaries, setSummaries] = useState([]);
  const [summaryTagList, setSummaryTagList] = useState([]);
  const [summaryFile, setSummaryFile] = useState([]);

  const [observationField, setObservationField] = useState("");
  const [observations, setObservations] = useState([]);
  const [observationTagList, setObservationTagList] = useState([]);
  const [observationFile, setObservationFile] = useState([]);

  const [newDiagnosis, setNewDiagnosis] = useState();
  const [diagnosisField, setDiagnosisField] = useState("");
  const [diagnosisLoading, setDiagnosisLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState([]);
  const [diagnosisOptions, setDiagnosisOptions] = useState([]);
  const [diagnosisTagList, setDiagnosisTagList] = useState([]);
  const [diagnosisFile, setDiagnosisFile] = useState([]);

  const [prescription, setPrescription] = useState([]);
  const [prescriptionIds, setPrescriptionIds] = useState([]);
  const [options, setOptions] = useState([]);
  const [preLoadedPresMedicineList, setPreLoadedPresMedicineList] = useState(
    []
  );
  const [value, setValue] = useState("");
  const [medicineSearching, setMedicineSearching] = useState(false);
  const [rowCount, setRowCount] = useState(0);

  const [files, setFiles] = useState([]);

  const [adviceField, setAdviceField] = useState("");
  const [advice, setAdvice] = useState([]);
  const [adviceTagList, setAdviceTagList] = useState([]);
  const [adviceFile, setAdviceFile] = useState([]);

  const [instructionField, setInstructionField] = useState("");
  const [instruction, setInstruction] = useState([]);
  const [instructionTagList, setInstructionTagList] = useState([]);
  const [instructionFile, setInstructionFile] = useState([]);

  const [labTestRowCount, setLabTestRowCount] = useState(0);
  const [labTestFieldValue, setLabTestFieldValue] = useState("");
  const [labTestOptions, setLabTestOptions] = useState([]);
  const [labTest, setLabTest] = useState([]);

  const [openDrawer, setOpenDrawer] = useState(false);

  const [mostUsedSymptoms, setMostUsedSymptoms] = useState([]);
  const [mostUsedLabTests, setMostUsedLabTests] = useState([]);

  const [showAnatomyDrawer, setShowAnatomyDrawer] = useState(false);
  const [nameModal, setNameModal] = useState(false);
  const [medicineNameModal, setMedicineNameModal] = useState(false);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [templateAdded, setTemplateAdded] = useState(false);

  const [limitExceedModal, setLimitExceedModal] = useState(false);
  const [prescriptionGeneratedModal, setPrescriptionGeneratedModal] =
    useState(false);
  const [symptomSeverityData, setSymptomSeverityData] = useState({});
  const [symptomSeverityModalData, setSymptomSeverityModalData] = useState({
    open: false,
    symptom: null,
    symptomData: {
      label: "",
    },
    severityData: {
      note: "",
      facing_since: "",
      severity: "",
    },
  });
  useEffect(() => {
    const handleBackNavigation = (event) => {
      // Detect the browser back button press
      alert("Are you sure? All changes will be lost!");
      // Your logic when back button is pressed goes here
    };

    window.addEventListener("popstate", handleBackNavigation);

    return () => {
      window.removeEventListener("popstate", handleBackNavigation);
    };
  }, []);

  useEffect(() => {
    if (location?.state?.patient) {
      console.log({ hwegiqwyh: location?.state?.patient });
      setPatient(location?.state?.patient);
      if (location?.state?.patient?.template) {
        let template = location?.state?.patient?.template;
        handleSelectTemplate(template);
      }
      fetchVitals();
      fetchMostUsedSymptom({
        frequent: true,
        doctor_id: dataValue?.dataState?.selectedDoctor,
      });
      fetchMostUsedLabTests({
        frequent: true,
        doctor_id: dataValue?.dataState?.selectedDoctor,
      });

      setPatientModal(false);
    } else {
      setPatientModal(true);
    }
  }, []);

  function handleSelectTemplate(template) {
    setTemplateSelected(true);
    setTemplateDrawer(false);
    let symptomValues = template?.symptoms_data?.map((each) => {
      return { id: each?.id, symptomes: each?.symptoms };
    });
    let diagnosisValues = template?.diagnosis_data?.map((each) => {
      return { id: each?.id, symptomes: each?.symptoms };
    });
    const symptom_severity_data = template?.symptom_severity_data ?? [];
    let observationValues = template?.observation_str?.flat();
    setSelectedSymptoms([...selectedSymptoms, ...symptomValues]);
    setSymptomSeverityData(symptom_severity_data);
    setObservations([...observations, ...observationValues]);
    setSelectedDiagnosis([...diagnosisValues]);
    if (template?.summary?.trim()?.length > 0) {
      setSummaries([...summaries, template?.summary]);
    }
    if (template?.advice?.trim()?.length > 0) {
      setAdvice([...advice, template?.advice]);
    }
    if (template?.instruction?.trim()?.length > 0) {
      setInstruction([...instruction, template?.instruction]);
    }
    setLabTest([...template?.lab_test_data]);
    if (symptomValues?.length > 0) {
      fetchPrefilledDiagnosis({
        is_diagnosis: true,
        symptomes_fk: symptomValues?.map((e) => e?.id)?.toString(),
        branch: dataValue?.dataState?.selectedBranch,
      });
      fetchPrefilledObservation({
        is_observation: true,
        symptomes_fk: symptomValues?.map((e) => e?.id)?.toString(),
        branch: dataValue?.dataState?.selectedBranch,
      });
    }
    let medicineValues = template?.medicine_data?.map((each) => {
      return {
        id: each?.id,
        drug_name: each?.product_name,
        type: each?.drug_form,
        composition_name: each?.composition_name,
        number_of_tablets: null,
        frequency: each?.additional?.frequency,
        frequency_obj: each?.additional?.frequency_obj,
        Intake: each?.additional?.Intake,
        Intake_obj: each?.additional?.Intake_obj,
        durationNumber: each?.additional?.durationNumber,
        duration: each?.additional?.duration ?? "Days(s)",
        new_dosage: "",
        new_route: "",
        new_route_type: "",
        new_route_sub_type: "",
        new_instruction: "",
        route_of_administration: "",
        route_obj: "",
      };
    });
    setPrescription([...prescription, ...medicineValues]);
    message.success("Template parsed successfully!");
  }

  function handleSelectMedicineTemplate(template) {
    let medicineValues = template?.medicine_data?.map((each) => {
      return {
        id: each?.id,
        drug_name: each?.product_name,
        type: each?.drug_form,
        composition_name: each?.composition_name,
        number_of_tablets: null,
        frequency: each?.additional?.frequency,
        frequency_obj: each?.additional?.frequency_obj,
        Intake: each?.additional?.Intake,
        Intake_obj: each?.additional?.Intake_obj,
        durationNumber: each?.additional?.durationNumber,
        duration: each?.additional?.duration ?? "Days(s)",
        new_dosage: "",
        new_route: "",
        new_route_type: "",
        new_route_sub_type: "",
        new_instruction: "",
        route_of_administration: "",
        route_obj: "",
      };
    });
    setPrescriptionIds((prev) => [
      ...prev,
      ...template?.medicine_data?.map((each) => each?.id),
    ]);
    setSelectedMedicineGroup((prev) => [...prev, template?.id]);
    setPrescription([...prescription, ...medicineValues]);
    message.success("Template parsed successfully!");
  }

  function fetchVitals() {
    axios.get(`apiV1/patient/${location?.state?.patient?.id}/`).then((res) => {
      setVitalSign({
        weight: res.data?.weight,
        high_bp: res.data?.high_bp,
        low_bp: res.data?.low_bp,
        temperature: res.data?.temperature,
        pulse: res.data?.pulse,
        respiratory_rate: res.data?.respiratory_rate,
        height: res.data?.height,
        height_unit: res.data?.height_unit,
        menstrual: res.data?.menstrual,
        glucose_level: res.data?.glucose_level,
        blood_group: res.data?.blood_group,
        referred_by: res.data?.referred_by ?? null,
        medical_history: res.data?.medical_history ?? null,
        allergy: res.data?.allergy ?? null,
      });
    });
  }
  const [selectedDate, setSelectedDate] = useState(null);
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (value?.length > 2) {
        handleSearch(value);
      }
    }, 300);
    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when value changes
  }, [value]);

  const handleSearch = (searchText) => {
    setMedicineSearching(true);
    const params = {
      doctor_id: dataValue?.dataState?.selectedDoctor,
    };
    if (searchText?.length) {
      params["search"] = searchText;
    }
    axios
      .get(`apiV1/medicine-catlog/`, { params: { ...params } })
      .then((res) => {
        const options = res?.data?.map((each) => {
          return {
            value: each?.product_name,
            data: each,
          };
        });
        console.log({ options });
        setOptions(options);
        if (!searchText?.length) {
          setPreLoadedPresMedicineList(options);
        }
      })
      .catch((err) => console.log(err))
      .finally(() => {
        setMedicineSearching(false);
      });
  };

  function fetchMostUsedSymptom(params = {}) {
    axios
      .get(`apiV1/symptomes-catlog/`, {
        params: { ...params },
      })
      .then((res) => {
        const options = res?.data
          ?.filter((e) => !e.is_diagnosis && !e.is_observation)
          ?.map((each) => {
            return {
              value: each?.symptomes,
              data: each,
            };
          });
        setMostUsedSymptoms(options);
      })
      .catch((err) => console.log(err));
  }
  function fetchMostUsedLabTests(params = {}) {
    axios
      .get(`apiV1/lab-test-catlog/`, {
        params: { ...params },
      })
      .then((res) => {
        const options = res?.data?.map((each) => {
          return {
            value: each?.name,
            data: each,
          };
        });
        setMostUsedLabTests(options);
      })
      .catch((err) => console.log(err));
  }

  const onMedicineSelect = (selectedValue, selectedDrug) => {
    console.log({ selectedValue, selectedDrug });
    setValue(selectedValue);
    console.log({ data: selectedDrug?.data?.additional });
    setPrescription([
      ...prescription,
      {
        id: selectedDrug?.data?.id,
        drug_name: selectedValue,
        type: selectedDrug?.data?.drug_form,
        composition_name: selectedDrug?.data?.composition_name,
        number_of_tablets: null,
        frequency: selectedDrug?.data?.additional?.frequency,
        frequency_obj: selectedDrug?.data?.additional?.frequency_obj,
        Intake: selectedDrug?.data?.additional?.Intake,
        Intake_obj: selectedDrug?.data?.additional?.Intake_obj,
        durationNumber: selectedDrug?.data?.additional?.durationNumber,
        duration: selectedDrug?.data?.additional?.duration ?? "Days(s)",
        new_dosage: "",
        new_route: "",
        new_route_type: "",
        new_route_sub_type: "",
        new_instruction: "",
        route_of_administration: "",
        route_obj: "",
      },
    ]);
    setPrescriptionIds([...prescriptionIds, selectedDrug?.data?.id]);
    setValue("");
    setOptions([]);
  };

  const handleRemovePrescrip = (index) => {
    const updatedRowStates = [...prescription];
    updatedRowStates.splice(index, 1);
    setPrescription(updatedRowStates);
    setSelectedMedicineGroup([]);
    const updatedPresId = [...prescriptionIds];
    updatedPresId.splice(index, 1);
    setPrescriptionIds(updatedPresId);
    setRowCount(rowCount - 1);
  };

  useEffect(() => {
    handleSearch();
  }, []);
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (symptomFieldValue?.length > 2) {
        handleSymptomSearch(symptomFieldValue);
      }
    }, 300);

    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when symptomFieldValue changes
  }, [symptomFieldValue]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (diagnosisField?.length > 2) {
        handleDiagnosisSearch({
          search: diagnosisField,
          branch: dataValue?.dataState?.selectedBranch,
          is_diagnosis: true,
        });
      }
    }, 300);

    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when symptomFieldValue changes
  }, [diagnosisField]);

  const handleSymptomSearch = (searchText) => {
    setSymptomLoading(true);
    axios
      .get(
        `apiV1/symptomes-catlog/?search=${searchText}&branch=${dataValue?.dataState?.selectedBranch}`
      )
      .then((res) => {
        const options = res?.data
          ?.filter((e) => !e.is_diagnosis && !e.is_observation)
          ?.map((each) => {
            return {
              value: each?.symptomes,
              data: each,
            };
          });
        setSymptomOptions(options);
      })
      .catch((err) => console.log(err))
      .finally(() => {
        setSymptomLoading(false);
      });
  };

  const onSymptomSelect = (selectedValue, selectedObj) => {
    setSymptomFieldValue(selectedValue);
    setSymptoms([...symptoms, selectedValue]);
    // if (!selectedSymptoms?.some(selectedObj?.data?.id)) {
    if (!selectedSymptoms?.some((each) => each?.id == selectedObj?.data?.id)) {
      setSelectedSymptoms([...selectedSymptoms, selectedObj?.data]);
    }
    setSymptomFieldValue("");
    setSymptomOptions([]);
    fetchPrefilledDiagnosis({
      is_diagnosis: true,
      symptomes_fk: selectedObj?.data?.id,
      branch: dataValue?.dataState?.selectedBranch,
    });
    fetchPrefilledObservation({
      is_observation: true,
      symptomes_fk: selectedObj?.data?.id,
      branch: dataValue?.dataState?.selectedBranch,
    });
  };

  function fetchPrefilledDiagnosis(params = {}) {
    axios
      .get(`apiV1/symptomes-catlog/`, { params: { ...params } })
      .then((res) => {
        const diagnosisOptions = res?.data?.map((each) => {
          return {
            value: each?.symptomes,
            data: each,
          };
        });
        setPrefilledDiagnosis([...diagnosisOptions, ...prefilledDiagnosis]);
      })
      .catch((err) => console.log(err))
      .finally(() => {});
  }

  function fetchPrefilledObservation(params = {}) {
    axios
      .get(`apiV1/symptomes-catlog/`, { params: { ...params } })
      .then((res) => {
        const observationOptions = res?.data?.map((each) => {
          return {
            value: each?.symptomes,
            data: each,
          };
        });
        setPrefilledObservations([
          ...prefilledObservations,
          ...observationOptions,
        ]);
      })
      .catch((err) => console.log(err))
      .finally(() => {});
  }

  const handleRemoveSymptoms = (id) => {
    setSelectedSymptoms(selectedSymptoms?.filter((each) => each?.id != id));
  };

  const handleRemoveDiagnosis = (index) => {
    const updatedRowStates = selectedDiagnosis;
    setSelectedDiagnosis(updatedRowStates?.filter((e) => e.id != index));
  };
  const handleDiagnosisSearch = (params = {}) => {
    setDiagnosisLoading(true);
    axios
      .get(`apiV1/symptomes-catlog/`, { params: { ...params } })
      .then((res) => {
        const options = res?.data?.map((each) => {
          return {
            value: each?.symptomes,
            data: each,
          };
        });
        setDiagnosisOptions(options);
      })
      .catch((err) => console.log(err))
      .finally(() => {
        setDiagnosisLoading(false);
      });
  };

  const [selectedDiagnosis, setSelectedDiagnosis] = useState([]);
  const onDiagnosisSelect = (selectedValue) => {
    if (selectedDiagnosis?.filter((item) => item?.id != selectedValue?.id)) {
      setSelectedDiagnosis([...selectedDiagnosis, selectedValue]);
    }
    setDiagnosisField("");
    setDiagnosisOptions([]);
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (labTestFieldValue?.length > 2) {
        handleLabTestSearch({ search: labTestFieldValue });
      }
    }, 300);

    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when labTestFieldValue changes
  }, [labTestFieldValue]);

  const handleLabTestSearch = (params = {}) => {
    axios
      .get(`apiV1/lab-test-catlog/`, { params: { ...params } })
      .then((res) => {
        const options = res?.data?.map((each) => {
          return {
            value: each?.name,
            data: each,
          };
        });
        setLabTestOptions(options);
      })
      .catch((err) => console.log(err));
  };

  const onLabTestSelect = (selectedValue) => {
    setLabTestFieldValue(selectedValue);
    setLabTest([...labTest, selectedValue]);
    setLabTestFieldValue("");
    // setLabTestOptions([]);
  };

  const handleRemoveLabTest = (id) => {
    setLabTest(labTest?.filter((e) => e?.id !== id));
  };

  const [selectedFollowUp, setSelectedFollowUp] = useState(7);
  const [days, setDays] = useState(7);
  const [fileLoading, setFileLoading] = useState(false);
  const [followUpDateModal, setFollowUpDateModal] = useState(false);
  const [followupNote, setFollowupNote] = useState("");
  const props = {
    name: "file",
    customRequest: (props) => {
      const { file, onSuccess, onError, data } = props;
      const key = data?.key;
      if (file.size > 2 * 1024 * 1024) {
        message.error("Enter file with size less than 2MB");
        return;
      }
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "prescription");
      setFileLoading(true);
      axios
        .post("apiV1/upload-to-aws/", formData)
        .then((response) => {
          if (key == "symptom") {
            setSymptomsFile([...symptomFile, response?.data]);
          } else if (key == "summary") {
            setSummaryFile([...summaryFile, response?.data]);
          } else if (key == "observation") {
            setObservationFile([...observationFile, response?.data]);
          } else if (key == "diagnosis") {
            setDiagnosisFile([...diagnosisFile, response?.data]);
          } else if (key == "files") {
            setFiles([...files, response?.data]);
          } else if (key == "advice") {
            setAdviceFile([...adviceFile, response?.data]);
          } else if (key == "instruction") {
            setInstructionFile([...instructionFile, response?.data]);
          }
          message.success(`${file.name} file uploaded successfully`);
          onSuccess();
        })
        .catch((error) => {
          message.error(`${file.name} file upload failed.`);
          onError(error);
        })
        .finally(() => setFileLoading(false));
    },
  };

  console.log({ summaries });

  useEffect(() => {
    if (symptoms?.length === 0) {
      const symptomsTagList = JSON.parse(
        localStorage.getItem("symptoms-taglist")
      );
      const newSymptomsTagList = [...new Set(symptomsTagList)];
      setSymptomsTagList(newSymptomsTagList);
      localStorage.setItem(
        "symptoms-taglist",
        JSON.stringify(newSymptomsTagList)
      );
    }
    if (summaries?.length === 0) {
      const summaryTagList = JSON.parse(
        localStorage.getItem("summary-taglist")
      );
      const newSummaryTagList = [...new Set(summaryTagList)];
      if (newSummaryTagList?.length > 5) {
        newSummaryTagList.shift();
      }

      setSummaryTagList(newSummaryTagList);
      localStorage.setItem(
        "summary-taglist",
        JSON.stringify(newSummaryTagList)
      );
    }

    if (observations?.length === 0) {
      const observationTagList = JSON.parse(
        localStorage.getItem("observation-taglist")
      );
      const newObservationTagList = [...new Set(observationTagList)];

      if (newObservationTagList?.length > 5) {
        newObservationTagList.shift();
      }

      setObservationTagList(newObservationTagList);
      localStorage.setItem(
        "observation-taglist",
        JSON.stringify(newObservationTagList)
      );
    }
    if (diagnosis?.length === 0) {
      const diagnosisTagList = JSON.parse(
        localStorage.getItem("diagnosis-taglist")
      );
      const newDiagnosisTagList = [...new Set(diagnosisTagList)];

      setDiagnosisTagList(newDiagnosisTagList);
      localStorage.setItem(
        "diagnosis-taglist",
        JSON.stringify(newDiagnosisTagList)
      );
    }
    if (advice?.length === 0) {
      const adviceTagList = JSON.parse(localStorage.getItem("advice-taglist"));
      const newAdviceTagList = [...new Set(adviceTagList)];

      setAdviceTagList(newAdviceTagList);
      localStorage.setItem("advice-taglist", JSON.stringify(newAdviceTagList));
    }
    if (instruction?.length === 0) {
      const instructionTagList = JSON.parse(
        localStorage.getItem("instruction-taglist")
      );
      const newInstructionTafList = [...new Set(instructionTagList)];

      setInstructionTagList(newInstructionTafList);
      localStorage.setItem(
        "instruction-taglist",
        JSON.stringify(newInstructionTafList)
      );
    }
  }, []);
  console.log({ patientssssss: patient });
  const referDoctor = () => {
    const doctor = dataValue?.dataState?.selectedDoctorDetails;
    const formValue = {
      patient_name: patient?.first_name,
      patient_contact: patient?.contact,
      referred_doctor_name: referredDoctor?.name,
      clinic_address: referredDoctor?.clinic_address,
      specialty: referredDoctor?.specialty,
      doctor_name: `Dr. ${[
        doctor?.first_name || "",
        doctor?.middle_name || "",
        doctor?.last_name || "",
      ]
        .filter(Boolean)
        .join(" ")}`,
    };
    axios
      .post(`/apiV1/doctor-referral-message/`, formValue)
      .then((res) => {
        message.success(`Doctor referred successfully!`);
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Error in referring doctor!"
        );
      });
  };

  const onSubmit = async (print = false) => {
    const prescriptionDetails = getMinimisedPrescription();
    setSubmitLoading(true);
    const {
      prescription: translatedPrescription,
      advice: translatedAdvice,
      instruction: translatedInstruction,
    } = await getAllTranslated(
      prescriptionDetails.prescription,
      prescriptionDetails?.instruction,
      prescriptionDetails?.advice,
      settings?.language ?? "en"
    );
    const body = getPrescriptionBody({
      appointment_number: patient?.appointment_number,
      patient: patient,
      prescriptionDetails: {
        ...prescriptionDetails,
        prescription: translatedPrescription,
        advice: translatedAdvice,
        instruction: translatedInstruction,
      },
      date: dayjs().format("D MMMM, YYYY"),
      selectedDoctorDetails: selectedDoctorDetails,
      selectedBranchDetails: selectedBranchDetails,
      setting: settings,
    });

    const { selectedDoctor } = dataValue?.dataState;
    let formValue = {
      doctor: selectedDoctor,
      patient: patient?.id,
      medicine_ids: prescriptionIds,
      symptoms_ids: selectedSymptoms?.map((each) => each?.id),
      lab_test_ids: labTest?.map((each) => each?.id),
      appointment: patient?.appointment_id,
      appointment_number: patient?.appointment_number,
      prescription_source_code: body,
    };
    let prescriptionData = {
      symptoms: selectedSymptoms?.map((each) => each?.symptomes),
      symptom_ids: selectedSymptoms?.map((each) => each?.id),
      symptom_file: symptomFile,
      symptom_with_severity: selectedSymptoms?.map((each) => {
        const severityData = symptomSeverityData[each?.id];
        return `${each?.symptomes || ""} ${
          severityData
            ? `(${
                severityData?.facing_since
                  ? `Suffering since ${severityData.facing_since} days`
                  : ""
              }${severityData?.note ? `, ${severityData.note}` : ""}${
                severityData?.severity ? `, ${severityData.severity}` : ""
              })`
            : ""
        }`;
      }),
      symptom_severity_data: symptomSeverityData,
      summary: summaries,
      summary_file: summaryFile,
      observation: observations,
      observation_file: observationFile,
      diagnosis: selectedDiagnosis?.map((each) => each?.symptomes),
      diagnosis_ids: selectedDiagnosis?.map((each) => each?.id),
      diagnosis_file: diagnosisFile,
      prescription: prescriptionDetails.prescription,
      files: files,
      advice: prescriptionDetails.advice,
      advice_file: adviceFile,
      instruction: prescriptionDetails.instruction,
      instruction_file: instructionFile,
      lab_test: labTest,
      vital_sign: vitalSign,
      followup_note: followupNote,
      medicinalNote: prescriptionDetails.medicinalNote,
    };

    if (selectedFollowUp !== -1) {
      prescriptionData["next_follow_up"] = dayjs()
        .add(selectedFollowUp, "day")
        .format("YYYY-MM-DD");
    } else {
      prescriptionData["next_follow_up"] = selectedDate.format("YYYY-MM-DD");
    }
    formValue.prescription = prescriptionData;
    axios
      .post(`/apiV1/prescription/`, formValue)
      .then((res) => {
        message.success("Prescription Created Successfully!");
        axios
          .put(`/apiV1/appointment/${patient?.appointment_id}/`, {
            is_prescription_generated: true,
            is_accepted: true,
          })
          .then((res) => {
            if (print) {
              handlePrint(prescriptionDetails, {
                translatedPrescription,
                translatedAdvice,
                translatedInstruction,
              });
            }
            if (referredDoctor) {
              referDoctor();
            }
            setPreviewModal(false);
            setPrescriptionGeneratedModal(true);
          })
          .catch((err) => {
            message.error(
              err?.response?.data?.message ?? "Something went wrong!"
            );
          });
      })
      .catch((err) => {
        if (err.response?.data?.message?.includes("limit")) {
          setLimitExceedModal(true);
        } else {
          message.error(
            err?.response?.data?.message ?? "Something went wrong!"
          );
        }
      })
      .finally(() => {
        setSubmitLoading(false);
      });
  };

  const saveAsTemplate = (title) => {
    setTemplateLoading(true);
    const formData = {
      template_name: title,
      doctor: selectedDoctor,
      medicine: prescriptionIds,
      symptoms: selectedSymptoms?.map((each) => each?.id),
      diagnosis: selectedDiagnosis?.map((each) => each?.id),
      summary: summaries?.toString(),
      lab_test: labTest?.map((each) => each?.id),
      advice: advice?.toString(),
      instruction: instruction?.toString(),
      observation_str: [observations],
    };
    axios
      .post(`/apiV1/prescription-template/`, formData)
      .then(() => {
        message.success("Template saved successfully!");
        setTemplateAdded(true);
        setNameModal(false);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setTemplateLoading(false);
      });
  };

  const [medicineTemplateLoading, setMedicineTemplateLoading] = useState(false);

  const saveAsMedicineTemplate = (title) => {
    setMedicineTemplateLoading(true);
    const formData = {
      template_name: title,
      doctor: selectedDoctor,
      medicine: prescriptionIds,
      is_medicine_template: true,
    };
    axios
      .post(`/apiV1/prescription-template/`, formData)
      .then(() => {
        message.success("Template saved successfully!");
        setMedicineNameModal(false);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setMedicineTemplateLoading(false);
      });
  };

  const handleSearchPatient = (params = {}) => {
    setPatientLoading(true);
    axios
      .get(`/apiV1/patient-basic-info/`, { params: { ...params } })
      .then((res) => {
        setPatientList(res?.data?.result);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setPatientLoading(false);
      });
  };

  function updateVitals(values) {
    let newValues = {
      ...values,
      referred_by: vitalSign?.referred_by,
      medical_history: vitalSign?.medical_history,
    };
    setVitalSign({ ...newValues });
    axios
      .put(`apiV1/patient/${patient?.id}/`, newValues)
      .then((response) => {
        message.success("Vitals updated successfully!");
        setShowDetails(false);
        fetchVitals();
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      });
  }

  function editVitals() {
    setShowDetails(true);
    form.setFieldsValue({
      ...vitalSign,
    });
  }

  const columns = [
    {
      title: "Name",
      key: "Name",
      render: (data) => (
        <span>
          <Avatar>{data?.first_name?.substring(0, 1)}</Avatar>
          <span className="pl-2">
            {" "}
            {data?.first_name ?? "" + " " + data?.last_name ?? ""}
          </span>
        </span>
      ),
    },
    {
      title: "Gender",
      key: "gender",
      dataIndex: "gender",
      render: (data) => <span className="text-capitalize">{data}</span>,
    },
    {
      title: "Age",
      key: "age",
      dataIndex: "age",
    },
    {
      title: " ",
      key: "action",
      render: (data) => (
        <Button
          onClick={() => {
            setPatient(data);
            setPatientModal(false);
          }}
          type="primary"
          shape="circle"
          icon={<RightOutlined />}
        />
      ),
    },
  ];

  const getHistoryItems = () => {
    const arr = [];
    for (let i = 0; i < history?.length; i++) {
      let obj = {
        key: i + 1,
        label: moment(history[i]?.created_at).format("Do MMMM, YYYY"),
        style: {
          marginBottom: 24,
          borderRadius: 10,
          border: "none",
        },
      };
      let children = null;
      let { prescription } = history[i];
      if (
        history[i]?.prescription &&
        typeof history[i]?.prescription === "object"
      ) {
        children = (
          <PrescriptionPreview
            patient={patient}
            doctor={dataValue?.dataState?.selectedDoctorDetails}
            vitalSigns={prescription?.vital_sign}
            diagnosis={prescription?.diagnosis}
            summary={prescription?.summary}
            prescription={prescription?.prescription ?? []}
            clinicDetails={dataValue?.dataState?.selectedBranchDetails}
            instruction={prescription?.instruction}
            tests={prescription?.lab_test?.map((e) => e?.name)}
            revisit={prescription?.next_follow_up}
            advice={prescription?.advice}
            followupNote={prescription?.followup_note}
            date={dayjs(history[i]?.created_at).format("D MMMM, YYYY")}
            {...settings}
          />
        );
      } else {
        children = <span>No Data Found</span>;
      }
      obj.children = children;
      arr.push(obj);
    }
    return arr;
  };

  const fetchPrescriptionHistory = (params = {}) => {
    axios
      .get(`apiV1/prescription/`, { params: { ...params } })
      .then((res) => {
        if (res.data.length > 0) {
          setHistory(res?.data);
        } else {
          setNoData(true);
        }
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something Went Wrong!");
      });
  };

  const addDrugHandler = (values) => {
    const { selectedBranch } = dataValue?.dataState;
    const formData = new FormData();
    Object.keys(values)?.map((key, index) => {
      if (values[key] === undefined) {
        values[key] = null;
      } else {
        formData.append(key, values[key]);
      }
    });

    // if (compId) {
    //   formData.append("composition", compId);
    // }
    formData.append("branch", selectedBranch);
    formData.append("doctor", selectedDoctor);

    formData.append("status", true);

    axios
      .post("apiV1/branch-medicine-catlog/", formData)
      .then((res) => {
        message.success("Drug added successfully!");
        onMedicineSelect(res?.data?.product_name, {
          value: res?.data?.product_name,
          data: res?.data,
        });
        onDrawerClose(true);
      })
      .catch((error) =>
        message.error(error?.response?.data?.message ?? "Something went wrong!")
      );
  };

  const onDrawerClose = () => {
    setOpenDrawer(false);
    form.resetFields();
  };

  const validateStep = () => {
    if (currentStep === 0) {
      // if (
      //   symptomFile?.length === 0 &&
      //   selectedSymptoms?.length === 0 &&
      //   diagnosisFile?.length === 0 &&
      //   selectedDiagnosis?.length === 0 &&
      //   summaryFile?.length === 0 &&
      //   summaries?.length === 0 &&
      //   observationFile?.length === 0 &&
      //   observations?.length === 0
      // ) {
      //   message.error("Either enter summary or symptom or diagnosis!");
      //   return false;
      // } else if (summaryField) {
      //   message.error("You have unsaved summary!");
      //   return false;
      // } else if (observationField) {
      //   message.error("You have unsaved observation!");
      //   return false;
      // } else if (diagnosisField) {
      //   message.error("You have unsaved diagnosis!");
      //   return false;
      // } else if (symptomFieldValue) {
      //   message.error("You have unsaved symptom!");
      //   return false;
      // }
    } else if (currentStep === 1) {
      if (prescription.length === 0) {
        message.error("Prescribe atleast one medicine!");
        return false;
      }
      // if (prescription?.filter((each) => !each?.durationNumber)?.length > 0) {
      //   // !each?.number_of_tablets ||
      //   // !each?.frequency || !each?.Intake ||
      //   console.log({ prescription });
      //   message.error("Duration is required against a medicine!");
      //   return false;
      // }
    } else if (currentStep === 2) {
      if (!selectedDate && !days) {
        message.error("Schedule next followup!");
        return false;
      } else if (adviceField) {
        message.error("You have unsaved advice!");
        return false;
      } else if (instructionField) {
        message.error("You have unsaved instruction!");
        return false;
      }
    }
    return true;
  };

  const handleAddSymptom = (source, symptomText = null) => {
    let formData = new FormData();
    formData.append("status", true);
    formData.append("branch", dataValue?.dataState?.selectedBranch);
    formData.append("symptomes", symptomText);
    formData.append("is_diagnosis", source !== "Symptom");
    axios
      .post(`/apiV1/symptomes-catlog/`, formData)
      .then((response) => {
        message.success(`${source} added successfully!`);
        setNewSymptom("");
        setNewDiagnosis("");
        if (source === "Symptom") {
          onSymptomSelect(response?.data?.symptomes, { data: response?.data });
        } else {
          onDiagnosisSelect(response?.data, { data: response?.data });
        }
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      });
  };
  let observationSuggestions = _.groupBy(
    prefilledObservations ?? [],
    (e) => e.data.symptomes_fk
  );
  let diagnosisSuggestions = _.groupBy(
    prefilledDiagnosis ?? [],
    (e) => e.data.symptomes_fk
  );

  function getMinimisedPrescription() {
    return {
      vital_sign: vitalSign,
      diagnosis: selectedDiagnosis?.map((each) => each?.symptomes),
      summary: summaries,
      prescription: prescription,
      instruction: instruction,
      lab_test: labTest,
      next_follow_up: days
        ? `After ${days} days`
        : `On ${selectedDate?.format("DD MMM YYYY")}`,
      advice: advice,
      observation: observations,
      symptoms: selectedSymptoms?.map((each) => {
        const severityData = symptomSeverityData[each?.id];
        return `${each?.symptomes || ""} ${
          severityData
            ? `(${
                severityData?.facing_since
                  ? `Suffering since ${severityData.facing_since} days`
                  : ""
              }${severityData?.note ? `, ${severityData.note}` : ""}${
                severityData?.severity ? `, ${severityData.severity}` : ""
              })`
            : ""
        }`;
      }),
      followup_note: followupNote,
      medicinalNote: medicinalNote.note,
    };
  }

  function handlePrintAndSave() {
    onSubmit(true);
  }
  async function handlePrint(prescriptionDetails, translations) {
    const { translatedPrescription, translatedAdvice, translatedInstruction } =
      translations;
    printPrescription({
      appointment_number: patient?.appointment_number,
      patient: patient,
      prescriptionDetails: {
        ...prescriptionDetails,
        prescription: translatedPrescription,
        advice: translatedAdvice,
        instruction: translatedInstruction,
      },
      date: dayjs().format("D MMMM, YYYY"),
      selectedDoctorDetails: selectedDoctorDetails,
      selectedBranchDetails: selectedBranchDetails,
      settings: settings,
    });
  }
  function handleSelectFollowUp(value) {
    setSelectedFollowUp(value);
    if (value == -1) {
      setFollowUpDateModal(true);
    }
  }

  const saveObservation = (e) => {
    e.preventDefault();
    setObservations([...observations, observationField.trim()]);

    observationTagList?.length > 0
      ? localStorage.setItem(
          "observation-taglist",
          JSON.stringify([
            ...observations,
            ...observationTagList,
            observationField.trim(),
          ])
        )
      : localStorage.setItem(
          "observation-taglist",
          JSON.stringify([...observations, observationField.trim()])
        );
    setObservationField("");
  };

  const saveSummary = (e) => {
    e.preventDefault();
    setSummaries([...summaries, summaryField.trim()]);
    summaryTagList?.length > 0
      ? localStorage.setItem(
          "summary-taglist",
          JSON.stringify([...summaries, ...summaryTagList, summaryField.trim()])
        )
      : localStorage.setItem(
          "summary-taglist",
          JSON.stringify([...summaries, summaryField.trim()])
        );
    setSummaryField("");
  };

  const saveAdvice = (e) => {
    e.preventDefault();
    setAdvice([...advice, adviceField.trim()]);
    adviceTagList?.length > 0
      ? localStorage.setItem(
          "advice-taglist",
          JSON.stringify([...advice, ...adviceTagList, adviceField.trim()])
        )
      : localStorage.setItem(
          "advice-taglist",
          JSON.stringify([...advice, adviceField.trim()])
        );
    setAdviceField("");
  };

  const saveInstruction = (e) => {
    e.preventDefault();
    setInstruction([...instruction, instructionField.trim()]);
    instructionTagList?.length > 0
      ? localStorage.setItem(
          "instruction-taglist",
          JSON.stringify([
            ...instruction,
            ...instructionTagList,
            instructionField.trim(),
          ])
        )
      : localStorage.setItem(
          "instruction-taglist",
          JSON.stringify([...instruction, instructionField.trim()])
        );
    setInstructionField("");
  };

  const handleNavigatePostCompletion = (next = true) => {
    if (next) {
      navigate(`/patient-profile`, {
        state: {
          filter_date: location?.state?.filter_date,
        },
      });
    } else {
      navigate(`/patient-profile`, {
        state: {
          filter_date: location?.state?.filter_date,
          selectedTab: "Recent",
        },
      });
    }
  };

  const isAllStepValid = () => {
    // if (
    //   symptomFile?.length === 0 &&
    //   selectedSymptoms?.length === 0 &&
    //   diagnosisFile?.length === 0 &&
    //   selectedDiagnosis?.length === 0 &&
    //   summaryFile?.length === 0 &&
    //   summaries?.length === 0 &&
    //   observationFile?.length === 0 &&
    //   observations?.length === 0
    // ) {
    //   return false;
    // } else if (summaryField) {
    //   return false;
    // } else if (observationField) {
    //   return false;
    // } else if (diagnosisField) {
    //   return false;
    // } else if (symptomFieldValue) {
    //   return false;
    // }
    if (prescription.length === 0) {
      return false;
    }
    if (!selectedDate && !days) {
      return false;
    } else if (adviceField) {
      return false;
    } else if (instructionField) {
      return false;
    }
    return true;
  };

  // Function to handle reordering
  const handleOnDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(prescription);
    const [movedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, movedItem);
    setPrescription(items);
  };

  return (
    <div className="">
      {/* <div className=" p-3 pt-0 d-flex justify-content-end ">
        <a
          href="https://www.youtube.com/watch?v=8h0RnWdvoeE"
          target="__blank"
          className=" "
        >
          <YoutubeFilled className="" style={{ color: "#FE0000" }} /> Need Help?
        </a>
      </div> */}
      {previewModal ? (
        <PrescriptionViewStep
          appointment_number={patient?.appointment_number}
          patient={patient}
          doctor={dataValue?.dataState?.selectedDoctorDetails}
          vitalSigns={vitalSign}
          diagnosis={selectedDiagnosis?.map((e) => e?.symptomes)}
          summary={summaries}
          prescription={prescription}
          clinicDetails={dataValue?.dataState?.selectedBranchDetails}
          instruction={instruction}
          tests={labTest?.map((each) => each?.name)}
          observation={observations}
          medicinalNote={medicinalNote.show ? medicinalNote.note : null}
          symptoms={selectedSymptoms?.map((each) => {
            const severityData = symptomSeverityData[each?.id];
            return `${each?.symptomes || ""} ${
              severityData
                ? `(${
                    severityData?.facing_since
                      ? `Suffering since ${severityData.facing_since} days`
                      : ""
                  }${severityData?.note ? `, ${severityData.note}` : ""}${
                    severityData?.severity ? `, ${severityData.severity}` : ""
                  })`
                : ""
            }`;
          })}
          revisit={
            selectedFollowUp != -1
              ? `After ${selectedFollowUp} days`
              : `On ${selectedDate?.format("DD MMM YYYY")}`
          }
          settings={settings}
          followupNote={followupNote}
          advice={advice}
          date={dayjs().format("D MMMM, YYYY")}
          editAgain={() => {
            setPreviewModal(false);
          }}
          onSubmit={onSubmit}
          handlePrintAndSave={handlePrintAndSave}
          saveAsTemplate={saveAsTemplate}
          nameModal={nameModal}
          setNameModal={setNameModal}
          templateLoading={templateLoading}
          templateAdded={templateAdded}
          submitLoading={submitLoading}
          referredDoctor={referredDoctor}
          setReferredDoctor={setReferredDoctor}
        />
      ) : (
        <div className="position-relative">
          {/* .......Patient Info....... */}
          <div className="th-br-8 py-2 px-3 details_card  mb-2 th-bg-grey-1 position-relative">
            <div
              className="position-absolute details_card__edit"
              style={{ zIndex: 2 }}
            >
              <Button
                shape="circle"
                type="primary"
                size="large"
                icon={<EditOutlined />}
                onClick={editVitals}
              />
            </div>
            <div className="d-flex">
              <div className="">
                <div style={{ width: "max-content" }}>
                  <Space>
                    {patient?.avatar ? (
                      <Avatar size={40} src={patient?.avatar} />
                    ) : (
                      <Avatar size={40} icon={<UserOutlined />} />
                    )}
                    <div>
                      <h5 className="mt-1 text-capitalize">
                        {[
                          patient?.prefix
                            ? mapPatientPrefix[patient?.prefix]
                            : "",
                          patient?.first_name ?? "",
                          patient?.last_name ?? "",
                        ]?.join(" ")}
                      </h5>
                      <div className="d-flex flex-column  alilgn-items-center ">
                        <p className="m-0 pb-1 th-12">
                          Age :{" "}
                          {patient?.dob
                            ? calculateAge(patient?.dob)
                            : patient?.age}{" "}
                          | Sex : {patient?.gender}
                        </p>
                      </div>
                    </div>
                  </Space>
                </div>
              </div>
              <MyDesktop>
                <Space className="col-md-9" wrap>
                  {vitalSign?.weight && (
                    <Tag
                      color="white"
                      style={{ color: "#747474" }}
                      className="mt-1 py-1 "
                    >
                      <span>
                        <i className="th-grey fas fa-weight mx-2"></i>
                        {vitalSign?.weight}kg
                      </span>
                    </Tag>
                  )}
                  {vitalSign?.temperature && (
                    <Tag
                      color="white"
                      style={{ color: "#747474" }}
                      className="mt-1 py-1"
                    >
                      <span>
                        <i className="th-grey fas fa-temperature-high mx-2"></i>
                        {vitalSign?.temperature}° F
                      </span>
                    </Tag>
                  )}
                  {vitalSign?.menstrual && (
                    <Tag
                      color="white"
                      style={{ color: "#747474" }}
                      className="mt-1 py-1"
                    >
                      <span>
                        <img
                          src="https://cdn-icons-png.flaticon.com/128/4080/4080345.png"
                          height={20}
                          className="mx-2"
                          alt="periods"
                        />
                        {vitalSign?.menstrual}M/c
                      </span>
                    </Tag>
                  )}
                  {vitalSign?.low_bp && vitalSign?.high_bp && (
                    <Tag
                      color="white"
                      style={{ color: "#747474" }}
                      className="mt-1 py-1"
                    >
                      <span>
                        <img
                          src="https://cdn-icons-png.flaticon.com/128/811/811932.png"
                          height={20}
                          className="mx-2"
                          alt="periods"
                        />
                        {vitalSign?.low_bp}/{vitalSign?.high_bp} mm/hg
                      </span>
                    </Tag>
                  )}
                  {vitalSign?.respiratory_rate && (
                    <Tag
                      color="white"
                      style={{ color: "#747474" }}
                      className="mt-1 py-1"
                    >
                      <span>
                        <img
                          src="https://cdn-icons-png.flaticon.com/128/2833/2833035.png"
                          height={20}
                          className="mx-2"
                          alt="periods"
                        />
                        {vitalSign?.respiratory_rate}/min
                      </span>
                    </Tag>
                  )}
                  {vitalSign?.glucose_level && (
                    <Tag
                      color="white"
                      style={{ color: "#747474" }}
                      className="mt-1 py-1"
                    >
                      <span>
                        <img
                          src="https://cdn-icons-png.flaticon.com/128/3209/3209174.png"
                          height={20}
                          className="mx-2"
                          alt="periods"
                        />
                        {vitalSign?.glucose_level} mg/DL
                      </span>
                    </Tag>
                  )}
                  {vitalSign?.pulse && (
                    <Tag
                      color="white"
                      style={{ color: "#747474" }}
                      className="mt-1 py-1"
                    >
                      <span>
                        <img
                          src="https://cdn-icons-png.flaticon.com/128/8226/8226674.png"
                          height={20}
                          className="mx-2"
                          alt="periods"
                        />
                        {vitalSign?.pulse}/min
                      </span>
                    </Tag>
                  )}
                  {vitalSign?.height && vitalSign?.height_unit && (
                    <Tag
                      color="white"
                      style={{ color: "#747474" }}
                      className="mt-1 py-1"
                    >
                      <span>
                        <img
                          src="https://cdn-icons-png.flaticon.com/128/2330/2330995.png"
                          height={20}
                          className="mx-2"
                          alt="periods"
                        />
                        {vitalSign?.height}
                        {vitalSign?.height_unit}
                      </span>
                    </Tag>
                  )}
                  {vitalSign?.blood_group && (
                    <Tag
                      color="white"
                      style={{ color: "#747474" }}
                      className="mt-1 py-1"
                    >
                      <span style={{ textTransform: "uppercase" }}>
                        <img
                          src="https://cdn-icons-png.flaticon.com/128/8879/8879089.png"
                          height={20}
                          className="mx-2"
                          alt="periods"
                        />
                        {vitalSign?.blood_group}
                      </span>
                    </Tag>
                  )}
                  {vitalSign?.referred_by && (
                    <Tag
                      color="white"
                      style={{ color: "#747474" }}
                      className="mt-1 py-1"
                    >
                      <span>Referred By : {vitalSign?.referred_by}</span>
                    </Tag>
                  )}
                  {vitalSign?.medical_history?.length > 0 &&
                    vitalSign?.medical_history?.split(",")?.map((item) => (
                      <Tooltip title="Medical History">
                        <Tag
                          color="white"
                          style={{ color: "#747474" }}
                          className="mt-1 py-1"
                        >
                          <HistoryOutlined className="" />
                          <span>{item}</span>
                        </Tag>
                      </Tooltip>
                    ))}
                  {vitalSign?.allergy && (
                    <Tooltip title="Allergy">
                      <Tag
                        color="white"
                        style={{ color: "#747474" }}
                        className="mt-1 py-1"
                      >
                        {vitalSign?.allergy}
                      </Tag>
                    </Tooltip>
                  )}
                </Space>
              </MyDesktop>
            </div>
          </div>
          {/*---- QUICK ACTIONS ----*/}
          <div className="d-flex justify-content-between align-items-center flex-wrap mb-2">
            <Space>
              {!templateSelected && (
                <Tag
                  className="th-14 py-1 th-br-5 th-pointer"
                  color="volcano"
                  icon={<FilePdfOutlined />}
                  onClick={() => {
                    setTemplateDrawer(true);
                  }}
                >
                  Use Template
                </Tag>
              )}
              <Tag
                className="th-14 py-1 th-br-5 th-pointer"
                // color="green"
                onClick={() => setPaymentModal(true)}
                icon={<DollarCircleOutlined />}
              >
                View Payment
              </Tag>
              <Tag
                className="th-14 py-1 th-br-5 th-pointer"
                color="purple"
                icon={<i className="fas fa-skull-crossbones pr-2"></i>}
                onClick={() => {
                  setShowAnatomyDrawer(true);
                }}
              >
                Anatomy
              </Tag>
              <Tag
                onClick={() => {
                  setHistoryModal(true);
                  fetchPrescriptionHistory({
                    patient: patient?.id,
                    doctor: dataValue?.dataState?.selectedDoctor,
                  });
                }}
                color="cyan"
                className="th-14 py-1 th-br-5 th-pointer"
                icon={<HistoryOutlined />}
              >
                History
              </Tag>
              {currentStep === 1 && (
                <div className="">
                  <Tag
                    onClick={() => {
                      setOpenDrawer(true);
                    }}
                    color="red"
                    className="th-14 py-1 th-br-5 th-pointer"
                    icon={<PlusOutlined />}
                  >
                    Add Drug
                  </Tag>
                </div>
              )}
            </Space>
            <div className=" d-flex  text-right" style={{ gap: "10px" }}>
              {currentStep == 0 && (
                <Popconfirm
                  title="Are you sure you want to exit this page?"
                  okText="Yes"
                  onConfirm={() => {
                    navigate(`/patient-profile`);
                  }}
                >
                  <Button icon={<LogoutOutlined />} danger>
                    Exit
                  </Button>
                </Popconfirm>
              )}
              {currentStep !== 0 && (
                <Button
                  onClick={() => {
                    setCurrentStep((prev) => prev - 1);
                  }}
                  icon={<LeftOutlined />}
                >
                  Previous
                </Button>
              )}
              {currentStep <= 2 && (
                <Button
                  // className="mx-3"
                  loading={submitLoading}
                  onClick={() => {
                    if (validateStep()) {
                      if (currentStep == 3) {
                        setPreviewModal(true);
                      } else {
                        setCurrentStep((prev) => prev + 1);
                      }
                    }
                  }}
                  type="primary"
                  icon={currentStep == 3 ? <SendOutlined /> : <RightOutlined />}
                >
                  {currentStep == 3 ? "Preview & Submit" : "Next"}
                </Button>
              )}
              {isAllStepValid() && (
                <Button
                  onClick={() => {
                    setPreviewModal(true);
                  }}
                  type="primary"
                  icon={<SendOutlined />}
                >
                  Preview & Submit
                </Button>
              )}
            </div>
          </div>
          {/*--- QUICK ACTIONS ----*/}
          {/*--- PRESCRIPTION ----*/}
          <div className="d-flex">
            <div className="pr-2" style={{ width: "250px" }}>
              <div
                className="h-100 border th-br-10  p-2 w-100 shadow-sm d-flex flex-column"
                style={{
                  justifyContent: "space-between",
                }}
              >
                <div
                  className="d-flex flex-column"
                  style={{
                    gap: "10px",
                  }}
                >
                  <PrescriptionStep
                    title={"Clinic Notes"}
                    active={currentStep == 0}
                    onClick={() => {
                      setCurrentStep(0);
                    }}
                  />
                  <PrescriptionStep
                    title={"Medicines"}
                    active={currentStep == 1}
                    onClick={() => {
                      if (validateStep()) setCurrentStep(1);
                    }}
                  />
                  <PrescriptionStep
                    title={"Follow Up"}
                    active={currentStep == 2}
                    onClick={() => {
                      if (validateStep()) setCurrentStep(2);
                    }}
                  />
                  <PrescriptionStep
                    title={"Diagnostic"}
                    active={currentStep == 3}
                    onClick={() => {
                      if (validateStep()) setCurrentStep(3);
                    }}
                  />
                </div>
                {isAllStepValid() && (
                  <Button
                    onClick={() => {
                      setPreviewModal(true);
                    }}
                    type="primary"
                    icon={<SendOutlined />}
                  >
                    Preview & Submit
                  </Button>
                )}
              </div>
            </div>
            <div
              className="position-relative"
              style={{ width: `calc(100% - 250px)` }}
            >
              <div
                className="w-100 th-hidden-scrollbar "
                style={{
                  height: `calc(100vh - 250px)`,
                  overflowY: "scroll",
                  overflowX: "hidden",
                }}
              >
                <div className="" style={{ marginBottom: "70px" }}>
                  <div className="w-100">
                    {currentStep == 0 && (
                      <>
                        <div>
                          <div className="">
                            <div className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                              <div className="d-flex mb-1 justify-content-between align-items-center">
                                <SectionHeader
                                  title={"Complaint / Symptoms"}
                                  icon={<i className="fas fa-cog"></i>}
                                  iconBgColor={"#7698D6"}
                                  iconColor={"#fff"}
                                />
                                {/* <Upload
                              {...props}
                              data={{ key: "symptom" }}
                              onRemove={(file) => {
                                const newSymptom = symptomFile?.filter(
                                  (each) => !each.includes(file?.name)
                                );
                                setSymptomsFile(newSymptom);
                              }}
                            >
                              <Button icon={<UploadOutlined />} />
                            </Upload> */}
                              </div>

                              <div>
                                <div
                                  className="mt-2"
                                  style={{ flexWrap: "wrap" }}
                                >
                                  {selectedSymptoms?.map((each, index) => {
                                    const severityData =
                                      symptomSeverityData[each?.id];
                                    return (
                                      <Tag
                                        key={index + each?.id}
                                        color={getRandomColor(index)}
                                        closable
                                        onClick={() => {
                                          setSymptomSeverityModalData({
                                            open: true,
                                            symptom: each?.id,
                                            symptomData: {
                                              label: each?.symptomes,
                                            },
                                            severityData: {
                                              note: symptomSeverityData[
                                                each?.id
                                              ]?.note,
                                              facing_since:
                                                symptomSeverityData[each?.id]
                                                  ?.facing_since,
                                              severity:
                                                symptomSeverityData[each?.id]
                                                  ?.severity,
                                            },
                                          });
                                        }}
                                        onClose={() => {
                                          handleRemoveSymptoms(each?.id);
                                          setPrefilledObservations(
                                            prefilledObservations?.filter(
                                              (e) =>
                                                e?.data?.symptomes_fk !==
                                                each?.id
                                            )
                                          );
                                          setPrefilledDiagnosis(
                                            prefilledDiagnosis?.filter(
                                              (e) =>
                                                e?.data?.symptomes_fk !==
                                                each?.id
                                            )
                                          );
                                        }}
                                      >
                                        {each?.symptomes}{" "}
                                        {severityData &&
                                          `(${
                                            severityData?.facing_since &&
                                            `Suffering since ${severityData?.facing_since} days`
                                          } ${
                                            severityData?.note &&
                                            ` | Note : ${severityData?.note} `
                                          } ${
                                            severityData?.severity &&
                                            ` | Severity : ${severityData?.severity} `
                                          }  )`}
                                      </Tag>
                                    );
                                  })}
                                </div>
                                <AutoComplete
                                  className="w-100 my-2"
                                  value={symptomFieldValue}
                                  options={symptomOptions}
                                  style={{ width: 200 }}
                                  onSelect={onSymptomSelect}
                                  placeholder={
                                    <div>
                                      <SearchOutlined /> Search Symptoms...
                                    </div>
                                  }
                                  onChange={(newValue) => {
                                    setSymptomFieldValue(newValue);
                                  }}
                                  size="large"
                                  onKeyPress={(e) => {
                                    if (
                                      e.key === "Enter" &&
                                      !symptomLoading &&
                                      symptomFieldValue &&
                                      symptomFieldValue?.length > 3
                                    ) {
                                      handleAddSymptom(
                                        "Symptom",
                                        symptomFieldValue
                                      );
                                    }
                                  }}
                                  suffixIcon={
                                    symptomLoading ? (
                                      <Spin />
                                    ) : symptomFieldValue &&
                                      symptomFieldValue?.length > 3 ? (
                                      <div
                                        onClick={() => {
                                          handleAddSymptom(
                                            "Symptom",
                                            symptomFieldValue
                                          );
                                        }}
                                        style={{ pointerEvents: "auto" }}
                                        className="th-12 th-bg-primary text-white px-3 py-2 th-br-4 th-pointer"
                                      >
                                        <EnterOutlined />
                                      </div>
                                    ) : (
                                      ""
                                    )
                                  }
                                  // dropdownRender={(menu) => (
                                  //   <>
                                  //     {menu}
                                  //     <Divider
                                  //       style={{
                                  //         margin: "8px 0",
                                  //       }}
                                  //     />
                                  //     <Space
                                  //       className="w-100"
                                  //       direction="vertical"
                                  //     >
                                  //       <Input
                                  //         placeholder="Please enter symptom"
                                  //         value={newSymptom}
                                  //         onChange={(e) =>
                                  //           setNewSymptom(e.target.value)
                                  //         }
                                  //       />
                                  //       <Button
                                  //         className="w-100"
                                  //         icon={<PlusOutlined />}
                                  //         onClick={(e) =>
                                  //           handleAddSymptom(
                                  //             "Symptom",
                                  //             newSymptom
                                  //           )
                                  //         }
                                  //       >
                                  //         Add Symptom
                                  //       </Button>
                                  //     </Space>
                                  //   </>
                                  // )}
                                />
                              </div>
                              <div className="d-flex gap-3 flex-wrap">
                                {mostUsedSymptoms?.map((each, index) => (
                                  <Tag
                                    className="m-1 th-pointer "
                                    color={
                                      !selectedSymptoms?.some(
                                        (item) => item?.id == each?.data?.id
                                      )
                                        ? getRandomColor(index)
                                        : ""
                                    }
                                    onClick={() => {
                                      if (
                                        !selectedSymptoms?.some(
                                          (item) => item?.id == each?.data?.id
                                        )
                                      ) {
                                        onSymptomSelect(each?.value, each);
                                        setSymptomSeverityModalData({
                                          open: true,
                                          symptom: each?.data?.id,
                                          symptomData: {
                                            label: each?.value,
                                          },
                                        });
                                      }
                                    }}
                                  >
                                    {each?.value}
                                  </Tag>
                                ))}
                              </div>
                            </div>

                            {/* Observation */}

                            <div className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                              <div className="d-flex mb-1 justify-content-between align-items-center ">
                                <SectionHeader
                                  title={"Observation"}
                                  icon={<i className="fas fa-binoculars"></i>}
                                  iconBgColor={"#F0B400"}
                                  iconColor={"#fff"}
                                />
                                {/* <Upload
                              {...props}
                              data={{ key: "observation" }}
                              onRemove={(file) => {
                                const newObservationList =
                                  observationFile?.filter(
                                    (each) => !each.includes(file?.name)
                                  );
                                setObservationFile(newObservationList);
                              }}
                            >
                              <Button icon={<UploadOutlined />} />
                            </Upload>{" "} */}
                              </div>
                              <div>
                                <div
                                  className="my-2"
                                  style={{ flexWrap: "wrap" }}
                                >
                                  {observations?.map((each, index) => (
                                    <Tag
                                      key={index + each}
                                      color={getRandomColor(index)}
                                      closable
                                      className="th-pointer"
                                      onClose={() => {
                                        let arr = observations;
                                        arr.splice(index, 1);
                                        setObservations([...arr]);
                                      }}
                                    >
                                      {each}
                                    </Tag>
                                  ))}
                                </div>

                                <Input
                                  size="large"
                                  onChange={(e) => {
                                    setObservationField(e.target.value);
                                  }}
                                  onKeyPress={(e) => {
                                    if (
                                      e.key === "Enter" &&
                                      observationField?.length > 0
                                    ) {
                                      saveObservation(e);
                                    }
                                  }}
                                  value={observationField}
                                  placeholder="Write Observation here..."
                                  suffix={
                                    <Button
                                      type="primary"
                                      icon={<EnterOutlined />}
                                      className="th-12"
                                      size="small"
                                      onClick={saveObservation}
                                      hidden={observationField?.length == 0}
                                      style={{ pointerEvents: "auto" }}
                                    >
                                      Save
                                    </Button>
                                  }
                                />
                                <div className="th-12">
                                  Press enter to save!
                                </div>
                                <div className="d-flex gap-3 flex-wrap">
                                  {observationTagList?.map((each, ind) => (
                                    <Tag
                                      className="mt-1 th-pointer"
                                      color={
                                        !observations?.some(
                                          (item) =>
                                            item == each?.value || item === each
                                        )
                                          ? getRandomColor(ind)
                                          : ""
                                      }
                                      onClick={() => {
                                        if (
                                          !observations?.some(
                                            (item) =>
                                              item == each?.value ||
                                              item === each
                                          )
                                        )
                                          setObservations([
                                            ...observations,
                                            each,
                                          ]);
                                      }}
                                    >
                                      {each}
                                    </Tag>
                                  ))}
                                  {Object.keys(observationSuggestions)?.map(
                                    (key, index) => (
                                      <div className="mb-3">
                                        {observationSuggestions[key]?.map(
                                          (each) => (
                                            <Tag
                                              color={
                                                !observations?.some(
                                                  (item) => item == each?.value
                                                )
                                                  ? getRandomColor(index)
                                                  : ""
                                              }
                                              className="mt-1 th-pointer"
                                              onClick={() => {
                                                if (
                                                  !observations?.some(
                                                    (item) =>
                                                      item == each?.value
                                                  )
                                                ) {
                                                  setObservations([
                                                    ...observations,
                                                    each?.value,
                                                  ]);
                                                }
                                              }}
                                            >
                                              {each?.value}
                                            </Tag>
                                          )
                                        )}
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Diagnosis */}

                            <div className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                              <div className="d-flex mb-1 justify-content-between align-items-center ">
                                <SectionHeader
                                  title={"Diagnosis"}
                                  icon={<i class="fas fa-stethoscope"></i>}
                                  iconBgColor={"#908BD2"}
                                  iconColor={"#fff"}
                                />
                                {/* <Upload
                              {...props}
                              data={{ key: "diagnosis" }}
                              onRemove={(file) => {
                                const newDiagnosisList = diagnosisFile?.filter(
                                  (each) => !each.includes(file?.name)
                                );
                                setDiagnosisFile(newDiagnosisList);
                              }}
                            >
                              <Button icon={<UploadOutlined />} />
                            </Upload>{" "} */}
                              </div>
                              <div>
                                <div
                                  className={` mt-2 `}
                                  style={{ flexWrap: "wrap" }}
                                >
                                  {selectedDiagnosis?.map((each, index) => (
                                    <Tag
                                      key={index + each}
                                      className="th-pointer"
                                      color={getRandomColor(index)}
                                      closable
                                      onClose={() =>
                                        handleRemoveDiagnosis(each?.id)
                                      }
                                    >
                                      {each?.symptomes}
                                    </Tag>
                                  ))}
                                </div>
                                <AutoComplete
                                  size="large"
                                  className="w-100 my-2"
                                  value={diagnosisField}
                                  options={diagnosisOptions}
                                  style={{ width: 200 }}
                                  onSelect={(e, value) => {
                                    onDiagnosisSelect(value?.data);
                                  }}
                                  placeholder={
                                    <div>
                                      <SearchOutlined /> Search Diagnosis...
                                    </div>
                                  }
                                  onChange={(newValue) => {
                                    setDiagnosisField(newValue);
                                  }}
                                  onKeyPress={(e) => {
                                    if (
                                      e.key === "Enter" &&
                                      !diagnosisLoading &&
                                      diagnosisField &&
                                      diagnosisField?.length > 3
                                    ) {
                                      handleAddSymptom(
                                        "Diagnosis",
                                        diagnosisField
                                      );
                                    }
                                  }}
                                  suffixIcon={
                                    diagnosisLoading ? (
                                      <Spin />
                                    ) : diagnosisField &&
                                      diagnosisField?.length > 3 ? (
                                      <div
                                        onClick={() => {
                                          handleAddSymptom(
                                            "Diagnosis",
                                            diagnosisField
                                          );
                                        }}
                                        className="th-12 th-bg-primary text-white px-3 py-2 th-br-4 th-pointer"
                                      >
                                        <EnterOutlined />
                                      </div>
                                    ) : (
                                      ""
                                    )
                                  }
                                  // dropdownRender={(menu) => (
                                  //   <>
                                  //     {menu}
                                  //     <Divider
                                  //       style={{
                                  //         margin: "8px 0",
                                  //       }}
                                  //     />
                                  //     <Space
                                  //       className="w-100"
                                  //       direction="vertical"
                                  //     >
                                  //       <Input
                                  //         placeholder="Please enter category"
                                  //         value={newDiagnosis}
                                  //         onChange={(e) =>
                                  //           setNewDiagnosis(e.target.value)
                                  //         }
                                  //       />
                                  //       <Button
                                  //         className="w-100"
                                  //         icon={<PlusOutlined />}
                                  //         onClick={(e) =>
                                  //           handleAddSymptom(
                                  //             "Diagnosis",
                                  //             newDiagnosis
                                  //           )
                                  //         }
                                  //       >
                                  //         Add item
                                  //       </Button>
                                  //     </Space>
                                  //   </>
                                  // )}
                                />
                                <div className="d-flex flex-wrap gap-3">
                                  {Object.keys(diagnosisSuggestions)?.map(
                                    (key, index) => (
                                      <div className="mb-3">
                                        {diagnosisSuggestions[key]?.map(
                                          (each) => (
                                            <Tag
                                              color={
                                                !selectedDiagnosis?.some(
                                                  (item) =>
                                                    item?.id == each?.data?.id
                                                )
                                                  ? getRandomColor(index)
                                                  : ""
                                              }
                                              className="mt-1 th-pointer"
                                              onClick={() => {
                                                onDiagnosisSelect(each?.data);
                                              }}
                                            >
                                              {each?.value}
                                            </Tag>
                                          )
                                        )}
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Summary */}

                            <div className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                              <div className="d-flex mb-1 justify-content-between align-items-center ">
                                <SectionHeader
                                  title={"Summary"}
                                  icon={<i class="fas fa-notes-medical"></i>}
                                  iconBgColor={"#CBB268"}
                                  iconColor={"#fff"}
                                />
                                {/* <Upload
                              {...props}
                              data={{ key: "summary" }}
                              onRemove={(file) => {
                                const newSummaryList = summaryFile?.filter(
                                  (each) => !each.includes(file?.name)
                                );
                                setSummaryFile(newSummaryList);
                              }}
                            >
                              <Button icon={<UploadOutlined />} />
                            </Upload>{" "} */}
                              </div>
                              <div>
                                <div
                                  className={`  my-2 `}
                                  style={{ flexWrap: "wrap" }}
                                >
                                  {summaries?.map((each, index) => (
                                    <Tag
                                      key={index}
                                      color={getRandomColor(index)}
                                      closable
                                      onClose={() => {
                                        let arr = summaries;
                                        arr.splice(index, 1);
                                        setSummaries([...arr]);
                                      }}
                                    >
                                      {each}
                                    </Tag>
                                  ))}
                                </div>
                                <Input
                                  onChange={(e) => {
                                    setSummaryField(e.target.value);
                                  }}
                                  size="large"
                                  onKeyPress={(e) => {
                                    if (
                                      e.key === "Enter" &&
                                      summaryField?.length > 0
                                    ) {
                                      saveSummary(e);
                                    }
                                  }}
                                  value={summaryField}
                                  placeholder="Write Summary here..."
                                  suffix={
                                    <Button
                                      type="primary"
                                      icon={<EnterOutlined />}
                                      className="th-12"
                                      size="small"
                                      onClick={saveSummary}
                                      hidden={summaryField?.length == 0}
                                    >
                                      Save
                                    </Button>
                                  }
                                />
                                <div className="th-12">
                                  Press enter to save!
                                </div>

                                {summaryTagList?.map((each) => (
                                  <Tag
                                    color="blue"
                                    className="mt-1"
                                    onClick={() => {
                                      setSummaries([...summaries, each]);
                                    }}
                                  >
                                    {each}
                                  </Tag>
                                ))}
                              </div>
                            </div>
                          </div>
                          {/* <Divider /> */}
                        </div>
                      </>
                    )}

                    {currentStep == 1 && (
                      <div className="border th-br-10  px-2 pb-2 w-100 shadow-sm">
                        <div className="d-flex justify-content-between ">
                          <SectionHeader
                            title={"Medicines"}
                            icon={<i className="fas fa-pills"></i>}
                            iconBgColor={"#D43B15"}
                            iconColor={"#fff"}
                          />
                        </div>
                        <div
                          style={{
                            overflowX: "auto",
                          }}
                        >
                          <div
                            className={`my-2 rounded`}
                            style={{ flexWrap: "wrap" }}
                          >
                            {preLoadedPresMedicineList?.map((each, index) => (
                              <Tag
                                key={each + index}
                                className="my-1"
                                color={getRandomColor(index)}
                                onClick={() => {
                                  onMedicineSelect(each?.value, each);
                                }}
                              >
                                {each?.data?.product_name}
                              </Tag>
                            ))}
                          </div>
                          <div
                            className="d-flex justify-content-end"
                            style={{ gap: 2 }}
                          >
                            {prescription.length > 0 && (
                              <div className="">
                                <Tag
                                  onClick={() => {
                                    setMedicineNameModal(true);
                                  }}
                                  color="red"
                                  className="th-14 py-1 th-br-5 th-pointer"
                                  icon={<PlusOutlined />}
                                >
                                  Group Selected Medicines
                                </Tag>
                              </div>
                            )}
                            <Tag
                              onClick={() => {
                                setShowMedicineGroup(true);
                              }}
                              className="py-1 th-14 th-pointer"
                              icon={<i className="fas fa-tablets pr-2"></i>}
                            >
                              Select Medicine Group
                            </Tag>
                          </div>
                          {prescription?.length > 0 && (
                            <DragDropContext onDragEnd={handleOnDragEnd}>
                              <Droppable droppableId="prescriptionTable">
                                {(provided) => (
                                  <table
                                    className="w-100"
                                    style={{
                                      width: "100%",
                                      whiteSpace: "nowrap",
                                    }}
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                  >
                                    <thead>
                                      <tr>
                                        <th style={{ width: "5%" }}>Type</th>
                                        <th style={{ width: "20%" }}>
                                          Drug & Composition
                                        </th>
                                        <th style={{ width: "20%" }}>
                                          Route of Administration
                                        </th>
                                        <th style={{ width: "15%" }}>
                                          Dosage frequency
                                          {/* <span style={{ color: "red" }}>*</span> */}
                                        </th>
                                        <th style={{ width: "25%" }}>
                                          Instruction
                                          {/* <span style={{ color: "red" }}>*</span> */}
                                        </th>
                                        <th style={{ width: "15%" }}>
                                          Duration
                                          {/* <span style={{ color: "red" }}>*</span> */}
                                        </th>
                                        <th></th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {prescription?.map((each, index) => (
                                        <Draggable
                                          key={index}
                                          draggableId={`${index}`}
                                          index={index}
                                        >
                                          {(provided) => (
                                            <MedicineMetrics
                                              setPrescription={setPrescription}
                                              prescription={prescription}
                                              key={index}
                                              medicine={each}
                                              index={index}
                                              handleRemovePrescrip={
                                                handleRemovePrescrip
                                              }
                                              providedProps={provided}
                                            />
                                          )}
                                        </Draggable>
                                      ))}
                                    </tbody>
                                  </table>
                                )}
                              </Droppable>
                            </DragDropContext>
                          )}
                          <AutoComplete
                            className="w-100 my-2"
                            value={value}
                            options={options}
                            style={{ width: 200 }}
                            onSelect={onMedicineSelect}
                            placeholder="Search Drug..."
                            onChange={(newValue) => {
                              setValue(newValue);
                            }}
                            onKeyPress={(e) => {
                              if (
                                e.key === "Enter" &&
                                value.length > 0 &&
                                options.length === 0
                              ) {
                                setOpenDrawer(true);
                                form.setFieldValue("product_name", value);
                              }
                            }}
                            suffixIcon={
                              medicineSearching ? (
                                <Spin />
                              ) : (
                                <Button
                                  type="primary"
                                  size="small"
                                  hidden={
                                    options.length !== 0 || value.length === 0
                                  }
                                  onClick={() => {
                                    setOpenDrawer(true);
                                    form.setFieldValue("product_name", value);
                                  }}
                                  style={{ pointerEvents: "auto" }}
                                >
                                  Save
                                </Button>
                              )
                            }
                          />

                          {medicinalNote.show ? (
                            <TextArea
                              allowClear={{
                                clearIcon: (
                                  <CloseCircleFilled
                                    onClick={() => {
                                      setMedicinalNote({
                                        show: false,
                                        note: "",
                                      });
                                    }}
                                  />
                                ),
                              }}
                              onChange={(e) =>
                                setMedicinalNote((prev) => ({
                                  ...prev,
                                  note: e.target.value,
                                }))
                              }
                              placeholder="Medicinal Note"
                            />
                          ) : (
                            <Tag
                              onClick={() => {
                                setMedicinalNote({
                                  show: true,
                                  note: "",
                                });
                              }}
                              color="purple"
                              className="th-14 py-1 th-br-5 th-pointer"
                              icon={<i className="far fa-file pr-2"></i>}
                            >
                              Add Notes
                            </Tag>
                          )}
                        </div>
                      </div>
                    )}

                    {/* {currentStep == 2 && (
                  <div className="mb-4 border rounded th-bg-grey-1 p-2">
                    <h5 className="">Files</h5>

                    <div className="d-flex justify-content-around align-items-center">
                      <Upload
                        {...props}
                        data={{ key: "files" }}
                        showUploadList={false}
                      >
                        <Button loading={fileLoading} icon={<UploadOutlined />}>
                          Click to Upload
                        </Button>
                      </Upload>
                    </div>
                    <div className="row">
                      {files?.length == 0 ? (
                        <div className="d-flex justify-content-center py-3 w-100">
                          <Empty description={"Start Uploading Files"} />
                        </div>
                      ) : (
                        files?.map((each) => {
                          let fileType = each?.split(".").pop();
                          let isPdf = fileType === "pdf";
                          let isImage =
                            fileType === "jpg" ||
                            fileType === "png" ||
                            fileType === "jpeg";
                          return (
                            <div className="col-md-4 col-sm-6 col-12 py-2">
                              <div className="d-flex justify-content-between align-items-center my-1">
                                <p className="m-0">{each?.split("/").pop()}</p>
                                <DeleteOutlined
                                  onClick={() => {
                                    const newFiles = files?.filter(
                                      (file) => file !== each
                                    );
                                    setFiles(newFiles);
                                  }}
                                />
                              </div>
                              {isImage && (
                                <Image
                                  src={each}
                                  className="w-100"
                                  style={{ objectFit: "contain" }}
                                />
                              )}
                              {isPdf && (
                                <a href={each} target="__blank">
                                  <img
                                    src={PdfImg}
                                    alt="pdf"
                                    width="100%"
                                    style={{
                                      maxHeight: "300px",
                                      objectFit: "contain",
                                    }}
                                  />
                                </a>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )} */}

                    {currentStep == 2 && (
                      <>
                        {/* ....Next follow up.... */}

                        <div>
                          <div className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                            <SectionHeader
                              title={"Next follow up"}
                              icon={<i className="fas fa-calendar-check"></i>}
                              iconBgColor={"#2563EB"}
                              iconColor={"#fff"}
                            />
                            <p className="mb-2 mt-2 th-12">
                              <InfoCircleOutlined /> Select one from the below
                              options
                            </p>
                            <div
                              onClick={(e) => {
                                //USING EVENT DELEGATION
                                if (e?.target?.attributes["1"]?.value) {
                                  handleSelectFollowUp(
                                    e?.target?.attributes["1"]?.value
                                  );
                                }
                              }}
                              className="date-filters d-flex flex-wrap align-items-between "
                            >
                              {followupOptions?.map(({ label, value }) => (
                                <div
                                  className={
                                    selectedFollowUp == value
                                      ? "date-filters__button-selected"
                                      : "date-filters__button bg-white"
                                  }
                                  key={value}
                                >
                                  <div
                                    className="date-filters__button__content d-flex align-items-center"
                                    value={value}
                                  >
                                    {value == -1
                                      ? selectedDate
                                        ? `${dayjs(selectedDate).format(
                                            "DD MMM YY"
                                          )}`
                                        : label
                                      : label}{" "}
                                    {value == -1 && (
                                      <i className="mx-2 fas fa-calendar-week"></i>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div className="mt-2">
                              <TextArea
                                onChange={(e) => {
                                  setFollowupNote(e.target.value);
                                }}
                                placeholder="Follow Up Note"
                                rows={3}
                                size="large"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Advice */}
                        <div className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                          <div className="d-flex mb-1 justify-content-between align-items-center ">
                            <SectionHeader
                              title={"Advice"}
                              icon={<i className="fas fa-comment-medical"></i>}
                              iconBgColor={"#15803D"}
                              iconColor={"#fff"}
                            />
                            {/* <Upload
                          {...props}
                          data={{ key: "advice" }}
                          onRemove={(file) => {
                            const newAdviceList = adviceFile?.filter(
                              (each) => !each.includes(file?.name)
                            );
                            setAdviceFile(newAdviceList);
                          }}
                        >
                          <Button icon={<UploadOutlined />} />
                        </Upload>{" "} */}
                          </div>
                          <div>
                            <div
                              className={`my-2 rounded`}
                              style={{ flexWrap: "wrap" }}
                            >
                              {advice?.map((each, index) => (
                                <Tag
                                  key={each + index}
                                  color={getRandomColor(index)}
                                  closable
                                  onClose={() => {
                                    let arr = advice;
                                    arr.splice(index, 1);
                                    setAdvice([...arr]);
                                  }}
                                >
                                  {each}
                                </Tag>
                              ))}
                            </div>
                            <Input
                              onChange={(e) => {
                                setAdviceField(e.target.value);
                              }}
                              size="large"
                              onKeyPress={(e) => {
                                if (
                                  e.key === "Enter" &&
                                  adviceField?.length > 0
                                ) {
                                  saveAdvice(e);
                                }
                              }}
                              value={adviceField}
                              placeholder="Write Advice here..."
                              suffix={
                                <Button
                                  type="primary"
                                  icon={<EnterOutlined />}
                                  className="th-12"
                                  size="small"
                                  onClick={saveAdvice}
                                  hidden={adviceField?.length == 0}
                                >
                                  Save
                                </Button>
                              }
                            />
                            <div className="th-12">Press enter to save!</div>

                            {adviceTagList?.map((each) => (
                              <Tag
                                color="blue"
                                className="mt-1"
                                onClick={(e) => {
                                  e.preventDefault();
                                  setAdvice([...advice, each]);
                                }}
                              >
                                {each}
                              </Tag>
                            ))}
                          </div>
                        </div>

                        {/* .....Special instruction....... */}

                        <div className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                          <div className="d-flex mb-1 justify-content-between align-items-center ">
                            <SectionHeader
                              title={"Instructions"}
                              icon={<i className="far fa-clipboard"></i>}
                              iconBgColor={"#8B5CF6"}
                              iconColor={"#fff"}
                            />
                            {/* <Upload
                          {...props}
                          data={{ key: "instruction" }}
                          onRemove={(file) => {
                            const newInstructionList = instructionFile?.filter(
                              (each) => !each.includes(file?.name)
                            );
                            setInstructionFile(newInstructionList);
                          }}
                        >
                          <Button icon={<UploadOutlined />} />
                        </Upload>{" "} */}
                          </div>
                          <div>
                            <div
                              className={`  my-2 rounded`}
                              style={{ flexWrap: "wrap" }}
                            >
                              {instruction?.map((each, index) => (
                                <Tag
                                  key={each + index}
                                  color={getRandomColor(index)}
                                  closable
                                  onClose={() => {
                                    let arr = instruction;
                                    arr.splice(index, 1);
                                    setInstruction([...arr]);
                                  }}
                                >
                                  {each}
                                </Tag>
                              ))}
                            </div>
                            <div className="position-relative">
                              <TextArea
                                size="large"
                                rows={4}
                                onChange={(e) => {
                                  setInstructionField(e.target.value);
                                }}
                                onKeyPress={(e) => {
                                  if (
                                    e.key === "Enter" &&
                                    instructionField?.length > 0
                                  ) {
                                    saveInstruction(e);
                                  }
                                }}
                                value={instructionField}
                                placeholder="Write Instruction here..."
                              />
                              <Button
                                type="primary"
                                icon={<EnterOutlined />}
                                className="th-12 position-absolute"
                                size="small"
                                onClick={saveInstruction}
                                style={{
                                  top: "10px",
                                  right: "11px",
                                }}
                                hidden={instructionField?.length == 0}
                              >
                                Save
                              </Button>
                            </div>
                            <div className="th-12">Press enter to save!</div>

                            {instructionTagList?.map((each) => (
                              <Tag
                                color="blue"
                                onClick={() => {
                                  setInstruction([...instruction, each]);
                                }}
                              >
                                {each}
                              </Tag>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {currentStep == 3 && (
                      <>
                        {/* .....Lab Test..... */}

                        <div className="mb-4 border th-br-10  px-2 pb-2 w-100 shadow-sm">
                          <div className="d-flex flex-column mb-1 ">
                            <SectionHeader
                              title={"Diagnostics"}
                              icon={<i className="fas fa-vial"></i>}
                              iconBgColor={"#0369A1"}
                              iconColor={"#fff"}
                            />
                            <div className="mt-2 d-flex gap-3 flex-wrap">
                              {labTest?.map((each, index) => (
                                <Tooltip title={each?.synonyms}>
                                  <Tag
                                    color={getRandomColor(index)}
                                    key={each?.id}
                                    closable
                                    onClose={() => {
                                      handleRemoveLabTest(each?.id);
                                    }}
                                  >
                                    {each?.name}
                                  </Tag>
                                </Tooltip>
                              ))}
                            </div>
                            <AutoComplete
                              className="w-100 my-2"
                              value={labTestFieldValue}
                              options={labTestOptions}
                              style={{ width: 200 }}
                              size="large"
                              onSelect={(e, val) => {
                                onLabTestSelect(val?.data);
                              }}
                              placeholder="Search Labtest Name..."
                              onChange={(newValue) => {
                                setLabTestFieldValue(newValue);
                              }}
                            />
                          </div>
                          <div>
                            {mostUsedLabTests?.map((each) => {
                              let selected =
                                labTest?.filter((e) => e.id === each?.data?.id)
                                  ?.length > 0;
                              return (
                                <Tooltip title={each?.data?.synonyms}>
                                  <Tag
                                    className="m-1 "
                                    color={selected ? "" : "blue"}
                                    value={each?.data?.name}
                                    onClick={() => {
                                      if (!selected)
                                        onLabTestSelect(each?.data);
                                    }}
                                  >
                                    {each?.data?.name}
                                  </Tag>
                                </Tooltip>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
              {/* <div
                style={{
                  bottom: 0,
                }}
                className="position-absolute w-100 p-2 th-bg-white border th-br-5 d-flex justify-content-between align-items-center flex-wrap mb-2"
              >
                {!templateSelected && (
                  <Tag
                    className="th-14 py-1 th-br-5 th-pointer"
                    color="volcano"
                    icon={<FilePdfOutlined />}
                    onClick={() => {
                      setTemplateDrawer(true);
                    }}
                  >
                    Use Template
                  </Tag>
                )}
                <div className=" d-flex  text-right ">
                  {currentStep == 0 && (
                    <Popconfirm
                      title="Are you sure you want to exit this page?"
                      okText="Yes"
                      onConfirm={() => {
                        navigate(`/patient-profile`);
                      }}
                    >
                      <Button className="mr-3" icon={<LogoutOutlined />} danger>
                        Exit
                      </Button>
                    </Popconfirm>
                  )}
                  {currentStep !== 0 && (
                    <Button
                      onClick={() => {
                        setCurrentStep((prev) => prev - 1);
                      }}
                      icon={<LeftOutlined />}
                      className="mr-3"
                    >
                      Previous
                    </Button>
                  )}
                  <Button
                    // className="mx-3"
                    loading={submitLoading}
                    onClick={() => {
                      if (validateStep()) {
                        if (currentStep == 3) {
                          setPreviewModal(true);
                        } else {
                          setCurrentStep((prev) => prev + 1);
                        }
                      }
                    }}
                    type="primary"
                    icon={
                      currentStep == 5 ? <SendOutlined /> : <RightOutlined />
                    }
                  >
                    {currentStep == 5 ? "Preview & Submit" : "Next"}
                  </Button>
                </div>
              </div> */}
            </div>
          </div>
          {/*--- PRESCRIPTION ----*/}
        </div>
      )}
      <Modal
        open={patientModal}
        onCancel={() => {
          if (!patient) {
            navigate("/");
          }
          setPatientModal(false);
        }}
        style={{ top: "20px" }}
        title={<h5>Select Patient</h5>}
        footer={null}
        centered={false}
        className="th-full-screen-modal"
        width={window.innerWidth > 1000 ? 700 : window.innerWidth - 10}
      >
        <div className="my-3">
          <Input
            onChange={(e) => {
              setSearch(e.target.value);
            }}
            size="large"
            placeholder="Search by contact"
            suffix={
              <Button
                className=""
                icon={<SearchOutlined />}
                onClick={() => handleSearchPatient({ contact: search })}
                type="primary"
              >
                Search
              </Button>
            }
          />
        </div>
        <Table
          dataSource={patientList}
          loading={patientLoading}
          columns={columns}
          pagination={{ pageSize: 6 }}
        />
      </Modal>
      <Modal
        open={historyModal}
        onCancel={() => {
          setHistoryModal(false);
        }}
        title={"Prescription History"}
        width={window.innerWidth}
        className="th-full-screen-modal"
        footer={null}
      >
        {noData ? (
          <Empty />
        ) : (
          <Collapse
            bordered={false}
            defaultActiveKey={[]}
            expandIcon={({ isActive }) => (
              <CaretRightOutlined rotate={isActive ? 90 : 0} />
            )}
            items={getHistoryItems(history)}
          />
        )}
      </Modal>
      <Drawer
        title={"Add Drug"}
        closable={false}
        onClose={onDrawerClose}
        open={openDrawer}
        footer={[
          <Button className="mr-2" onClick={onDrawerClose}>
            Cancel
          </Button>,
          <Button type="primary" htmlType="submit" form="addDrugForm">
            Submit
          </Button>,
        ]}
      >
        <Form
          name="addDrugForm"
          form={form}
          onFinish={addDrugHandler}
          layout="vertical"
        >
          <Form.Item
            label="Product Name"
            placeholder="Product Name"
            name="product_name"
            rules={[{ required: true, message: "Please enter Product Name!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Manufacturer"
            placeholder="Manufacturer"
            name="manufacturer"
            rules={[{ message: "Please enter Manufacturer !" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Drug Form"
            placeholder="Drug Form"
            name="drug_form"
            rules={[{ required: true, message: "Please enter Drug Form!" }]}
          >
            <Input type="text" />
          </Form.Item>
          <Form.Item
            label="Composition Name"
            placeholder="Composition Name"
            name="composition_name"
            rules={[
              { required: true, message: "Please enter Composition Name!" },
            ]}
          >
            <TextArea rows={3} />
          </Form.Item>

          <Form.Item
            label="Shedule"
            name="shedule"
            rules={[{ message: "Please enter Shedule!" }]}
          >
            <Input type="text" />
          </Form.Item>

          <Form.Item
            label="Therapeutic Class"
            name="therapeutic_class"
            rules={[{ message: "Please enter Therapeutic Class!" }]}
          >
            <Input type="text" />
          </Form.Item>

          <Form.Item
            label="Prescription"
            name="prescription"
            rules={[{ message: "Please enter Prescription!" }]}
          >
            <Input type="text" />
          </Form.Item>

          <Form.Item
            label="Route Of Administration"
            name="route_of_administration"
            rules={[
              {
                message: "Please enter Route Of Administration!",
              },
            ]}
          >
            <Input type="text" />
          </Form.Item>

          <Form.Item
            label="Intake"
            name="intake"
            rules={[{ message: "Please enter Intake!" }]}
          >
            <Input type="text" />
          </Form.Item>

          <Form.Item
            label="Storage"
            name="storage"
            rules={[{ message: "Please enter Storage!" }]}
          >
            <Input type="text" />
          </Form.Item>
          {/*  */}
        </Form>
      </Drawer>
      <Modal
        open={showDetails}
        title={null}
        closeIcon={null}
        onCancel={() => {
          setShowDetails(false);
        }}
        footer={[
          <Button
            onClick={() => {
              setShowDetails(false);
            }}
          >
            Cancel
          </Button>,
          <Button
            danger
            onClick={() => {
              form.resetFields();
            }}
            icon={<DeleteOutlined />}
          >
            Clear
          </Button>,
          <Button htmlType="submit" form="vitalForm" type="primary">
            Submit
          </Button>,
        ]}
      >
        <Form
          id={"vitalForm"}
          onFinish={updateVitals}
          form={form}
          layout="vertical"
        >
          <div className="d-flex w-100 th-bg-grey-1 th-br-10 p-2">
            <div className="">
              {patient?.avatar ? (
                <Avatar size={60} src={patient?.avatar} />
              ) : (
                <Avatar size={60} icon={<UserOutlined />} />
              )}
            </div>
            <div className="d-flex justify-content-between">
              <div className="px-3">
                <h6 className="m-0 text-capitalize">
                  {[
                    patient?.prefix ? mapPatientPrefix[patient?.prefix] : "",
                    patient?.first_name ?? "",
                    patient?.last_name ?? "",
                  ]?.join(" ")}
                </h6>
                <div className="d-flex flex-column  alilgn-items-center ">
                  <p className="m-0">
                    Age :{" "}
                    {patient?.dob ? calculateAge(patient?.dob) : patient?.age}{" "}
                  </p>
                  <p className="m-0 text-capitalize">Sex : {patient?.gender}</p>
                </div>
              </div>
              <div className="col-md-8">
                <Input
                  className="w-100"
                  value={vitalSign?.referred_by}
                  onChange={(e) =>
                    setVitalSign({ ...vitalSign, referred_by: e.target.value })
                  }
                  placeholder="Referred By"
                />
              </div>
            </div>
          </div>

          <div
            style={{
              maxHeight: "300px",
              overflowY: "scroll",
            }}
            className="row align-items-center mt-3"
          >
            <div className="col-md-12">
              <p className=" th-16 th-fw-500">Primary Sign</p>
            </div>
            <div className="col-md-6">
              <Form.Item
                label="Weight(Kg)"
                name="weight"
                rules={[
                  {
                    required: true,
                  },
                  {
                    validator(_, value) {
                      if (value && value > 700) {
                        return Promise.reject(
                          "Weight cannot be greater than 700"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                name={"pulse"}
                label="Pulse(Heart beat / min)"
                rules={[
                  {
                    validator(_, value) {
                      if (value && (value < 10 || value > 200)) {
                        return Promise.reject(
                          "Pulse should be between 10 & 200"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                label="Systolic BP"
                name={"low_bp"}
                rules={[
                  {
                    validator(_, value) {
                      if (value && (value < 50 || value > 300)) {
                        return Promise.reject(
                          "Systolic BP should be between 50 & 300"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                label="Diastolic BP"
                name={"high_bp"}
                rules={[
                  {
                    validator(_, value) {
                      if (value && (value < 25 || value > 200)) {
                        return Promise.reject(
                          "Diastolic BP should be between 25 & 200"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>

            <div className="col-md-6">
              <Form.Item name={"temperature"} label="Body Temperature(°F)">
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                label="Respiratory Rate (Breaths/min)"
                name={"respiratory_rate"}
                rules={[
                  {
                    validator(_, value) {
                      if (value && (value < 10 || value > 70)) {
                        return Promise.reject(
                          "Respiration rate should be between 10 & 70"
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item label={"Height"} name="height">
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                label={"Height Unit"}
                initialValue="feet"
                name="height_unit"
              >
                <Select className="w-100" defaultValue={"feet"}>
                  <Select.Option value="feet">feet</Select.Option>
                  <Select.Option value="cm">cm</Select.Option>
                  <Select.Option value="m">m</Select.Option>
                </Select>
              </Form.Item>
            </div>
            <div className="col-md-12">
              <p className=" th-16 th-fw-500">Other Signs</p>
            </div>
            <div className="col-md-6">
              <Form.Item name={"menstrual"} label="Menstrual cycle(/MC)">
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item
                name={"glucose_level"}
                label="Blood Glucose level(mg/dL)"
              >
                <InputNumber className="w-100" />
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item name={"blood_group"} label="Blood Group">
                <Select allowClear placeholder="Blood Group" className="w-100">
                  <Select.Option value="a+">A+</Select.Option>
                  <Select.Option value="a-">A-</Select.Option>
                  <Select.Option value="b+">B+</Select.Option>
                  <Select.Option value="b-">B-</Select.Option>
                  <Select.Option value="o+">O+</Select.Option>
                  <Select.Option value="o-">O-</Select.Option>
                  <Select.Option value="ab+">AB+</Select.Option>
                  <Select.Option value="ab-">AB-</Select.Option>
                </Select>
              </Form.Item>
            </div>
            <div className="col-md-6">
              <Form.Item label="Allergy" name="allergy">
                <Input className="w-100" placeholder="Allergy" />
              </Form.Item>
            </div>

            <div className="col-md-6">
              <Form.Item name="medical_history" label="Medical History">
                <Space.Compact className="w-100">
                  <Input
                    value={medicalHistoryInput}
                    onChange={(e) => {
                      setMedicalHistoryInput(e.target.value);
                    }}
                  />
                  <Button
                    onClick={() => {
                      if (!medicalHistoryInput) {
                        return;
                      }
                      setVitalSign({
                        ...vitalSign,
                        medical_history:
                          vitalSign?.medical_history == null
                            ? `${medicalHistoryInput}`
                            : `${vitalSign?.medical_history},${medicalHistoryInput}`,
                      });
                      setMedicalHistoryInput("");
                    }}
                    // size="large"
                    type="primary"
                  >
                    Add
                  </Button>
                </Space.Compact>
                <div className="d-flex flex-wrap gap-3">
                  {vitalSign?.medical_history
                    ?.split(",")
                    ?.map((item, index) => {
                      return (
                        <Tag
                          key={item}
                          color="#7594D1"
                          closable
                          className="my-2"
                          onClose={(e) => {
                            let updatedMedicalHistoryList =
                              vitalSign?.medical_history
                                ?.split(",")
                                ?.filter((each) => each != item);

                            setVitalSign({
                              ...vitalSign,
                              medical_history:
                                updatedMedicalHistoryList?.length > 0
                                  ? updatedMedicalHistoryList?.join(",")
                                  : null,
                            });
                          }}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          {item}
                        </Tag>
                      );
                    })}
                </div>
              </Form.Item>
            </div>
          </div>
        </Form>
      </Modal>
      <AnatomyDrawer
        showAnatomyDrawer={showAnatomyDrawer}
        setShowAnatomyDrawer={setShowAnatomyDrawer}
      />
      <TemplateDrawer
        open={templateDrawer}
        onClose={() => {
          setTemplateDrawer(false);
        }}
        handleSelectTemplate={handleSelectTemplate}
      />
      <Modal
        open={followUpDateModal}
        title={
          <div
            className="d-flex justify-content-between align-items-center
          "
          >
            <div>Select Follow Up Date</div>
            <CalendarOutlined />
          </div>
        }
        closable={false}
        closeIcon={null}
        footer={null}
      >
        <Calendar
          onChange={(e) => {
            setSelectedDate(e);
            setFollowUpDateModal(false);
          }}
          fullscreen={false}
        />
      </Modal>
      {limitExceedModal && (
        <LimitExceedModal
          open={limitExceedModal}
          onClose={() => {
            setLimitExceedModal(false);
          }}
        />
      )}
      {paymentModal && (
        <PaymentModal
          open={paymentModal}
          onClose={() => setPaymentModal(false)}
          appointment={location?.state?.appointmentDetails}
          successCallBack={() => {}}
          // showAppointmentType={details?.is_clinic_booking}
        />
      )}
      <PostPrescriptionGenerationModal
        open={prescriptionGeneratedModal}
        handleNavigatePostCompletion={handleNavigatePostCompletion}
      />
      <SymptomSeverityModal
        modalData={symptomSeverityModalData}
        onClose={() => {
          setSymptomSeverityModalData((prev) => ({
            open: false,
            symptom: null,
            symptomData: null,
            severityData: {
              note: "",
              facing_since: "",
              severity: "",
            },
          }));
        }}
        setSymptomSeverityData={setSymptomSeverityData}
      />
      <Modal
        open={medicineNameModal}
        onCancel={() => {
          setMedicineNameModal(false);
        }}
        // title="Save Template"
        title={
          <div className="pr-5 d-flex justify-content-between  align-items-center  ">
            <div className="mr-3">Save Meidicine Template</div>
          </div>
        }
        okText="Save"
        okButtonProps={{
          htmlType: "submit",
          form: "templateForm",
          type: "primary",
          loading: medicineTemplateLoading,
        }}
      >
        <Form
          layout="vertical"
          form={form}
          id="templateForm"
          onFinish={({ title }) => {
            saveAsMedicineTemplate(title);
          }}
        >
          <Form.Item
            name="title"
            label="Save As"
            rules={[{ required: true, message: "Title is required" }]}
          >
            <Input placeholder="Save as" className="w-100" />
          </Form.Item>
        </Form>
      </Modal>
      {showMedicineGroup && (
        <MedicineTemplateDrawer
          open={showMedicineGroup}
          onClose={() => setShowMedicineGroup(false)}
          handleSelectTemplate={handleSelectMedicineTemplate}
          selectedMedicineGroups={selectedMedicineGroup}
        />
      )}
    </div>
  );
}

export default PrescriptionModel;
