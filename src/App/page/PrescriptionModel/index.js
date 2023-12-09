import {
  CaretRightOutlined,
  CloseOutlined,
  DeleteOutlined,
  DownOutlined,
  HistoryOutlined,
  LeftOutlined,
  MinusOutlined,
  PlusOutlined,
  RightOutlined,
  SearchOutlined,
  SendOutlined,
} from "@ant-design/icons";
import {
  Input,
  Button,
  Select,
  Tag,
  Radio,
  Divider,
  AutoComplete,
  Upload,
  message,
  DatePicker,
  InputNumber,
  Form,
  Modal,
  Table,
  Space,
  Steps,
  Image,
  Collapse,
  Empty,
  Drawer,
  Tooltip,
  Popover,
} from "antd";

import { UploadOutlined, UserOutlined } from "@ant-design/icons";
import axios from "axios";
import React, { useEffect, useState, useRef } from "react";
import dayjs from "dayjs";
import { Avatar } from "antd";
import { useData } from "../../../context/data-context";
import PrescriptionPreview from "./PrescriptionPreview";
import ReactDOMServer from "react-dom/server";
import welldone from "../../assest/images/welldone.png";
import PdfImg from "../../assest/images/pdf.png";
import { useLocation, useNavigate } from "react-router-dom";
import moment from "moment";
import TextArea from "antd/es/input/TextArea";
import { useAuth } from "../../../context/auth-context";
// import Webcam from "react-webcam";

