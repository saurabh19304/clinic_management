import {
  HeatMapOutlined,
  LoadingOutlined,
  PhoneOutlined,
  PlusOutlined,
  SearchOutlined,
  UserOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import {
  Avatar,
  Button,
  Col,
  Empty,
  Input,
  Row,
  Skeleton,
  Space,
  Tag,
  message,
  Pagination,
  Tooltip,
} from "antd";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import getRandomColor from "../../../component/UtilComponents/getRandomColor";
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
        message.error(err?.response?.data?.message ?? "Failed to fetch doctors!");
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
        message.error(err?.response?.data?.message ?? "Something went wrong!");
      })
      .finally(() => {
        setCreateLoading(false);
      });
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <div 
      className="card p-3 th-br-8 shadow-sm"
      style={{ 
        height: "100%", 
        display: "flex", 
        flexDirection: "column",
        overflow: "hidden",
        width: "100%",
        boxSizing: "border-box"
      }}
    >
      <div
        style={{
          width: "100%",
          padding: "0 5px",
          flexShrink: 0,
        }}
        className="d-flex justify-content-between align-items-center flex-wrap mt-2"
      >
        <h5>Doctor Referral Card</h5>
        <Button
          icon={<PlusOutlined />}
          onClick={() => {
            setCreateModal(true);
          }}
        >
          Create
        </Button>
      </div>
      
      <div className="mt-3" style={{ flexShrink: 0, padding: "0 5px" }}>
        <div className="d-flex gap-2">
          <Input
            size="large"
            placeholder="Search and add Doctor"
            className="w-100"
            value={searchText}
            onChange={handleSearchChange}
            suffix={<SearchOutlined />}
          />
        </div>
      </div>
      
      <div 
        style={{
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          marginTop: "16px",
          position: "relative",
          padding: "0 5px",
        }}
      >
        {loading ? (
          <div 
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "12px",
              padding: "0 5px",
              overflow: "hidden",
              height: "100%",
            }}
          >
            {[1, 2]?.map((each) => (
              <div
                key={each}
                className="th-pointer details_card th-br-8 doctor_card"
                style={{
                  width: "100%",
                  minWidth: 0,
                }}
              >
                <div className="p-2">
                  <div className="th-16 th-fw-500">
                    <Skeleton.Input size="small" />
                  </div>
                  <div className="mt-2 ">
                    <Skeleton.Input className="w-100" />
                  </div>
                </div>
                <>
                  <hr className="m-0" />
                  <div className="mt-1 px-2 pb-2 th-16 th-fw-400">
                    <Skeleton.Input size="small" />
                  </div>
                </>
              </div>
            ))}
          </div>
        ) : doctorList?.length > 0 ? (
          <>
            <div 
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: "12px",
                padding: "0 5px",
                overflowY: "auto",
                height: "calc(100% - 60px)",
                minHeight: 0,
              }}
            >
              {doctorList?.map((each) => {
                let selected = selectedCard && selectedCard?.id == each?.id;
                return (
                  <div
                    key={each?.id}
                    onClick={() => {
                      setSelectedCard(each);
                    }}
                    className="th-pointer details_card th-br-8"
                    style={{
                      border: `2px solid ${selected ? "#0858D9" : "#F5F5F5"}`,
                      width: "100%",
                      minWidth: 0,
                      boxSizing: "border-box",
                      overflow: "hidden",
                    }}
                  >
                    <div className="p-2" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
                      <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", marginBottom: "8px" }}>
                        {each?.profile_image ? (
                          <Avatar 
                            src={each?.profile_image} 
                            size={50} 
                            style={{ flexShrink: 0 }}
                          />
                        ) : (
                          <Avatar 
                            icon={<UserOutlined />} 
                            size={50}
                            style={{ flexShrink: 0 }}
                          />
                        )}
                        <div style={{ minWidth: 0, flex: 1, overflow: "hidden" }}>
                          <div 
                            className="th-16 th-fw-500" 
                            style={{ 
                              wordBreak: "break-word",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              lineHeight: "1.2",
                              maxHeight: "2.4em"
                            }}
                          >
                            {each?.name}
                          </div>
                        </div>
                      </div>
                      
                      <div style={{ marginBottom: "8px", minHeight: "40px" }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                          {each?.qualification && each?.qualification !== "Not specified" && 
                            each?.qualification?.split(",").slice(0, 2).map((qual, idx) => (
                            <Tag 
                              key={`qual-${idx}`} 
                              color={getRandomColor(1)} 
                              style={{ 
                                margin: 0,
                                fontSize: "10px",
                                padding: "1px 4px",
                                lineHeight: "1.2",
                                height: "auto"
                              }}
                            >
                              {qual.trim()}
                            </Tag>
                          ))}
                          {each?.specialty && each?.specialty !== "Not specified" && 
                            each?.specialty?.split(",").slice(0, 1).map((spec, idx) => (
                            <Tag
                              key={`spec-${idx}`}
                              color={getRandomColor(idx + 2)}
                              style={{ 
                                margin: 0,
                                fontSize: "10px",
                                padding: "1px 4px",
                                lineHeight: "1.2",
                                height: "auto"
                              }}
                            >
                              {spec.trim()}
                            </Tag>
                          ))}
                        </div>
                      </div>
                      
                      {each?.clinic_name && each?.clinic_name !== "Not specified" && (
                        <div 
                          className="pt-1 th-12" 
                          style={{ 
                            wordBreak: "break-word",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            marginBottom: "4px"
                          }}
                        >
                          <i className="fas fa-hospital th-secondary pr-1"></i>
                          {each?.clinic_name}
                        </div>
                      )}
                      
                      {each?.clinic_address && each?.clinic_address !== "Not specified" && (
                        <div 
                          className="pt-1 th-12" 
                          style={{ 
                            wordBreak: "break-word",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            display: "-webkit-box",
                            WebkitLineClamp: 1,
                            WebkitBoxOrient: "vertical",
                            marginBottom: "4px"
                          }}
                        >
                          <i className="fas fa-map-marker text-danger pr-1"></i>
                          {each?.clinic_address}
                        </div>
                      )}
                      
                      {/* Show distance if available */}
                      {each?.distance_km && (
                        <div 
                          className="pt-1 th-12" 
                          style={{ 
                            wordBreak: "break-word",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            marginBottom: "4px"
                          }}
                        >
                          <i className="fas fa-route text-info pr-1"></i>
                          {each?.distance_km?.toFixed(2)} km away
                        </div>
                      )}
                      
                      <div style={{ marginTop: "auto" }}>
                        <hr className="m-0" />
                        <div className="d-flex justify-content-between p-2">
                          <div 
                            style={{ 
                              wordBreak: "break-word",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              maxWidth: "100%"
                            }}
                          >
                            <PhoneOutlined rotate={90} className="pr-1" />{" "}
                            {each?.contact}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div 
              className="d-flex justify-content-center align-items-center"
              style={{
                height: "60px",
                flexShrink: 0,
                borderTop: "1px solid #f0f0f0",
                padding: "10px",
              }}
            >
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
          </>
        ) : (
          <div className=" d-flex align-items-center justify-content-center" style={{ height: "100%" }}>
            <Empty description="Search / Add a doctor." />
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
