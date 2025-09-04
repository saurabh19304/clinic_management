
import React, { useState, useEffect } from "react";
import {
  Card,
  Tag,
  Button,
  Typography,
  Space,
  Input,
  Select,
  Spin,
  Pagination,
  message,
} from "antd";
import { RightOutlined, SearchOutlined } from "@ant-design/icons";
import axios from "axios";
import MessageComponentDrawer from "./MessageComponentDrawer";

const { Text, Title } = Typography;
const { Option } = Select;

const ComposeMessage = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    const campaignSettings = JSON.parse(localStorage.getItem("campaignSettings"));
    return campaignSettings?.whatsapp_language || "en";
  });

  
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(50);

  const LANGUAGE_CHOICES = {
    hi: 'Hindi',
    en: 'English',
    mr: 'Marathi',
    bn: 'Bengali',
    kn: 'Kannada',
  }

    const LANGUAGE_CODE_MAP = {
    hi: 'hin',      
    en: 'eng',      
    mr: 'mar',      
    bn: 'ben',   
    kn: 'kan',     
  };

  useEffect(() => {
    const handleLanguageChange = () => {
      const campaignSettings = JSON.parse(localStorage.getItem("campaignSettings"));
      setSelectedLanguage(campaignSettings?.whatsapp_language || "en");
    };

    window.addEventListener("whatsapp_language_change", handleLanguageChange);

    return () => {
      window.removeEventListener("whatsapp_language_change", handleLanguageChange);
    };
  }, []);
  
  // Fetch message templates on component mount and when currentPage or language changes
  useEffect(() => {
    const fetchTemplates = async () => {
      setLoading(true);
      
      // Get the language name for API
      const apiLanguage = LANGUAGE_CODE_MAP[selectedLanguage] || "English";
      
      try {
        const response = await axios.get(
          `/apiV1/message-template/?page=${currentPage}&language=${apiLanguage}`
        );
        // Assuming the API returns an object with pagination info and a "results" array.
        setTemplates(response.data.results);
        setTotal(response.data.count);
        setPageSize(response.data.limit);
      } catch (error) {
        console.error("Error fetching templates:", error);
        message.error("Failed to load templates");
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, [currentPage, selectedLanguage]);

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
      // In a real implementation, you would call the API
      /*
      await axios.put(`/apiV1/branch-message-campaign/${templateId}/`, {
        branch_campaign_active: true,
      });
      */
      console.log("Campaign reopened successfully");

      // Update the local state to mark the campaign as active
      setTemplates((prevTemplates) =>
        prevTemplates.map((template) =>
          template.id === templateId
            ? { ...template, branch_campaign_active: true, status: true }
            : template
        )
      );
      
      message.success("Campaign reopened successfully");
    } catch (error) {
      console.error("Error reopening campaign:", error);
      message.error("Failed to reopen campaign");
    }
  };

  // Function to save template settings (to be called from the drawer component)
  const saveTemplateSettings = async (templateId, settings) => {
    try {
      // Get doctor and branch from localStorage or context
      const campaignSettings = JSON.parse(localStorage.getItem("campaignSettings"));
      const doctorId = campaignSettings?.doctor_id;
      const branchId = campaignSettings?.branch_id;
      
      if (!doctorId || !branchId) {
        message.error("Doctor or branch information not found");
        return false;
      }
      
      const payload = {
        doctor: doctorId,
        branch: branchId,
        input_fields: settings.input_fields || []
      };
      
      const response = await axios.patch(
        `/apiV1/update-message-template/${templateId}/`,
        payload
      );
      
      message.success("Template settings saved successfully");
      
      // Update the template in the local state if needed
      setTemplates(prevTemplates => 
        prevTemplates.map(template => 
          template.id === templateId 
            ? { ...template, ...response.data } 
            : template
        )
      );
      
      return true;
    } catch (error) {
      console.error("Error saving template settings:", error);
      message.error("Failed to save template settings");
      return false;
    }
  };

  // Function to render tags for each template
  const renderTags = (template) => {
    if (!template.tags || template.tags.length === 0) {
      return null;
    }

    return (
      <div style={{ marginTop: "8px", marginBottom: "8px" }}>
        {template.tags.map((tag, idx) => {
          // You can customize this logic based on your tag data structure
          let tagColor = "gold";
          const tagStr = String(tag);

          if (tagStr === "Diversity" || tagStr.indexOf("diversity") >= 0) {
            tagColor = "purple";
          } else if (
            tagStr.indexOf("hot") >= 0 ||
            tagStr.indexOf("expired") >= 0
          ) {
            tagColor = "#f0f0f0";
          } else if (
            tagStr === "Marketing" ||
            tagStr.indexOf("marketing") >= 0
          ) {
            tagColor = "orange";
          }

          return (
            <Tag color={tagColor} key={idx} style={{ marginRight: "8px" }}>
              {tag}
            </Tag>
          );
        })}
      </div>
    );
  };

  return (
    <Card
      styles={{
        body:{
          padding: 0,
          height: "100vh",
          display: "flex",
          flexDirection: "column",
        }
      }}
      style={{ margin: 0 }}
    >
      {/* Fixed Header Section */}
      <div
        style={{
          padding: "10px 20px",
          borderBottom: "1px solid #f0f0f0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          Manage campaigns and communications
        </Title>
        {/* Search and Filters */}
        <Space wrap>
          <Input
            placeholder="Search Messages"
            prefix={<SearchOutlined />}
            style={{ width: "220px" }}
          />
          <Select
            placeholder="All Categories"
            style={{ width: "160px" }}
            defaultValue="All Categories"
          >
            <Option value="all">All Categories</Option>
          </Select>
          <Select
            placeholder="All Status"
            style={{ width: "160px" }}
            defaultValue="All Status"
          >
            <Option value="all">All Status</Option>
            <Option value="open">Open</Option>
            <Option value="closed">Closed</Option>
          </Select>
        </Space>
      </div>

      {/* Scrollable List of Templates */}
      <Spin spinning={loading}>
        <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
          {templates.map((template) => {
            const isActive = template.branch_campaign_id
              ? template.branch_campaign_active
              : template.status;

            // Format the updated_at date for display
            const updatedDate = new Date(
              template.updated_at
            ).toLocaleDateString();

            return (
              <Card
                key={template.id}
                styles={{
                  body: { padding: 0 }
                }}
                style={{
                  marginBottom: "16px",
                  borderColor: "#f0f0f0",
                  overflow: "hidden",
                  cursor: "pointer",
                  borderRadius: "8px",
                }}
                onClick={() => openDrawer(template)}
              >
                <div
                  style={{
                    padding: "20px",
                    paddingBottom: !isActive ? 0 : "20px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          marginBottom: "8px",
                        }}
                      >
                        <Title
                          level={5}
                          style={{ margin: 0, marginRight: "10px" }}
                        >
                          {template.template_name}
                        </Title>
                      </div>

                      <Text style={{ display: "block", marginBottom: "12px" }}>
                        {template.description}
                      </Text>

                      {renderTags(template)}

                      <Text
                        type="secondary"
                        style={{ display: "block", marginTop: "8px" }}
                      >
                        {`Last updated: ${updatedDate}`}
                      </Text>
                    </div>

                    <RightOutlined
                      style={{
                        color: "#919196",
                        fontSize: "20px",
                        marginTop: "8px",
                      }}
                    />
                  </div>
                </div>

                {/* Inactive banner: shown only if inactive and branch_campaign_id is neither null nor false */}
                {!isActive &&
                  template.branch_campaign_id !== null &&
                  template.branch_campaign_id !== false && (
                    <div
                      style={{
                        marginTop: "12px",
                        padding: "16px 20px",
                        background: "#fffbe6",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Text>
                        This campaign is no longer active on the site. Would you
                        like to re-open it?
                      </Text>
                      <Space style={{ marginLeft: "8px" }}>
                        <Button
                          type="primary"
                          style={{
                            backgroundColor: "#1890ff",
                            borderColor: "#1890ff",
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReopenCampaign(template.id);
                          }}
                        >
                          Yes
                        </Button>
                        <Button
                          onClick={(e) => e.stopPropagation()}
                          style={{ borderColor: "#d9d9d9" }}
                        >
                          No
                        </Button>
                      </Space>
                    </div>
                  )}
              </Card>
            );
          })}
        </div>
      </Spin>

      {/* Pagination */}
      <div
        style={{
          padding: "10px",
          textAlign: "center",
          borderTop: "1px solid #f0f0f0",
        }}
      >
        <Pagination
          current={currentPage}
          total={total}
          pageSize={pageSize}
          onChange={handlePageChange}
          showSizeChanger={false}
        />
      </div>

      {/* Drawer Component */}
      <MessageComponentDrawer
        visible={drawerVisible}
        onClose={closeDrawer}
        selectedCampaign={selectedTemplate}
        onSaveTemplate={saveTemplateSettings}
      />
    </Card>
  );
};

export default ComposeMessage;