function PrescriptionModel() {
  const { Option } = Select;
  const [form] = Form.useForm();

  const formRef = useRef();
  const navigate = useNavigate();
  const location = useLocation();
  const dataValue = useData();
  const authData = useAuth();
  const currUserData = authData?.currUser;
  const pageSize = dataValue?.dataState?.pageSize;
  const layoutMargin = dataValue?.dataState?.layoutTopMargin;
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
  const [routeText, setRouteText] = useState(false);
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
  });
  const [newSymptom, setNewSymptom] = useState();
  const [symptomRowCount, setSymptomRowCount] = useState(0);
  const [symptomFieldValue, setSymptomFieldValue] = useState("");
  const [symptomOptions, setSymptomOptions] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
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
  const [diagnosis, setDiagnosis] = useState([]);
  const [diagnosisOptions, setDiagnosisOptions] = useState([]);
  const [diagnosisTagList, setDiagnosisTagList] = useState([]);
  const [diagnosisFile, setDiagnosisFile] = useState([]);

  const [prescription, setPrescription] = useState([]);
  const [options, setOptions] = useState([]);
  const [value, setValue] = useState("");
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
  const [instructionChoices, setInstructionChoices] = useState([]);
  const [dosageChoices, setDosageChoices] = useState([]);
  const [routeChoices, setRouteChoices] = useState([]);

  const [openDrawer, setOpenDrawer] = useState(false);

  const mostUsedSymptoms = [
    "Headache",
    "Fever",
    "Chills",
    "Cough",
    "Fatigue",
    "Sore throat",
    "Muscle aches",
    "Nausea",
    "Vomiting",
    "Diarrhea",
    "Dizziness",
    "Runny nose",
    "Nasal congestion",
    "Sneezing",
    "Abdominal pain",
    "Constipation",
    "Loss of appetite",
    "Injury & Bleeding",
    "Difficulty swallowing",
    "Heartburn",
    "Painful urination",
    "Back pain",
    "Dehydration",
    "Weakness or numbness",
  ];

  useEffect(() => {
    if (location?.state?.patient) {
      setPatient(location?.state?.patient);
      console.log({ weight: location?.state?.patient });
      setVitalSign({
        weight: location?.state?.patient?.weight,
        high_bp: location?.state?.patient?.high_bp,
        low_bp: location?.state?.patient?.low_bp,
        temperature: location?.state?.patient?.temperature,
        pulse: location?.state?.patient?.pulse,
        respiratory_rate: location?.state?.patient?.respiratory_rate,
        height: location?.state?.patient?.height,
        height_unit: location?.state?.patient?.height_unit,
        menstrual: location?.state?.patient?.menstrual,
        glucose_level: location?.state?.patient?.glucose_level,
        blood_group: location?.state?.patient?.blood_group,
      });
      setPatientModal(false);
    } else {
      setPatientModal(true);
    }
    fetchMedicineSettings();
  }, []);
  const [selectedDate, setSelectedDate] = useState(dayjs());
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (value?.length > 2) {
        handleSearch(value);
      }
    }, 300);
    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when value changes
  }, [value]);

  const fetchMedicineSettings = () => {
    const { selectedDoctor } = dataValue?.dataState;
    axios.get("apiV1/medicine-settings/").then((response) => {
      setInstructionChoices(
        response.data?.filter(
          (e) =>
            e?.setting_type === "instruction" &&
            (e?.doctor == selectedDoctor || !e?.doctor)
        )
      );
      setDosageChoices(
        response.data?.filter(
          (e) =>
            e?.setting_type === "dosage_frequency" &&
            (e?.doctor == selectedDoctor || !e?.doctor)
        )
      );
      setRouteChoices(
        response.data?.filter(
          (e) =>
            e?.setting_type === "route_of_administration" &&
            (e?.doctor == selectedDoctor || !e?.doctor)
        )
      );
    });
  };

  const handleSearch = (searchText) => {
    axios
      .get(`apiV1/medicine-catlog/?search=${searchText}`)
      .then((res) => {
        const options = res?.data?.map((each) => {
          return {
            value: each?.product_name,
            data: each,
          };
        });
        setOptions(options);
      })
      .catch((err) => console.log(err));
  };
  const onSelect = (selectedValue, selectedDrug) => {
    setValue(selectedValue);
    setPrescription([
      ...prescription,
      {
        id: selectedDrug?.data?.id,
        drug_name: selectedValue,
        type: selectedDrug?.data?.drug_form,
        composition_name: selectedDrug?.data?.composition_name,
        number_of_tablets: null,
        frequency: "",
        frequency_obj: "",
        Intake: "",
        Intake_obj: "",
        durationNumber: null,
        duration: "",
        new_dosage: "",
        new_route: "",
        new_route_type: "",
        new_route_sub_type: "",
        new_instruction: "",
        route_of_administration: "",
        route_obj: "",
      },
    ]);
    setValue("");
    setOptions([]);
  };

  const handleRemovePrescrip = (index) => {
    const updatedRowStates = [...prescription];
    updatedRowStates.splice(index, 1);
    setPrescription(updatedRowStates);
    setRowCount(rowCount - 1);
  };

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
        handleDiagnosisSearch(diagnosisField);
      }
    }, 300);

    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when symptomFieldValue changes
  }, [diagnosisField]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (routeText?.length > 2) {
        handleRouteSearch(routeText);
      }
    }, 300);

    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when symptomFieldValue changes
  }, [routeText]);

  const handleRouteSearch = (route) => {
    let params = {
      search: route,
      setting_type: "route_of_administration",
    };
    axios
      .get(`apiV1/medicine-settings/`, { params: { ...params } })
      .then((res) => {
        setRouteChoices(res.data);
      })
      .catch((err) => console.log(err));
  };

  const handleSymptomSearch = (searchText) => {
    axios
      .get(
        `apiV1/symptomes-catlog/?search=${searchText}&branch=${dataValue?.dataState?.selectedBranch}`
      )
      .then((res) => {
        const options = res?.data?.map((each) => {
          return {
            value: each?.symptomes,
            data: each,
          };
        });
        setSymptomOptions(options);
      })
      .catch((err) => console.log(err));
  };

  const onSymptomSelect = (selectedValue, selectedDrug) => {
    setSymptomFieldValue(selectedValue);
    setSymptoms([...symptoms, selectedValue]);
    setSymptomFieldValue("");
    setSymptomOptions([]);
  };

  const handleRemoveSymptoms = (index) => {
    const updatedRowStates = [...symptoms];
    updatedRowStates.splice(index, 1);
    setSymptoms(updatedRowStates);
    setSymptomRowCount(symptomRowCount - 1);
  };

  const handleRemoveDiagnosis = (index) => {
    const updatedRowStates = [...diagnosis];
    updatedRowStates.splice(index, 1);
    setDiagnosis(updatedRowStates);
  };

  const handleDiagnosisSearch = (searchText) => {
    axios
      .get(
        `apiV1/symptomes-catlog/?search=${searchText}&branch=${dataValue?.dataState?.selectedBranch}`
      )
      .then((res) => {
        const options = res?.data?.map((each) => {
          return {
            value: each?.symptomes,
            data: each,
          };
        });
        setDiagnosisOptions(options);
      })
      .catch((err) => console.log(err));
  };

  const onDiagnosisSelect = (selectedValue, selectedDrug) => {
    // setDiagnosisField(selectedValue);
    setDiagnosis([...diagnosis, selectedValue]);
    setDiagnosisField("");
    setDiagnosisOptions([]);
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (labTestFieldValue?.length > 2) {
        handleLabTestSearch(labTestFieldValue);
      }
    }, 300);

    return () => clearTimeout(debounceTimer); // Clear the timer on unmount or when labTestFieldValue changes
  }, [labTestFieldValue]);

  const handleLabTestSearch = (searchText) => {
    axios
      .get(`apiV1/lab-test-catlog/?search=${searchText}`)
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
    setLabTestOptions([]);
  };

  const handleRemoveLabTest = (index) => {
    const updatedRowStates = [...labTest];
    updatedRowStates.splice(index, 1);
    setLabTest(updatedRowStates);
    setLabTestRowCount(labTestRowCount - 1);
  };

  const handlePropertyChange = (index, property, value, object) => {
    const updatedPrescription = [...prescription];
    updatedPrescription[index][property] = value;
    if (object) {
      if (property === "route_of_administration") {
        updatedPrescription[index]["route_obj"] = object?.obj;
      } else if (property === "frequency") {
        updatedPrescription[index]["frequency_obj"] = object?.obj;
      } else if (property === "Intake") {
        updatedPrescription[index]["Intake_obj"] = object?.obj;
      }
    }
    setPrescription(updatedPrescription);
  };

  const handleAddNewSetting = (
    index,
    property_type,
    property,
    parent,
    description
  ) => {
    const { selectedDoctor } = dataValue?.dataState;
    const updatedPrescription = [...prescription];
    let value = updatedPrescription[index][property];
    let formData = new FormData();
    formData.append("title", value);
    formData.append("setting_type", property_type);
    if (property_type === "route_of_administration") {
      formData.append("description", updatedPrescription[index][description]);
      formData.append(
        "description1",
        updatedPrescription[index]["new_route_sub_type"]
      );
    }
    formData.append("status", true);
    formData.append("doctor", selectedDoctor);
    axios
      .post(`/apiV1/medicine-settings/`, formData)
      .then((res) => {
        fetchMedicineSettings();
        updatedPrescription[index][property] = "";
        updatedPrescription[index][parent] = res.data?.id;
        if (property_type === "route_of_administration") {
          updatedPrescription[index][description] = "";
          updatedPrescription[index]["route_obj"] = res?.data;
          updatedPrescription[index]["new_route_sub_type"] = "";
        }
        setPrescription(updatedPrescription);
        message.success("Medicine setting added successfully");
      })
      .catch((res) => {
        message.error(
          res?.response?.data?.message ??
            "Medicine setting not added successfully"
        );
      });
  };

  const [nextFollowUp, setNextFollowUp] = useState(1);
  const [days, setDays] = useState(null);
  const [fileLoading, setFileLoading] = useState(false);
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

  useEffect(() => {
    if (summaries?.length === 0) {
      const summaryTagList = JSON.parse(
        localStorage.getItem("summary-taglist")
      );
      const newSummaryTagList = [...new Set(summaryTagList)];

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

  const onSubmit = () => {
    setSubmitLoading(true);
    const { selectedDoctor } = dataValue?.dataState;
    let formValue = {
      doctor: selectedDoctor,
      patient: patient?.id,
    };
    let prescriptionData = {
      symptoms: symptoms,
      symptom_file: symptomFile,
      summary: summaries,
      summary_file: summaryFile,
      observation: observations,
      observation_file: observationFile,
      diagnosis: diagnosis,
      diagnosis_file: diagnosisFile,
      prescription: prescription,
      files: files,
      advice: advice,
      advice_file: adviceFile,
      instruction: instruction,
      instruction_file: instructionFile,
      lab_test: labTest,
    };
    if (days !== null) {
      prescriptionData["next_follow_up"] = dayjs()
        .add(days, "day")
        .format("YYYY-MM-DD");
    } else {
      prescriptionData["next_follow_up"] = selectedDate.format("YYYY-MM-DD");
    }
    formValue.prescription = prescriptionData;

    axios
      .post(`/apiV1/prescription/`, formValue)
      .then((res) => {
        message.success("Prescription Created Successfully!");
        setPreviewModal(false);
        axios
          .put(`/apiV1/appointment/${patient?.appointment_id}/`, {
            is_prescription_generated: true,
          })
          .then((res) => {})
          .catch((err) => {
            console.log(err, "error");
          });
        navigate(-1);
      })
      .catch((res) => {
        message.error(res?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setSubmitLoading(false);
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

  const onChangeVitalSign = (e) => {
    setVitalSign({
      ...vitalSign,
      [e.name]: e.value,
    });
  };
  const columns = [
    {
      title: "Name",
      key: "Name",
      render: (data) => (
        <span>
          <Avatar>{data?.first_name?.substring(0, 1)}</Avatar>
          <span className="pl-2">
            {" "}
            {data?.first_name + " " + data?.last_name}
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
            selectedFormat={dataValue?.dataState?.prescriptionFormat}
            instruction={prescription?.instruction}
            tests={prescription?.lab_test}
            revisit={prescription?.next_follow_up}
            advice={prescription?.advice}
            image={`https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png`}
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
          setNoData(true);
        }
        setHistory(res?.data);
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

    formData.append("status", true);

    axios
      .post("apiV1/medicine-catlog/", formData)
      .then((res) => {
        message.success("Drug added successfully!");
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
      if (
        symptomFile?.length === 0 &&
        symptoms?.length === 0 &&
        diagnosisFile?.length === 0 &&
        diagnosis?.length === 0 &&
        summaryFile?.length === 0 &&
        summaries?.length === 0 &&
        observationFile?.length === 0 &&
        observations?.length === 0
      ) {
        message.error("Either enter summary or symptom or diagnosis!");
        return false;
      }
    } else if (currentStep === 1) {
      if (prescription.length === 0) {
        message.error("Prescribe atleast one medicine!");
        return false;
      }
      if (
        prescription?.filter(
          (each) =>
            // !each?.number_of_tablets ||
            !each?.frequency || !each?.Intake || !each?.durationNumber
        )?.length > 0
      ) {
        message.error("Each field is required against a medicine!");
        return false;
      }
    } else if (currentStep === 3) {
      if (!selectedDate && !days) {
        message.error("Schedule next followup!");
        return false;
      }
    }
    return true;
  };

  const handleAddSymptom = (source) => {
    let formData = new FormData();
    formData.append("status", true);
    formData.append("branch", dataValue?.dataState?.selectedBranch);
    formData.append(
      "symptomes",
      source === "Symptom" ? newSymptom : newDiagnosis
    );
    axios
      .post(`/apiV1/symptomes-catlog/`, formData)
      .then((response) => {
        message.success(`${source} added successfully!`);
        setNewSymptom("");
        setNewDiagnosis("");
        if (source === "Symptom") {
          onSymptomSelect(response?.data?.symptomes);
        } else {
          onDiagnosisSelect(response?.data?.symptomes);
        }
      })
      .catch((error) => {
        message.error(
          error?.response?.data?.message ?? "Something went wrong!"
        );
      });
  };
  console.log(observations, "prescription hai ye");

  return (
    <div className="">
      {/* .......Patient Info....... */}
      <div className="border rounded py-2 px-3 th-bg-grey-1 mb-2">
        {!showDetails && (
          <div className="row justify-content-center flex-wrap vital-arrordian">
            <div className=" col-md-4">
              <Avatar size={60} icon={<UserOutlined />} />
              <h5 className="mt-1 text-capitalize">
                {patient?.first_name + " " + patient?.last_name}
              </h5>
              <div className="d-flex flex-column  alilgn-items-center ">
                <p className="m-0 pb-1">Age : {patient?.age} </p>
                <p className="m-0 pb-1 text-capitalize">
                  Sex : {patient?.gender}
                </p>
                {/* <p>Address : {"Mumbai Maharastra"}</p> */}
              </div>
            </div>
            <div className="h-100 col-md-8 mt-3">
              <div className="row align-items-center">
                <div className="col-md-4 py-2">
                  <span>
                    <i className="th-grey fas fa-weight mx-2"></i>
                    {vitalSign?.weight}kg
                  </span>
                </div>
                <div className="col-md-4 py-2">
                  <span>
                    <i className="th-grey fas fa-temperature-high mx-2">
                      {vitalSign?.temperature} ° C
                    </i>
                  </span>
                </div>
                <div className="col-md-4 py-2">
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/4080/4080345.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {vitalSign?.menstrual}M/c
                  </span>
                </div>
                <div className="col-md-4 py-2">
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/811/811932.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {vitalSign?.low_bp}/{vitalSign?.high_bp} mm/hg
                  </span>
                </div>
                <div className="col-md-4 py-2">
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/2833/2833035.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {vitalSign?.respiratory_rate}/min
                  </span>
                </div>
                <div className="col-md-4 py-2">
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/3209/3209174.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {vitalSign?.glucose_level} mg/DL
                  </span>
                </div>
                <div className="col-md-4 py-2">
                  <span>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/8226/8226674.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {vitalSign?.pulse}/min
                  </span>
                </div>
                <div className="col-md-4 py-2">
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
                </div>
                <div className="col-md-4 py-2">
                  <span style={{ textTransform: "uppercase" }}>
                    <img
                      src="https://cdn-icons-png.flaticon.com/128/8879/8879089.png"
                      height={20}
                      className="mx-2"
                      alt="periods"
                    />
                    {vitalSign?.blood_group}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
        {showDetails && (
          <div className="row justify-content-center flex-wrap ">
            <div className=" col-md-4">
              <Avatar size={120} icon={<UserOutlined />} />
              <h5 className="my-2 text-capitalize">
                {patient?.first_name + " " + patient?.last_name}
              </h5>
              <div className="d-flex flex-column  alilgn-items-center ">
                <p className="m-0 pb-1">Age : {patient?.age} </p>
                <p className="m-0 pb-1 text-capitalize">
                  Sex : {patient?.gender}
                </p>
                {/* <p>Address : {"Mumbai Maharastra"}</p> */}
              </div>
            </div>
            <div className="h-100 col-md-8 mt-3">
              <h5 className="text-center">Vital Signs</h5>

              <Form layout="vertical">
                <div className="row align-items-center">
                  <div className="col-md-12">
                    <p className=" th-16 th-fw-500">Primary Sign</p>
                  </div>
                  <div className="col-md-4">
                    <Form.Item
                      label="Weight(Kg)"
                      name={"weight"}
                      rules={[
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
                      initialValue={vitalSign?.weight}
                    >
                      <InputNumber
                        onChange={(e) =>
                          onChangeVitalSign({ name: "weight", value: e })
                        }
                        name="weight"
                        className="w-100"
                        value={vitalSign.weight}
                        defaultValue={vitalSign.weight}
                        controls={false}
                      />
                    </Form.Item>
                  </div>
                  <div className="col-md-4">
                    <Form.Item label="Blood Pressure (mmHg)" name={"bp"}>
                      <div className="w-100 d-flex align-items-center justify-content-center">
                        <Form.Item
                          label=""
                          className="m-0"
                          style={{ width: "45%" }}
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
                          <InputNumber
                            onChange={(e) =>
                              onChangeVitalSign({ name: "low_bp", value: e })
                            }
                            defaultValue={vitalSign?.low_bp}
                            controls={false}
                          />
                        </Form.Item>
                        <MinusOutlined
                          style={{ fontSize: "24px", width: "10%" }}
                          rotate={100}
                        />
                        <Form.Item
                          label=""
                          className="m-0"
                          style={{ width: "45%" }}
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
                          <InputNumber
                            onChange={(e) =>
                              onChangeVitalSign({ name: "high_bp", value: e })
                            }
                            defaultValue={vitalSign?.high_bp}
                            controls={false}
                          />
                        </Form.Item>
                      </div>
                    </Form.Item>
                  </div>
                  <div className="col-md-4">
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
                      <div className="w-100 d-flex align-items-center justify-content-center">
                        <InputNumber
                          onChange={(e) =>
                            onChangeVitalSign({
                              name: "pulse",
                              value: e,
                            })
                          }
                          value={vitalSign?.pulse}
                          controls={false}
                          className="w-100"
                        />
                      </div>
                    </Form.Item>
                  </div>
                  <div className="col-md-4">
                    <Form.Item label="Body Temperature(°F)">
                      <div className="w-100 d-flex align-items-center justify-content-center">
                        <InputNumber
                          onChange={(e) =>
                            onChangeVitalSign({
                              name: "temperature",
                              value: e,
                            })
                          }
                          value={vitalSign?.temperature}
                          controls={false}
                          className="w-100"
                        />
                      </div>
                    </Form.Item>
                  </div>
                  <div className="col-md-4">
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
                      <InputNumber
                        onChange={(e) =>
                          onChangeVitalSign({
                            name: "respiratory_rate",
                            value: e,
                          })
                        }
                        defaultValue={vitalSign?.respiratory_rate}
                        controls={false}
                        className="w-100"
                      />
                    </Form.Item>
                  </div>
                  <div className="col-md-4">
                    <Form.Item label="Height">
                      <div className="d-flex align-items-center justify-content-center">
                        <InputNumber
                          onChange={(e) =>
                            onChangeVitalSign({
                              name: "height",
                              value: e,
                            })
                          }
                          value={vitalSign?.height}
                          controls={false}
                          className="w-50"
                        />
                        <Select
                          onChange={(e) =>
                            onChangeVitalSign({
                              name: "height_unit",
                              value: e,
                            })
                          }
                          value={vitalSign?.height_unit}
                          className="w-50"
                        >
                          <Option value="feet">feet</Option>
                          <Option value="cm">cm</Option>
                          <Option value="m">m</Option>
                        </Select>
                      </div>
                    </Form.Item>
                  </div>
                  <div className="col-md-12">
                    <p className=" th-16 th-fw-500">Other Signs</p>
                  </div>
                  <div className="col-md-4">
                    <Form.Item label="Menstrual cycle(/MC)">
                      <InputNumber
                        onChange={(e) =>
                          onChangeVitalSign({
                            name: "menstrual",
                            value: e,
                          })
                        }
                        value={vitalSign?.menstrual}
                        controls={false}
                        className="w-100"
                      />
                    </Form.Item>
                  </div>
                  <div className="col-md-4">
                    <Form.Item label="Blood Glucose level(mg/dL)">
                      <InputNumber
                        onChange={(e) =>
                          onChangeVitalSign({
                            name: "glucose_level",
                            value: e,
                          })
                        }
                        value={vitalSign?.glucose_level}
                        className="w-100"
                      />
                    </Form.Item>
                  </div>
                  <div className="col-md-4">
                    <Form.Item label="Blood Group">
                      <Select
                        onChange={(e) =>
                          onChangeVitalSign({
                            name: "blood_group",
                            value: e,
                          })
                        }
                        value={vitalSign?.blood_group}
                        className="w-100"
                      >
                        <Option value="a+">A+</Option>
                        <Option value="a-">A-</Option>
                        <Option value="b+">B+</Option>
                        <Option value="b-">B-</Option>
                        <Option value="o+">O+</Option>
                        <Option value="o-">O-</Option>
                        <Option value="ab+">AB+</Option>
                        <Option value="ab-">AB+</Option>
                      </Select>
                    </Form.Item>
                  </div>
                </div>
              </Form>
            </div>
          </div>
        )}
        <div className="d-flex justify-content-end">
          <Space>
            <Button
              onClick={() => {
                setHistoryModal(true);
                fetchPrescriptionHistory({
                  patient: patient?.id,
                  doctor: dataValue?.dataState?.selectedDoctor,
                });
              }}
              type="primary"
              size="small"
              icon={<HistoryOutlined />}
            >
              Prescription History
            </Button>
            <Button
              shape="circle"
              type="primary"
              size="small"
              icon={<DownOutlined rotate={showDetails ? 180 : 0} />}
              onClick={() => {
                setShowDetails((prev) => !prev);
              }}
            />
          </Space>
        </div>
      </div>

      <Steps
        current={currentStep}
        className="my-3"
        style={{ flexDirection: "row" }}
      >
        <Steps.Step
          title={<span className="pres-step-title">Clinical Notes</span>}
        />
        <Steps.Step
          title={<span className="pres-step-title">Prescription</span>}
        />
        <Steps.Step title={<span className="pres-step-title">Files</span>} />
        <Steps.Step
          title={<span className="pres-step-title">Instructions</span>}
        />
        <Steps.Step title={<span className="pres-step-title">Tests</span>} />
      </Steps>
      <div
        className="w-100"
        style={{
          height: `calc(100vh - 380px)`,
          overflowY: "scroll",
          overflowX: "hidden",
        }}
      >
        <div className="">
          <div className="w-100">
            {/* .....Clinical Notes...... */}

            {currentStep == 0 && (
              <>
                <h4 className="m-0 py-2 pt-1">Clinical Notes</h4>
                <div>
                  <div className="">
                    <div className="mb-4 border rounded th-bg-grey-1 p-2 w-100 th-bg-grey-1">
                      <div className="d-flex mb-1 justify-content-between align-items-center">
                        <h5 className="">Complaint/ Symptoms-</h5>
                        <Upload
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
                        </Upload>
                      </div>
                      <div>
                        <div
                          className={`
                ${symptoms?.length > 0 ? "border" : ""} p-2 mb-2 rounded`}
                          style={{ flexWrap: "wrap" }}
                        >
                          {symptoms?.map((each, index) => (
                            <div className="d-flex align-items-center ">
                              <div className="mx-3" key={index}>
                                &#8226; {each}
                              </div>
                              <CloseOutlined
                                onClick={() => handleRemoveSymptoms(index)}
                              />
                            </div>
                          ))}
                        </div>
                        <AutoComplete
                          className="w-100 my-2"
                          value={symptomFieldValue}
                          options={symptomOptions}
                          style={{ width: 200 }}
                          onSelect={onSymptomSelect}
                          placeholder="Search Symptoms..."
                          onChange={(newValue) => {
                            setSymptomFieldValue(newValue);
                          }}
                          dropdownRender={(menu) => (
                            <>
                              {menu}
                              <Divider
                                style={{
                                  margin: "8px 0",
                                }}
                              />
                              <Space className="w-100" direction="vertical">
                                <Input
                                  placeholder="Please enter category"
                                  value={newSymptom}
                                  onChange={(e) =>
                                    setNewSymptom(e.target.value)
                                  }
                                />
                                <Button
                                  className="w-100"
                                  icon={<PlusOutlined />}
                                  onClick={(e) => handleAddSymptom("Symptom")}
                                >
                                  Add item
                                </Button>
                              </Space>
                            </>
                          )}
                        />
                      </div>
                      <Popover
                        content={
                          <div>
                            {mostUsedSymptoms?.map((each) => (
                              <Tag
                                className="m-1 "
                                color="blue"
                                onClick={() => onSymptomSelect(each)}
                              >
                                {each}
                              </Tag>
                            ))}
                          </div>
                        }
                        title="Most Used Symptoms"
                        trigger="hover"
                        placement="left"
                        overlayStyle={{ maxWidth: "400px" }}
                      >
                        <span>Most Used Symptoms</span>
                      </Popover>
                    </div>

                    {/* Summary */}

                    <div className="mb-4 border rounded th-bg-grey-1 p-2">
                      <div className="d-flex mb-1 justify-content-between align-items-center ">
                        <h5 className="">Summary</h5>
                        <Upload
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
                        </Upload>{" "}
                      </div>
                      <div>
                        <div
                          className={` ${
                            summaries?.length > 0 ? "border" : ""
                          } p-2 mb-2 rounded`}
                          style={{ flexWrap: "wrap" }}
                        >
                          {summaries?.map((each, index) => (
                            <div className="mx-3" key={index}>
                              &#8226; {each}
                            </div>
                          ))}
                        </div>
                        <Input
                          onChange={(e) => {
                            setSummaryField(e.target.value);
                          }}
                          onKeyPress={(e) => {
                            if (e.key === "Enter" && summaryField?.length > 0) {
                              e.preventDefault();
                              setSummaries([...summaries, summaryField.trim()]);
                              summaryTagList?.length > 0
                                ? localStorage.setItem(
                                    "summary-taglist",
                                    JSON.stringify([
                                      ...summaries,
                                      ...summaryTagList,
                                      summaryField.trim(),
                                    ])
                                  )
                                : localStorage.setItem(
                                    "summary-taglist",
                                    JSON.stringify([
                                      ...summaries,
                                      summaryField.trim(),
                                    ])
                                  );
                              setSummaryField("");
                            }
                          }}
                          value={summaryField}
                          placeholder="Write Summary here..."
                        />

                        <p className="p-0 m-0 th-4">
                          ! Press Enter for the next line
                        </p>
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

                    {/* Observation */}

                    <div className="mb-4 border rounded th-bg-grey-1 p-2">
                      <div className="d-flex mb-1 justify-content-between align-items-center ">
                        <h5 className="">Observation</h5>
                        <Upload
                          {...props}
                          data={{ key: "observation" }}
                          onRemove={(file) => {
                            const newObservationList = observationFile?.filter(
                              (each) => !each.includes(file?.name)
                            );
                            setObservationFile(newObservationList);
                          }}
                        >
                          <Button icon={<UploadOutlined />} />
                        </Upload>{" "}
                      </div>
                      <div>
                        <div
                          className={` ${
                            observations?.length > 0 ? "border" : ""
                          } p-2 mb-2 rounded`}
                          style={{ flexWrap: "wrap" }}
                        >
                          {observations?.map((each, index) => (
                            <div className="mx-3" key={index}>
                              &#8226; {each}
                            </div>
                          ))}
                        </div>

                        <Input
                          onChange={(e) => {
                            setObservationField(e.target.value);
                          }}
                          onKeyPress={(e) => {
                            if (
                              e.key === "Enter" &&
                              observationField?.length > 0
                            ) {
                              e.preventDefault();
                              setObservations([
                                ...observations,
                                observationField.trim(),
                              ]);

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
                                    JSON.stringify([
                                      ...observations,
                                      observationField.trim(),
                                    ])
                                  );
                              setObservationField("");
                            }
                          }}
                          value={observationField}
                          placeholder="Write Observation here..."
                        />
                        {observationTagList?.map((each) => (
                          <Tag
                            color="blue"
                            className="mt-1"
                            onClick={() => {
                              setObservations([...observations, each]);
                            }}
                          >
                            {each}
                          </Tag>
                        ))}
                      </div>
                    </div>

                    {/* Diagnosis */}

                    <div className="mb-4 border rounded th-bg-grey-1 p-2">
                      <div className="d-flex mb-1 justify-content-between align-items-center ">
                        <h5 className="">Diagnosis</h5>
                        <Upload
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
                        </Upload>{" "}
                      </div>
                      <div>
                        <div
                          className={` ${
                            diagnosis?.length > 0 ? "border" : ""
                          } p-2 mb-2 rounded`}
                          style={{ flexWrap: "wrap" }}
                        >
                          {diagnosis?.map((each, index) => (
                            <div className="d-flex align-items-center">
                              <div className="mx-3" key={index}>
                                &#8226; {each}
                              </div>
                              <CloseOutlined
                                onClick={() => handleRemoveDiagnosis(index)}
                              />
                            </div>
                          ))}
                        </div>
                        <AutoComplete
                          className="w-100 my-2"
                          value={diagnosisField}
                          options={diagnosisOptions}
                          style={{ width: 200 }}
                          onSelect={onDiagnosisSelect}
                          placeholder="Search Diagnosis..."
                          onChange={(newValue) => {
                            setDiagnosisField(newValue);
                          }}
                          dropdownRender={(menu) => (
                            <>
                              {menu}
                              <Divider
                                style={{
                                  margin: "8px 0",
                                }}
                              />
                              <Space className="w-100" direction="vertical">
                                <Input
                                  placeholder="Please enter category"
                                  value={newDiagnosis}
                                  onChange={(e) =>
                                    setNewDiagnosis(e.target.value)
                                  }
                                />
                                <Button
                                  className="w-100"
                                  icon={<PlusOutlined />}
                                  onClick={(e) => handleAddSymptom("Diagnosis")}
                                >
                                  Add item
                                </Button>
                              </Space>
                            </>
                          )}
                        />
                        <Popover
                          content={
                            <div>
                              {mostUsedSymptoms?.map((each) => (
                                <Tag
                                  className="my-1"
                                  color="blue"
                                  onClick={() => onDiagnosisSelect(each)}
                                >
                                  {each}
                                </Tag>
                              ))}
                            </div>
                          }
                          title="Most Used Diagnosis"
                          trigger="hover"
                          placement="left"
                          overlayStyle={{ maxWidth: "400px" }}
                        >
                          <span>Most Used Diagnosis</span>
                        </Popover>
                        {/* <Input
                          onChange={(e) => {
                            setDiagnosisField(e.target.value);
                          }}
                          onKeyPress={(e) => {
                            if (
                              e.key === "Enter" &&
                              diagnosisField?.length > 0
                            ) {
                              e.preventDefault();
                              setDiagnosis([
                                ...diagnosis,
                                diagnosisField.trim(),
                              ]);

                              diagnosisTagList?.length > 0
                                ? localStorage.setItem(
                                    "diagnosis-taglist",
                                    JSON.stringify([
                                      ...diagnosis,
                                      ...diagnosisTagList,
                                      diagnosisField.trim(),
                                    ])
                                  )
                                : localStorage.setItem(
                                    "diagnosis-taglist",
                                    JSON.stringify([
                                      ...diagnosis,
                                      diagnosisField.trim(),
                                    ])
                                  );
                              setDiagnosisField("");
                            }
                          }}
                          value={diagnosisField}
                          placeholder="Write Diagnosis here..."
                        />
                        {diagnosisTagList?.map((each) => (
                          <Tag
                            color="blue"
                            onClick={() => {
                              setDiagnosisField(each);
                            }}
                          >
                            {each}
                          </Tag>
                        ))} */}
                      </div>
                    </div>
                  </div>
                  {/* <Divider /> */}
                </div>
              </>
            )}

            {currentStep == 1 && (
              <div className="border rounded p-1 mt-3 th-bg-grey-1">
                <div className="d-flex justify-content-between">
                  <h5 className="my-2 mb-4">Prescription*</h5>
                  <Button
                    className="mx-1"
                    onClick={() => {
                      setOpenDrawer(true);
                    }}
                  >
                    + Add Drug
                  </Button>
                </div>
                <div
                  style={{
                    overflowX: "auto",
                    // maxWidth: "100%",
                  }}
                >
                  {prescription?.length > 0 && (
                    <table
                      className="w-100"
                      style={{
                        width: "100%",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <tr>
                        <th className="th-12" style={{ width: "5%" }}>
                          Type
                        </th>
                        <th className="th-12" style={{ width: "20%" }}>
                          Drug
                          <br /> & Composition
                        </th>
                        <th className="th-12" style={{ width: "30%" }}>
                          Route of Administration
                        </th>
                        <th className="th-12" style={{ width: "15%" }}>
                          Dosage frequency
                          <span style={{ color: "red" }}>*</span>
                        </th>
                        <th className="th-12" style={{ width: "15%" }}>
                          Instruction
                          <span style={{ color: "red" }}>*</span>
                        </th>
                        <th className="th-12" style={{ width: "15%" }}>
                          Duration
                          <span style={{ color: "red" }}>*</span>
                        </th>
                      </tr>
                      {prescription?.map((each, index) => (
                        <tr className="border rounded">
                          <td className="th-12 p-2" style={{ width: "5%" }}>
                            {each?.type}
                          </td>
                          <td className="th-12 " style={{ width: "20%" }}>
                            <div className="">{each?.drug_name}</div>
                            <div
                              className="th-10 truncate-lines"
                              style={{
                                maxWidth: "200px",
                                whiteSpace: "normal",
                              }}
                            >
                              <Tooltip title={each?.composition_name}>
                                {each?.composition_name}
                              </Tooltip>
                            </div>
                          </td>
                          <td className="th-12" style={{ width: "30%" }}>
                            {each?.route_of_administration ? (
                              <div style={{ color: "#0997FF" }}>
                                {each?.route_obj?.title}
                                <Input
                                  className="w-50 mx-1"
                                  value={each?.number_of_tablets}
                                  onChange={(e) => {
                                    handlePropertyChange(
                                      index,
                                      "number_of_tablets",
                                      e.target.value
                                    );
                                  }}
                                />
                                {each?.route_obj?.description}
                              </div>
                            ) : (
                              <div>
                                <AutoComplete
                                  className="w-100 my-2"
                                  value={routeText}
                                  style={{ width: 200 }}
                                  onSelect={(e, obj) =>
                                    handlePropertyChange(
                                      index,
                                      "route_of_administration",
                                      e,
                                      obj
                                    )
                                  }
                                  placeholder="Search Route..."
                                  onChange={(newValue) => {
                                    setRouteText(newValue);
                                  }}
                                  dropdownRender={(menu) => (
                                    <>
                                      {menu}
                                      <Divider
                                        style={{
                                          margin: "8px 0",
                                        }}
                                      />
                                      <Space
                                        className="w-100"
                                        direction="vertical"
                                      >
                                        <Input
                                          placeholder="Please enter category"
                                          value={each?.new_route_type}
                                          onChange={(e) =>
                                            handlePropertyChange(
                                              index,
                                              "new_route_type",
                                              e.target.value
                                            )
                                          }
                                        />
                                        {/* <Input
                                          placeholder="eg. Tablet"
                                          value={each?.new_route_sub_type}
                                          onChange={(e) =>
                                            handlePropertyChange(
                                              index,
                                              "new_route_sub_type",
                                              e.target.value
                                            )
                                          }
                                        /> */}
                                        <Input
                                          placeholder="Please enter Description"
                                          value={each?.new_route}
                                          onChange={(e) =>
                                            handlePropertyChange(
                                              index,
                                              "new_route",
                                              e.target.value
                                            )
                                          }
                                        />

                                        <Button
                                          // type="primary"
                                          className="w-100"
                                          icon={<PlusOutlined />}
                                          onClick={(e) =>
                                            handleAddNewSetting(
                                              index,
                                              "route_of_administration",
                                              "new_route_type",
                                              "route_of_administration",
                                              "new_route"
                                            )
                                          }
                                        >
                                          Add item
                                        </Button>
                                      </Space>
                                    </>
                                  )}
                                >
                                  {routeChoices?.map((route) => (
                                    <Option
                                      obj={route}
                                      value={route?.id}
                                      key={route?.id}
                                    >
                                      {route?.description} ({route?.title})
                                    </Option>
                                  ))}
                                </AutoComplete>
                                {/* <Select
                                  value={each?.route_of_administration}
                                  onChange={(e, obj) =>
                                    handlePropertyChange(
                                      index,
                                      "route_of_administration",
                                      e,
                                      obj
                                    )
                                  }
                                  style={{ width: 210 }}
                                  dropdownRender={(menu) => (
                                    <>
                                      {menu}
                                      <Divider
                                        style={{
                                          margin: "8px 0",
                                        }}
                                      />
                                      <Space
                                        className="w-100"
                                        direction="vertical"
                                      >
                                        <Input
                                          placeholder="Please enter category"
                                          value={each?.new_route_type}
                                          onChange={(e) =>
                                            handlePropertyChange(
                                              index,
                                              "new_route_type",
                                              e.target.value
                                            )
                                          }
                                        />
                                        <Input
                                          placeholder="eg. Tablet"
                                          value={each?.new_route_sub_type}
                                          onChange={(e) =>
                                            handlePropertyChange(
                                              index,
                                              "new_route_sub_type",
                                              e.target.value
                                            )
                                          }
                                        />
                                        <Input
                                          placeholder="Please enter Description"
                                          value={each?.new_route}
                                          onChange={(e) =>
                                            handlePropertyChange(
                                              index,
                                              "new_route",
                                              e.target.value
                                            )
                                          }
                                        />

                                        <Button
                                          // type="primary"
                                          className="w-100"
                                          icon={<PlusOutlined />}
                                          onClick={(e) =>
                                            handleAddNewSetting(
                                              index,
                                              "route_of_administration",
                                              "new_route_type",
                                              "route_of_administration",
                                              "new_route"
                                            )
                                          }
                                        >
                                          Add item
                                        </Button>
                                      </Space>
                                    </>
                                  )}
                                >
                                  {routeChoices?.map((route) => (
                                    <Option
                                      obj={route}
                                      value={route?.id}
                                      key={route?.id}
                                    >
                                      {route?.description} ({route?.title})
                                    </Option>
                                  ))}
                                </Select> */}
                              </div>
                            )}
                          </td>

                          <td className="th-12" style={{ color: "#0997FF" }}>
                            <Select
                              showSearch
                              optionFilterProp="children"
                              filterOption={(input, option) =>
                                (
                                  option?.children?.toLowerCase() ?? ""
                                ).includes(input)
                              }
                              value={each?.frequency}
                              onChange={(e, obj) =>
                                handlePropertyChange(index, "frequency", e, obj)
                              }
                              style={{ width: 210 }}
                              dropdownRender={(menu) => (
                                <>
                                  {menu}
                                  <Divider
                                    style={{
                                      margin: "8px 0",
                                    }}
                                  />
                                  <Space className="w-100" direction="vertical">
                                    <Input
                                      placeholder="Please enter dosage"
                                      value={each?.new_dosage}
                                      onChange={(e) =>
                                        handlePropertyChange(
                                          index,
                                          "new_dosage",
                                          e.target.value
                                        )
                                      }
                                    />
                                    <Button
                                      // type="primary"
                                      className="w-100"
                                      icon={<PlusOutlined />}
                                      onClick={(e) =>
                                        handleAddNewSetting(
                                          index,
                                          "dosage_frequency",
                                          "new_dosage",
                                          "frequency"
                                        )
                                      }
                                    >
                                      Add item
                                    </Button>
                                  </Space>
                                </>
                              )}
                            >
                              {dosageChoices?.map((dosage) => (
                                <Option
                                  obj={dosage}
                                  value={dosage?.id}
                                  key={dosage?.id}
                                >
                                  {dosage?.title}
                                </Option>
                              ))}
                            </Select>
                          </td>
                          <td
                            className="th-12"
                            style={{
                              color: "#0997FF",
                            }}
                          >
                            <Select
                              className="w-100"
                              showSearch
                              optionFilterProp="children"
                              filterOption={(input, option) =>
                                (
                                  option?.children?.toLowerCase() ?? ""
                                ).includes(input)
                              }
                              value={each?.Intake}
                              onChange={(e, obj) =>
                                handlePropertyChange(index, "Intake", e, obj)
                              }
                              style={{ width: 120 }}
                              dropdownRender={(menu) => (
                                <>
                                  {menu}
                                  <div
                                    className="my-2 w-100"
                                    style={{
                                      height: "4px",
                                      background: "#f4f4f4",
                                    }}
                                  ></div>
                                  <Space className="w-100" direction="vertical">
                                    <Input
                                      placeholder="Add Instruction"
                                      value={each?.new_instruction}
                                      onChange={(e) =>
                                        handlePropertyChange(
                                          index,
                                          "new_instruction",
                                          e.target.value
                                        )
                                      }
                                    />
                                    <Button
                                      // type="primary"
                                      className="w-100"
                                      icon={<PlusOutlined />}
                                      onClick={(e) =>
                                        handleAddNewSetting(
                                          index,
                                          "instruction",
                                          "new_instruction",
                                          "Intake"
                                        )
                                      }
                                    >
                                      Add
                                    </Button>
                                  </Space>
                                </>
                              )}
                            >
                              {instructionChoices?.map((instruction) => (
                                <Option
                                  obj={instruction}
                                  value={instruction?.id}
                                  key={instruction?.id}
                                >
                                  {instruction?.title}
                                </Option>
                              ))}
                              {/* <Option value="After Food">After Food</Option>
                              <Option value="Before Food">Before Food</Option> */}
                            </Select>
                          </td>
                          <td
                            className="th-12 d-flex justify-content-between align-items-center p-2 mb-2"
                            style={{ color: "#0997FF" }}
                          >
                            <InputNumber
                              className="w-25 mr-1"
                              value={each?.durationNumber}
                              min={1}
                              controls={false}
                              onChange={(e) => {
                                handlePropertyChange(
                                  index,
                                  "durationNumber",
                                  e
                                );
                              }}
                            />
                            <Select
                              value={each?.duration}
                              // defaultValue="Days(s)"
                              onChange={(e) =>
                                handlePropertyChange(index, "duration", e)
                              }
                              style={{ width: 120 }}
                            >
                              <Option value="Days(s)">Days(s)</Option>
                              <Option value="Week(s)">Week(s)</Option>
                              <Option value="Month(s)">Month(s)</Option>
                            </Select>
                            <DeleteOutlined
                              style={{ color: "red" }}
                              onClick={() => handleRemovePrescrip(index)}
                            />
                          </td>
                        </tr>
                      ))}
                    </table>
                  )}

                  <AutoComplete
                    className="w-100 my-2"
                    value={value}
                    options={options}
                    style={{ width: 200 }}
                    onSelect={onSelect}
                    placeholder="Search Drug..."
                    onChange={(newValue) => {
                      setValue(newValue);
                    }}
                  />
                </div>
              </div>
            )}

            {currentStep == 2 && (
              <div className="mb-4 border rounded th-bg-grey-1 p-2">
                <h5 className="">Files</h5>

                <div className="d-flex justify-content-around align-items-center">
                  <Upload
                    {...props}
                    data={{ key: "files" }}
                    // onRemove={(file) => {
                    //   const newFiles = files?.filter(
                    //     (each) => !each.includes(file?.name)
                    //   );
                    //   setFiles(newFiles);
                    // }}
                    showUploadList={false}
                  >
                    <Button loading={fileLoading} icon={<UploadOutlined />}>
                      Click to Upload
                    </Button>
                  </Upload>
                </div>
                <div className="row">
                  {files?.map((each) => {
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
                  })}
                </div>
              </div>
            )}

            {currentStep == 3 && (
              <>
                {/* Advice */}
                <div className="mb-4 border rounded th-bg-grey-1 p-2">
                  <div className="d-flex mb-1 justify-content-between align-items-center ">
                    <h5 className="">Advice</h5>
                    <Upload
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
                    </Upload>{" "}
                  </div>
                  <div>
                    <div
                      className={` ${
                        advice?.length > 0 ? "border" : ""
                      } p-2 mb-2 rounded`}
                      style={{ flexWrap: "wrap" }}
                    >
                      {advice?.map((each, index) => (
                        <div className="mx-3" key={index}>
                          &#8226; {each}
                        </div>
                      ))}
                    </div>
                    <Input
                      onChange={(e) => {
                        setAdviceField(e.target.value);
                      }}
                      onKeyPress={(e) => {
                        if (e.key === "Enter" && adviceField?.length > 0) {
                          e.preventDefault();
                          setAdvice([...advice, adviceField.trim()]);
                          adviceTagList?.length > 0
                            ? localStorage.setItem(
                                "advice-taglist",
                                JSON.stringify([
                                  ...advice,
                                  ...adviceTagList,
                                  adviceField.trim(),
                                ])
                              )
                            : localStorage.setItem(
                                "advice-taglist",
                                JSON.stringify([...advice, adviceField.trim()])
                              );
                          setAdviceField("");
                        }
                      }}
                      value={adviceField}
                      placeholder="Write Advice here..."
                    />

                    {adviceTagList?.map((each) => (
                      <Tag
                        color="blue"
                        className="mt-1"
                        onClick={() => {
                          setAdvice([...advice, each]);
                        }}
                      >
                        {each}
                      </Tag>
                    ))}
                  </div>
                </div>

                {/* .....Special instruction....... */}

                <div className="mb-4 border rounded th-bg-grey-1 p-2">
                  <div className="d-flex mb-1 justify-content-between align-items-center ">
                    <h5 className="">Instruction</h5>
                    <Upload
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
                    </Upload>{" "}
                  </div>
                  <div>
                    <div
                      className={` ${
                        instruction?.length > 0 ? "border" : ""
                      } p-2 mb-2 rounded`}
                      style={{ flexWrap: "wrap" }}
                    >
                      {instruction?.map((each, index) => (
                        <div className="mx-3" key={index}>
                          &#8226; {each}
                        </div>
                      ))}
                    </div>
                    <TextArea
                      rows={4}
                      onChange={(e) => {
                        setInstructionField(e.target.value);
                      }}
                      onKeyPress={(e) => {
                        if (e.key === "Enter" && instructionField?.length > 0) {
                          e.preventDefault();
                          setInstruction([
                            ...instruction,
                            instructionField.trim(),
                          ]);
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
                                JSON.stringify([
                                  ...instruction,
                                  instructionField.trim(),
                                ])
                              );
                          setInstructionField("");
                        }
                      }}
                      value={instructionField}
                      placeholder="Write Instruction here..."
                    />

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

                {/* ....Next follow up.... */}

                <div>
                  <p className="mb-1"> Next follow up</p>
                  <div className="mb-4 border rounded th-bg-grey-1 p-2">
                    <Radio.Group
                      className="d-flex align-items-center"
                      onChange={(e) => {
                        setNextFollowUp(e.target.value);
                        setDays(null);
                      }}
                      value={nextFollowUp}
                    >
                      <Radio
                        value={1}
                        className="d-flex  justify-content-between align-items-center"
                      >
                        By Days
                        <Input
                          className="ml-1"
                          onChange={(e) => {
                            setDays(e.target.value);
                          }}
                          type="number"
                          disabled={nextFollowUp === 2}
                          style={{
                            width: 50,
                          }}
                          value={days}
                          // onBlur={handleBlur}
                          maxLength={3}
                        />
                      </Radio>
                      <div>
                        <Radio value={2}>By Date</Radio>
                        <DatePicker
                          disabled={nextFollowUp === 1}
                          onChange={(e) => {
                            setSelectedDate(e);
                            setDays(null);
                          }}
                          defaultValue={dayjs()}
                        />
                      </div>
                    </Radio.Group>
                  </div>
                </div>
              </>
            )}

            {/* ......Instruction Stamp....... */}

            {/* <div>
        <div className="d-flex justify-content-between align-items-center">
          <p className="mb-1">Instruction stamp</p>
          <button>+ Add New</button>
        </div>
      </div> */}

            {/* .....Lab Test..... */}
            {currentStep == 4 && (
              <div className="mb-4 border rounded th-bg-grey-1 p-2 mt-3">
                <div className="d-flex flex-column mb-1 ">
                  <h5 className="">Diagnostic</h5>
                  <div
                    className={`
                ${labTest?.length > 0 ? "border" : ""} p-2 my-2 rounded`}
                    style={{ flexWrap: "wrap" }}
                  >
                    {labTest?.map((each, index) => (
                      <div className="d-flex align-items-center ">
                        <div className="mx-3" key={index}>
                          &#8226; {each}
                        </div>

                        <CloseOutlined
                          onClick={() => handleRemoveLabTest(index)}
                        />
                      </div>
                    ))}
                  </div>
                  <AutoComplete
                    className="w-100 my-2"
                    value={labTestFieldValue}
                    options={labTestOptions}
                    style={{ width: 200 }}
                    onSelect={onLabTestSelect}
                    placeholder="Search Labtest Name..."
                    onChange={(newValue) => {
                      setLabTestFieldValue(newValue);
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className=" d-flex justify-content-end text-right mt-2">
        <Button
          onClick={() => {
            setCurrentStep((prev) => prev - 1);
          }}
          icon={<LeftOutlined />}
          disabled={currentStep == 0}
        >
          Previous
        </Button>
        <Button
          className="mx-3"
          loading={submitLoading}
          onClick={() => {
            if (validateStep()) {
              if (currentStep == 4) {
                setPreviewModal(true);
              } else {
                setCurrentStep((prev) => prev + 1);
              }
            }
          }}
          type="primary"
          icon={currentStep == 5 ? <SendOutlined /> : <RightOutlined />}
        >
          {currentStep == 5 ? "Preview & Submit" : "Next"}
        </Button>
      </div>
      <Modal
        open={patientModal}
        onCancel={() => {
          if (!patient) {
            navigate("/");
          }
          setPatientModal(false);
        }}
        style={{ top: "20px" }}
        // closable={false}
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
      <Modal
        open={previewModal}
        onCancel={() => {
          setPreviewModal(false);
        }}
        title={"Preview Prescription"}
        width={window.innerWidth}
        className="th-full-screen-modal"
        footer={
          <Space>
            <Button
              onClick={() => {
                setPreviewModal(false);
              }}
            >
              Edit Again
            </Button>
            <Button
              type="primary"
              onClick={() => {
                const printContents =
                  document.getElementById("prescription").innerHTML;
                const newWindow = window.open("", "_blank");
                newWindow.document.write(`
                <html>
                  <head>
                    <title>Print Window</title>
                    <link rel="stylesheet" type="text/css" href="./PrescriptionPreview/index.css">
                    <style>
                      /* Apply print-specific styles here */
                      @page {
                        size: ${pageSize};
                      }                      
                      @media print {
                        body {
                          background-color: white;
                        }
                        .container{
                          /* border: 1px solid black; */
                              width: 100%;
                              /* height: 100vh; */
                      
                      font-family: 'Inter', sans-serif;
                            }
                            .image-table {
                          border-collapse: collapse;
                          width: 100%;
                          padding: 5%;
                        }
                      
                        .image-table tr td {
                          padding: 10px;
                          text-align: -webkit-right;
                          vertical-align: bottom;
                        }
                      
                        .image-table tr td img {
                          display: block;
                          height: 100px;
                          src:url(https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png);
                        }
                      
                        .image-table tr td h1{
                            padding: 0;
                            margin: 0;
                        }

                        .th-layout-margin{
                          margin-top: ${layoutMargin}px;
                        }
                      
                        .bill-to-table{
                            width: 100%;
                            border: 1;
                        }
                      
                        .all-border{
                          border: 1px solid black;
                        }
                      
                        .no-border{
                          border: none;
                        }
                      
                        .left-border{
                          border-left: 1px solid black;
                        }
                      
                        .right-border{
                          border-right: 1px solid black;
                        }
                      
                        .bottom-border{
                          border-bottom: 1px solid black;
                        }
                      
                        .top-border{
                          border-top: 1px solid black;
                        }
                      
                        .no-left-border{
                          border-left: none;
                        }
                      
                        .no-right-border{
                          border-right: none;
                        }
                      
                        .no-top-border{
                          border-top: none;
                        }
                      
                        .no-bottom-border{
                          border-bottom: none;
                        }
                      
                        p{
                          margin-top: 0.5rem !important;
                          margin: 0px;
                          font-size: 14px !important;
                        }
                      
                        .p-1{
                          padding: 0.3rem !important;
                          padding-right: 1.5rem !important;
                        }
                      
                        .bg-color{
                          background: #f4f4f4;
                        }
                      
                        @media print {
                          .bg-color{
                          background: white;
                        }
                      
                        }
                      
                        .th-red-line{
                        /* margin-top: 20px; */
                        background-color: #FE0000;
                        height: 1.5px;
                      }
                      .th-blue-line{
                        /* margin-bottom: 20px; */
                        background-color: #01549A;
                        height: 3px;
                      }
                      
                      .th-black-line{
                        margin-top: 15px;
                        margin-bottom: 15px;
                        background-color: #000;
                        height: 2px;
                      }
                      }
                    </style>
                  </head>
                  <body>
                    <!-- Add the content you want to print here -->
                    ${ReactDOMServer.renderToString(
                      <PrescriptionPreview
                        layoutMargin={layoutMargin}
                        patient={patient}
                        doctor={dataValue?.dataState?.selectedDoctorDetails}
                        vitalSigns={vitalSign}
                        diagnosis={diagnosis}
                        summary={summaries}
                        prescription={prescription}
                        observation={observations}
                        symptoms={symptoms}
                        clinicDetails={
                          dataValue?.dataState?.selectedBranchDetails
                        }
                        selectedFormat={
                          dataValue?.dataState?.prescriptionFormat
                        }
                        layout={dataValue?.dataState?.prescriptionLayout}
                        instruction={instruction}
                        tests={labTest}
                        revisit={
                          days
                            ? `After ${days} days`
                            : `On ${selectedDate?.format("DD MMM YYYY")}`
                        }
                        advice={advice}
                        image={`https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png`}
                      />
                    )}
                  </body>
                </html>
              `);
                newWindow.document.close();
                newWindow.print();
                newWindow.close();
                onSubmit();
              }}
              icon={<SendOutlined />}
            >
              Submit & Send
            </Button>
          </Space>
        }
      >
        {/* <Form.Item
          label={<span className="th-16">Layout Top Margin in px</span>}
        >
          <InputNumber
            value={layoutMargin}
            placeholder=""
            onChange={(e) => setLayoutMargin(e)}
          />
        </Form.Item> */}
        <PrescriptionPreview
          patient={patient}
          doctor={dataValue?.dataState?.selectedDoctorDetails}
          vitalSigns={vitalSign}
          diagnosis={diagnosis}
          summary={summaries}
          prescription={prescription}
          clinicDetails={dataValue?.dataState?.selectedBranchDetails}
          selectedFormat={dataValue?.dataState?.prescriptionFormat}
          layout={dataValue?.dataState?.prescriptionLayout}
          instruction={instruction}
          tests={labTest}
          layoutMargin={layoutMargin}
          observation={observations}
          symptoms={symptoms}
          revisit={
            days
              ? `After ${days} days`
              : `On ${selectedDate?.format("DD MMM YYYY")}`
          }
          advice={advice}
          image={`https://dev-welldone.s3.ap-south-1.amazonaws.com/welldone/images/logo.png`}
        />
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
    </div>
  );
}

export default PrescriptionModel;
