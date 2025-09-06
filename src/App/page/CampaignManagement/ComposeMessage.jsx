
import React, { useState, useEffect } from "react";
import {
  Button,
  Space,
  Input,
  Select,
  Spin,
  Pagination,
  message,
  Tag,
  Card,
  Badge,
  Divider,
  Modal,
  Form,
  DatePicker,
  TimePicker,
  InputNumber,
  Radio
} from "antd";
import {
  SearchOutlined,
  DownOutlined,
  RobotOutlined,
  ThunderboltOutlined,
  SettingOutlined,
  CrownOutlined,
  ScheduleOutlined,
  SyncOutlined,
  PlusOutlined,
  CloseOutlined
} from "@ant-design/icons";
import axios from "axios";
import MessageComponentDrawer from "./MessageComponentDrawer";

const { Option } = Select;

const ComposeMessage = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    const campaignSettings = JSON.parse(localStorage.getItem("campaignSettings") || "{}");
    return campaignSettings?.whatsapp_language || "English";
  });
  const [activeTab, setActiveTab] = useState("compose");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  const [createAutomationModalVisible, setCreateAutomationModalVisible] = useState(false);
  const [automationForm] = Form.useForm();

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(50);

  const LANGUAGE_CHOICES = {
    hi: 'Hindi',
    en: 'English',
    mr: 'Marathi',
    bn: 'Bengali',
    kn: 'Kannada',
  };

  // Reverse mapping for API requests
  const LANGUAGE_CODE_MAP = {
    'Hindi': 'hi',
    'English': 'en',
    'Marathi': 'mr',
    'Bengali': 'bn',
    'Kannada': 'kn',
  };

  useEffect(() => {
    const handleLanguageChange = () => {
      const campaignSettings = JSON.parse(localStorage.getItem("campaignSettings") || "{}");
      setSelectedLanguage(campaignSettings?.whatsapp_language || "English");
    };

    window.addEventListener("whatsapp_language_change", handleLanguageChange);

    return () => {
      window.removeEventListener("whatsapp_language_change", handleLanguageChange);
    };
  }, []);
  
  // Fetch message templates on component mount and when currentPage changes
  useEffect(() => {
    const fetchTemplates = async () => {
      setLoading(true);
      const campaignSettings = JSON.parse(localStorage?.getItem("campaignSettings") || "{}");
      try {
        // Convert language name to code for API
        const languageCode = LANGUAGE_CODE_MAP[campaignSettings?.whatsapp_language] || "en";
        
        const response = await axios.get(
          `/apiV1/message-template/?page=${currentPage}&language=${languageCode}`
        );
        setTemplates(response.data.results);
        setTotal(response.data.count);
        setPageSize(response.data.limit);
      } catch (error) {
        console.error("Error fetching templates:", error);
        message.error("Failed to fetch templates");
        
        // Use mock data if API fails
        setTemplates([
          {
            id: 1,
            template_name: "Medical Camp Invitation",
            description: "Medical camp is scheduled for health checkups and screenings, benefiting patients with free or discounted care and doctors with increased outreach and engagement.",
            tags: ["Diversity", "Hot campaign (expired)", "Marketing"],
            updated_at: "2025-02-27",
            branch_campaign_active: false,
            branch_campaign_id: 1,
            status: false,
            automation_level: "High",
            category: "Mandatory",
            utility_score: 9
          },
          {
            id: 2,
            template_name: "Timing Change",
            description: "Clinic timing changed due to schedule updates or special events, ensuring better patient convenience and optimized doctor availability for efficient consultations.",
            tags: ["Hot campaign (expired)", "Marketing"],
            updated_at: "2025-02-27",
            branch_campaign_active: false,
            branch_campaign_id: 2,
            status: false,
            automation_level: "Medium",
            category: "Utility",
            utility_score: 7
          },
          {
            id: 3,
            template_name: "Clinic/Hospital Closed",
            description: "Clinic/Hospital is closed due to holidays, emergencies, or maintenance; patients can reschedule easily and get timely updates for hassle-free care.",
            tags: ["Hot campaign", "Marketing"],
            updated_at: "2025-02-27",
            branch_campaign_active: true,
            branch_campaign_id: 3,
            status: true,
            automation_level: "High",
            category: "Mandatory",
            utility_score: 8
          },
          {
            id: 4,
            template_name: "Appointment Reminder",
            description: "Automated reminders for upcoming appointments to reduce no-shows and improve patient adherence.",
            tags: ["Automation", "Utility"],
            updated_at: "2025-02-28",
            branch_campaign_active: true,
            branch_campaign_id: 4,
            status: true,
            automation_level: "Very High",
            category: "Automation",
            utility_score: 10
          },
          {
            id: 5,
            template_name: "Feedback Collection",
            description: "Automated feedback requests after appointments to gather patient insights and improve services.",
            tags: ["Automation", "Feedback"],
            updated_at: "2025-02-26",
            branch_campaign_active: true,
            branch_campaign_id: 5,
            status: true,
            automation_level: "High",
            category: "Automation",
            utility_score: 9
          },
           // Add the follow-up template to the mock data
  {
    id: 22,
    partner_template_name: "follow_up",
    template_name: "Follow Up",
    language: "English",
    description: "Follow-up reminder sent to ensure patients complete their treatment plan, leading to better health outcomes, while doctors enhance patient care and retention.",
    template: "Dear {patient_name} ,\r\n\r\nFollow-up :\r\nYour appointment with {doctor} is coming up.\r\n\r\nDate: {date} .\r\n\r\nIf you have any questions, feel free to contact us.\r\n\r\nThanks, and see you soon!\r\n\r\nWelldone Health\r\n#getWellDone",
    status: true,
    tags: ["Automation", "Utility", "Marketing"],
    input_fields: [
      {
        key: "patient_name",
        type: "text"
      },
      {
        key: "doctor",
        type: "text"
      },
      {
        key: "date",
        type: "date"
      },
      {
        key: "doctor_profile_link",
        type: "text"
      }
    ],
    created_at: "2025-06-19T18:35:31.277705+05:30",
    updated_at: "2025-06-19T18:35:31.277705+05:30",
    branch_campaign_active: false,
    branch_campaign_id: null,
    last_sent_count: null,
    last_visit: null,
    automation_level: "High",
    category: "Automation",
    utility_score: 8
  }
        ]);
        setTotal(6);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, [currentPage, selectedLanguage]);

  // Function to handle template updates via PATCH
  const handleSaveTemplate = async (templateId, data) => {
    try {
      // Get doctor and branch IDs from your application state
      const doctorId = 195;
      const branchId = 212;
      
      // Add doctor and branch to the data
      const patchData = {
        doctor: doctorId,
        branch: branchId,
        input_fields: data.input_fields
      };

      const response = await axios.patch(
        `/apiV1/message-template/${templateId}/`,
        patchData
      );
      
      // Update local state with the modified template
      // setTemplates(prevTemplates => 
      //   prevTemplates.map(template => 
      //     template.id === templateId ? response.data : template
      //   )
      // );
        setTemplates(prevTemplates => 
      prevTemplates.map(template => {
        if (template.id === templateId) {
          // For follow-up templates, preserve the follow_days_before setting
          if (template.partner_template_name === "follow_up") {
            const followDaysField = data.input_fields.find(
              field => field.key === "follow_days_before"
            );
            
            if (followDaysField) {
              // Update the template with the follow-up settings
              return {
                ...template,
                input_fields: [
                  ...template.input_fields.filter(field => field.key !== "follow_days_before"),
                  followDaysField
                ]
              };
            }
          }
          
          // For other templates, use the response data
          return response.data;
        }
        return template;
      })
    );
      message.success("Template updated successfully!");
      return true;
    } catch (error) {
      console.error("Error updating template:", error);
      message.error("Failed to update template");
      throw error;
    }
  };

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Open the drawer with the selected template details
  const openDrawer = (template) => {
    setSelectedTemplate(template);
    setDrawerVisible(true);
  };

  const closeDrawer = () => {
    setDrawerVisible(false);
    setSelectedTemplate(null);
  };

  // Function to handle "Reopen" action.
  const handleReopenCampaign = async (templateId) => {
    try {
      console.log("Campaign reopened successfully");

      // Update the local state to mark the campaign as active
      setTemplates((prevTemplates) =>
        prevTemplates.map((template) =>
          template.id === templateId
            ? { ...template, branch_campaign_active: true, status: true }
            : template
        )
      );
      
      message.success("Campaign reopened successfully!");
    } catch (error) {
      console.error("Error reopening campaign:", error);
      message.error("Failed to reopen campaign");
    }
  };

  // Function to create a new automation
  const handleCreateAutomation = async (values) => {
    try {
      // Get doctor and branch IDs from your application state
      const doctorId = 195;
      const branchId = 212;
      
      // Prepare data for API call
      const automationData = {
        doctor: doctorId,
        branch: branchId,
        template_name: values.template_name,
        description: values.description,
        category: values.category,
        automation_level: values.automation_level,
        tags: values.tags || [],
        input_fields: values.input_fields || []
      };

      // Make API call to create automation
      const response = await axios.post(
        `/apiV1/message-template/`,
        automationData
      );
      
      // Add the new template to the list
      setTemplates(prevTemplates => [response.data, ...prevTemplates]);
      
      message.success("Automation created successfully!");
      setCreateAutomationModalVisible(false);
      automationForm.resetFields();
    } catch (error) {
      console.error("Error creating automation:", error);
      message.error("Failed to create automation");
    }
  };

  // Function to render tags for each template
  const renderTags = (template) => {
    if (!template.tags || template.tags.length === 0) {
      return null;
    }

    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", margin: "12px 0" }}>
        {template.tags.map((tag, idx) => {
          let tagStyle = {
            padding: "4px 12px",
            borderRadius: "100px",
            fontSize: "12px",
            fontWeight: "500",
          };

          if (tag === "Diversity") {
            tagStyle.backgroundColor = "#EDE9FA";
            tagStyle.color = "#5C33CF";
            tagStyle.border = "1px solid #D4CCF0";
          } else if (tag.includes("Hot campaign")) {
            tagStyle.backgroundColor = tag.includes("expired") ? "#F3F4F6" : "#FEF3F2";
            tagStyle.color = tag.includes("expired") ? "#6B7280" : "#D92D20";
            tagStyle.border = tag.includes("expired") ? "1px solid #E5E7EB" : "1px solid #FECDCA";
          } else if (tag === "Marketing") {
            tagStyle.backgroundColor = "#FFFAEB";
            tagStyle.color = "#DC6803";
            tagStyle.border = "1px solid #FEDF89";
          } else if (tag === "Automation") {
            tagStyle.backgroundColor = "#E0F2FE";
            tagStyle.color = "#0C4A6E";
            tagStyle.border = "1px solid #BAE6FD";
          } else if (tag === "Feedback") {
            tagStyle.backgroundColor = "#FCE7F3";
            tagStyle.color = "#9D174D";
            tagStyle.border = "1px solid #FBCFE8";
          } else {
            tagStyle.backgroundColor = "#F1F5F9";
            tagStyle.color = "#475569";
            tagStyle.border = "1px solid #E2E8F0";
          }

          return (
            <span key={idx} style={tagStyle}>
              {tag}
            </span>
          );
        })}
      </div>
    );
  };

  // Function to render automation badge
  const renderAutomationBadge = (level) => {
    let badgeStyle = {
      padding: "4px 8px",
      borderRadius: "6px",
      fontSize: "11px",
      fontWeight: "600",
      display: "flex",
      alignItems: "center",
      gap: "4px"
    };

    if (level === "Very High") {
      badgeStyle.backgroundColor = "#F0FDF4";
      badgeStyle.color = "#166534";
      badgeStyle.border = "1px solid #BBF7D0";
    } else if (level === "High") {
      badgeStyle.backgroundColor = "#E0F2FE";
      badgeStyle.color = "#0C4A6E";
      badgeStyle.border = "1px solid #BAE6FD";
    } else if (level === "Medium") {
      badgeStyle.backgroundColor = "#FFFBEB";
      badgeStyle.color = "#92400E";
      badgeStyle.border = "1px solid #FDE68A";
    } else {
      badgeStyle.backgroundColor = "#FEF2F2";
      badgeStyle.color = "#991B1B";
      badgeStyle.border = "1px solid #FECACA";
    }

    return (
      <span style={badgeStyle}>
        <RobotOutlined style={{ fontSize: "12px" }} />
        {level} Automation
      </span>
    );
  };

  // Function to render category badge
  const renderCategoryBadge = (category) => {
    let badgeStyle = {
      padding: "4px 8px",
      borderRadius: "6px",
      fontSize: "11px",
      fontWeight: "600",
      display: "flex",
      alignItems: "center",
      gap: "4px"
    };

    if (category === "Mandatory") {
      badgeStyle.backgroundColor = "#FEF2F2";
      badgeStyle.color = "#DC2626";
      badgeStyle.border = "1px solid #FECACA";
    } else if (category === "Utility") {
      badgeStyle.backgroundColor = "#FFFBEB";
      badgeStyle.color = "#D97706";
      badgeStyle.border = "1px solid #FDE68A";
    } else if (category === "Automation") {
      badgeStyle.backgroundColor = "#E0F2FE";
      badgeStyle.color = "#0C4A6E";
      badgeStyle.border = "1px solid #BAE6FD";
    } else {
      badgeStyle.backgroundColor = "#F1F5F9";
      badgeStyle.color = "#475569";
      badgeStyle.border = "1px solid #E2E8F0";
    }

    return (
      <span style={badgeStyle}>
        {category === "Mandatory" && <CrownOutlined style={{ fontSize: "12px" }} />}
        {category === "Utility" && <ThunderboltOutlined style={{ fontSize: "12px" }} />}
        {category === "Automation" && <SyncOutlined style={{ fontSize: "12px" }} />}
        {category}
      </span>
    );
  };

  // Function to render utility score
  const renderUtilityScore = (score) => {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
        <div style={{ 
          width: "60px", 
          height: "6px", 
          backgroundColor: "#E5E7EB", 
          borderRadius: "3px",
          overflow: "hidden"
        }}>
          <div style={{ 
            width: `${score * 10}%`, 
            height: "100%", 
            backgroundColor: score >= 8 ? "#10B981" : score >= 6 ? "#F59E0B" : "#EF4444",
            borderRadius: "3px"
          }}></div>
        </div>
        <span style={{ fontSize: "12px", fontWeight: "600", color: "#4B5563" }}>
          {score}/10
        </span>
      </div>
    );
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#F9FAFB" }}>
      {/* Header with gradient */}
      <div style={{ 
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "white",
        padding: "24px"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <h1 style={{ fontSize: "24px", fontWeight: "700", margin: "0 0 8px 0" }}>
              Campaign Manager
            </h1>
            <p style={{ margin: 0, opacity: 0.9 }}>
              Manage automated communications and campaigns with advanced features
            </p>
          </div>
          <Button 
            type="primary" 
            size="large"
            style={{ 
              background: "rgba(255, 255, 255, 0.2)", 
              border: "1px solid rgba(255, 255, 255, 0.3)",
              borderRadius: "8px",
              fontWeight: "600",
              backdropFilter: "blur(10px)"
            }}
            onClick={() => setCreateAutomationModalVisible(true)}
            icon={<PlusOutlined />}
          >
            Create Automation
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ backgroundColor: "white", borderBottom: "1px solid #E5E7EB" }}>
        <div style={{ padding: "0 24px" }}>
          <div style={{ display: "flex", gap: "32px" }}>
            <button
              onClick={() => setActiveTab("details")}
              style={{
                padding: "16px 0",
                fontSize: "14px",
                fontWeight: "500",
                borderBottom: "2px solid",
                borderColor: activeTab === "details" ? "#667eea" : "transparent",
                color: activeTab === "details" ? "#667eea" : "#6b7280",
                background: "none",
                borderTop: "none",
                borderLeft: "none",
                borderRight: "none",
                cursor: "pointer"
              }}
            >
              
            </button>
            <button
              onClick={() => setActiveTab("compose")}
              style={{
                padding: "16px 0",
                fontSize: "14px",
                fontWeight: "500",
                borderBottom: "2px solid",
                borderColor: activeTab === "compose" ? "#667eea" : "transparent",
                color: activeTab === "compose" ? "#667eea" : "#6b7280",
                background: "none",
                borderTop: "none",
                borderLeft: "none",
                borderRight: "none",
                cursor: "pointer"
              }}
            >
           
            </button>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div style={{ backgroundColor: "white", padding: "24px", borderBottom: "1px solid #E5E7EB" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "center" }}>
          <div style={{ position: "relative", flex: "1", minWidth: "300px" }}>
            <SearchOutlined style={{ 
              position: "absolute", 
              left: "12px", 
              top: "50%", 
              transform: "translateY(-50%)", 
              color: "#9ca3af" 
            }} />
            <Input
              placeholder="Search campaigns and templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ 
                paddingLeft: "36px",
                borderRadius: "8px",
                height: "40px"
              }}
            />
          </div>
          
          <Select
            value={selectedCategory}
            onChange={setSelectedCategory}
            suffixIcon={<DownOutlined style={{ color: "#9ca3af" }} />}
            style={{ width: "160px" }}
            className="custom-select"
            size="large"
          >
            <Option value="All Categories">All Categories</Option>
            <Option value="Mandatory">Mandatory</Option>
            <Option value="Utility">Utility</Option>
            <Option value="Automation">Automation</Option>
          </Select>
          
          <Select
            value={selectedStatus}
            onChange={setSelectedStatus}
            suffixIcon={<DownOutlined style={{ color: "#9ca3af" }} />}
            style={{ width: "160px" }}
            className="custom-select"
            size="large"
          >
            <Option value="All Status">All Status</Option>
            <Option value="Open">Open</Option>
            <Option value="Closed">Closed</Option>
          </Select>

          <Button 
            style={{ 
              borderColor: "#D1D5DB", 
              borderRadius: "8px",
              height: "40px"
            }}
            icon={<SettingOutlined />}
          >
            Filters
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div style={{ padding: "24px 24px 0 24px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px" }}>
          <Card size="small" style={{ borderRadius: "12px", border: "1px solid #E5E7EB" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ 
                width: "40px", 
                height: "40px", 
                borderRadius: "10px", 
                backgroundColor: "#E0F2FE",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                <RobotOutlined style={{ color: "#0C4A6E", fontSize: "18px" }} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "600" }}>12</h3>
                <p style={{ margin: 0, color: "#6B7280", fontSize: "14px" }}>Active Automations</p>
              </div>
            </div>
          </Card>

          <Card size="small" style={{ borderRadius: "12px", border: "1px solid #E5E7EB" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ 
                width: "40px", 
                height: "40px", 
                borderRadius: "10px", 
                backgroundColor: "#D1FAE5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                <ThunderboltOutlined style={{ color: "#065F46", fontSize: "18px" }} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "600" }}>87%</h3>
                <p style={{ margin: 0, color: "#6B7280", fontSize: "14px" }}>Automation Rate</p>
              </div>
            </div>
          </Card>

          <Card size="small" style={{ borderRadius: "12px", border: "1px solid #E5E7EB" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ 
                width: "40px", 
                height: "40px", 
                borderRadius: "10px", 
                backgroundColor: "#FEF3C7",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                <ScheduleOutlined style={{ color: "#92400E", fontSize: "18px" }} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "600" }}>24</h3>
                <p style={{ margin: 0, color: "#6B7280", fontSize: "14px" }}>Scheduled Campaigns</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ padding: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "600", color: "#111827", margin: 0 }}>
            Message Templates & Campaigns
          </h2>
          <span style={{ color: "#6B7280", fontSize: "14px" }}>
            {templates.length} of {total} items
          </span>
        </div>

        <Spin spinning={loading}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))", gap: "20px" }}>
            {templates.map((template) => {
              const isActive = template.branch_campaign_id
                ? template.branch_campaign_active
                : template.status;

              // Format the updated_at date for display
              const updatedDate = new Date(
                template.updated_at
              ).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

              return (
                <Card
                  key={template.id}
                  style={{
                    borderRadius: "12px",
                    border: "1px solid #E5E7EB",
                    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
                    overflow: "hidden",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column"
                  }}
                  bodyStyle={{ padding: "20px", flex: 1, display: "flex", flexDirection: "column" }}
                  hoverable
                  onClick={() => openDrawer(template)}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                      <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#111827", margin: 0 }}>
                        {template.template_name}
                      </h3>
                      <span style={{
                        padding: "2px 8px",
                        borderRadius: "6px",
                        fontSize: "12px",
                        fontWeight: "500",
                        backgroundColor: isActive ? "#DCFCE7" : "#FEE2E2",
                        color: isActive ? "#166534" : "#DC2626"
                      }}>
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    
                    {template.automation_level && renderAutomationBadge(template.automation_level)}
                  </div>

                  <p style={{ 
                    color: "#4B5563",
                    fontSize: "14px",
                    lineHeight: "1.5",
                    margin: "0 0 12px 0",
                    flex: 1
                  }}>
                    {template.description}
                  </p>

                  {renderTags(template)}

                  <Divider style={{ margin: "12px 0" }} />

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <p style={{ 
                        fontSize: "12px",
                        color: "#6B7280",
                        margin: 0
                      }}>
                        Last updated: {updatedDate}
                      </p>
                    </div>
                    
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      {template.category && renderCategoryBadge(template.category)}
                      {template.utility_score && renderUtilityScore(template.utility_score)}
                    </div>
                  </div>

                  {/* Inactive banner */}
                  {!isActive &&
                    template.branch_campaign_id !== null &&
                    template.branch_campaign_id !== false && (
                      <div style={{
                        marginTop: "16px",
                        padding: "12px 16px",
                        background: "#FFFBEB",
                        border: "1px solid #FEF3C7",
                        borderRadius: "8px"
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <p style={{ 
                            color: "#92400E",
                            fontSize: "13px",
                            margin: 0,
                            fontWeight: "500"
                          }}>
                            This campaign is no longer active. Re-open it?
                          </p>
                          <Space>
                            <Button
                              type="primary"
                              size="small"
                              style={{
                                backgroundColor: "#10B981",
                                borderColor: "#10B981",
                                borderRadius: "6px",
                                fontSize: "13px",
                                fontWeight: "500"
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleReopenCampaign(template.id);
                              }}
                            >
                              Yes
                            </Button>
                            <Button
                              size="small"
                              onClick={(e) => e.stopPropagation()}
                              style={{ 
                                borderColor: "#D1D5DB",
                                borderRadius: "6px",
                                fontSize: "13px"
                              }}
                            >
                              No
                            </Button>
                          </Space>
                        </div>
                      </div>
                    )}
                </Card>
              );
            })}
          </div>
        </Spin>

        {/* Pagination */}
        {total > pageSize && (
          <div style={{ display: "flex", justifyContent: "center", marginTop: "24px" }}>
            <Pagination
              current={currentPage}
              total={total}
              pageSize={pageSize}
              onChange={handlePageChange}
              showSizeChanger={false}
            />
          </div>
        )}
      </div>

      {/* Drawer Component */}
      <MessageComponentDrawer
        visible={drawerVisible}
        onClose={closeDrawer}
        selectedCampaign={selectedTemplate}
        onSaveTemplate={handleSaveTemplate}
      />

      {/* Create Automation Modal */}
      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <RobotOutlined style={{ color: "#3B82F6" }} />
            <span>Create New Automation</span>
          </div>
        }
        open={createAutomationModalVisible}
        onCancel={() => setCreateAutomationModalVisible(false)}
        footer={null}
        width={600}
        styles={{
          body: { padding: "24px" }
        }}
      >
        <Form
          form={automationForm}
          layout="vertical"
          onFinish={handleCreateAutomation}
        >
          <Form.Item
            name="template_name"
            label="Template Name"
            rules={[{ required: true, message: "Please enter a template name" }]}
          >
            <Input placeholder="Enter template name" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: "Please enter a description" }]}
          >
            <Input.TextArea rows={3} placeholder="Enter template description" />
          </Form.Item>

          <Form.Item
            name="category"
            label="Category"
            rules={[{ required: true, message: "Please select a category" }]}
          >
            <Select placeholder="Select category">
              <Option value="Mandatory">Mandatory</Option>
              <Option value="Utility">Utility</Option>
              <Option value="Automation">Automation</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="automation_level"
            label="Automation Level"
            rules={[{ required: true, message: "Please select automation level" }]}
          >
            <Select placeholder="Select automation level">
              <Option value="Low">Low</Option>
              <Option value="Medium">Medium</Option>
              <Option value="High">High</Option>
              <Option value="Very High">Very High</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="tags"
            label="Tags"
          >
            <Select mode="tags" placeholder="Add tags" />
          </Form.Item>

          <Divider>Template Variables (Optional)</Divider>

          <Form.List name="input_fields">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Space key={key} style={{ display: "flex", marginBottom: 8 }} align="baseline">
                    <Form.Item
                      {...restField}
                      name={[name, 'key']}
                      rules={[{ required: true, message: 'Missing key' }]}
                    >
                      <Input placeholder="Variable key" />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'type']}
                      rules={[{ required: true, message: 'Missing type' }]}
                    >
                      <Select placeholder="Type" style={{ width: 120 }}>
                        <Option value="text">Text</Option>
                        <Option value="number">Number</Option>
                        <Option value="date">Date</Option>
                        <Option value="bool">Boolean</Option>
                      </Select>
                    </Form.Item>
                    <CloseOutlined onClick={() => remove(name)} />
                  </Space>
                ))}
                <Form.Item>
                  <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                    Add Variable
                  </Button>
                </Form.Item>
              </>
            )}
          </Form.List>

          <Form.Item style={{ marginTop: "24px", marginBottom: 0 }}>
            <Button type="primary" htmlType="submit" block size="large">
              Create Automation
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <style>
        {`
          .custom-select .ant-select-selector {
            border-radius: 8px;
          }
          
          .ant-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          }
        `}
      </style>
    </div>
  );
};

export default ComposeMessage;



