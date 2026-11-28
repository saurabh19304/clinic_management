import React, { useEffect, useState, useRef } from "react";
import { message, Skeleton, Row, Col, Card } from "antd";
import dayjs from "dayjs";
import { now } from "../../utils/timeProvider";
import { useData } from "../../../context/data-context";
import axios from "axios";
import { getPatientCached, getPrescriptionHistoryCached, getAppointmentsCached } from "../../services/patientCache";
import { useSelector } from "react-redux";
import { store } from "../../redux/store";
import PatientDetails from "./PatientDetails";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/auth-context";
import DoctorOnly from "../DoctorOnly";
import {  Space } from "antd";
export function PatientProfileSkeleton() {
  return (
    <div
      style={{
        padding: 16,
        height: "calc(100vh - 64px)",
        overflowY: "auto",
        background: "#f5f7fb",
      }}
    >
      {/* ================= HEADER ================= */}

      <Card
        bordered={false}
        style={{
          marginBottom: 16,
          borderRadius: 10,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", gap: 16 }}>
            <Skeleton.Avatar active size={56} />

            <div>
              <Skeleton.Input
                active
                style={{ width: 180, marginBottom: 10 }}
              />

              <Space wrap style={{marginLeft:"1rem"}}>
                <Skeleton.Button active size="small" style={{ width: 60 }} />
                <Skeleton.Button active size="small" style={{ width: 90 }} />
                <Skeleton.Button active size="small" style={{ width: 70 }} />
              </Space>
            </div>
          </div>

          <Skeleton.Button
            active
            shape="round"
            style={{ width: 120, height: 36 }}
          />
        </div>
      </Card>

      {/* ================= TOP SECTION ================= */}

      <Row gutter={[16, 16]}>
        {/* LEFT COLUMN */}

        <Col xs={24} lg={8}>
          <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

          
          </Card>
        </Col>

        {/* CENTER COLUMN */}

        <Col xs={24} lg={8}>
        
          <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

            {/* <Skeleton.Image
              active
              style={{
                width: "100%",
                height: 170,
              }}
            /> */}
          </Card>
        </Col>

        {/* RIGHT COLUMN */}

        <Col xs={24} lg={8}>
         <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>
      </Row>

      {/* ================= BOTTOM SECTION ================= */}

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* LARGE CHART */}

        <Col xs={24} lg={18}>
           <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>

        {/* VACCINATION CARD */}

        <Col xs={24} lg={6}>
          <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>
      </Row>
       <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* LARGE CHART */}

        <Col xs={24} lg={18}>
           <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>

        {/* VACCINATION CARD */}

        <Col xs={24} lg={6}>
          <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>
      </Row>
       <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {/* LARGE CHART */}

        <Col xs={24} lg={18}>
           <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>

        {/* VACCINATION CARD */}

        <Col xs={24} lg={6}>
          <Card bordered={false} style={{ borderRadius: 10 }}>
            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 12 }}
            />

            <Skeleton.Button
              active
              block
              style={{ height: 40, marginBottom: 20 }}
            />

            <Skeleton.Input
              active
              style={{ width: 130, marginBottom: 15 }}
            />

         
          </Card>
        </Col>
      </Row>
      
    </div>
  );
}

const EMPTY_ARRAY = [];
const EMPTY_OBJECT = {};

