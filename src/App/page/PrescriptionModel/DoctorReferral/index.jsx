import {
  PhoneOutlined,
  PlusOutlined,
  SearchOutlined,
  UserOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Empty,
  Input,
  Skeleton,
  Tag,
  message,
  Spin,
} from "antd";
import React, { useEffect, useState, useCallback, useMemo, useRef } from "react";
import axios from "axios";
import { useForm } from "antd/es/form/Form";
import CreateDoctorCard from "./CreateDoctorCard";
import { debounce } from "lodash";

const TEST_DOCTOR_REGEX = /^(dr\.?\s*)?(abc|test|demo|dummy|reception|fees|pinki|priyanka|rty|isha|fc|dfg|zxc)/i;
const VALID_DEGREE_REGEX = /(M\.?B\.?B\.?S|B\.?A\.?M\.?S|B\.?H\.?M\.?S|B\.?D\.?S|M\.?D\.?S|M\.?D|M\.?S|D\.?N\.?B|D\.?G\.?O|D\.?C\.?H|F\.?C\.?P\.?S)/i;
const WELLDONE_NETWORK_REGEX = /Dhule|Sakri|Pimpalner|Nashik/i;

const isDoctorLegitimateVerified = (d) => {
  if (!d) return false;
  // Must be marked as welldone or verified
  const isVerifiedFlag = d.is_welldone === true || d.is_verified === true || d.verified === true;
  if (!isVerifiedFlag) return false;

  const rawName = String(d.name || d.full_name || '').replace(/\s+/g, ' ').trim();
  const withoutDr = rawName.replace(/^dr\.?\s*/i, '').trim();
  if (!withoutDr || withoutDr.length < 3) return false;
  if (withoutDr.split(/\s+/).length < 2) return false;

  // Strictly filter out test/dummy names
  if (TEST_DOCTOR_REGEX.test(rawName) || TEST_DOCTOR_REGEX.test(withoutDr)) return false;
  if (/[!*?()+=]/.test(withoutDr)) return false;

  // Must have legitimate clinical medical credentials
  const qual = String(d.qualification || '').trim();
  if (!qual || !VALID_DEGREE_REGEX.test(qual)) return false;

  // Must belong to genuine Welldone network clinics
  const clinic = String(d.clinic_name || d.hospital_name || '').trim();
  if (!clinic || clinic === '-' || clinic === ' - ' || clinic === 'NA - NA' || /abc|test/i.test(clinic)) return false;
  if (!WELLDONE_NETWORK_REGEX.test(clinic)) return false;

  return true;
};

const resolveDoctorName = (doc) => {
  let rawName = doc?.full_name || doc?.name || doc?.doctor_name || doc?.lead_name || `${doc?.first_name || ""} ${doc?.last_name || ""}`.trim() || "";
  rawName = rawName.replace(/\s+/g, " ").trim();
  const withoutDr = rawName.replace(/^dr\.?\s*/i, "").trim();
  if (!withoutDr) {
    rawName = doc?.clinic_name || doc?.specialty || doc?.speciality || (doc?.contact_number || doc?.contact ? `Doctor (${doc.contact_number || doc.contact})` : `Doctor ${doc?.id || ""}`);
  } else {
    const formatted = withoutDr
      .split(" ")
      .map((w) => (w.length > 0 ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ""))
      .join(" ");
    rawName = `Dr. ${formatted}`;
  }
  return rawName;
};

const isDoctorVerified = (doc) => {
  if (doc?.is_verified !== undefined && doc?.is_verified !== null) {
    return doc.is_verified === true || doc.is_verified === "true" || doc.is_verified === 1;
  }
  if (doc?.verified !== undefined && doc?.verified !== null) {
    return doc.verified === true || doc.verified === "true" || doc.verified === 1;
  }
  if (doc?.status !== undefined) {
    return String(doc.status).toLowerCase() === "verified";
  }
  return isDoctorLegitimateVerified(doc);
};

