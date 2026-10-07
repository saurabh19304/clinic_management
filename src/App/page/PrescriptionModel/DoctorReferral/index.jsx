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

const resolveDoctorName = (doc) => {
  let rawName = doc?.lead_name || doc?.doctor_name || doc?.name || `${doc?.first_name || ""} ${doc?.last_name || ""}`.trim() || doc?.full_name || "";
  rawName = rawName.trim();
  if (!rawName || /^dr\.?$/i.test(rawName)) {
    rawName = doc?.clinic_name || doc?.specialty || (doc?.contact ? `Doctor (${doc.contact})` : "Doctor");
  }
  if (!/^dr\.?\s+/i.test(rawName) && rawName !== "Doctor") {
    rawName = `Dr. ${rawName}`;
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
  return false;
};

const DoctorReferral = ({
  doctorName,
  patientName,
  selectedCard,
  setSelectedCard,
}) => {
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [allDoctors, setAllDoctors] = useState([]); // Store only verified doctors
  const [visibleCount, setVisibleCount] = useState(5);
  const [createModal, setCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [form] = useForm();
  const bodyRef = useRef(null);

  // Visible doctor list sliced in chunks of 5 for infinite scroll
  const doctorList = useMemo(() => {
    return allDoctors.slice(0, visibleCount);
  }, [allDoctors, visibleCount]);

  const transformDoctorItem = (doc) => ({
    id: doc.id,
    slug: doc.slug || doc.id,
    name: doc.full_name || resolveDoctorName(doc),
    profile_image: doc.profile_image || doc.profile_picture || null,
    specialty: doc.speciality || doc.specialty || doc.specialization || "General Medicine",
    qualification: doc.qualification || "",
    clinic_name: doc.hospital_name || doc.clinic_name || "Hospital: Not specified",
    clinic_address: doc.city || doc.clinic_address || "",
    contact: doc.contact_number || doc.contact || "",
    email: doc.email || "",
    distance_km: doc.distance_km || 0,
    is_verified: true,
  });

  const fetchDoctors = async (search = "") => {
    setLoading(true);
    const params = search && String(search).trim() ? { search: String(search).trim() } : {};

    try {
      // Fetch from active working endpoint
      const res = await axios.get(`/apiV1/doctor-referral/`, { params });
      const rawList = res?.data?.results || res?.data || [];
      const doctors = Array.isArray(rawList) ? rawList : [];

      // Strictly show ONLY verified doctors from the backend
      const verifiedDoctors = doctors
        .filter(isDoctorVerified)
        .map(transformDoctorItem);

      setAllDoctors(verifiedDoctors);
      setVisibleCount(5);
    } catch (err) {
      console.warn("Could not fetch referral doctors:", err?.response?.data || err?.message);
      setAllDoctors([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Infinite scroll handler - loads 5 more verified doctors on scroll
  const handleScroll = useCallback(() => {
    const el = bodyRef.current;
    if (!el || loading || loadingMore) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 60) {
      if (visibleCount < allDoctors.length) {
        setLoadingMore(true);
        setTimeout(() => {
          setVisibleCount((prev) => Math.min(prev + 5, allDoctors.length));
          setLoadingMore(false);
        }, 150);
      }
    }
  }, [allDoctors.length, visibleCount, loading, loadingMore]);

  // Create a debounced search function
  const debouncedSearch = useMemo(
    () => debounce((searchValue) => {
      fetchDoctors(searchValue);
    }, 400),
    []
  );

  // Update search and trigger debounced search
  const handleSearchChange = (e) => {
    const value = e?.target.value || "";
    setSearchText(value);
    setVisibleCount(5);
    debouncedSearch(value);
  };

  // Initial fetch
  useEffect(() => {
    fetchDoctors("");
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
        const newDoctor = { 
          ...res?.data, 
          name: res?.data?.lead_name || res?.data?.name,
          // Ensure the new doctor has all required fields
          id: res?.data?.id || Date.now(),
          profile_image: res?.data?.profile_picture || null,
          specialty: res?.data?.specialty || "Not specified",
          qualification: res?.data?.qualification || "Not specified",
          clinic_name: res?.data?.clinic_name || "Not specified",
          clinic_address: res?.data?.clinic_address || "Not specified",
          contact: res?.data?.contact || "Not available",
          distance_km: res?.data?.distance_km || 0,
        };
        
        // Add the new doctor to the beginning of the list
        setAllDoctors(prevDoctors => [newDoctor, ...prevDoctors]);
        // Select the newly added doctor
        setSelectedCard(newDoctor);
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
              let selected = selectedCard && selectedCard?.id == each?.id;
              return (
                <div
                  key={each?.id}
                  onClick={() => {
                    setSelectedCard(each);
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
