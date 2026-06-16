import {
  PhoneOutlined,
  PlusOutlined,
  SearchOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Empty,
  Input,
  Skeleton,
  Tag,
  message,
  Pagination,
} from "antd";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import { useForm } from "antd/es/form/Form";
import CreateDoctorCard from "./CreateDoctorCard";
import { debounce } from "lodash";

const DoctorReferral = ({
  doctorName,
  patientName,
  selectedCard,
  setSelectedCard,
}) => {
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [allDoctors, setAllDoctors] = useState([]); // Store all doctors
  const [doctorList, setDoctorList] = useState([]); // Displayed doctors (paginated)
  const [createModal, setCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [form] = useForm();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(5); // Fixed at 5 cards per page

  // Client-side pagination effect
  useEffect(() => {
    if (allDoctors.length > 0) {
      const startIndex = (currentPage - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedData = allDoctors.slice(startIndex, endIndex);
      setDoctorList(paginatedData);
    } else {
      setDoctorList([]);
    }
  }, [allDoctors, currentPage, pageSize]);

  // Create a debounced search function
  const debouncedSearch = useMemo(
    () => debounce((searchValue) => {
      fetchDoctors(searchValue);
    }, 500),
    []
  );

  // Update search and trigger debounced search
  const handleSearchChange = (e) => {
    const value = e?.target.value || "";
    setSearchText(value);
    setCurrentPage(1);
    debouncedSearch(value);
  };

  // Initial fetch
  useEffect(() => {
    fetchDoctors();
    // Cancel the debounce on unmount
    return () => {
      debouncedSearch.cancel();
    };
  }, []);

  const fetchDoctors = (search = "") => {
    setLoading(true);
    const params = { is_hospital: false };
    
    // Add search parameter if search exists
    if (search) {
      params.search = search;
    }
    
    axios
      .get(`/apiV1/nearby-user/`, { params })
      .then((res) => {
        const doctors = res?.data || [];
        // Transform the API response to match the expected format
        const transformedDoctors = doctors.map(doctor => ({
          id: doctor.id,
          slug: doctor.slug,
          name: doctor.name || `${doctor.first_name || ""} ${doctor.last_name || ""}`.trim(),
          profile_image: doctor.profile_picture,
          specialty: doctor.specialty || "Not specified",
          qualification: doctor.qualification || "Not specified",
          clinic_name: doctor.clinic_name || "Not specified",
          clinic_address: doctor.clinic_address || "Not specified",
          contact: doctor.contact || "Not available",
          distance_km: doctor.distance_km || 0,
          latitude: doctor.latitude,
          longitude: doctor.longitude,
          is_hospital: doctor.is_hospital,
        }));
        
        setAllDoctors(transformedDoctors);
        setCurrentPage(1); // Reset to first page
      })
      .catch((err) => {
        console.error("Error fetching doctors:", err);
        message.error(err?.response?.data?.message ?? err?.response?.data?.error ?? "Failed to fetch doctors!");
        setAllDoctors([]);
        setDoctorList([]);
      })
      .finally(() => {
        setLoading(false);
      });
  };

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

  const handlePageChange = (page) => {
    setCurrentPage(page);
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

      <div className="prescription-referral-card__body th-hidden-scrollbar">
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
                        {each?.distance_km !== undefined && (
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
                      
                      {/* Clinic Address */}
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
                        {each?.clinic_name !== "Not specified" ? each?.clinic_name : ""}
                        {each?.clinic_name !== "Not specified" && each?.clinic_address !== "Not specified" && each?.clinic_address ? " - " : ""}
                        {each?.clinic_address !== "Not specified" ? each?.clinic_address : ""}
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
      </div>

      {doctorList?.length > 0 && !loading && (
        <div className="prescription-referral-card__footer">
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={allDoctors.length}
            onChange={handlePageChange}
            showSizeChanger={false}
            showQuickJumper
            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} doctors`}
            size="small"
          />
        </div>
      )}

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
