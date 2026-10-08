import {
  PhoneOutlined,
  RightOutlined,
  LeftOutlined,
  SearchOutlined,
  UserAddOutlined,
  UserOutlined,
  CalendarOutlined,
  CalculatorOutlined,
  IdcardOutlined,
  WarningFilled,
  CheckCircleFilled,
  MoreOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import {
  Avatar,
  AutoComplete,
  Button,
  Col,
  DatePicker,
  Dropdown,
  Empty,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Spin,
  Tag,
  message,
  Radio,
  Modal,
  Card,
  Divider,
} from 'antd';
import TextArea from 'antd/es/input/TextArea';
import React, { useEffect, useRef, useState, useMemo } from 'react';
import PatientMergePanel from '../PatientMergePanel';
import { useData } from '../../../../context/data-context';
import { useAuth } from '../../../../context/auth-context';
import axios from 'axios';
import { invalidateAppointmentCache } from '../../../services/patientCache';
import { invalidatePatientListCache } from '../../../redux/features/patientListSlice';
import { store } from '../../../redux/store';
import dayjs from 'dayjs';
import { patientPrefixes } from '../../../utils/constants';
import { set } from 'lodash';
import { formatUhidForDisplay } from '../../../utils/stringFunctions';

export default function PatientForm({
  setPatientDetails,
  contact,
  searchContact = '',
  setSearchContact = () => { },
  searchName = '',
  setSearchName = () => { },
  patientList = [],
  setPatientList = () => { },
  patientLoading = false,
  setPatientLoading = () => { },
  patientFormMode = 'search',
  setPatientFormMode = () => { },
}) {
  const [formRef] = Form.useForm();
  const [avatar, setAvatar] = useState();
  const [selectedImage, setSelectedImage] = useState(null);
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const dataValue = useData();
  const authData = useAuth();
  const storedData = dataValue?.dataState;
  const currUserData = authData?.currUser;
  const [medicalHistoryInput, setMedicalHistoryInput] = useState('');
  // Remove local patient list states as they're now passed as props
  const [newPatientForm, setNewPatientForm] = useState(false);
  const [cityOptions, setCityOptions] = useState([]);
  const [loadingCities, setLoadingCities] = useState(false);
  const [selectedCity, setSelectedCity] = useState('');
  const [calculatedAge, setCalculatedAge] = useState(null);
  const [isAgeFromDob, setIsAgeFromDob] = useState(false);
  const [ageDisplayValue, setAgeDisplayValue] = useState('0');
  const [isAgeFieldFocused, setIsAgeFieldFocused] = useState(false);
  // New state for search mode
  const [searchMode, setSearchMode] = useState('contact'); // "contact", "name", "both", or "uhid"
  // New state for UHID search
  const [searchUhid, setSearchUhid] = useState('');
  // New state for unified search
  const [unifiedSearch, setUnifiedSearch] = useState(() => {
    if (searchContact) return searchContact;
    if (searchName) return searchName;
    return '';
  });

  useEffect(() => {
    if (!searchContact && !searchName && !searchUhid) {
      setUnifiedSearch('');
    }
  }, [searchContact, searchName, searchUhid]);

  // Duplicate Merge Modal State
  const [duplicatePair, setDuplicatePair] = useState([]);
  const [justMergedName, setJustMergedName] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());

  const toggleSelectId = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Detect duplicates from the current patient search list
  const duplicateDetected = useMemo(() => {
    if (!patientList || patientList.length === 0) return null;
    const dupItem = patientList.find(
      (p) => p.duplicate_status === 'possible_duplicate' && p.duplicate_match_ids?.length > 0
    );
    if (dupItem) {
      const matchId = dupItem.duplicate_match_ids[0];
      return {
        primaryCandidate: dupItem,
        pair: [dupItem.id, matchId],
        count: patientList.filter((p) => p.duplicate_status === 'possible_duplicate').length,
      };
    }
    return null;
  }, [patientList]);

  const handleMergeSuccess = (survivingPatient, secondaryPatient) => {
    const survivingId = survivingPatient?.id;
    const retiredId = secondaryPatient?.id || (duplicatePair ? duplicatePair.find((id) => id !== survivingId) : null);

    // Optimistically update patientList client-side to remove retired patient and update surviving patient
    if (survivingId) {
      setPatientList((prevList) => {
        if (!Array.isArray(prevList)) return prevList;
        return prevList
          .filter((p) => p?.id !== retiredId)
          .map((p) => {
            if (p?.id === survivingId) {
              return {
                ...p,
                ...survivingPatient,
                duplicate_status: null,
                duplicate_match_ids: [],
              };
            }
            return p;
          });
      });
    }

    // Re-fetch search list to get accurate data from server without auto-advancing
    if (searchContact?.length > 0 || searchName?.length > 0 || searchUhid?.length > 0) {
      handleSearchPatient({ skipAutoSelect: true });
    } else if (survivingPatient?.contact) {
      handleSearchPatient({ contact: survivingPatient.contact, skipAutoSelect: true });
    } else if (survivingPatient?.first_name) {
      handleSearchPatient({ search: survivingPatient.first_name, skipAutoSelect: true });
    }

    const mergedName = [survivingPatient?.first_name, survivingPatient?.middle_name, survivingPatient?.last_name]
      .filter(Boolean)
      .join(' ')
      .toUpperCase();
    setJustMergedName(mergedName);
    if (survivingId) {
      setSelectedIds(new Set([survivingId]));
    } else {
      setSelectedIds(new Set());
    }
    setPatientFormMode('search');
  };

  const handleDismissSuccess = () => {
    // Re-fetch search list to clear duplicate signals
    handleSearchPatient();
    setSelectedIds(new Set());
    setPatientFormMode('search');
  };

  const isABHAVerified = (patient) => {
    const flagCandidates = [
      patient?.is_abha_verified,
      patient?.abha_verified,
      patient?.isAbhaVerified,
      patient?.abhaIsVerified,
    ];

    const statusCandidates = [
      patient?.abha_verification_status,
      patient?.abhaVerificationStatus,
    ];

    const explicitFlag = flagCandidates.find(
      (value) => value !== undefined && value !== null,
    );

    if (explicitFlag !== undefined) {
      return Boolean(explicitFlag);
    }

    return statusCandidates.some(
      (status) =>
        typeof status === 'string' && status.toLowerCase() === 'verified',
    );
  };

  const splitFullName = (fullName) => {
    if (!fullName || typeof fullName !== 'string') {
      return { first_name: '', middle_name: '', last_name: '' };
    }

    // Trim and split by whitespace
    const nameParts = fullName.trim().split(/\s+/);

    if (nameParts.length === 0) {
      return { first_name: '', middle_name: '', last_name: '' };
    }

    if (nameParts.length === 1) {
      return {
        first_name: nameParts[0].toUpperCase(),
        middle_name: '',
        last_name: '',
      };
    } else if (nameParts.length === 2) {
      return {
        first_name: nameParts[0].toUpperCase(),
        middle_name: '',
        last_name: nameParts[1].toUpperCase(),
      };
    } else {
      const first_name = nameParts[0].toUpperCase();
      const last_name = nameParts[nameParts.length - 1].toUpperCase();
      const middle_name = nameParts
        .slice(1, nameParts.length - 1)
        .join(' ')
        .toUpperCase();

      return {
        first_name,
        middle_name,
        last_name,
      };
    }
  };

  const disableFutureDates = (current) => {
    const today = dayjs().startOf('day');

    return current && current > today;
  };

  const calculateAge = (dob) => {
    if (!dob) {
      setCalculatedAge(null);
      setIsAgeFromDob(false);
      setAgeDisplayValue('0');
      formRef.setFieldsValue({ age: 0 });
      return;
    }

    const birthDate = dayjs(dob);
    const today = dayjs();

    let years = today.diff(birthDate, 'year');
    let months = today.diff(birthDate, 'month') % 12;
    let days = today.diff(
      birthDate.add(years, 'year').add(months, 'month'),
      'day',
    );

    // Adjust for negative days
    if (days < 0) {
      months--;
      if (months < 0) {
        years--;
        months = 11;
      }
      // Recalculate days with adjusted months
      days = today.diff(
        birthDate.add(years, 'year').add(months, 'month'),
        'day',
      );
    }

    // Create display value in "X Years, Y Months, Z Days" format
    const parts = [];
    if (years > 0) {
      parts.push(`${years}Y`);
    }
    if (months > 0) {
      parts.push(`${months}M`);
    }
    if (days > 0 || (years === 0 && months === 0)) {
      parts.push(`${days}D`);
    }

    const displayValue = parts.join(' ');

    setAgeDisplayValue(displayValue);
    setCalculatedAge({ years, months, days });
    setIsAgeFromDob(true);

    // Store numeric value for form submission (years + months/12 + days/365)
    const numericValue = years + months / 12 + days / 365;
    formRef.setFieldsValue({ age: numericValue });
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files[0];
    setAvatar(file);
    let allowedExtension = ['image/jpeg', 'image/jpg', 'image/png'];
    let imgType = event.target?.files[0]?.type;
    if (allowedExtension.indexOf(imgType) === -1) {
      message.error({
        content: 'Only image(.jpeg, .jpg, .png) is acceptable!',
        key: 'file-type-err',
      });
      return;
    }
    setSelectedImage(URL.createObjectURL(file));
  };

  const onSubmit = (values) => {
    const { selectedBranch } = storedData;
    setLoading(true);
    const payload = {
      ...values,
      medical_history: medicalHistory,
      branch: selectedBranch,
      dob: values.dob ? dayjs(values.dob).format('YYYY-MM-DD') : null,
      // Ensure age is a number
      age: values.age ? parseFloat(values.age) : 0,

      additional_contact: values.additional_contact || null,
    };
    var formData = new FormData();

    for (var key in payload) {
      if (!!payload[key]) {
        formData.append(key, payload[key]);
      }
    }
    if (avatar) {
      formData.append('avatar', avatar, avatar.name);
    }
    axios
      .post('/apiV1/clinic-patient/', formData)
      .then((res) => {
        setPatientDetails(res?.data);
        formRef.resetFields();
        invalidateAppointmentCache();
        try {
          store.dispatch(invalidatePatientListCache());
        } catch (_) {}
        try {
          window.dispatchEvent(new CustomEvent('patient_created', { detail: res?.data }));
        } catch (_) {}
        // handleNext();
      })
      .catch((err) => {
        let errorMsg = 'Something went wrong!';
        if (err?.response?.data) {
          if (err.response.data.message) {
            errorMsg = err.response.data.message;
          } else if (typeof err.response.data === 'object') {
            const errors = [];
            for (const key in err.response.data) {
              if (Array.isArray(err.response.data[key])) {
                errors.push(`${key}: ${err.response.data[key].join(', ')}`);
              } else {
                errors.push(`${key}: ${err.response.data[key]}`);
              }
            }
            if (errors.length > 0) errorMsg = errors.join(' | ');
          }
        }
        message.error({
          content: errorMsg,
          key: 'patient-data-err',
        });
        console.log(err, 'err response data:', err?.response?.data);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleUnifiedSearchChange = (value) => {
    setJustMergedName(null);
    let cleaned = value;

    // 1. If it contains letters (i.e. name search): numbers are invalid (strip them)
    if (/[a-zA-Z]/.test(cleaned)) {
      cleaned = cleaned.replace(/\d/g, ''); // strip all numbers
    }
    // 2. If it contains hyphens (UHID formatting with dashes): restrict to max 12 characters (e.g. 1234-567-890)
    else if (cleaned.includes('-')) {
      cleaned = cleaned.replace(/[^0-9-]/g, ''); // keep only digits and hyphens
      cleaned = cleaned.slice(0, 12);
    }
    // 3. Otherwise (purely numeric or empty) -> Mobile: restrict to max 10 digits
    else {
      cleaned = cleaned.replace(/\D/g, ''); // keep only digits
      cleaned = cleaned.slice(0, 10);
    }

    setUnifiedSearch(cleaned);
    const trimmed = cleaned.trim();

    if (!trimmed) {
      setSearchContact('');
      setSearchName('');
      setSearchUhid('');
      setPatientList([]);
      return;
    }

    // Check if it has any letters -> Name search
    if (/[a-zA-Z]/.test(trimmed)) {
      setSearchName(trimmed);
      setSearchContact('');
      setSearchUhid('');
      setSearchMode('name');
    }
    // Check if it contains hyphens or has length > 10 -> UHID search
    else if (trimmed.includes('-')) {
      setSearchUhid(trimmed);
      setSearchContact('');
      setSearchName('');
      setSearchMode('uhid');
      const numericUhid = trimmed.replace(/\D/g, '');
      if (numericUhid.length < 10) {
        setPatientList([]);
      }
    }
    // Purely numeric and length <= 10 -> Mobile
    else {
      setSearchContact(trimmed);
      setSearchName('');
      setSearchUhid('');
      setSearchMode('contact');
      if (trimmed.length < 10) {
        setPatientList([]);
      }
    }
  };

  const levenshteinDistance = (a, b) => {
    if (!a || !b) return (a || b || '').length;
    const s1 = a.toLowerCase();
    const s2 = b.toLowerCase();
    const m = s1.length;
    const n = s2.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (s1[i - 1] === s2[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
      }
    }
    return dp[m][n];
  };

  const getFuzzySim = (s1, s2) => {
    if (!s1 || !s2) return 0;
    const maxLen = Math.max(s1.length, s2.length);
    if (maxLen === 0) return 1;
    const dist = levenshteinDistance(s1, s2);
    return Math.max(0, 1 - dist / maxLen);
  };

  const scorePatientMatch = (patient, rawQuery) => {
    if (!patient || !rawQuery) return 0;
    const q = String(rawQuery).trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return 0;

    const firstName = (patient.first_name || '').toLowerCase().trim();
    const middleName = (patient.middle_name || '').toLowerCase().trim();
    const lastName = (patient.last_name || '').toLowerCase().trim();
    const fullName = `${firstName} ${middleName} ${lastName}`.replace(/\s+/g, ' ').trim();
    const reversedFullName = `${lastName} ${firstName}`.trim();
    const contact = (patient.contact || '').toLowerCase();
    const uhid = (patient.uhid || '').toLowerCase().replace(/\D/g, '');
    const qDigits = q.replace(/\D/g, '');

    let score = 0;

    // Exact full name match (standard or reversed order)
    if (fullName === q || reversedFullName === q) {
      score += 1500;
    } else if (fullName.startsWith(q) || reversedFullName.startsWith(q)) {
      score += 700;
    } else if (fullName.includes(q) || reversedFullName.includes(q)) {
      score += 400;
    } else {
      // Fuzzy full-name match (e.g. slight typo in entire phrase)
      const fullSim = Math.max(getFuzzySim(fullName, q), getFuzzySim(reversedFullName, q));
      if (fullSim >= 0.75) {
        score += Math.round(500 * fullSim);
      }
    }

    // Exact UHID or contact match
    if (qDigits && (uhid.includes(qDigits) || contact.includes(qDigits))) {
      score += 500;
    }

    // Multi-token evaluation with fuzzy typo tolerance and swapped-order matching
    const patientTokens = [firstName, middleName, lastName].filter(Boolean);
    let matchedTokensCount = 0;

    tokens.forEach((tok) => {
      let bestTokScore = 0;

      patientTokens.forEach((pTok) => {
        if (pTok === tok) {
          bestTokScore = Math.max(bestTokScore, 200);
        } else if (pTok.startsWith(tok) || tok.startsWith(pTok)) {
          bestTokScore = Math.max(bestTokScore, 130);
        } else if (pTok.includes(tok)) {
          bestTokScore = Math.max(bestTokScore, 80);
        } else {
          // Fuzzy token comparison for typos like "Rakash" vs "Rakesh"
          const sim = getFuzzySim(tok, pTok);
          if (sim >= 0.75) {
            bestTokScore = Math.max(bestTokScore, Math.round(160 * sim));
          } else if (sim >= 0.6) {
            bestTokScore = Math.max(bestTokScore, Math.round(90 * sim));
          }
        }
      });

      if (bestTokScore >= 60) {
        matchedTokensCount++;
        score += bestTokScore;
      }
    });

    // Huge relevance bonus if all query tokens are accounted for
    if (tokens.length > 1 && matchedTokensCount === tokens.length) {
      score += 700;
    } else if (matchedTokensCount > 0) {
      score += matchedTokensCount * 60;
    }

    // Character-level overlap bonus
    let charMatches = 0;
    const qChars = q.replace(/\s+/g, '');
    for (let i = 0; i < qChars.length; i++) {
      if (fullName.includes(qChars[i])) {
        charMatches++;
      }
    }
    score += (charMatches / Math.max(qChars.length, 1)) * 40;

    return score;
  };

  const handleSearchPatient = (params = {}) => {
    const { skipAutoSelect, ...queryParams } = params;
    // Check if we have at least one search parameter
    if (
      searchContact?.length > 0 ||
      searchName?.length > 0 ||
      searchUhid?.length > 0 ||
      queryParams.contact ||
      queryParams.search ||
      queryParams.uhid
    ) {
      setPatientLoading(true);

      const searchParams = {};

      if (searchContact?.length > 0) {
        searchParams.contact = searchContact;
        searchParams.additional_contact = searchContact;
      }

      if (searchName?.length > 0) {
        searchParams.search = searchName;
      }

      if (searchUhid?.length > 0) {
        searchParams.uhid = searchUhid;
      }

      // Include any additional params passed to the function
      Object.assign(searchParams, queryParams);

      const searchStr = searchParams.search ? String(searchParams.search).trim() : '';

      // Prepare elastic queries: search by full query, individual tokens, and prefixes (to catch typos)
      const queryPromises = [
        axios.get(`/apiV1/patient-basic-info/`, { params: searchParams })
      ];

      if (searchStr) {
        const tokens = searchStr.split(/\s+/).filter((t) => t.length >= 2);
        // If multi-word, query each token independently so reversed names like "Nandre Rakesh" match
        if (tokens.length > 1) {
          tokens.forEach((tok) => {
            const tokenParams = { ...searchParams, search: tok };
            queryPromises.push(
              axios.get(`/apiV1/patient-basic-info/`, { params: tokenParams }).catch(() => ({ data: { result: [] } }))
            );
          });
        }
        // Query prefixes (first 3 chars) to catch typos on backend like "rakash" -> "rak"
        tokens.forEach((tok) => {
          if (tok.length >= 4) {
            const prefix = tok.slice(0, 3);
            const prefixParams = { ...searchParams, search: prefix };
            queryPromises.push(
              axios.get(`/apiV1/patient-basic-info/`, { params: prefixParams }).catch(() => ({ data: { result: [] } }))
            );
          }
        });
      }

      Promise.all(queryPromises)
        .then((responses) => {
          const patientMap = new Map();
          responses.forEach((res) => {
            const list = res?.data?.result || [];
            list.forEach((p) => {
              if (p && p.id && !patientMap.has(p.id)) {
                patientMap.set(p.id, p);
              }
            });
          });
          let results = Array.from(patientMap.values());

          if (results.length === 0 && searchParams.contact && searchContact?.length === 10) {
            // Fallback: If 10-digit mobile search returned 0 results, try UHID search
            axios
              .get(`/apiV1/patient-basic-info/`, { params: { uhid: searchContact } })
              .then((resUhid) => {
                const resultsUhid = resUhid?.data?.result || [];
                setPatientList(resultsUhid);

                if (!skipAutoSelect && resultsUhid.length === 1) {
                  const singlePatient = resultsUhid[0];
                  setPatientDetails({
                    id: singlePatient.id,
                    last_appointment: singlePatient.last_appointment,
                  });
                }
              })
              .catch(() => {
                setPatientList([]);
              })
              .finally(() => {
                setPatientLoading(false);
              });
            return;
          }

          // Elastic ranking across all matched patients
          const queryForScore = searchStr || searchParams.contact || searchParams.uhid || '';
          if (queryForScore) {
            results.forEach((p) => {
              p._matchScore = scorePatientMatch(p, queryForScore);
            });
            // If text search was used, keep only candidates that have a positive match score
            if (searchStr) {
              results = results.filter((p) => (p._matchScore || 0) > 15);
            }
            results.sort((a, b) => (b._matchScore || 0) - (a._matchScore || 0));
          }

          setPatientList(results);

          // Auto-select patient if we queried by UHID (from a barcode scan) and got exactly one match!
          if (!skipAutoSelect && searchParams.uhid && results.length === 1) {
            const singlePatient = results[0];
            setPatientDetails({
              id: singlePatient.id,
              last_appointment: singlePatient.last_appointment,
            });
          }
          setPatientLoading(false);
        })
        .catch((err) => {
          message.error({
            content: err?.response?.data?.message ?? 'Something went wrong!',
            key: 'basic-info-err',
          });
          setPatientLoading(false);
        });
    } else {
      message.error({
        content:
          'Please enter a mobile number, patient name, or UHID to search',
        key: 'basic-info-err',
      });
    }
  };

  useEffect(() => {
    if (searchContact?.length === 10) {
      handleSearchPatient({
        contact: searchContact,
        additional_contact: searchContact,
      });
    } else if (
      searchContact?.length === 0 &&
      searchName?.length === 0 &&
      searchUhid?.length === 0
    ) {
      setPatientList([]);
    }
  }, [searchContact]);

  useEffect(() => {
    if (searchName?.length > 0) {
      const timeoutId = setTimeout(() => {
        handleSearchPatient({ search: searchName });
      }, 300); // Debounce search by 300ms
      return () => clearTimeout(timeoutId);
    } else if (
      searchName?.length === 0 &&
      searchContact?.length === 0 &&
      searchUhid?.length === 0
    ) {
      setPatientList([]);
    }
  }, [searchName]);

  useEffect(() => {
    const numericUhid = searchUhid?.replace(/\D/g, '');
    if (numericUhid?.length === 10) {
      const timeoutId = setTimeout(() => {
        handleSearchPatient({ uhid: searchUhid });
      }, 300); // Debounce search by 300ms
      return () => clearTimeout(timeoutId);
    } else if (
      searchUhid?.length === 0 &&
      searchContact?.length === 0 &&
      searchName?.length === 0
    ) {
      setPatientList([]);
    }
  }, [searchUhid]);

  useEffect(() => {
    const fetchCities = async () => {
      setLoadingCities(true);
      try {
        const response = await axios.get('/apiV1/clinic-patient-city/');
        const apiCities = response.data?.result || [];
        if (apiCities.length > 0) {
          setCityOptions(apiCities);
        } else {
          // Fallback: fetch states list when no clinic-specific cities exist yet
          try {
            const stateRes = await axios.get('/apiV1/state/');
            const states = (stateRes?.data ?? []).map((s, i) => ({ id: `state-${i}`, name: s?.name ?? '' })).filter(s => s.name);
            setCityOptions(states);
          } catch {
            setCityOptions([]);
          }
        }
      } catch (error) {
        message.error({
          content: 'Failed to fetch cities',
          key: 'error-fetch',
        });
      } finally {
        setLoadingCities(false);
      }
    };

    fetchCities();
  }, []);

  useEffect(() => {
    formRef.setFieldsValue({ age: 0 });
  }, [formRef]);

  return (
    <React.Fragment>
      {patientFormMode === 'merge' ? (
        <Card
          title={
            <div className='find-patient-title' style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Button
                type='text'
                icon={<LeftOutlined style={{ fontSize: 16, color: '#4B5563' }} />}
                onClick={() => setPatientFormMode('search')}
                style={{
                  width: 32,
                  height: 32,
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  background: '#F3F4F6',
                  cursor: 'pointer',
                  border: 'none',
                }}
                title='Exit'
              />
              <UserOutlined />
              <span className='mobile-card-title'>Merge Duplicate Patients</span>
            </div>
          }
          className='patient-search-card'
        >
          <div
            className='th-hidden-scrollbar'
            style={{
              maxHeight: '480px',
              overflowY: 'auto',
              padding: '0 2px',
            }}
          >
            <PatientMergePanel
              duplicatePair={duplicatePair}
              onBack={() => setPatientFormMode('search')}
              onMergeSuccess={handleMergeSuccess}
              onDismissSuccess={handleDismissSuccess}
            />
          </div>
        </Card>
      ) : newPatientForm ? (
        <Card
          title={
            <div className='d-flex align-items-center'>
              <UserOutlined className='me-1' />
              <span className='mobile-card-title'>New Patient</span>
            </div>
          }
          extra={
            <Button
              type='text'
              icon={<LeftOutlined />}
              onClick={() => {
                const formValues = formRef.getFieldsValue();
                const hasFormData = Object.values(formValues).some(
                  (value) =>
                    value !== undefined &&
                    value !== null &&
                    value !== '' &&
                    value !== 0,
                );

                if (hasFormData || selectedImage || medicalHistory.length > 0) {
                  Modal.confirm({
                    title: 'Discard Changes?',
                    content:
                      'Are you sure you want to go back? All entered information will be lost.',
                    okText: 'Yes, Go Back',
                    cancelText: 'Stay Here',
                    onOk: () => {
                      setNewPatientForm(false);
                      formRef.resetFields();
                      formRef.setFieldsValue({ age: 0 });
                      setSelectedImage(null);
                      setAvatar(null);
                      setMedicalHistory([]);
                      setSelectedCity('');
                      setCalculatedAge(null);
                      setIsAgeFromDob(false);
                      setAgeDisplayValue('0');
                    },
                  });
                } else {
                  setNewPatientForm(false);
                  formRef.resetFields();
                  formRef.setFieldsValue({ age: 0 });
                  setSelectedImage(null);
                  setAvatar(null);
                  setMedicalHistory([]);
                  setSelectedCity('');
                  setCalculatedAge(null);
                  setIsAgeFromDob(false);
                  setAgeDisplayValue('0');
                }
              }}
              className='mobile-back-button'
            >
              <span className='mobile-back-text'>Back</span>
            </Button>
          }
          className='patient-form-card'
        >
          <Form
            onFinish={(values) => {
              onSubmit(values);
            }}
            form={formRef}
            id='patientForm'
            layout='vertical'
            initialValues={{
              contact: contact,
              age: 0,
            }}
          >
            <div className='patient-form-section'>
              <h4 className='form-section-title'>
                <UserOutlined className='me-1' />
                <span>Personal</span>
              </h4>

              <Row gutter={[8, 12]}>
                <Col xs={24} md={6}>
                  <div className='avatar-upload-section'>
                    <div className='text-center mb-2'>
                      {selectedImage ? (
                        <Avatar shape='square' src={selectedImage} size={80} />
                      ) : (
                        <Avatar
                          shape='square'
                          icon={<UserOutlined />}
                          size={80}
                          className='avatar-placeholder'
                        />
                      )}
                    </div>
                    <div className='text-center'>
                      {!selectedImage ? (
                        <>
                          <label
                            htmlFor='profile'
                            role='button'
                            className='ant-btn ant-btn-primary ant-btn-sm px-2 py-1 text-white'
                          >
                            Upload
                          </label>
                          <input
                            id='profile'
                            className='d-none'
                            type='file'
                            accept='image/png, image/jpg, image/jpeg'
                            onChange={handlePhotoChange}
                          />
                        </>
                      ) : (
                        <Button
                          onClick={(e) => {
                            e.preventDefault();
                            setSelectedImage(null);
                          }}
                          type='default'
                          size='small'
                          danger
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                </Col>

                <Col xs={24} md={18}>
                  <Row gutter={[8, 12]}>
                    <Col xs={24} sm={6}>
                      <Form.Item
                        name={'prefix'}
                        label={'Prefix'}
                        className='compact-form-item'
                      >
                        <Select placeholder='Select' allowClear size='middle'>
                          {patientPrefixes?.map(({ label, value }) => (
                            <Select.Option key={value} value={value}>
                              {label}
                            </Select.Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={18}>
                      <Form.Item
                        name={'first_name'}
                        label={'First Name'}
                        normalize={(value) => value?.toUpperCase()}
                        rules={[
                          {
                            required: true,
                            message: 'First name is required!',
                          },
                          {
                            pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                            message:
                              'Only letters, spaces, and special characters are allowed!',
                          },
                        ]}
                        className='compact-form-item'
                      >
                        <Input placeholder='First name' size='middle' />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name={'middle_name'}
                        label={'Middle Name'}
                        normalize={(value) => value?.toUpperCase()}
                        rules={[
                          {
                            pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                            message:
                              'Only letters, spaces, and special characters are allowed!',
                          },
                        ]}
                        className='compact-form-item'
                      >
                        <Input placeholder='Middle name' size='middle' />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name={'last_name'}
                        label={'Last Name'}
                        normalize={(value) => value?.toUpperCase()}
                        rules={[
                          {
                            pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                            message:
                              'Only letters, spaces, and special characters are allowed!',
                          },
                        ]}
                        className='compact-form-item'
                      >
                        <Input placeholder='Last name' size='middle' />
                      </Form.Item>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </div>

            <Divider className='form-divider' />

            <div className='patient-form-section'>
              <h4 className='form-section-title'>
                <CalendarOutlined className='me-1' />
                <span>Details</span>
              </h4>

              <Row gutter={[8, 12]}>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name={'dob'}
                    label={'DOB (Optional)'}
                    className='compact-form-item'
                    rules={[
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (
                            value &&
                            dayjs(value).isAfter(dayjs().startOf('day'))
                          ) {
                            return Promise.reject(
                              new Error(
                                'Date of Birth cannot be in the future!',
                              ),
                            );
                          }
                          return Promise.resolve();
                        },
                      }),
                    ]}
                  >
                    <DatePicker
                      format={'YYYY-MM-DD'}
                      style={{ width: '100%' }}
                      size='middle'
                      disabledDate={disableFutureDates}
                      onChange={(date) => {
                        calculateAge(date);
                      }}
                      placeholder='Select DOB'
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  { }
                  <Form.Item
                    name='age'
                    rules={[
                      {
                        required: true,
                        message: 'Age is required!',
                      },
                      {
                        validator: (_, value) => {
                          if (
                            value &&
                            (isNaN(value) || value < 0 || value > 150)
                          ) {
                            return Promise.reject(
                              new Error('Please enter a valid age'),
                            );
                          }
                          return Promise.resolve();
                        },
                      },
                    ]}
                    style={{ display: 'none' }}
                  >
                    <Input />
                  </Form.Item>

                  {/* Visible input for display */}
                  <Form.Item label='Age *' className='compact-form-item'>
                    <Input
                      style={{ width: '100%' }}
                      size='middle'
                      placeholder={isAgeFromDob ? 'Auto' : 'Enter age'}
                      value={
                        isAgeFieldFocused && ageDisplayValue === '0'
                          ? ''
                          : ageDisplayValue
                      }
                      disabled={isAgeFromDob}
                      addonAfter={isAgeFromDob ? '' : 'yrs'}
                      onFocus={() => {
                        if (!isAgeFromDob) {
                          setIsAgeFieldFocused(true);
                          if (ageDisplayValue === '0') {
                            setAgeDisplayValue('');
                          }
                        }
                      }}
                      onChange={(e) => {
                        if (isAgeFromDob) return;
                        const value = e.target.value.replace(/[^\d.]/g, '');
                        const parts = value.split('.');
                        if (parts.length > 2) return;
                        const numericValue = parseFloat(value);
                        if (
                          !isNaN(numericValue) &&
                          numericValue >= 0 &&
                          numericValue <= 150
                        ) {
                          setAgeDisplayValue(value);
                          formRef.setFieldsValue({ age: numericValue });
                          formRef.setFieldsValue({ dob: null });
                          setCalculatedAge(null);
                        } else if (value === '') {
                          setAgeDisplayValue('');
                          formRef.setFieldsValue({ age: null });
                        }
                      }}
                      onBlur={(e) => {
                        setIsAgeFieldFocused(false);
                        if (isAgeFromDob) return;
                        const value = e.target.value;
                        const numericValue = parseFloat(value);
                        if (
                          !isNaN(numericValue) &&
                          numericValue >= 0 &&
                          numericValue <= 150
                        ) {
                          const years = Math.floor(numericValue);
                          const months = Math.round(
                            (numericValue - years) * 12,
                          );
                          let displayText = `${years}Y`;
                          if (months > 0) {
                            displayText += ` ${months}M`;
                          }
                          setAgeDisplayValue(displayText);
                          formRef.setFieldsValue({ age: numericValue });
                        } else if (value === '' || value === undefined) {
                          setAgeDisplayValue('0');
                          formRef.setFieldsValue({ age: 0 });
                        }
                      }}
                    />

                    {isAgeFromDob && calculatedAge && (
                      <div className='age-source-indicator'>
                        <CalculatorOutlined className='me-1' />
                        <small>From DOB</small>
                      </div>
                    )}
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    name={'gender'}
                    label={'Gender'}
                    rules={[{ required: true, message: 'Gender is required!' }]}
                    className='compact-form-item'
                  >
                    <Radio.Group className='gender-radio-group' size='middle'>
                      <Radio.Button value='male'>Male</Radio.Button>
                      <Radio.Button value='female'>Female</Radio.Button>
                      <Radio.Button value='others'>Others</Radio.Button>
                    </Radio.Group>
                  </Form.Item>
                </Col>

                {/* FIRST SEPARATE INPUT FIELD - Mobile Contact */}
                <Col xs={24} sm={24} md={24}>
                  <Form.Item
                    name={'contact'}
                    label={'Mobile'}
                    rules={[
                      { required: true, message: 'Mobile is required!' },
                      {
                        pattern: /^\d{10}$/,
                        message: '10 digits required!',
                      },
                    ]}
                    className='compact-form-item'
                  >
                    <Input
                      maxLength={10}
                      style={{ width: '100%' }}
                      placeholder='10-digit mobile number'
                      size='middle'
                      type='tel'
                      inputMode='numeric'
                      pattern='[0-9]*'
                      prefix={<PhoneOutlined />}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        formRef.setFieldsValue({ contact: value });
                      }}
                    />
                  </Form.Item>
                </Col>

                {/* SECOND SEPARATE INPUT FIELD - Additional Contact */}
                <Col xs={24} sm={24} md={24}>
                  <Form.Item
                    name={'additional_contact'}
                    label={'Additional Contact'}
                    rules={[
                      {
                        pattern: /^\d{10}$/,
                        message: '10 digits required!',
                      },
                    ]}
                    className='compact-form-item'
                  >
                    <Input
                      maxLength={10}
                      style={{ width: '100%' }}
                      placeholder='Enter additional contact number'
                      size='middle'
                      type='tel'
                      inputMode='numeric'
                      pattern='[0-9]*'
                      prefix={<PhoneOutlined />}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        formRef.setFieldsValue({ additional_contact: value });
                      }}
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={24}>
                  <Form.Item
                    name={'email'}
                    label={'Email'}
                    rules={[
                      {
                        type: 'email',
                        message: 'Valid email required!',
                      },
                    ]}
                    className='compact-form-item'
                  >
                    <Input
                      style={{ width: '100%' }}
                      placeholder='Email address'
                      size='middle'
                    />
                  </Form.Item>
                </Col>
              </Row>
            </div>

            <Divider className='form-divider' />

            <div className='patient-form-section'>
              <h4 className='form-section-title'>
                <span>Location</span>
              </h4>

              <Row gutter={[8, 12]}>
                <Col xs={24} md={12}>
                  <Form.Item name='city' hidden>
                    <Input />
                  </Form.Item>
                  <Form.Item
                    label='City'
                    className='compact-form-item'
                    rules={[
                      {
                        pattern: /^[\p{L}\p{M}\s.'-]+$/u,
                        message: 'Only letters, spaces, and special characters are allowed!',
                      },
                    ]}
                  >
                    <AutoComplete
                      style={{ width: '100%' }}
                      placeholder='City'
                      size='middle'
                      value={selectedCity}
                      notFoundContent={<span style={{ color: '#999' }}>No existing cities match</span>}
                      options={cityOptions.map(city => ({ value: city.name || '', label: city.name || '' }))}
                      filterOption={(inputValue, option) =>
                        option.value.toLowerCase().includes(inputValue.toLowerCase())
                      }
                      getPopupContainer={(triggerNode) => triggerNode.parentNode}
                      onChange={(val) => {
                        setSelectedCity(val);
                        formRef.setFieldsValue({ city: val });
                      }}
                    />
                    <div className='city-tags-container'>
                      {loadingCities ? (
                        <Spin size='small' />
                      ) : (
                        <div className='city-tags'>
                          {(selectedCity && selectedCity.trim().length > 0
                            ? cityOptions.filter(city =>
                              city.name?.toLowerCase().includes(selectedCity.toLowerCase())
                            ).slice(0, 6)
                            : cityOptions.slice(0, 6)
                          ).map((city) => (
                            <Tag
                              key={city.id}
                              color={
                                selectedCity === city.name ? 'blue' : 'default'
                              }
                              className='city-tag'
                              onClick={() => {
                                setSelectedCity(city.name);
                                formRef.setFieldsValue({ city: city.name });
                              }}
                            >
                              {city?.name}
                            </Tag>
                          ))}
                        </div>
                      )}
                    </div>
                  </Form.Item>
                </Col>

                <Col xs={24} md={12}>
                  <Form.Item
                    label='Address'
                    name='address'
                    className='compact-form-item'
                    rules={[
                      {
                        max: 200,
                        message: 'Max 200 chars!',
                      },
                    ]}
                  >
                    <TextArea
                      rows={3}
                      placeholder='Address'
                      size='middle'
                      showCount
                      maxLength={200}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </Form>

          <div className='form-actions'>
            <Button
              form='patientForm'
              loading={loading}
              htmlType='submit'
              type='primary'
              size='middle'
              icon={<RightOutlined />}
              className='submit-button'
            >
              <span className='submit-text'>Save</span>
            </Button>
          </div>
        </Card>
      ) : (
        <Card
          title={
            <div className='find-patient-title'>
              <SearchOutlined />
              <span className='mobile-card-title'>Find Patient</span>
            </div>
          }
          className='patient-search-card'
        >
          <Row gutter={[8, 12]}>
            <Col span={24}>
              <Input
                style={{ width: '100%', borderRadius: '6px' }}
                size='middle'
                placeholder='Search by Mobile, Name, or UHID...'
                prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                value={unifiedSearch}
                onChange={(e) => handleUnifiedSearchChange(e.target.value)}
                allowClear
                onPressEnter={(e) => e.preventDefault()}
              />
              <div
                style={{
                  fontSize: '12px',
                  color: '#64748b',
                  marginTop: '8px',
                  backgroundColor: '#f8fafc',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ color: '#0284c7', fontWeight: 'bold' }}>Note:</span>
                    <span>Search starts immediately for names (numbers are invalid).</span>
                  </div>
                  <div style={{ color: '#64748b', fontSize: '11px', paddingLeft: '38px' }}>
                    • Mobile number search requires exactly 10 digits.
                    <br />
                    • UHID is a 10-digit number (e.g. 0212036136).
                  </div>
                </div>
                {unifiedSearch && /^\d+$/.test(unifiedSearch.replace(/[- ]/g, '')) && (
                  <div style={{ fontSize: '11px', marginTop: '2px', color: unifiedSearch.replace(/[- ]/g, '').length === 10 ? '#16a34a' : '#ea580c', fontWeight: '500' }}>
                    {(() => {
                      const len = unifiedSearch.replace(/[- ]/g, '').length;
                      if (len < 10) {
                        return `• Entered ${len} of 10 digits. Enter ${10 - len} more digits to search.`;
                      } else {
                        return `• 10 digits entered. Searching...`;
                      }
                    })()}
                  </div>
                )}
              </div>
            </Col>
          </Row>

          <div className='patient-list-container mt-2'>
            {/* Green Merge Success Banner */}
            {justMergedName && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  background: '#E7F7EE',
                  border: '1px solid #B9E6CB',
                  borderRadius: 10,
                  padding: '11px 16px',
                  marginBottom: 14,
                  fontSize: 13,
                  color: '#155C36',
                }}
              >
                <CheckCircleFilled style={{ color: '#1E8E52', fontSize: 16, flexShrink: 0 }} />
                <span>
                  <b>{justMergedName}</b> was merged successfully. Appointment history from both records is now combined.
                </span>
              </div>
            )}

            {patientLoading ? (
              <div className='text-center my-3'>
                <Spin size='default' />
                <div className='mt-2'>Searching...</div>
              </div>
            ) : patientList?.length > 0 ? (
              <>

                {/* Amber Duplicate Detection Banner (Matching Demo HTML) */}
                {duplicateDetected && (
                  <div
                    style={{
                      marginBottom: 14,
                      background: '#FFF4E1',
                      border: '1px solid #F3DBA6',
                      borderRadius: 8,
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 11,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 11, flex: 1 }}>
                      <WarningFilled
                        style={{
                          color: '#B5730B',
                          fontSize: 18,
                          marginTop: 2,
                          flexShrink: 0,
                        }}
                      />
                      <div>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 13.5,
                            color: '#7A5209',
                            lineHeight: 1.3,
                            marginBottom: 2,
                          }}
                        >
                          We found {duplicateDetected.count >= 2 ? `${duplicateDetected.count} records` : '2 records'} that appear to be the same patient
                        </div>
                        <div style={{ fontSize: 12.5, color: '#7A5209' }}>
                          Same mobile number and date of birth, listed under different UHIDs.
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setDuplicatePair(duplicateDetected.pair);
                        setPatientFormMode('merge');
                      }}
                      style={{
                        background: '#B5730B',
                        border: 'none',
                        color: '#FFFFFF',
                        fontWeight: 700,
                        borderRadius: 7,
                        padding: '7px 13px',
                        flexShrink: 0,
                        fontSize: 12.5,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Review &amp; Merge
                    </button>
                  </div>
                )}

                <div className='patient-list'>
                  {patientList?.map((each) => (
                    <div
                      key={each?.id}
                      className='patient-item'
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 14px',
                        borderBottom: '1px solid #EEF1F4',
                      }}
                      onClick={() => {
                        setPatientDetails({
                          id: each?.id,
                          last_appointment: each?.last_appointment,
                        });
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
                        {/* Checkbox for manual comparison matching demo */}
                        <input
                          type="checkbox"
                          checked={selectedIds.has(each?.id)}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggleSelectId(each?.id)}
                          style={{
                            width: 18,
                            height: 18,
                            borderRadius: 5,
                            accentColor: '#1E7FE0',
                            cursor: 'pointer',
                            marginRight: 12,
                            flexShrink: 0,
                          }}
                        />

                        <div className='patient-info' style={{ flex: 1, minWidth: 0 }}>
                          <Avatar src={each?.avatar} size={42} style={{ flexShrink: 0 }} />
                          <div className='patient-details' style={{ marginLeft: 12 }}>
                            <div className='patient-name' style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                              <span style={{ fontWeight: 700, fontSize: 14.5, textTransform: 'uppercase' }}>
                                {[each?.first_name, each?.middle_name, each?.last_name].filter(Boolean).join(' ') || 'UNNAMED PATIENT'}
                              </span>
                              {(() => {
                                const rawGender = each?.gender ? String(each.gender).trim().toLowerCase() : '';
                                const genderFull = rawGender === 'f' || rawGender.startsWith('fem')
                                  ? 'Female'
                                  : rawGender === 'm' || rawGender.startsWith('mal')
                                  ? 'Male'
                                  : rawGender
                                  ? (rawGender.charAt(0).toUpperCase() + rawGender.slice(1))
                                  : null;

                                const numericAge = (each?.age !== undefined && each?.age !== null && each?.age !== '' && !isNaN(each?.age))
                                  ? Number(each.age)
                                  : (each?.dob ? dayjs().diff(dayjs(each.dob), 'year') : null);

                                const ageFull = (numericAge !== null && numericAge !== undefined && !isNaN(numericAge))
                                  ? `${numericAge} ${numericAge === 1 ? 'year' : 'years'}`
                                  : null;

                                const sexAgeStr = [genderFull, ageFull].filter(Boolean).join(', ');
                                if (!sexAgeStr) return null;
                                return (
                                  <span className='patient-gender' style={{ fontWeight: 600, color: '#1F2328' }}>
                                    ({sexAgeStr})
                                  </span>
                                );
                              })()}
                              {isABHAVerified(each) && (
                                <Tag color='blue' className='ms-1'>
                                  ABHA
                                </Tag>
                              )}
                              {each?.duplicate_status === 'possible_duplicate' && (
                                <span
                                  onClick={(e) => {
                                    if (each?.duplicate_match_ids?.[0]) {
                                      e.stopPropagation();
                                      setDuplicatePair([each.id, each.duplicate_match_ids[0]]);
                                      setPatientFormMode('merge');
                                    }
                                  }}
                                  style={{
                                    background: '#FFF4E1',
                                    color: '#B5730B',
                                    border: '1px solid #F3DBA6',
                                    borderRadius: 99,
                                    padding: '2px 8px',
                                    fontSize: 11,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                  }}
                                  title="Click to review & merge duplicate"
                                >
                                  ⚠ Likely duplicate
                                </span>
                              )}
                              {each?.duplicate_status === 'needs_review' && (
                                <span
                                  onClick={(e) => {
                                    if (each?.duplicate_match_ids?.[0]) {
                                      e.stopPropagation();
                                      setDuplicatePair([each.id, each.duplicate_match_ids[0]]);
                                      setPatientFormMode('merge');
                                    }
                                  }}
                                  style={{
                                    background: '#EEF1F4',
                                    color: '#5A6572',
                                    border: '1px solid #E3E7EB',
                                    borderRadius: 99,
                                    padding: '2px 8px',
                                    fontSize: 11,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    whiteSpace: 'nowrap',
                                  }}
                                  title="Click to review"
                                >
                                  Needs review
                                </span>
                              )}
                            </div>

                            {/* Display UHID & Contact meta matching demo */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 12.5, color: '#5A6572', marginTop: 3, flexWrap: 'wrap' }}>
                              {each?.uhid && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                  <IdcardOutlined style={{ color: '#8D97A1' }} />
                                  <span>UHID: {formatUhidForDisplay(each?.uhid)}</span>
                                </span>
                              )}
                              {each?.contact && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                  <PhoneOutlined style={{ color: '#8D97A1' }} />
                                  <span>Mobile: {each?.contact}</span>
                                </span>
                              )}
                            </div>

                            {/* Display Address if present */}
                            {(() => {
                              const addr = [each?.address || each?.patient__address, each?.city, each?.district, each?.state].filter(Boolean).join(', ');
                              if (!addr) return null;
                              return (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#5A6572', marginTop: 3 }}>
                                  <EnvironmentOutlined style={{ color: '#8D97A1', flexShrink: 0, fontSize: 12.5 }} />
                                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 380 }} title={addr}>
                                    {addr}
                                  </span>
                                </div>
                              );
                            })()}

                            {each?.last_appointment && (
                              <div style={{ fontSize: 11.5, color: '#8D97A1', marginTop: 2 }}>
                                Last visit: {dayjs(each.last_appointment).format('DD MMM YYYY')}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Action Area: 3-dots Menu & Chevron Button matching demo */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        <Dropdown
                          trigger={['click']}
                          placement="bottomRight"
                          menu={{
                            items: [
                              {
                                key: 'compare',
                                label: 'Compare with selected',
                                onClick: ({ domEvent }) => {
                                  domEvent.stopPropagation();
                                  toggleSelectId(each?.id);
                                  if (selectedIds.size >= 1) {
                                    message.info('Selected — pick one more, or hit Compare & Merge below.');
                                  }
                                },
                              },
                              {
                                key: 'dismiss',
                                label: 'Not a duplicate — dismiss',
                                onClick: async ({ domEvent }) => {
                                  domEvent.stopPropagation();
                                  if (each?.duplicate_match_ids?.[0]) {
                                    try {
                                      await axios.post('/apiV1/patient-duplicate-dismiss/', {
                                        patient_ids: [each.id, each.duplicate_match_ids[0]],
                                      });
                                      message.success('Marked as not a duplicate.');
                                      handleSearchPatient();
                                    } catch {
                                      message.error('Failed to dismiss duplicate.');
                                    }
                                  } else {
                                    message.info('This record will no longer be suggested as duplicate.');
                                  }
                                },
                              },
                            ],
                          }}
                        >
                          <button
                            type="button"
                            onClick={(e) => e.stopPropagation()}
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: '50%',
                              border: 'none',
                              background: 'transparent',
                              color: '#8D97A1',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                            title="More options"
                          >
                            <MoreOutlined style={{ fontSize: 18 }} />
                          </button>
                        </Dropdown>

                        <button
                          type="button"
                          onClick={() => {
                            setPatientDetails({
                              id: each?.id,
                              last_appointment: each?.last_appointment,
                            });
                          }}
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: '50%',
                            background: '#1E7FE0',
                            border: 'none',
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            flexShrink: 0,
                          }}
                          title="Select patient"
                        >
                          <RightOutlined style={{ fontSize: 13 }} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Sticky Compare Bar when 2 or more patients selected */}
                {selectedIds.size >= 2 && (
                  <div
                    style={{
                      position: 'sticky',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      background: '#1F2328',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderRadius: 8,
                      marginTop: 10,
                      boxShadow: '0 -6px 18px rgba(0,0,0,.12)',
                      zIndex: 20,
                    }}
                  >
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{selectedIds.size} patients selected</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => setSelectedIds(new Set())}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#C7CDD3',
                          cursor: 'pointer',
                          padding: '8px 12px',
                          fontSize: 12.5,
                          fontWeight: 700,
                        }}
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (selectedIds.size > 2) {
                            message.info('You can merge two records at a time. Merge these first, then merge the result with the next duplicate.');
                            return;
                          }
                          const ids = Array.from(selectedIds).slice(0, 2);
                          setDuplicatePair(ids);
                          setPatientFormMode('merge');
                        }}
                        style={{
                          background: '#1E7FE0',
                          border: 'none',
                          color: '#FFFFFF',
                          cursor: 'pointer',
                          padding: '8px 14px',
                          borderRadius: 7,
                          fontSize: 12.5,
                          fontWeight: 700,
                        }}
                      >
                        Compare &amp; Merge →
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className='text-center mt-3'>
                <Empty
                  description={
                    (searchMode === 'contact' && searchContact.length === 10) ||
                      (searchMode === 'name' && searchName.length > 0) ||
                      (searchMode === 'uhid' && searchUhid.length > 0) ||
                      (searchMode === 'both' &&
                        (searchContact.length === 10 || searchName.length > 0))
                      ? 'No patients found'
                      : `Enter ${searchMode === 'contact' ? 'mobile number' : searchMode === 'name' ? 'patient name' : searchMode === 'uhid' ? 'UHID' : 'mobile number or patient name'}`
                  }
                />
                {((searchMode === 'contact' && searchContact.length === 10) ||
                  (searchMode === 'name' && searchName.length > 0) ||
                  (searchMode === 'uhid' && searchUhid.length > 0) ||
                  (searchMode === 'both' &&
                    (searchContact.length === 10 ||
                      searchName.length > 0))) && (
                    <div className='text-center mt-2'>
                      <Button
                        onClick={(e) => {
                          e.preventDefault();
                          setNewPatientForm(true);

                          const nameComponents = splitFullName(searchName);

                          // Set form values with split name components
                          formRef.setFieldsValue({
                            contact: searchContact,
                            age: 0,
                            ...nameComponents,
                          });
                          setAgeDisplayValue('0');
                        }}
                        type='primary'
                        size='middle'
                        icon={<UserAddOutlined />}
                        className='create-patient-button'
                      >
                        <span className='create-patient-text'>New Patient</span>
                      </Button>
                    </div>
                  )}
              </div>
            )}

            {patientList?.length > 0 && (
              <div
                className='new-patient-option'
                onClick={(e) => {
                  e.preventDefault();
                  setNewPatientForm(true);

                  const nameComponents = splitFullName(searchName);

                  // Set form values with split name components
                  formRef.setFieldsValue({
                    contact: searchContact,
                    age: 0,
                    ...nameComponents,
                  });
                  setAgeDisplayValue('0');
                }}
              >
                <div className='new-patient-content'>
                  <Avatar icon={<UserAddOutlined />} size={40} />
                  <div className='new-patient-details'>
                    <div className='new-patient-title'>Create New</div>
                    <div className='new-patient-subtitle'>
                      {searchName && `${searchName}`}
                      {searchName && searchContact && ' • '}
                      {searchContact && `${searchContact}`}
                      {searchContact && searchUhid && ' • '}
                      {searchUhid && `UHID: ${searchUhid}`}
                    </div>
                  </div>
                </div>
                <Tag color='blue' className='new-patient-tag'>
                  <span className='new-patient-tag-text'>New</span>
                  <RightOutlined />
                </Tag>
              </div>
            )}
          </div>
        </Card>
      )}

      <style>{`
        .patient-form-card {
          border-radius: 6px;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
        }
        
        .patient-search-card {
          border-radius: 6px;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
        }

        .find-patient-title {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          line-height: 1;
        }

        .find-patient-title :global(.anticon) {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 15px;
          line-height: 1;
        }

        .find-patient-title .mobile-card-title {
          display: inline-flex;
          align-items: center;
          line-height: 1.2;
          margin: 0;
        }
        
        .search-mode-selector {
          display: flex;
          justify-content: center;
          margin-bottom: 12px;
        }
        
        .form-section-title {
          color: #1890ff;
          margin-bottom: 12px;
          font-weight: 600;
          font-size: 14px;
        }
        
        .form-divider {
          margin: 12px 0;
        }
        
        .compact-form-item :global(.ant-form-item-label > label) {
          font-size: 13px;
          height: auto;
          margin-bottom: 4px;
        }
        
        .compact-form-item :global(.ant-form-item) {
          margin-bottom: 12px;
        }
        
        .compact-form-item :global(.ant-input),
        .compact-form-item :global(.ant-select-selector),
        .compact-form-item :global(.ant-picker) {
          padding: 8px 11px;
          min-height: 36px;
        }
        
        .compact-form-item :global(.ant-input-number) {
          width: 100%;
        }
        
        .compact-form-item :global(.ant-input-number-input) {
          padding: 0 11px;
          height: 36px;
        }
        
        .avatar-upload-section {
          text-align: center;
          padding: 12px;
          border: 1px dashed #d9d9d9;
          border-radius: 4px;
          background: #fafafa;
        }
        
        .avatar-placeholder {
          background: #e6f7ff;
          color: #1890ff;
        }
        
        .age-source-indicator {
          margin-top: 4px;
          padding: 2px 6px;
          background: #f6ffed;
          border-radius: 2px;
          border: 1px solid #b7eb8f;
          color: #52c41a;
          font-size: 11px;
        }
        
        .gender-radio-group {
          width: 100%;
          display: flex;
        }
              
        .gender-radio-group :global(.ant-radio-button-wrapper) {
          display: flex;
          align-items: center;
          justify-content: center;
          flex: 1;
          text-align: center;
          padding: 0 8px;
          font-size: 13px;
          height: 36px;
          line-height: 34px;
        }
        
        .city-tags-container {
          margin-top: 6px;
        }
        
        .city-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        
        .city-tag {
          cursor: pointer;
          transition: all 0.3s;
          font-size: 11px;
          padding: 0 6px;
          line-height: 20px;
        }
        
        .form-actions {
          text-align: right;
          padding-top: 12px;
          border-top: 1px solid #f0f0f0;
        }
        
        .patient-list-container {
          max-height: 300px;
          overflow-y: auto;
        }
        
        .patient-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 12px;
          margin-bottom: 8px;
          border: 1px solid #e8e8e8;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .patient-item:hover {
          border-color: #1890ff;
          box-shadow: 0 1px 4px rgba(24, 144, 255, 0.1);
        }
        
        .patient-info {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .patient-details {
          flex: 1;
        }
        
        .patient-name {
          font-weight: 500;
          font-size: 14px;
        }
        
        .patient-gender {
          color: #666;
          margin-left: 4px;
        }
        
        .patient-uhid {
          color: #666;
          font-size: 12px;
          display: flex;
          align-items: center;
          margin-top: 2px;
        }
        
        .patient-contact {
          color: #666;
          font-size: 12px;
          display: flex;
          align-items: center;
        }
        
        .patient-additional-contact {
          color: #666;
          font-size: 12px;
          display: flex;
          align-items: center;
          margin-top: 2px;
        }
        
        .patient-last-visit {
          color: #999;
          font-size: 11px;
          margin-top: 2px;
        }
        
        .patient-arrow {
          color: #1890ff;
          font-size: 16px;
        }
        
        .new-patient-option {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px;
          margin-top: 10px;
          border: 1px dashed #1890ff;
          border-radius: 4px;
          background: #f0f8ff;
          cursor: pointer;
          transition: all 0.3s;
        }
        
        .new-patient-option:hover {
          background: #e6f7ff;
          border-color: #40a9ff;
        }
        
        .new-patient-content {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .new-patient-details {
          flex: 1;
        }
        
        .new-patient-title {
          font-weight: 500;
          color: #1890ff;
          font-size: 14px;
        }
        
        .new-patient-subtitle {
          color: #666;
          font-size: 12px;
        }
        
        .new-patient-tag {
          font-weight: 500;
          font-size: 12px;
        }
        
        
        @media (max-width: 576px) {
          .mobile-card-title {
            font-size: 14px;
          }
          
          .mobile-back-button {
            padding: 0 4px;
          }
          
          .mobile-back-text {
            display: none;
          }
          
          .submit-text {
            display: inline;
          }
          
          .create-patient-text {
            display: inline;
          }
          
          .new-patient-tag-text {
            display: inline;
          }
          
          .patient-item {
            padding: 8px;
          }
          
          .patient-info {
            gap: 8px;
          }
          
          .patient-name {
            font-size: 13px;
            word-break: break-word;
          }
          
          .patient-uhid {
            font-size: 11px;
          }
          
          .patient-contact {
            font-size: 11px;
          }
          
          .patient-additional-contact {
            font-size: 11px;
          }
          
          .patient-last-visit {
            font-size: 10px;
          }
          
          .new-patient-option {
            padding: 8px;
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
          }
          
          .new-patient-content {
            width: 100%;
          }
          
          .new-patient-title {
            font-size: 13px;
          }
          
          .new-patient-subtitle {
            font-size: 11px;
          }
          
          .city-tag {
            font-size: 10px;
            padding: 0 4px;
            line-height: 18px;
          }
          
          .age-source-indicator {
            font-size: 10px;
          }
          
          .form-section-title {
            font-size: 13px;
            margin-bottom: 10px;
          }
          
          .patient-list-container {
            max-height: 260px;
          }
          
          .form-divider {
            margin: 10px 0;
          }
          
          .avatar-upload-section {
            padding: 8px;
          }
          
          .form-actions {
            padding-top: 10px;
          }
          
          .compact-form-item :global(.ant-form-item-label > label) {
            font-size: 12px;
          }
          
          .compact-form-item :global(.ant-form-item) {
            margin-bottom: 10px;
          }
          
          .compact-form-item :global(.ant-input),
          .compact-form-item :global(.ant-select-selector),
          .compact-form-item :global(.ant-picker) {
            padding: 6px 8px;
            min-height: 32px;
          }
          
          .compact-form-item :global(.ant-input-number-input) {
            height: 32px;
          }
          
          .gender-radio-group :global(.ant-radio-button-wrapper) {
            height: 32px;
            line-height: 30px;
            font-size: 12px;
          }
          
          .search-mode-selector {
            margin-bottom: 10px;
          }
        }
        
        @media (max-width: 400px) {
          .submit-text {
            display: none;
          }
          
          .create-patient-text {
            display: none;
          }
          
          .new-patient-tag-text {
            display: none;
          }
          
          .form-section-title {
            font-size: 12px;
          }
          
          .patient-name {
            font-size: 12px;
          }
          
          .patient-uhid {
            font-size: 10px;
          }
          
          .patient-contact {
            font-size: 10px;
          }
          
          .patient-additional-contact {
            font-size: 10px;
          }
          
          .patient-last-visit {
            font-size: 9px;
          }
          
          .city-tag {
            font-size: 9px;
            padding: 0 3px;
            line-height: 16px;
          }
          
          .age-source-indicator {
            font-size: 9px;
            padding: 1px 4px;
          }
          
          .patient-list-container {
            max-height: 240px;
          }
          
          .compact-form-item :global(.ant-input),
          .compact-form-item :global(.ant-select-selector),
          .compact-form-item :global(.ant-picker) {
            padding: 5px 7px;
            min-height: 30px;
          }
          
          .compact-form-item :global(.ant-input-number-input) {
            height: 30px;
          }
          
          .gender-radio-group :global(.ant-radio-button-wrapper) {
            height: 30px;
            line-height: 28px;
            font-size: 11px;
          }
          
          .search-mode-selector {
            margin-bottom: 8px;
          }
        }
      `}</style>
    </React.Fragment>
  );
}
