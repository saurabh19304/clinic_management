import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
} from 'react';
import {
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  UserOutlined,
  UploadOutlined,
  FileOutlined,
  EyeOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import {
  Avatar,
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Tag,
  Tooltip,
  message,
  Tabs,
  Upload,
  List,
  Typography,
} from 'antd';
import { useForm } from 'antd/es/form/Form';
import SkeletonAvatar from 'antd/es/skeleton/Avatar';
import SkeletonInput from 'antd/es/skeleton/Input';
import axios from 'axios';
import { generateVitalsPdf } from '../../utils/generateVitalsPdf';
import generateQR from '../../utils/generateQr';
import { useData } from '../../../context/data-context';
import calculateAge from '../../utils/calculateAge';
import { mapPatientPrefix } from '../../utils/constants';
import { generateWritingPadPdf } from '../../utils/generateWritingPadPdf';
import dayjs from 'dayjs';
import { now, format, isSame } from '../../utils/timeProvider';
import FileUploadModal from '../../page/PatientProfile/FileUploadModal';
import { getBMIClassification, calculateBMI } from '../../utils/calculateBMI';
import { sanitizeVitalsForBackend } from '../../services/patientVitalsService';

const { Dragger } = Upload;
const { Text } = Typography;

function VitalModal({
  open,
  onClose,
  patient,
  afterSubmitCallback,
  extraFileList,
  extraFileId,
  fetchExtraFiles,
  fileHistory = [],
}) {
  const [form] = useForm();
  const formRef = useRef(form);
  const [referredByWarning, setReferredByWarning] = useState(false);


  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctorDetails, selectedBranchDetails } = storedData;
  const user = localStorage.getItem('user');
  const userData = user ? JSON.parse(user) : {};
  const role = userData?.roles?.id || 1;
  const isStaffOrReception =
    role === 6 ||
    String(userData?.roles?.name || '').toLowerCase().includes('reception') ||
    String(userData?.roles?.name || '').toLowerCase().includes('staff');
  const [vitalModalLoading, setVitalModalLoading] = useState(true);
  const [patientVitals, setPatientVitals] = useState();
  const [vitalSubmitLoading, setVitalSubmitLoading] = useState(false);
  const [medicalHistoryInput, setMedicalHistoryInput] = useState('');
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [fileUploadModal, setFileUploadModal] = useState(false);
  const [fileUploadLoading, setFileUploadLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('1');
  const [uploadFileList, setUploadFileList] = useState([]);
  const [tempUnit, setTempUnit] = useState('°F');
  const scrollContainerRef = useRef(null);

  const hasFetchedVitals = useRef(false);

  const [allUploadedFiles, setAllUploadedFiles] = useState(fileHistory);
  const [viewedFiles, setViewedFiles] = useState(new Set());

  useEffect(() => {
    setAllUploadedFiles((prev) => {
      // Only update if content actually changed (prevent infinite loop from new array references)
      // Use length check and reference equality for efficiency
      if (prev === fileHistory) return prev;
      if (
        prev.length === fileHistory.length &&
        prev.every((f, i) => f === fileHistory[i])
      ) {
        return prev;
      }
      return fileHistory;
    });
  }, [fileHistory]);

  const getFileIdentifier = (file, index) => {
    if (typeof file?.file === 'string') {
      return `${file.file}_${file.date || index}`;
    } else if (file?.file && typeof file.file === 'object') {
      const url =
        file.file.url || file.file.src || file.file.path || file.file.href;
      return `${url}_${file.date || index}`;
    }
    return `file_${index}`;
  };

  const markFileAsViewed = (fileIdentifier) => {
    setViewedFiles((prev) => new Set([...prev, fileIdentifier]));
  };

  const isFileViewed = (fileIdentifier) => {
    return viewedFiles.has(fileIdentifier);
  };

  const handleMarkFileAsOpened = async (fileIndex, fileIdentifier) => {
    try {
      const fileToUpdate = allUploadedFiles[fileIndex];
      if (!fileToUpdate) return;
      const updatedFiles = allUploadedFiles.map((file, index) => {
        if (index === fileIndex) {
          return {
            ...file,
            is_opened: true,
            highlight: true,
          };
        }
        return file;
      });

      const putData = { files: updatedFiles };
      await axios.put(
        `/apiV1/electronics-health-record/${extraFileId}/`,
        putData,
      );

      if (fetchExtraFiles) {
        fetchExtraFiles();
      }

      setAllUploadedFiles(updatedFiles);
    } catch (error) {
      console.error('Error marking file as opened:', error);
      message.error({
        content: 'Failed to update file status',
        key: 'file-err',
      });
    }
  };

  const fetchVitals = useCallback(() => {
    if (!patient || hasFetchedVitals.current) return;

    setVitalModalLoading(true);
    // Fetch both patient demographics and vitals from dedicated endpoints
    Promise.all([
      axios.get(`/apiV1/patient/${patient}/`),
      axios
        .get(`/apiV1/patient/${patient}/vitals/`)
        .catch(() => ({ data: {} })), // Gracefully handle 404
    ])
      .then(([patientRes, vitalsRes]) => {
        const patientData = patientRes.data;
        const vitalsData = vitalsRes.data || {};

        // Merge patient demographics with vitals data
        const mergedData = { ...patientData, ...vitalsData };
        setPatientVitals(mergedData);

        // Check if vitals were updated today
        const vitalDate =
          vitalsData.vital_updated_date || patientData.vital_updated_date;
        if (vitalDate && isSame(dayjs(vitalDate), 'day')) {
          const formValues = {
            weight: vitalsData?.weight ?? patientData?.weight,
            high_bp: vitalsData?.high_bp ?? patientData?.high_bp,
            low_bp: vitalsData?.low_bp ?? patientData?.low_bp,
            bp_position: vitalsData?.bp_position ?? patientData?.bp_position,
            head_circumference:
              vitalsData?.head_circumference ?? patientData?.head_circumference,
            waist: vitalsData?.waist ?? patientData?.waist,
            hip: vitalsData?.hip ?? patientData?.hip,
            bsa: vitalsData?.bsa ?? patientData?.bsa,
            temperature: vitalsData?.temperature ?? patientData?.temperature,
            temperature_method:
              vitalsData?.temperature_method ?? patientData?.temperature_method,
            temperature_unit:
              vitalsData?.temperature_unit ??
              patientData?.temperature_unit ??
              '°F',
            pulse: vitalsData?.pulse ?? patientData?.pulse,
            respiratory_rate:
              vitalsData?.respiratory_rate ?? patientData?.respiratory_rate,
            height: vitalsData?.height ?? patientData?.height,
            height_unit: vitalsData?.height_unit ?? patientData?.height_unit,
            menstrual: vitalsData?.menstrual ?? patientData?.menstrual,
            glucose_level:
              vitalsData?.glucose_level ?? patientData?.glucose_level,
            blood_group: patientData?.blood_group,
            referred_by: patientData?.referred_by ?? null,
            medical_history: patientData?.medical_history ?? null,
            allergy: patientData?.allergy ?? null,
            first_name: patientData?.first_name ?? null,
            last_name: patientData?.last_name ?? null,
            middle_name: patientData?.middle_name ?? null,
            age: patientData?.age ?? null,
            dob: patientData?.dob ?? null,
            gender: patientData?.gender ?? null,
            spo2: vitalsData?.spo2 ?? patientData?.spo2 ?? null,
          };

          formRef.current.setFieldsValue(formValues);
          setMedicalHistory(patientData?.medical_history?.split(',') ?? []);
          setTempUnit(formValues.temperature_unit);

          // BMI is now computed via useMemo from form values automatically
        }
        hasFetchedVitals.current = true;
      })
      .catch((error) => {
        message.error({
          content: error.response?.data?.message ?? 'Something went wrong!',
          key: 'error-msg',
        });
      })
      .finally(() => {
        setVitalModalLoading(false);
      });
  }, [patient]);

  useEffect(() => {
    if (open && patient) {
      fetchVitals();
    }
  }, [open, patient, fetchVitals]);

  // Separate effect for cleanup when modal closes
  useEffect(() => {
    if (!open) {
      form.resetFields();
      setUploadFileList([]);
      setTempUnit('°F');
      setMedicalHistory([]);
      setMedicalHistoryInput('');
      hasFetchedVitals.current = false;
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeTab !== '1' || !open) return;
      if (
        e.target &&
        (e.target.tagName === 'INPUT' ||
          e.target.tagName === 'TEXTAREA' ||
          e.target.tagName === 'SELECT' ||
          e.target.isContentEditable)
      ) {
        return;
      }

      const scrollContainer = scrollContainerRef.current;
      if (!scrollContainer) return;

      const scrollAmount = 100;
      const { scrollTop, scrollHeight, clientHeight } = scrollContainer;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          scrollContainer.scrollBy({ top: scrollAmount, behavior: 'smooth' });
          break;
        case 'ArrowUp':
          e.preventDefault();
          scrollContainer.scrollBy({ top: -scrollAmount, behavior: 'smooth' });
          break;
        case 'PageDown':
          e.preventDefault();
          scrollContainer.scrollBy({
            top: clientHeight * 0.9,
            behavior: 'smooth',
          });
          break;
        case 'PageUp':
          e.preventDefault();
          scrollContainer.scrollBy({
            top: -clientHeight * 0.9,
            behavior: 'smooth',
          });
          break;
        case 'Home':
          e.preventDefault();
          scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
          break;
        case 'End':
          e.preventDefault();
          scrollContainer.scrollTo({ top: scrollHeight, behavior: 'smooth' });
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeTab, open]);

  const weight = Form.useWatch('weight', form);
  const height = Form.useWatch('height', form);
  const heightUnit = Form.useWatch('height_unit', form);

  const bmi = useMemo(() => {
    return calculateBMI(weight, height, heightUnit);
  }, [weight, height, heightUnit]);

  const updateVitals = useCallback(
    (rawVitals) => {
      const vitals = {
        ...form.getFieldsValue(),
        ...rawVitals,
      };

      // Medically impossible zero check
      const strictlyPositiveKeys = ['weight', 'height', 'pulse', 'respiratory_rate', 'spo2', 'low_bp', 'high_bp'];
      for (const k of strictlyPositiveKeys) {
        if (vitals[k] !== undefined && vitals[k] !== null && vitals[k] !== '') {
          const num = parseFloat(vitals[k]);
          if (!isNaN(num) && num <= 0) {
            message.error('Vital Sign value cannot be 0');
            setVitalSubmitLoading(false);
            return;
          }
        }
      }

      setVitalSubmitLoading(true);

      if (medicalHistory && medicalHistory.length > 0) {
        vitals.medical_history = medicalHistory.join(',');
      } else {
        delete vitals.medical_history;
      }
      vitals.vital_updated_date = format('YYYY-MM-DD');

      if (vitals.menstrual !== undefined && vitals.menstrual !== null && vitals.menstrual !== '') {
        const m = parseInt(vitals.menstrual, 10);
        if (isNaN(m) || m < 15 || m > 45) {
          delete vitals.menstrual;
        } else {
          vitals.menstrual = m;
        }
      } else {
        delete vitals.menstrual;
      }

      // Ensure Blood Pressure consistency:
      // high_bp is Systolic (range 40-300) and low_bp is Diastolic (range 20-200)
      if (vitals.high_bp && vitals.low_bp) {
        const sys = parseFloat(vitals.high_bp);
        const dia = parseFloat(vitals.low_bp);
        if (!isNaN(sys) && !isNaN(dia) && sys < dia) {
          // If user accidentally inverted them, auto-swap so Systolic is always the higher number
          vitals.high_bp = dia;
          vitals.low_bp = sys;
        }
      }

      // Sanitize payload using backend schema rules:
      // - Removes nulls, empty strings, and undefined
      // - Normalizes temperature unit to 'F' and temperature range 90-110
      // - Removes orphan units/methods (temperature_method, height_unit, etc.) when values are absent
      // - Validates numeric bounds and auto-corrects inverted BP
      const sanitizedVitals = sanitizeVitalsForBackend(vitals);

      // Save vitals:
      // Reception/Staff (role 6) does not have permission on /apiV1/patient/{id}/vitals/ in backend Django (returns 403 Forbidden).
      // They have full update permissions on /apiV1/patient/{id}/.
      // For doctors/other roles, try /vitals/ first, and gracefully fallback to /apiV1/patient/{id}/ on 403/404/405.
      const saveVitalsRequest = () => {
        if (isStaffOrReception) {
          return axios.put(`/apiV1/patient/${patient}/`, sanitizedVitals);
        }
        return axios
          .put(`/apiV1/patient/${patient}/vitals/`, sanitizedVitals)
          .catch((err) => {
            if (
              err?.response?.status === 403 ||
              err?.response?.status === 404 ||
              err?.response?.status === 405
            ) {
              console.warn(
                `PUT /vitals/ returned ${err?.response?.status}. Falling back to /apiV1/patient/${patient}/`,
              );
              return axios.put(`/apiV1/patient/${patient}/`, sanitizedVitals);
            }
            throw err;
          });
      };

      return saveVitalsRequest()
        .then((response) => {
          message.success('Details updated successfully!');
          if (afterSubmitCallback) {
            afterSubmitCallback();
          }
          onClose();
        })
        .catch((error) => {
          if (error.response?.data) {
            const errorData = error.response.data;

            // Handle non-field errors and permission errors properly without treating them as form field errors
            const nonFieldKeys = [
              'message',
              'detail',
              'non_field_errors',
              'error',
              'errors',
              'status',
              'code',
            ];
            const hasFieldErrors =
              error.response.status === 400 &&
              Object.keys(errorData).some(
                (key) => !nonFieldKeys.includes(key),
              );

            if (hasFieldErrors) {
              const formErrors = [];

              Object.keys(errorData).forEach((field) => {
                if (!nonFieldKeys.includes(field)) {
                  const errorMessages = Array.isArray(errorData[field])
                    ? errorData[field]
                    : [errorData[field]];

                  formErrors.push({
                    name: field,
                    errors: errorMessages,
                  });
                }
              });

              form.setFields(formErrors);
              const firstErrorField = formErrors[0]?.name;
              if (firstErrorField) {
                const errorElement = document.querySelector(
                  `[data-field="${firstErrorField}"]`,
                );
                if (errorElement) {
                  errorElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                  });
                  errorElement.focus();
                }
              }

              message.error({
                content: 'Please fix the validation errors',
                key: 'err-validation',
              });
            } else {
              message.error({
                content:
                  errorData.detail ||
                  errorData.message ||
                  errorData.non_field_errors?.[0] ||
                  errorData.error ||
                  'Something Went Wrong!',
                key: 'error-data',
              });
            }
          } else {
            message.error({
              content: error?.message || 'Something Went Wrong!',
              key: 'error-msg',
            });
          }
        })
        .finally(() => {
          setVitalSubmitLoading(false);
        });
    },
    [medicalHistory, patient, afterSubmitCallback, onClose, isStaffOrReception, form],
  );

  const handleVitalSubmit = useCallback(async (e) => {
    if (e) {
      if (typeof e.preventDefault === 'function') e.preventDefault();
      if (typeof e.stopPropagation === 'function') e.stopPropagation();
    }
    if (vitalSubmitLoading) return;

    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }

    try {
      setVitalSubmitLoading(true);
      const validatedValues = await form.validateFields();
      const allFormValues = {
        ...form.getFieldsValue(),
        ...validatedValues,
      };
      await updateVitals(allFormValues);
    } catch (errorInfo) {
      setVitalSubmitLoading(false);
      const firstError = errorInfo?.errorFields?.[0];
      if (firstError) {
        const errorMsg =
          firstError.errors?.[0] || 'Please fix the validation errors';
        message.error({
          content: errorMsg,
          key: 'vital-validation-failed',
        });
        const fieldName = firstError.name?.[0];
        if (fieldName) {
          const errorElement = document.querySelector(
            `[data-field="${fieldName}"]`,
          );
          if (errorElement) {
            errorElement.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            });
            errorElement.focus?.();
          }
        }
      }
    }
  }, [form, vitalSubmitLoading, updateVitals]);

  const handleDirectFileUpload = async (files) => {
    setFileUploadLoading(true);

    try {
      const uploadPromises = files.map((file) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', 'prescription');

        return axios.post('apiV1/upload-to-aws/', formData);
      });

      const uploadResponses = await Promise.all(uploadPromises);
      const uploadedFiles = uploadResponses.map((response, index) => ({
        file: response.data,
        file_url: response.data.url || response.data.location,
        file_name: files[index].name,
        date: format('YYYY-MM-DD'),
      }));

      setAllUploadedFiles((prev) => [...uploadedFiles, ...prev]);

      const ehrFormData = {
        files: [...uploadedFiles, ...(extraFileList ?? [])],
      };

      if (extraFileList?.length > 0) {
        await axios.put(
          `/apiV1/electronics-health-record/${extraFileId}/`,
          ehrFormData,
        );
      } else {
        ehrFormData.patient = patient;
        await axios.post(`/apiV1/electronics-health-record/`, ehrFormData);
      }

      message.success('Files uploaded successfully!');
      setUploadFileList([]);
      if (fetchExtraFiles) {
        fetchExtraFiles();
      }
    } catch (err) {
      console.error('Error uploading files:', err);
      message.error({
        content:
          err?.response?.data?.patient?.[0] ??
          err?.response?.data?.message ??
          'Something went wrong!',
        key: 'err-upload',
      });
    } finally {
      setFileUploadLoading(false);
    }
  };

  const handleSubmitFiles = (files) => {
    setFileUploadLoading(true);
    const fileList = files?.map((each) => {
      let obj = {
        file: each,
        file_url: URL.createObjectURL(each),
        file_name: each.name,
        date: format('YYYY-MM-DD'),
      };
      return obj;
    });

    setAllUploadedFiles((prev) => [...fileList, ...prev]);

    const formData = { files: [...fileList, ...(extraFileList ?? [])] };

    if (extraFileList?.length > 0) {
      axios
        .put(`/apiV1/electronics-health-record/${extraFileId}/`, formData)
        .then((res) => {
          message.success({
            content: 'Files added successfully!',
            key: 'success-err',
          });
          setFileUploadModal(false);
          if (fetchExtraFiles) {
            fetchExtraFiles();
          }
        })
        .catch((err) => {
          console.error('Error uploading files:', err);
          message.error({
            content: err?.response?.data?.patient[0] ?? 'Something went wrong!',
            key: 'err-upload',
          });
        })
        .finally(() => {
          setFileUploadLoading(false);
        });
    } else {
      formData.patient = patient;
      axios
        .post(`/apiV1/electronics-health-record/`, formData)
        .then((res) => {
          message.success({
            content: 'Files added successfully!',
            key: 'success-msg',
          });
          setFileUploadModal(false);
          if (fetchExtraFiles) {
            fetchExtraFiles();
          }
        })
        .catch((err) => {
          console.error('Error uploading files:', err);
          message.error({
            content: err?.response?.data?.patient[0] ?? 'Something went wrong!',
            key: 'err-upload',
          });
        })
        .finally(() => {
          setFileUploadLoading(false);
        });
    }
  };

  const generateVitalsSlip = async () => {
    try {
      const formData = form.getFieldsValue();

      try {
        await form.validateFields(['weight', 'height']);
      } catch (error) {
        message.error({
          content:
            'Please fix validation errors before generating the vitals slip',
          key: 'validation-err',
        });
        return;
      }

      const patientData = {
        ...formData,
        name: [
          patientVitals?.first_name ?? '',
          patientVitals?.last_name ?? '',
        ]?.join(' '),
        age: patientVitals?.age,
        dob: patientVitals?.dob,
        gender: patientVitals?.gender,
        reg_id: patientVitals?.reg_id,
        doctor: selectedDoctorDetails,
        clinicDetails: selectedBranchDetails,
      };
      const qrLink = `https://welldonehealth.in/doctor-details/${selectedDoctorDetails?.slug}/${selectedBranchDetails?.slug}`;
      const qrCodeDataUrl = await generateQR(qrLink);

      const pdfBlob = generateVitalsPdf(patientData, qrCodeDataUrl);

      const blobUrl = URL.createObjectURL(pdfBlob);

      const downloadLink = document.createElement('a');
      downloadLink.href = blobUrl;
      downloadLink.download = `vitals_slip.pdf`;

      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      URL.revokeObjectURL(blobUrl);

      updateVitals(formData);

      message.success('Vitals slip downloaded successfully!');
    } catch (error) {
      message.error({
        content: 'Failed to generate vitals slip!',
        key: 'err-vital',
      });
      console.error(error);
    }
  };

  const generateWritingPad = async () => {
    try {
      const formData = form.getFieldsValue();

      try {
        await form.validateFields(['weight', 'height']);
      } catch (error) {
        message.error({
          content:
            'Please fix validation errors before generating the writing pad',
          key: 'err-validation',
        });
        return;
      }

      const patientData = {
        ...formData,
        name: [
          patientVitals?.first_name ?? '',
          patientVitals?.last_name ?? '',
        ]?.join(' '),
        age: patientVitals?.age,
        dob: patientVitals?.dob,
        gender: patientVitals?.gender,
        reg_id: patientVitals?.reg_id,
        doctor: selectedDoctorDetails,
        clinicDetails: selectedBranchDetails,
      };

      const qrLink = `https://welldonehealth.in/doctor-details/${selectedDoctorDetails?.slug}/${selectedBranchDetails?.slug}`;
      const qrCodeDataUrl = await generateQR(qrLink);

      const pdfBlob = generateWritingPadPdf(patientData, qrCodeDataUrl);

      const blobUrl = URL.createObjectURL(pdfBlob);

      const pdfWindow = window.open(blobUrl, '_blank');

      if (pdfWindow) {
        pdfWindow.addEventListener('load', () => {
          pdfWindow.print();
        });
      }

      updateVitals(formData);

      message.success({
        content: 'Vitals slip printed successfully!',
        key: 'success-msg',
      });
    } catch (error) {
      message.error({
        content: 'Failed to generate vitals slip!',
        key: 'err-vital',
      });
      console.error(error);
    }
  };

  const uploadProps = {
    name: 'file',
    multiple: true,
    fileList: uploadFileList,
    beforeUpload: (file) => {
      if (file.size > 2 * 1024 * 1024) {
        message.error({
          content: 'Enter file with size less than 2MB',
          key: 'file-err',
        });
        return false;
      }

      setUploadFileList((prev) => [...prev, file]);
      return false;
    },
    onRemove: (file) => {
      setUploadFileList((prev) => prev.filter((item) => item.uid !== file.uid));
    },
    accept: '.pdf,.jpg,.jpeg,.png,.doc,.docx,.txt',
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
          message.error({
            content: 'Could not preview file',
            key: 'file-err',
          });
        }
      }
    },
  };

  const handleUploadFiles = () => {
    if (uploadFileList.length === 0) {
      message.warning('Please select files to upload');
      return;
    }
    handleDirectFileUpload(uploadFileList);
  };

  const handleClear = () => {
    if (activeTab === '1') {
      form.resetFields();
      setMedicalHistory([]);
      setMedicalHistoryInput('');
    } else if (activeTab === '2') {
      setUploadFileList([]);
    }
  };

  const {
    prefix = '',
    first_name = '',
    last_name = '',
    age = '',
    dob = '',
    gender = '',
    avatar = '',
  } = patientVitals || {};



  const tabItems = useMemo(
    () => [
      {
        key: '1',
        label: 'User Vital',
        children: (
          <Form
            id={'vitalForm'}
            onFinish={handleVitalSubmit}
            onFinishFailed={(errorInfo) => {
              setVitalSubmitLoading(false);
              const firstError = errorInfo?.errorFields?.[0];
              if (firstError) {
                const errorMsg =
                  firstError.errors?.[0] || 'Please fix the validation errors';
                message.error({
                  content: errorMsg,
                  key: 'vital-validation-failed',
                });
                const fieldName = firstError.name?.[0];
                if (fieldName) {
                  const errorElement = document.querySelector(
                    `[data-field="${fieldName}"]`,
                  );
                  if (errorElement) {
                    errorElement.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });
                    errorElement.focus?.();
                  }
                }
              }
            }}
            form={form}
            layout='vertical'
          >
            {vitalModalLoading ? (
              <div className='row align-items-center mt-3'>
                <div className='col-md-6 pt-3'>
                  <SkeletonInput className='w-100' />
                </div>
                <div className='col-md-6 pt-3'>
                  <SkeletonInput className='w-100' />
                </div>
                <div className='col-md-6 pt-3'>
                  <SkeletonInput className='w-100' />
                </div>
                <div className='col-md-6 pt-3'>
                  <SkeletonInput className='w-100' />
                </div>
              </div>
            ) : (
              <div
                ref={scrollContainerRef}
                style={{
                  maxHeight: '300px',
                  overflowY: 'scroll',
                }}
                className='row align-items-center mt-3'
                tabIndex={0}
              >
                <div className='col-md-12'>
                  <p className=' th-16 th-fw-500'>Primary Sign</p>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    label='Weight(Kg)'
                    name='weight'
                    rules={[
                      {
                        validator(_, value) {
                          if (value && value > 700) {
                            return Promise.reject(
                              'Weight cannot be greater than 700',
                            );
                          }
                          if (value !== undefined && value !== null && value !== '' && Number(value) <= 0) {
                            return Promise.reject(
                              'Weight cannot be 0',
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber
                      className='w-100'
                      data-field='weight'
                    />
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    name={'pulse'}
                    label='Pulse(Heart beat / min)'
                    rules={[
                      {
                        validator(_, value) {
                          if (value && (value < 10 || value > 200)) {
                            return Promise.reject(
                              'Pulse should be between 10 & 200',
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber className='w-100' data-field='pulse' />
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    label='Systolic BP'
                    name={'high_bp'}
                    rules={[
                      {
                        validator(_, value) {
                          if (value && (value < 40 || value > 300)) {
                            return Promise.reject(
                              'Systolic BP should be between 40 & 300',
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber className='w-100' data-field='high_bp' />
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    label={'BP Measurement Position'}
                    initialValue='sitting'
                    name='bp_position'
                  >
                    <Select
                      className='w-100'
                      defaultValue={'sitting'}
                      data-field='bp_position'
                    >
                      <Select.Option value='sitting'>Sitting</Select.Option>
                      <Select.Option value='standing'>Standing</Select.Option>
                    </Select>
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    label='Diastolic BP'
                    name={'low_bp'}
                    rules={[
                      {
                        validator(_, value) {
                          if (value && (value < 20 || value > 200)) {
                            return Promise.reject(
                              'Diastolic BP should be between 20 & 200',
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber className='w-100' data-field='low_bp' />
                  </Form.Item>
                </div>

                <div className='col-md-6'>
                  <Form.Item
                    name={'temperature'}
                    label={`Body Temperature ${tempUnit ? ` (${tempUnit})` : ''}`}
                    rules={[
                      {
                        validator(_, value) {
                          if (value) {
                            if (tempUnit === '°F') {
                              if (value < 95 || value > 107) {
                                return Promise.reject(
                                  'Body temperature should be between 95°F and 107°F',
                                );
                              }
                            } else if (tempUnit === '°C') {
                              if (value < 35 || value > 42) {
                                return Promise.reject(
                                  'Body temperature should be between 35°C and 42°C',
                                );
                              }
                            }
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber
                      className='w-100'
                      min={tempUnit === '°F' ? 95 : 35}
                      max={tempUnit === '°F' ? 107 : 42}
                      data-field='temperature'
                    />
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    name={'temperature_unit'}
                    label='Temperature Unit'
                    initialValue='°F'
                  >
                    <Select
                      className='w-100'
                      defaultValue={'°F'}
                      onChange={(value) => setTempUnit(value)}
                      data-field='temperature_unit'
                    >
                      <Select.Option value='°F'>Fahrenheit</Select.Option>
                      <Select.Option value='°C'>Celsius</Select.Option>
                    </Select>
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    label={'Body Temperature Method'}
                    initialValue='axillary'
                    name='temperature_method'
                  >
                    <Select
                      className='w-100'
                      defaultValue={'axillary'}
                      data-field='temperature_method'
                    >
                      <Select.Option value='axillary'>
                        Axillary(Armpit)
                      </Select.Option>
                      <Select.Option value='oral'>Oral (Mouth)</Select.Option>
                      <Select.Option value='tympanic'>
                        Tympanic (Ear)
                      </Select.Option>
                      <Select.Option value='temporal'>
                        Temporal (Head)
                      </Select.Option>
                      <Select.Option value='rectal'>
                        Rectal (Anus)
                      </Select.Option>
                    </Select>
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    label='Respiratory Rate (Breaths/min)'
                    name={'respiratory_rate'}
                    rules={[
                      {
                        validator(_, value) {
                          if (value && (value < 10 || value > 70)) {
                            return Promise.reject(
                              'Respiration rate should be between 10 & 70',
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber
                      className='w-100'
                      data-field='respiratory_rate'
                    />
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    label={'Height'}
                    name='height'
                    rules={[
                      {
                        validator(_, value) {
                          if (value !== undefined && value !== null && value !== '' && Number(value) <= 0) {
                            return Promise.reject(
                              'Height cannot be 0',
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber
                      className='w-100'
                      data-field='height'
                    />
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    label={'Height Unit'}
                    initialValue='cm'
                    name='height_unit'
                  >
                    <Select
                      className='w-100'
                      defaultValue={'cm'}
                      data-field='height_unit'
                    >
                      <Select.Option value='feet'>feet</Select.Option>
                      <Select.Option value='cm'>cm</Select.Option>
                      <Select.Option value='m'>m</Select.Option>
                    </Select>
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item label='BMI (kg/m²)'>
                    <Tooltip
                      title={
                        bmi
                          ? `BMI Classification: ${getBMIClassification(bmi)}`
                          : 'Enter weight and height to calculate BMI'
                      }
                      placement='top'
                    >
                      <Input
                        className='w-100'
                        value={
                          bmi ? `${bmi} (${getBMIClassification(bmi)})` : ''
                        }
                        disabled
                        placeholder='Auto-calculated when weight & height are entered'
                        style={{
                          backgroundColor: '#f5f5f5',
                          color: bmi ? '#333' : '#999',
                          cursor: 'not-allowed',
                          fontWeight: bmi ? '500' : 'normal',
                        }}
                      />
                    </Tooltip>
                  </Form.Item>
                </div>
                <div className='col-md-12'>
                  <p className=' th-16 th-fw-500'>Other Signs</p>
                </div>
                <div className='col-md-6'>
                  <Form.Item name={'menstrual'} label='Menstrual cycle(/MC)'>
                    <InputNumber className='w-100' data-field='menstrual' />
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item name={'spo2'} label='SpO2(%)'>
                    <Input
                      type='number'
                      max={100}
                      className='w-100'
                      data-field='spo2'
                    />
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    name={'glucose_level'}
                    label='Blood Glucose level(mg/dL)'
                  >
                    <InputNumber className='w-100' data-field='glucose_level' />
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item name={'blood_group'} label='Blood Group'>
                    <Select
                      allowClear
                      className='w-100'
                      data-field='blood_group'
                    >
                      <Select.Option value='a+'>A+</Select.Option>
                      <Select.Option value='a-'>A-</Select.Option>
                      <Select.Option value='b+'>B+</Select.Option>
                      <Select.Option value='b-'>B-</Select.Option>
                      <Select.Option value='o+'>O+</Select.Option>
                      <Select.Option value='o-'>O-</Select.Option>
                      <Select.Option value='ab+'>AB+</Select.Option>
                      <Select.Option value='ab-'>AB-</Select.Option>
                    </Select>
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    label='Head Circumference'
                    name={'head_circumference'}
                    rules={[
                      {
                        validator(_, value) {
                          if (value && (value < 15 || value > 200)) {
                            return Promise.reject(
                              'Head Circumference should be between 15 & 300',
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber
                      className='w-100'
                      data-field='head_circumference'
                    />
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    label='Waist'
                    name='waist'
                    rules={[
                      {
                        validator(_, value) {
                          if (value && (value < 40 || value > 150)) {
                            return Promise.reject(
                              'Waist should be between 40 and 150 cm',
                            );
                          }
                          if (value && value < 0) {
                            return Promise.reject(
                              'Please enter a valid positive number',
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber
                      className='w-100'
                      min={40}
                      max={150}
                      data-field='waist'
                    />
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    label='Hip'
                    name='hip'
                    rules={[
                      {
                        validator(_, value) {
                          if (value && value > 700) {
                            return Promise.reject(
                              'Hip cannot be greater than 700',
                            );
                          }
                          if (value && value < 0) {
                            return Promise.reject(
                              'Please enter a valid positive number',
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber className='w-100' data-field='hip' />
                  </Form.Item>
                </div>
                <div className='col-md-6'>
                  <Form.Item
                    label='BSA'
                    name='bsa'
                    rules={[
                      {
                        validator(_, value) {
                          if (value && value > 700) {
                            return Promise.reject(
                              'BSA cannot be greater than 700',
                            );
                          }
                          if (value && value < 0) {
                            return Promise.reject(
                              'Please enter a valid positive number',
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                  >
                    <InputNumber className='w-100' data-field='bsa' />
                  </Form.Item>
                </div>
              </div>
            )}
          </Form>
        ),
      },
      {
        key: '2',
        label: 'Upload EHR',
        children: (
          <div
            style={{
              maxHeight: '400px',
              overflowY: 'auto',
            }}
            className='p-3'
          >
            <div className='mb-3'>
              <h6>Upload Electronic Health Records</h6>
              <Text type='secondary'>
                Upload patient's medical documents, reports, prescriptions, etc.
                Supported formats: PDF, JPG, PNG, DOC, DOCX, TXT
              </Text>
            </div>

            <Dragger {...uploadProps} className='mb-3'>
              <p className='ant-upload-drag-icon'>
                <UploadOutlined
                  style={{ fontSize: '48px', color: '#1890ff' }}
                />
              </p>
              <p className='ant-upload-text'>
                Click or drag files to this area to upload
              </p>
              <p className='ant-upload-hint'>
                Support for single or bulk upload. You can select multiple files
                at once.
              </p>
            </Dragger>

            {uploadFileList.length > 0 && (
              <div className='mb-3'>
                <div className='d-flex justify-content-between align-items-center mb-2'>
                  <Text strong>Selected Files ({uploadFileList.length})</Text>
                  <Space>
                    <Button onClick={() => setUploadFileList([])}>
                      Clear All
                    </Button>
                  </Space>
                </div>
              </div>
            )}

            {}
            {allUploadedFiles.length > 0 && (
              <div className='mt-4'>
                <h6>Uploaded Files:</h6>
                <div className='uploaded-files-list'>
                  {allUploadedFiles.map((item, index) => {
                    const fileName =
                      item.file_name || item.file?.name || `File ${index + 1}`;
                    const displayName =
                      fileName.length > 25
                        ? `${fileName.substring(0, 22)}...`
                        : fileName;
                    const uploadDate = item.date || 'Unknown date';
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
                          padding: '8px 0',
                          borderBottom: '1px solid #f0f0f0',
                          backgroundColor: item.highlight
                            ? '#e6f7ff'
                            : 'transparent',
                          borderLeft: item.highlight
                            ? '3px solid #1890ff'
                            : 'none',
                          transition: 'all 0.3s ease',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            flex: 1,
                          }}
                        >
                          <FileOutlined
                            style={{ marginRight: '8px', color: '#1890ff' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div
                              style={{
                                fontWeight:
                                  isViewed || item.is_opened
                                    ? 'normal'
                                    : 'bold',
                                color:
                                  isViewed || item.is_opened ? '#666' : '#000',
                              }}
                            >
                              {displayName}
                            </div>
                            <div style={{ fontSize: '12px', color: '#666' }}>
                              {uploadDate}
                            </div>
                          </div>
                        </div>
                        <Button
                          type='text'
                          icon={<EyeOutlined />}
                          onClick={async () => {
                            let fileUrl = null;

                            if (item.file_url) {
                              fileUrl = item.file_url;
                            } else if (item.file && item.file.url) {
                              fileUrl = item.file.url;
                            } else if (typeof item?.file === 'string') {
                              fileUrl = item.file;
                            }

                            if (fileUrl) {
                              markFileAsViewed(fileIdentifier);

                              await handleMarkFileAsOpened(
                                index,
                                fileIdentifier,
                              );

                              window.open(fileUrl, '_blank');
                            }
                          }}
                          style={{ color: '#1890ff' }}
                        >
                          View
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ),
      },
    ],
    [form, handleVitalSubmit, updateVitals, vitalModalLoading, bmi, tempUnit, medicalHistory],
  );

  const getFooterButtons = () => {
    const baseButtons = [
      <Button
        danger
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleClear}
        icon={<DeleteOutlined />}
        key='clear'
      >
        Clear
      </Button>,
    ];

    if (activeTab === '1') {
      return [
        role === 8 && (
          <Tooltip title='Upload Old Rx, Reports, files' key='upload'>
            <Button
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setFileUploadModal(true)}
              icon={<UploadOutlined />}
            >
              Upload EHR
            </Button>
          </Tooltip>
        ),
        <Button
          onMouseDown={(e) => e.preventDefault()}
          onClick={generateWritingPad}
          icon={<EditOutlined />}
          key='writing'
        >
          Writing Pad
        </Button>,
        <Button
          onMouseDown={(e) => e.preventDefault()}
          onClick={generateVitalsSlip}
          icon={<DownloadOutlined />}
          key='print'
        >
          Print
        </Button>,
        ...baseButtons,
        <Button
          loading={vitalSubmitLoading}
          onMouseDown={(e) => {
            e.preventDefault();
          }}
          onClick={handleVitalSubmit}
          type='primary'
          key='submit'
        >
          Submit
        </Button>,
      ];
    } else if (activeTab === '2') {
      return [
        ...baseButtons,
        <Button
          type='primary'
          loading={fileUploadLoading}
          disabled={uploadFileList.length === 0}
          onClick={handleUploadFiles}
          icon={<UploadOutlined />}
          key='upload'
        >
          Upload Files ({uploadFileList.length})
        </Button>,
      ];
    }
  };

  return (
    <>
      <Modal
        open={open}
        title={null}
          closeIcon={<CloseOutlined />}

        onCancel={onClose}
        width={800}
        footer={getFooterButtons()}
      >
        <div className='d-flex  th-br-10 p-2 mb-3'>
          <div className='d-flex w-100 '>
            <div className=''>
              {vitalModalLoading ? (
                <SkeletonAvatar size={60} />
              ) : avatar ? (
                <Avatar size={60} src={avatar} />
              ) : (
                <Avatar size={60} icon={<UserOutlined />} />
              )}
            </div>
            {vitalModalLoading ? (
              <div className='px-3 d-flex flex-column'>
                <SkeletonInput size='small' className='pt' />
                <SkeletonInput size='small' className='pt-2' />
                <SkeletonInput size='small' className='pt-2' />
              </div>
            ) : (
              <div className='d-flex justify-content-between'>
                <div className='px-3'>
                  <h6 className='m-0 text-capitalize'>
                    {[
                      prefix ? mapPatientPrefix[prefix] : '',
                      first_name ?? '',
                      last_name ?? '',
                    ]?.join(' ')}
                  </h6>
                  <div className='d-flex flex-column  alilgn-items-center '>
                    <p className='m-0'>
                      Age : {dob ? calculateAge(dob) : age}{' '}
                    </p>
                    <p className='m-0 text-capitalize'>Sex : {gender}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className='col-md-6'>
            <Form form={form}>
<Form.Item
  label=''
  name={'referred_by'}
  rules={[
    {
      pattern: /^[A-Za-z\s.'-]*$/,
      message: 'Referred By can only contain letters',
    },
  ]}
  validateTrigger={['onChange', 'onBlur']}
  extra={
    referredByWarning ? (
      <Text type="danger" style={{ fontSize: 12 }}>
        Only letters are allowed in this field
      </Text>
    ) : null
  }
>
  <Input
    className='w-100'
    placeholder='Referred By'
    data-field='referred_by'
    onKeyDown={(e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const allowedControlKeys = [
        'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
        'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End',
      ];
      if (allowedControlKeys.includes(e.key)) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleVitalSubmit();
        }
        setReferredByWarning(false);
        return;
      }

      if (e.key.length === 1 && !/^[A-Za-z\s.'-]$/.test(e.key)) {
        e.preventDefault();
        setReferredByWarning(true);
        // auto-hide after a moment so it doesn't stay stuck on screen
        setTimeout(() => setReferredByWarning(false), 2000);
      } else {
        setReferredByWarning(false);
      }
    }}
    onPaste={(e) => {
      const pasted = e.clipboardData.getData('text');
      if (!/^[A-Za-z\s.'-]*$/.test(pasted)) {
        e.preventDefault();
        setReferredByWarning(true);
        setTimeout(() => setReferredByWarning(false), 2000);
        const cleaned = pasted.replace(/[^A-Za-z\s.'-]/g, '');
        const input = e.target;
        const start = input.selectionStart;
        const end = input.selectionEnd;
        const newValue =
          input.value.slice(0, start) + cleaned + input.value.slice(end);
        input.value = newValue;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }}
  />
</Form.Item>
            </Form>
          </div>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          size='large'
        />

        {}
        {activeTab === '1' && (
          <div style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
            <span>
              Keyboard navigation: ↑↓ Arrow Keys, Page Up/Down, Home/End
            </span>
          </div>
        )}
      </Modal>

      {fileUploadModal && (
        <FileUploadModal
          open={fileUploadModal}
          onClose={() => setFileUploadModal(false)}
          handleSubmit={handleSubmitFiles}
        />
      )}
    </>
  );
}

export default VitalModal;