function PatientProfile() {
  const reduxPatients = useSelector((state) => state.patientList?.patients) || EMPTY_ARRAY;
  const reduxProfiles = useSelector((state) => state.patientProfile?.cachedProfiles) || EMPTY_OBJECT;
  const authData = useAuth();
  const currUserData = authData?.currUser;

  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const location = useLocation();
  const { selectedDoctor } = storedData;

  const [selectedDate] = useState(now());
  const [selectedPatient, setSelectedPatient] = useState(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const urlPatientId = searchParams.get("patientId");
      if (urlPatientId) {
        const cached = store.getState().patientProfile?.cachedProfiles?.[urlPatientId];
        if (cached?.details) return cached.details;
      }
      const stored = sessionStorage.getItem("appointmentDetails");
      if (stored) {
        const storedAppt = JSON.parse(stored);
        if (storedAppt && (String(storedAppt.patient) === String(urlPatientId) || String(storedAppt.id) === String(urlPatientId))) {
          return storedAppt;
        }
      }
    } catch (_) {}
    return null;
  });
  const [prescriptionHistory, setPrescriptionHistory] = useState(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const urlPatientId = searchParams.get("patientId");
      if (urlPatientId) {
        const cachedRedux = store.getState().patientProfile?.cachedProfiles?.[urlPatientId]?.prescriptionHistory;
        if (Array.isArray(cachedRedux) && cachedRedux.length > 0) return cachedRedux;
        const cached = sessionStorage.getItem(`patient_prescriptions_cache_${urlPatientId}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
        const local = localStorage.getItem(`patient_submitted_prescriptions_${urlPatientId}`);
        if (local) {
          const parsedLocal = JSON.parse(local);
          if (Array.isArray(parsedLocal) && parsedLocal.length > 0) return parsedLocal;
        }
      }
    } catch (_) {}
    return [];
  });
  const [prescriptionLoading, setPrescriptionLoading] = useState(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const urlPatientId = searchParams.get("patientId");
      if (urlPatientId) {
        const cached = sessionStorage.getItem(`patient_prescriptions_cache_${urlPatientId}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return false;
        }
        const local = localStorage.getItem(`patient_submitted_prescriptions_${urlPatientId}`);
        if (local) {
          const parsedLocal = JSON.parse(local);
          if (Array.isArray(parsedLocal) && parsedLocal.length > 0) return false;
        }
      }
    } catch (_) {}
    return true;
  });
  const [fileHistory, setFileHistory] = useState([]);
  const [vitalTrends, setVitalTrends] = useState([]);
  const [extraFileList, setExtraFileList] = useState([]);
  const [extraFileId, setExtraFileId] = useState();
  const [loading, setLoading] = useState(() => {
    try {
      const stored = sessionStorage.getItem("appointmentDetails");
      if (stored) {
        const storedAppt = JSON.parse(stored);
        const searchParams = new URLSearchParams(window.location.search);
        const urlPatientId = searchParams.get("patientId");
        if (storedAppt && (String(storedAppt.patient) === String(urlPatientId) || String(storedAppt.id) === String(urlPatientId))) {
          return false;
        }
      }
    } catch (_) {}
    return true;
  });

  const navigate = useNavigate();
  const lastLoadedPatientIdRef = React.useRef(null);

  // On mount / URL change — load patient from URL patientId param
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const urlPatientId = searchParams.get("patientId");
    const urlTab = searchParams.get("selectedTab") ?? "All";

    if (urlPatientId) {
      if (lastLoadedPatientIdRef.current === urlPatientId) {
        // Patient already loaded; skip redundant API calls
        return;
      }
      lastLoadedPatientIdRef.current = urlPatientId;
      fetchPatientFromQueue(urlPatientId, urlTab);
    } else {
      setLoading(false);
    }
  }, [location.search]);

  useEffect(() => {
    const handleCreated = () => {
      const searchParams = new URLSearchParams(window.location.search);
      const urlPatientId = searchParams.get("patientId");
      const urlTab = searchParams.get("selectedTab") ?? "All";
      if (urlPatientId) {
        lastLoadedPatientIdRef.current = null;
        fetchPatientFromQueue(urlPatientId, urlTab);
      }
    };
    window.addEventListener("appointment_created", handleCreated);
    window.addEventListener("patient_created", handleCreated);
    return () => {
      window.removeEventListener("appointment_created", handleCreated);
      window.removeEventListener("patient_created", handleCreated);
    };
  }, []);

  function fetchPatientFromQueue(patientId, tab) {
    // Fast-path: check if patient details are already in Redux cachedProfiles, sessionStorage, or Redux patient list
    let fastFound = false;

    const reduxProfile = reduxProfiles[String(patientId)];
    if (reduxProfile?.details) {
      setSelectedPatient(reduxProfile.details);
      setLoading(false);
      fastFound = true;
    }

    if (reduxProfile?.prescriptionHistory?.length) {
      setPrescriptionHistory(reduxProfile.prescriptionHistory);
      setPrescriptionLoading(false);
    }

    if (!fastFound) {
      try {
        const stored = sessionStorage.getItem("appointmentDetails");
        if (stored) {
          const storedAppt = JSON.parse(stored);
          if (storedAppt && (String(storedAppt.patient) === String(patientId) || String(storedAppt.id) === String(patientId))) {
            setSelectedPatient(storedAppt);
            setLoading(false);
            fastFound = true;
          }
        }
      } catch (err) {
        console.error("Failed to load patient from sessionStorage:", err);
      }
    }

    if (!fastFound && Array.isArray(reduxPatients) && reduxPatients.length > 0) {
      const reduxMatch = reduxPatients.find((p) => String(p.id) === String(patientId) || String(p.patient) === String(patientId));
      if (reduxMatch) {
        setSelectedPatient(reduxMatch);
        setLoading(false);
        fastFound = true;
      }
    }

    if (!fastFound && !selectedPatient) {
      setLoading(true);
    }

    // Parallel fetch patient details immediately so UI renders in < 50ms rather than waiting on appointment queue
    if (!fastFound) {
      getPatientCached(patientId)
        .then((pData) => {
          if (pData) {
            setSelectedPatient((prev) => ({
              ...pData,
              patient: pData.id,
              id: pData.id,
              ...(prev || {}),
            }));
            setLoading(false);
          }
        })
        .catch((err) => {
          console.warn("Failed to fetch patient cache:", err);
        });
    }

    // Fire history, trends, and extra files in parallel immediately for patientId
    fetchPrescriptionHistory({ patient: patientId });
    fetchPatientTrends({ patient_id: patientId });
    fetchExtraFiles({ patient: patientId });

    getAppointmentsCached({
      date_gte: dayjs(selectedDate).format("YYYY-MM-DD"),
      date_lte: dayjs(selectedDate).format("YYYY-MM-DD"),
      doctor: selectedDoctor,
    })
      .then((resData) => {
        const isGenerated = (e) => {
          if (e.is_prescription_generated) return true;
          if (e.id && localStorage.getItem(`prescription_submitted_appt_${e.id}`)) return true;
          if (e.patient && (localStorage.getItem(`prescription_submitted_${e.patient}`) || localStorage.getItem(`prescription_submitted_at_${e.patient}`))) return true;
          return false;
        };
        const inQueue = [
          ...(resData?.accepted || []).filter((e) => !isGenerated(e)),
          ...(resData?.equeue || []).filter((e) => !isGenerated(e)),
        ];
        const recentList = [
          ...(resData?.accepted || []).filter((e) => isGenerated(e)),
          ...(resData?.equeue || []).filter((e) => isGenerated(e)),
        ];
        const delayList = resData?.delayed || [];

        const allPatients = [...inQueue, ...recentList, ...delayList];
        const found = allPatients.find(
          (p) => String(p.patient) === String(patientId) || String(p.id) === String(patientId)
        );

        if (found) {
          setSelectedPatient((prev) => ({ ...(prev || {}), ...found }));
          setLoading(false);
          // If found patient ID is different from url patientId param, ensure prescriptions are fetched for the canonical patient ID
          if (found.patient && String(found.patient) !== String(patientId)) {
            fetchPrescriptionHistory({ patient: found.patient });
          }
        }
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setLoading(false);
      });
  }


  function fetchPrescriptionHistory(params = {}) {
    const canonicalPid = selectedPatient?.patient || params.patient || selectedPatient?.id;
    const urlPatientId = new URLSearchParams(window.location.search).get("patientId");
    const pid = canonicalPid || urlPatientId;
    if (!pid) return;

    // Collect all possible ID keys for this patient to ensure no local submissions are missed
    const candidateIds = new Set();
    if (pid) candidateIds.add(String(pid));
    if (params.patient) candidateIds.add(String(params.patient));
    if (selectedPatient?.patient) candidateIds.add(String(selectedPatient.patient));
    if (selectedPatient?.id) candidateIds.add(String(selectedPatient.id));
    if (urlPatientId) candidateIds.add(String(urlPatientId));

    let localSubmitted = [];
    const seenLocalIds = new Set();

    // Check localStorage for each candidate ID
    candidateIds.forEach((id) => {
      try {
        const stored = localStorage.getItem(`patient_submitted_prescriptions_${id}`);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            parsed.forEach((item) => {
              if (item && item.id && !seenLocalIds.has(String(item.id))) {
                seenLocalIds.add(String(item.id));
                localSubmitted.push(item);
              }
            });
          }
        }
      } catch (_e) { }

      try {
        const storedVisits = localStorage.getItem(`patient_submitted_visits_${id}`);
        if (storedVisits) {
          const parsedVisits = JSON.parse(storedVisits);
          if (Array.isArray(parsedVisits)) {
            parsedVisits.forEach((item) => {
              if (item && item.id && !seenLocalIds.has(String(item.id))) {
                seenLocalIds.add(String(item.id));
                localSubmitted.push(item);
              }
            });
          }
        }
      } catch (_e) { }
    });

    // Also scan any other matching keys in localStorage
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith("patient_submitted_prescriptions_") || k.startsWith("patient_submitted_visits_"))) {
          const val = localStorage.getItem(k);
          if (val) {
            const list = JSON.parse(val);
            if (Array.isArray(list)) {
              list.forEach((item) => {
                const itemPid = String(item?.patient || item?.patient_id || item?.prescription?.patient || "");
                if (candidateIds.has(itemPid) && item?.id && !seenLocalIds.has(String(item.id))) {
                  seenLocalIds.add(String(item.id));
                  localSubmitted.push(item);
                }
              });
            }
          }
        }
      }
    } catch (_e) { }

    let cachedPrescriptions = [];
    candidateIds.forEach((id) => {
      try {
        const sessionData = sessionStorage.getItem(`patient_prescriptions_cache_${id}`);
        if (sessionData) {
          const parsed = JSON.parse(sessionData);
          if (Array.isArray(parsed) && parsed.length > cachedPrescriptions.length) {
            cachedPrescriptions = parsed;
          }
        }
      } catch (_e) { }
    });

    // Fast-path: display cached or locally submitted prescriptions immediately so "Check last record" loads in 0ms
    const fastList = localSubmitted.length > cachedPrescriptions.length ? localSubmitted : (cachedPrescriptions.length > 0 ? cachedPrescriptions : localSubmitted);
    if (fastList.length > 0) {
      setPrescriptionHistory((prev) => (prev && prev.length >= fastList.length ? prev : fastList));
      setPrescriptionLoading(false);
    } else {
      setPrescriptionLoading(true);
    }

    const targetFetchId = selectedPatient?.patient || pid;
    getPrescriptionHistoryCached(targetFetchId, { ordering: '-created_at', limit: 100, page_size: 100, ...params })
      .then((res) => {
        const items = Array.isArray(res?.results)
          ? res.results
          : (Array.isArray(res) ? res : (res?.data?.results || res?.data || []));

        const combined = new Map();
        items.forEach(p => {
          if (p && p.id) combined.set(String(p.id), p);
        });

        let localCacheModified = false;
        localSubmitted.forEach(loc => {
          if (!loc || !loc.id) return;
          const locId = String(loc.id);

          let matchingApiP = null;
          if (combined.has(locId)) {
            matchingApiP = combined.get(locId);
          } else {
            const locTime = dayjs(loc.submitted_at || loc.created_at || loc.date).valueOf();
            for (const apiP of items) {
              const apiTime = dayjs(apiP.created_at || apiP.date).valueOf();
              if (locTime && apiTime && Math.abs(locTime - apiTime) < 120 * 1000) {
                matchingApiP = apiP;
                break;
              }
            }
          }

          if (matchingApiP) {
            if (!matchingApiP.prescription && loc.prescription) {
              matchingApiP.prescription = loc.prescription;
            }
            if (loc.language) {
              matchingApiP.language = loc.language;
            }
            if (loc.prescription?.language) {
              if (!matchingApiP.prescription) matchingApiP.prescription = {};
              matchingApiP.prescription.language = loc.prescription.language;
            }
            if (loc.submitted_at) {
              matchingApiP.submitted_at = loc.submitted_at;
            }
            if (!matchingApiP.created_at && (loc.created_at || loc.date)) {
              matchingApiP.created_at = loc.created_at || loc.date;
            }
            if (locId.startsWith('visit_') && matchingApiP.id) {
              loc.id = matchingApiP.id;
              localCacheModified = true;
            }
          } else {
            combined.set(locId, loc);
          }
        });

        if (localCacheModified && pid) {
          try {
            const uniqueMap = new Map();
            localSubmitted.forEach(c => { if (c && c.id) uniqueMap.set(String(c.id), c); });
            localStorage.setItem(`patient_submitted_prescriptions_${pid}`, JSON.stringify(Array.from(uniqueMap.values())));
          } catch (_e) { }
        }

        const allItems = Array.from(combined.values());
        const dedupedItems = [];
        allItems.forEach(item => {
          const itemTime = dayjs(item.submitted_at || item.created_at || item.date).valueOf();
          const existingIdx = dedupedItems.findIndex(d => {
            if (String(d.id) === String(item.id)) return true;
            const dTime = dayjs(d.submitted_at || d.created_at || d.date).valueOf();
            return itemTime && dTime && Math.abs(itemTime - dTime) < 60 * 1000;
          });
          if (existingIdx === -1) {
            dedupedItems.push(item);
          } else {
            if (!String(item.id).startsWith('visit_') && String(dedupedItems[existingIdx].id).startsWith('visit_')) {
              dedupedItems[existingIdx] = { ...dedupedItems[existingIdx], ...item, id: item.id };
            }
          }
        });

        const sorted = dedupedItems.sort(
          (a, b) => dayjs(b.submitted_at || b.created_at || b.date).valueOf() - dayjs(a.submitted_at || a.created_at || a.date).valueOf()
        );
        setPrescriptionHistory(sorted);
        try {
          candidateIds.forEach(id => {
            sessionStorage.setItem(`patient_prescriptions_cache_${id}`, JSON.stringify(sorted));
          });
        } catch (_e) { }
      })
      .catch((err) => {
        if (localSubmitted.length > 0) {
          setPrescriptionHistory(localSubmitted);
        } else if (cachedPrescriptions.length > 0) {
          setPrescriptionHistory(cachedPrescriptions);
        } else {
          message.error(err?.response?.data?.message ?? "Something Went Wrong!");
        }
      })
      .finally(() => {
        setPrescriptionLoading(false);
        setLoading(false);
      });
  }

  function fetchPatientTrends(params = {}) {
    axios
      .get(`apiV1/patient-trends/`, { params: { ...params } })
      .then((res) => {
        let data = res.data;
        let files = [];
        for (let i = 0; i < data.length; i++) {
          if (data[i]?.files?.length > 0) {
            let fileList = data[i]?.files;
            for (let j = 0; j < fileList.length; j++) {
              files.push({ file: fileList[j], date: data[i]?.date });
            }
          }
        }
        const groupedData = {};
        data?.forEach((entry) => {
          const date = entry.date;
          if (!groupedData[date] && entry?.vitals) {
            groupedData[date] = { ...entry?.vitals };
          }
        });
        setFileHistory(files);
        setVitalTrends(groupedData);
      })
      .catch((err) => {
        message.error(err?.response?.data?.message ?? "Something Went Wrong!");
      });
  }

  function fetchExtraFiles(params = {}) {
    axios
      .get(`apiV1/electronics-health-record/`, { params: { ...params } })
      .then((res) => {
        const record = res?.data[0];
        if (record) {
          setExtraFileId(record.id);
          const files = record.files || [];
          let needsUpdate = false;
          const updatedFiles = files.map((f) => {
            const fileId = f.id || f.file_id;
            if (!fileId) {
              needsUpdate = true;
              return {
                ...f,
                id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              };
            }
            return f;
          });
          if (needsUpdate) {
            axios
              .put(`apiV1/electronics-health-record/${record.id}/`, { files: updatedFiles })
              .then(() => setExtraFileList(updatedFiles))
              .catch((err) => console.error("Failed to update EHR files:", err));
          } else {
            setExtraFileList(updatedFiles);
          }
        } else {
          setExtraFileList([]);
        }
      })
      .catch((err) => console.error(err));
  }

  function handleCanvas(details) {
    navigate("/canvas", {
      state: {
        ...details,
        appointment_id: selectedPatient?.id,
        patient_id: selectedPatient?.patient,
        appointment_number: selectedPatient?.appointment_number,
        filter_date: dayjs(selectedDate).format("YYYY-MM-DD"),
        patientName: [
          selectedPatient?.patient__first_name,
          selectedPatient?.patient__last_name,
        ]?.join(" "),
      },
    });
  }

  function handleNewCase(templateDetails, options = {}) {
    let data = selectedPatient;
    const isNewCaseStudy = Boolean(options?.isNewCase && options?.source !== 'last-case');
    const isLastCase = options?.source === 'last-case';

    const rxDate = options?.lastVisit?.date || options?.lastVisit?.created_at || options?.lastVisit?.submitted_at || options?.lastVisit?.prescription?.date || options?.lastVisit?.prescription?.created_at;
    const isLastRxToday = Boolean(rxDate && dayjs(rxDate).isValid() && dayjs(rxDate).isSame(dayjs(), 'day'));

    const isVitalsRecordedToday = Boolean(
      (data?.patient__vital_updated_date && dayjs(data.patient__vital_updated_date).isValid() && dayjs(data.patient__vital_updated_date).isSame(dayjs(), "day")) ||
      (data?.vital_updated_date && dayjs(data.vital_updated_date).isValid() && dayjs(data.vital_updated_date).isSame(dayjs(), "day")) ||
      isLastRxToday
    );
    const currentTab = new URLSearchParams(location.search).get("selectedTab") || "";

    // In a new case study, EVERYTHING must be blank, only last medical history filled,
    // and vital signs only if last prescribed date is today.
    const clearVitals = isNewCaseStudy ? !isLastRxToday : (isLastCase ? !isVitalsRecordedToday : false);
    const keepTodayVitals = isNewCaseStudy ? isLastRxToday : isVitalsRecordedToday;

    let obj = {
      appointment_id: isNewCaseStudy ? null : data?.id,
      appointment_number: isNewCaseStudy ? null : data?.appointment_number,
      id: data?.patient,
      contact: data?.patient__contact,
      first_name: data?.patient__first_name,
      last_name: data?.patient__last_name,
      middle_name: data?.patient__middle_name,
      gender: data?.patient__gender,
      age: data?.patient__age,
      dob: data?.patient__dob,
      blood_group: data?.patient__blood_group,
      isRecentPatient: isLastCase ? isVitalsRecordedToday : keepTodayVitals,
      vital_updated_date: isVitalsRecordedToday ? (data?.patient__vital_updated_date || data?.vital_updated_date) : null,
      weight: clearVitals ? '' : (data?.patient__weight || ''),
      high_bp: clearVitals ? '' : (data?.patient__high_bp || ''),
      low_bp: clearVitals ? '' : (data?.patient__low_bp || ''),
      temperature: clearVitals ? '' : (data?.patient__temperature || ''),
      pulse: clearVitals ? '' : (data?.patient__pulse || ''),
      respiratory_rate: clearVitals ? '' : (data?.patient__respiratory_rate || ''),
      height: clearVitals ? '' : (data?.patient__height || ''),
      height_unit: clearVitals ? '' : (data?.patient__height_unit || 'cm'),
      menstrual: clearVitals ? '' : (data?.patient__menstrual || ''),
      glucose_level: clearVitals ? '' : (data?.patient__glucose_level || ''),
      spo2: clearVitals ? '' : (data?.patient__spo2 || data?.spo2 || ''),
      head_circumference: clearVitals ? '' : (data?.patient__head_circumference || data?.head_circumference || ''),
      waist: clearVitals ? '' : (data?.patient__waist || data?.waist || ''),
      hip: clearVitals ? '' : (data?.patient__hip || data?.hip || ''),
      bmi: clearVitals ? '' : (data?.patient__bmi || data?.bmi || ''),
      bsa: clearVitals ? '' : (data?.patient__bsa || data?.bsa || ''),
      allergy: data?.patient__allergy,
      medical_history: data?.patient__medical_history,
      referred_by: data?.patient__referred_by,
      prefix: data?.patient__prefix,
      avatar: data?.patient__avatar,
      uhid: data?.patient__uhid || data?.uhid || data?.patient?.uhid || data?.patient_uhid || '',
      abha_number: data?.patient__abha_number,
      abha: data?.patient__abha,
      address: [
        data?.patient__address,
        data?.patient__city,
        data?.patient__state,
        data?.patient__pincode,
      ].filter(Boolean).join(', ') || data?.patient__address,
    };
    if (templateDetails) {
      obj.template = templateDetails;
    }
    sessionStorage.setItem("patientData", JSON.stringify(obj));
    sessionStorage.setItem("appointmentDetails", JSON.stringify(selectedPatient));
    sessionStorage.setItem("filterDate", dayjs(selectedDate).format("YYYY-MM-DD"));
    sessionStorage.setItem("selectedTab", currentTab || "All");
    if (options?.lastVisit) {
      const rxDate = options.lastVisit.date || options.lastVisit.created_at || options.lastVisit.submitted_at || options.lastVisit.prescription?.date || options.lastVisit.prescription?.created_at;
      const isToday = rxDate && dayjs(rxDate).isValid() && dayjs(rxDate).isSame(dayjs(), 'day');

      let lastVisitCopy;
      if (isNewCaseStudy) {
        // In a new case study: ONLY medical history and vitals (if today) should be retained
        lastVisitCopy = {
          date: options.lastVisit.date || options.lastVisit.created_at || options.lastVisit.submitted_at,
          created_at: options.lastVisit.created_at,
          submitted_at: options.lastVisit.submitted_at,
          medical_history: options.lastVisit.medical_history || options.lastVisit.prescription?.medical_history || '',
          medical_history_json: options.lastVisit.medical_history_json || options.lastVisit.prescription?.medical_history_json || null,
        };
        if (isToday) {
          lastVisitCopy.vital_sign = options.lastVisit.vital_sign || options.lastVisit.vitals || options.lastVisit.prescription?.vital_sign || null;
          lastVisitCopy.vitals = options.lastVisit.vitals || options.lastVisit.vital_sign || null;
        }
      } else {
        lastVisitCopy = { ...options.lastVisit };
        if (!isToday) {
          delete lastVisitCopy.vital_sign;
          delete lastVisitCopy.vitals;
          if (lastVisitCopy.prescription && typeof lastVisitCopy.prescription === 'object') {
            lastVisitCopy.prescription = { ...lastVisitCopy.prescription, vital_sign: null, vitals: null };
          }
          if (lastVisitCopy.rawPrescriptionBlob && typeof lastVisitCopy.rawPrescriptionBlob === 'object') {
            lastVisitCopy.rawPrescriptionBlob = { ...lastVisitCopy.rawPrescriptionBlob, vital_sign: null, vitals: null };
          }
        }
      }

      try {
        sessionStorage.setItem("lastCaseData", JSON.stringify(lastVisitCopy));
      } catch (e) {
        console.warn("Failed to store lastCaseData in sessionStorage:", e);
      }
    }
    if (isNewCaseStudy) {
      sessionStorage.setItem("isNewCase", "true");
    } else {
      sessionStorage.removeItem("isNewCase");
    }
    if (options?.isNewCase) {
      const doctorId = dataValue?.dataState?.selectedDoctor || localStorage.getItem('selectedDoctor');
      const patientId = data?.patient;
      const appointmentId = selectedPatient?.id || data?.appointment_id || data?.appointment;
      if (doctorId && patientId) {
        localStorage.removeItem(`prescription-draft-${doctorId}-${patientId}-${appointmentId || 'no-appointment'}`);
        localStorage.removeItem(`prescription-draft-${doctorId}-${patientId}-no-appointment`);
      }
      if (patientId) {
        try {
          localStorage.removeItem(`prescription-draft-patient-${patientId}`);
          for (let i = localStorage.length - 1; i >= 0; i--) {
            const k = localStorage.key(i);
            if (k && k.startsWith("prescription-draft-") && (k.includes(`-${patientId}-`) || k.endsWith(`-${patientId}`))) {
              localStorage.removeItem(k);
            }
          }
        } catch (_) {}
      }
    }
    navigate(`/prescription`, {
      state: {
        patient: obj,
        filter_date: dayjs(selectedDate).format("YYYY-MM-DD"),
        appointmentDetails: selectedPatient,
        isNewCase: isLastCase ? false : (options?.isNewCase || false),
        source: isNewCaseStudy ? 'new-case' : (options?.source || (isLastCase ? 'last-case' : 'auto')),
        selectedTab: currentTab,
        lastVisit: options?.lastVisit || null,
      },
    });
  }

  function handleSelectTemplate(template, options = {}) {
    handleNewCase(template, { isNewCase: true, ...options });
  }

  if (currUserData?.roles?.id == 8) {
    return <DoctorOnly />;
  }

  if (loading) {
    return <PatientProfileSkeleton />;
  }

  return (
    <div style={{ height: "calc(100vh - 64px)", overflowY: "auto" }}>
      {selectedPatient ? (
        <PatientDetails
          details={selectedPatient}
          fetchQueue={() =>
            fetchPatientFromQueue(
              selectedPatient?.patient,
              new URLSearchParams(location.search).get("selectedTab") ?? "Queue"
            )
          }
          prescriptionHistory={prescriptionHistory}
          loadingPrescriptions={prescriptionLoading}
          vitalTrends={vitalTrends}
          fileHistory={fileHistory}
          extraFileList={extraFileList}
          extraFileId={extraFileId}
          handleNewCase={handleNewCase}
          handleCanvas={handleCanvas}
          handleSelectTemplate={handleSelectTemplate}
          fetchExtraFiles={() => fetchExtraFiles({ patient: selectedPatient?.patient })}
        />
      ) : (
        <div
          className="d-flex flex-column align-items-center justify-content-center"
          style={{ height: "100%", color: "#94a3b8" }}
        >
          <p style={{ fontSize: 15, color: "#94a3b8" }}>
            No patient selected. Go back to{" "}
            <span
              onClick={() => navigate("/patient-profile/patients", { state: { selectedTab: "All" } })}
              style={{ color: "#01549A", cursor: "pointer", textDecoration: "underline" }}
            >
              Patient List
            </span>{" "}
            to select a patient.
          </p>
        </div>
      )}
    </div>
  );
}

export default PatientProfile;