const DoctorReferral = ({
  doctorName,
  patientName,
  selectedCard,
  setSelectedCard = () => {},
}) => {
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [allDoctors, setAllDoctors] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [form] = useForm();
  const bodyRef = useRef(null);
  const offsetRef = useRef(0);
  const hasMoreRef = useRef(true);
  const currentSearchRef = useRef("");
  const verifiedPoolRef = useRef([]);

  const doctorList = allDoctors;

  const transformDoctorItem = (doc) => ({
    id: doc.id,
    slug: doc.slug || doc.id,
    name: resolveDoctorName(doc),
    full_name: resolveDoctorName(doc),
    profile_image: doc.profile_image || doc.profile_picture || null,
    specialty: doc.speciality || doc.specialty || doc.specialization || "General Medicine",
    speciality: doc.speciality || doc.specialty || doc.specialization || "General Medicine",
    qualification: doc.qualification || "",
    clinic_name: doc.hospital_name || (doc.clinic_name && doc.clinic_name !== ' - ' ? doc.clinic_name : (doc.city ? doc.city : (doc.clinic_address || "Hospital: Not specified"))),
    hospital_name: doc.hospital_name || null,
    city: doc.city || null,
    clinic_address: doc.clinic_address || doc.city || "",
    contact: doc.contact_number || doc.contact || "",
    contact_number: doc.contact_number || doc.contact || "",
    email: doc.email || "",
    distance_km: doc.distance_km || 0,
    is_verified: true,
  });

  const getFilteredDoctors = (pool, search) => {
    if (!search) return pool;
    const s = search.toLowerCase();
    return pool.filter((d) => {
      const name = String(d.name || d.full_name || '').toLowerCase();
      const spec = String(d.specialty || d.speciality || '').toLowerCase();
      const qual = String(d.qualification || '').toLowerCase();
      const contact = String(d.contact || d.contact_number || '').toLowerCase();
      const hosp = String(d.clinic_name || d.clinic_address || d.hospital_name || '').toLowerCase();
      return name.includes(s) || spec.includes(s) || qual.includes(s) || contact.includes(s) || hosp.includes(s);
    });
  };

  const fetchDoctors = async (search = "", isAppend = false) => {
    if (isAppend) {
      setLoadingMore(true);
    } else {
      setLoading(true);
      offsetRef.current = 0;
      hasMoreRef.current = true;
      setHasMore(true);
    }

    const currentOffset = offsetRef.current;
    const cleanSearch = String(search || "").trim();
    currentSearchRef.current = cleanSearch;

    try {
      // Load verified pool from active working endpoint /apiV1/doctor-referral/
      if (verifiedPoolRef.current.length === 0) {
        const res = await axios.get('/apiV1/doctor-referral/');
        const rawList = Array.isArray(res?.data) ? res.data : (res?.data?.results || res?.data?.data || []);

        const seenNames = new Set();
        const verified = [];
        rawList.forEach((d) => {
          if (!isDoctorLegitimateVerified(d)) return;
          const cleanName = String(d.name || d.full_name || '')
            .replace(/^dr\.?\s*/i, '')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
          if (seenNames.has(cleanName)) return;
          seenNames.add(cleanName);
          verified.push(transformDoctorItem(d));
        });

        verifiedPoolRef.current = verified;
      }

      if (currentSearchRef.current !== cleanSearch) return;

      const matchingDocs = getFilteredDoctors(verifiedPoolRef.current, cleanSearch);
      const pageSlice = matchingDocs.slice(currentOffset, currentOffset + 5);
      const moreAvailable = currentOffset + pageSlice.length < matchingDocs.length;

      hasMoreRef.current = moreAvailable;
      setHasMore(moreAvailable);
      offsetRef.current = currentOffset + pageSlice.length;

      setAllDoctors((prev) => {
        if (!isAppend) return pageSlice;
        const existingIds = new Set(prev.map((d) => d.id));
        const newlyAdded = pageSlice.filter((d) => !existingIds.has(d.id));
        return [...prev, ...newlyAdded];
      });
    } catch (err) {
      console.warn("Could not fetch referral directory doctors:", err?.response?.data || err?.message);
      if (!isAppend) {
        setAllDoctors([]);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Infinite scroll handler - loads 5 more verified doctors on reaching bottom
  const handleScroll = useCallback(() => {
    const el = bodyRef.current;
    if (!el || loading || loadingMore || !hasMoreRef.current) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 60) {
      fetchDoctors(currentSearchRef.current, true);
    }
  }, [loading, loadingMore]);

  // Create a debounced search function
  const debouncedSearch = useMemo(
    () =>
      debounce((searchValue) => {
        fetchDoctors(searchValue, false);
      }, 300),
    []
  );

  // Update search and trigger debounced search
  const handleSearchChange = (e) => {
    const value = e?.target.value || "";
    setSearchText(value);
    debouncedSearch(value);
  };

  // Initial fetch
  useEffect(() => {
    fetchDoctors("", false);
    return () => {
      debouncedSearch.cancel();
    };
  }, []);

  const addDoctor = (values) => {
    setCreateLoading(true);
    axios
      .post(`/apiV1/doctor-referral/`, values)
      .then((res) => {
        message.success("Referral card created!");
        const newDocRaw = res?.data || values;
        const newDoctor = transformDoctorItem({
          ...newDocRaw,
          id: newDocRaw?.id || Date.now(),
          name: newDocRaw?.lead_name || newDocRaw?.name || values?.name,
          full_name: newDocRaw?.lead_name || newDocRaw?.name || values?.name,
          specialty: newDocRaw?.specialty || values?.specialty || "General Medicine",
          qualification: newDocRaw?.qualification || values?.qualification || "",
          clinic_name: newDocRaw?.clinic_name || values?.clinic_name || "Not specified",
          contact: newDocRaw?.contact || values?.contact || "",
          contact_number: newDocRaw?.contact || values?.contact || "",
          is_verified: true,
          is_welldone: true,
        });

        verifiedPoolRef.current = [newDoctor, ...verifiedPoolRef.current];
        setAllDoctors((prev) => [newDoctor, ...prev]);
        if (typeof setSelectedCard === "function") {
          setSelectedCard(newDoctor);
        }
        form.resetFields();
        setCreateModal(false);
      })
      .catch((err) => {
        console.error("Error creating doctor referral:", err);
        message.error(err?.response?.data?.message ?? err?.response?.data?.error ?? "Something went wrong!");
      })
      .finally(() => {
        setCreateLoading(false);
      });
  };

  return (
    <div className="prescription-referral-card">
      <div className="prescription-referral-card__header">
        <div className="prescription-referral-card__header-row">
          <h5 className="prescription-referral-card__title mb-0">Reference Doctor</h5>
          <Button
            type="default"
            icon={<PlusOutlined />}
            className="prescription-referral-card__create-btn"
            onClick={() => {
              setCreateModal(true);
            }}
          >
            Create New
          </Button>
        </div>
        <div className="prescription-referral-card__search">
          <Input
            size="large"
            placeholder="Search name or speciality......"
            className="w-100 prescription-referral-card__search-input"
            value={searchText}
            onChange={handleSearchChange}
            prefix={<SearchOutlined className="text-secondary" />}
          />
        </div>
      </div>

      <div
        ref={bodyRef}
        onScroll={handleScroll}
        className="prescription-referral-card__body th-hidden-scrollbar"
        style={{ overflowY: "auto" }}
      >
        {loading ? (
          <div className="prescription-referral-card__grid prescription-referral-card__grid--skeleton">
            {[1, 2]?.map((each) => (
              <div
                key={each}
                className="prescription-referral-card__row"
              >
                <div className="p-0">
                  <div className="th-16 th-fw-500">
                    <Skeleton.Input size="small" />
                  </div>
                  <div className="mt-2 ">
                    <Skeleton.Input className="w-100" />
                  </div>
                </div>
                <div className="mt-2 th-16 th-fw-400">
                  <Skeleton.Input size="small" />
                </div>
              </div>
            ))}
          </div>
        ) : doctorList?.length > 0 ? (
          <div className="prescription-referral-card__grid">
            {doctorList?.map((each) => {
              let selected = selectedCard && (selectedCard?.id == each?.id || selectedCard?.name == each?.name);
              return (
                <div
                  key={each?.id}
                  onClick={() => {
                    if (typeof setSelectedCard === "function") {
                      if (selectedCard && (selectedCard?.id == each?.id || selectedCard?.name == each?.name)) {
                        setSelectedCard(null);
                      } else {
                        setSelectedCard(each);
                      }
                    }
                  }}
                  className={`th-pointer prescription-referral-card__row${
                    selected ? " prescription-referral-card__row--selected" : ""
                  }`}
                >
                  <div
                    style={{ height: "86px", display: "flex", flexDirection: "row", alignItems: "center", gap: "10px", paddingRight: "20px" }}
                  >
                    {/* Avatar */}
                    <div style={{ flexShrink: 0 }}>
                      {each?.profile_image ? (
                        <Avatar 
                          src={each?.profile_image} 
                          shape="square"
                          style={{ width: "52px", height: "54px", borderRadius: "10px", border: "1px solid #BFDBFE", boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.06)" }}
                        />
                      ) : (
                        <Avatar 
                          icon={<UserOutlined />} 
                          shape="square"
                          style={{ width: "52px", height: "54px", borderRadius: "10px", border: "1px solid #BFDBFE", boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.06)", background: "#f1f5f9", color: "#64748b", display: "flex", alignItems: "center", justifyContent: "center" }}
                        />
                      )}
                    </div>
                    
                    {/* Info Column */}
                    <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "5px", height: "86px", justifyContent: "center" }}>
                      
                      {/* Name */}
                      <div 
                        style={{ 
                          color: "#0F172A",
                          fontFamily: '"Roboto", system-ui, sans-serif',
                          fontSize: "16px",
                          fontWeight: 500,
                          lineHeight: "19px",
                          letterSpacing: "-0.02em",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis"
                        }}
                      >
                        {each?.name}
                      </div>
                      
                      {/* Tags */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
                        {each?.specialty && (
                          <Tag 
                            style={{ 
                              margin: 0,
                              fontFamily: '"Roboto", system-ui, sans-serif',
                              fontSize: "10px",
                              fontWeight: 500,
                              padding: "2px 8px",
                              lineHeight: "14px",
                              height: "20px",
                              border: "1px solid #93C5FD",
                              background: "#EFF6FF",
                              color: "#1D4ED8",
                              borderRadius: "50px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              letterSpacing: "-0.02em"
                            }}
                          >
                            {each.specialty}
                          </Tag>
                        )}
                        {each?.qualification && each?.qualification !== "Not specified" && 
                          each?.qualification?.split(",").slice(0, 2).map((qual, idx) => (
                          <Tag 
                            key={`qual-${idx}`} 
                            style={{ 
                              margin: 0,
                              fontFamily: '"Roboto", system-ui, sans-serif',
                              fontSize: "10px",
                              fontWeight: 500,
                              padding: "5px 10px",
                              lineHeight: "12px",
                              height: "22px",
                              border: "1px solid #10B981",
                              background: "#C7FFEC",
                              color: "#10B981",
                              borderRadius: "50px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              letterSpacing: "-0.02em"
                            }}
                          >
                            {qual.trim()}
                          </Tag>
                        ))}
                      </div>
                      
                      {/* Distance and Phone */}
                      <div style={{ 
                        display: "flex", 
                        alignItems: "center", 
                        gap: "10px",
                        height: "16px",
                        width: "100%"
                      }}>
                        {each?.distance_km !== undefined && each?.distance_km > 0 && (
                          <span style={{ 
                            fontFamily: '"Roboto", system-ui, sans-serif',
                            fontWeight: 400,
                            fontSize: "12px",
                            lineHeight: "14px",
                            letterSpacing: "-0.02em",
                            color: "#0F172A",
                            whiteSpace: "nowrap",
                            width: "100px",
                            flexShrink: 0
                          }}>
                            {each?.distance_km?.toFixed(2)} km away
                          </span>
                        )}
                        {each?.contact && (
                          <span style={{ 
                            display: "flex", 
                            alignItems: "center", 
                            gap: "5px"
                          }}>
                            <PhoneOutlined rotate={90} style={{ color: "#64748B", fontSize: "14px" }} />
                            <span style={{
                              fontFamily: '"Roboto", system-ui, sans-serif',
                              fontWeight: 400,
                              fontSize: "14px",
                              lineHeight: "16px",
                              letterSpacing: "-0.02em",
                              color: "#64748B",
                              whiteSpace: "nowrap"
                            }}>
                              {each?.contact}
                            </span>
                          </span>
                        )}
                      </div>
                      
                      {/* Clinic / Hospital Address */}
                      <div style={{ 
                        fontFamily: '"Roboto", system-ui, sans-serif',
                        fontWeight: 400,
                        color: "#64748B", 
                        fontSize: "12px",
                        lineHeight: "14px",
                        letterSpacing: "-0.02em",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        height: "14px",
                        marginTop: "1px"
                      }}>
                        {each?.clinic_name || "Hospital: Not specified"}
                        {each?.clinic_address && each?.clinic_address !== "Not specified" ? ` • ${each.clinic_address}` : ""}
                      </div>
                      
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="prescription-referral-card__empty">
            <Empty description="Search / Add a doctor." />
          </div>
        )}
        {loadingMore && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "10px",
              color: "#0284c7",
              fontSize: "13px",
              fontWeight: 500,
            }}
          >
            <Spin size="small" />
            <span>Loading more doctors...</span>
          </div>
        )}
      </div>

      {createModal && (
        <CreateDoctorCard
          loading={createLoading}
          doctorRecommending={doctorName}
          patientName={patientName}
          open={createModal}
          onClose={() => {
            form.resetFields();
            setCreateModal(false);
          }}
          onSubmit={addDoctor}
          form={form}
        />
      )}
    </div>
  );
};

export default DoctorReferral;
