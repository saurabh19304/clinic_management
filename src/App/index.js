
/** @format */

import React, { lazy, Suspense, useEffect, useState } from "react";
import "./assest/css/general.css";
import "./assest/css/style.scss";
import "./assest/css/antd/buttons.scss";
import "./assest/css/antd/inputs.scss";
import "./assest/css/antd/tables.scss";
import { Route, Routes, useLocation } from "react-router-dom";
import PublicRoutes from "./utils/PublicRoutes";
import { Modal, Spin } from "antd";
import DashboardLayout from "./component/Layout/DashboardLayout";
import axios from "axios"; // Axios is still needed for other parts of the app
import { BASE_URL } from "./utils/apiConfig";
import "./utils/axiosInterceptor"; // Set up axios interceptors for authentication
import PrivateRoutes from "./utils/PrivateRoutes";
import LoginPage from "./page/LoginPage";
import AcceptInvite from "./page/AcceptInvite";
import { useAuth } from "../context/auth-context";
import { useData } from "../context/data-context";
import ChangePasswordModal from "./component/Dashboard/ResetPassword";
import GlobalLoading from "./utils/GlobalLoading";
import NotFound from "./page/404";
import Home from "./page/ABHA/Home";
import Aadhar from "./page/ABHA/Aadhar";
import Profile from "./page/ABHA/Profile";
import Login from "./page/ABHA/Login";
import ScanRedirect from "./page/ManageDevices/ScanRedirect";
import DoctorProfile from "./page/Profile";
import { DoctorPublicProfile, ClinicPublicProfile, PatientPublicProfile } from "./page/PublicProfile";
import "./page/PublicProfile/PublicProfile.css";

import { LoginProvider } from "../context/LoginContext";
import { ProgressProvider } from "../context/ProgressContext";
import OfflineWarning from "./component/UtilComponents/OfflineWarning";
import { useSubscriptionData } from "../context/subscription-data-context";

axios.defaults.baseURL = BASE_URL;
const routes = [
  {
    path: "/",
    exact: true,
    Component: lazy(() => import("./page/Dashboard/newDashboard2")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/select-office",
    exact: true,
    Component: lazy(() => import("./page/SelectOffice")),
    roles: [1, 4, 6, 7, 8],
  },
  {
    path: "/my-account",
    exact: true,
    Component: lazy(() => import("./page/MyAccount")),
    roles: [1, 4, 6, 7, 8],
  },

  {
    path: "/dashboard",
    exact: true,
    Component: lazy(() => import("./page/Dashboard/newDashboard2")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/dashboard-2",
    exact: true,
    Component: lazy(() => import("./page/Dashboard/newDashboard2")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/manage-office",
    exact: true,
    Component: lazy(() => import("./page/ManageOffice")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/abha",
    exact: true,
    Component: lazy(() => import("./page/ABHA/Home")),
    roles: [1, 4, 6, 7, 8],
  },
  {
    path: "/abha/profile",
    exact: true,
    Component: lazy(() => import("./page/ABHA/Profile")),
    roles: [1, 4, 6, 7, 8],
  },
  {
    path: "/abha/register",
    exact: true,
    Component: lazy(() => import("./page/ABHA/Aadhar")),
    roles: [1, 4, 6, 7, 8],
  },
  {
    path: "/abha/login",
    exact: true,
    Component: lazy(() => import("./page/ABHA/Login")),
    roles: [1, 4, 6, 7, 8],
  },

  {
  path: "/abha/hpr-registration",
  exact: true,
  Component: lazy(() => import("./page/ABHA/HprRegistration")),
  roles: [1, 4, 6, 7, 8],
},


{
  path: "/abha/metrics",
  exact: true,
  Component: lazy(() => import("./page/ABHA/AbhaMetrics")),
  roles: [1, 4, 6, 7, 8],
},

{
  path: "/abha-patient-records",
  exact: true,
  Component: lazy(() =>
    import("./page/ABHA/AbhaPatientRecords")
  ),
  roles: [1, 4, 6, 7, 8],
},
{
    path: "/abha/settings",
    exact: true,
    Component: lazy(() => import("./page/ABHA/AbdmSettings")),
    roles: [1, 4, 6, 7, 8],
  },

{
  path: "/abha/consent-management",
  exact: true,
  Component: lazy(() => import("./page/ABHA/ConsentManagement")),
  roles: [1, 4, 6, 7, 8],
},


//   {
//   path: "/abha/consent-management",
//   exact: true,
//   Component: lazy(() => import("./page/ABHA/ConsentManagement")),
//   roles: [1, 4, 6, 7, 8],
// },

  {
    path: "/equeue",
    exact: true,
    Component: lazy(() => import("./page/Equeue")),
    roles: [1, 4, 6, 7, 8],
  },
  {
    path: "/pause-equeue",
    exact: true,
    Component: lazy(() => import("./page/PauseEqueue")),
    roles: [1, 4, 6, 7, 8],
  },
  {
    path: "/patient-profile",
    exact: true,
    Component: lazy(() => import("./page/PatientProfile/WelcomeScreen")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/patient-profile/patients",
    exact: true,
    Component: lazy(() => import("./page/PatientProfile/PatientGrid")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/patient-profile/details",
    exact: true,
    Component: lazy(() => import("./page/PatientProfile")),
    roles: [1, 4, 7, 8],
  },
   {
    path: "/patient-profile/details/vaccination",
    exact: true,
    Component: lazy(() => import("./page/PatientProfile/Vaccinationchart")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/patient-profile/details/growth-chart",
    exact: true,
    Component: lazy(() => import("./page/PatientProfile/GrowthChart")),
    roles: [1, 4, 7, 8],
  },
  {
    path:"/patient-profile/createvaccines",
    exact:true,
    Component: lazy(() => import("./page/PatientProfile/CreateVaccines")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/prescription",
    exact: true,
    Component: lazy(() => import("./page/PrescriptionModel")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/opd-register",
    exact: true,
    Component: lazy(() => import("./page/OPDRegister")),
    roles: [1, 4, 6, 7, 8],
  },
  {
    path: "/billing",
    exact: true,
    Component: lazy(() => import("./page/Billing")),
    roles: [1, 4, 6, 7, 8],
  },
  {
    path: "/settlements",
    exact: true,
    Component: lazy(() => import("./page/Settlements")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/settlements",
    exact: true,
    Component: lazy(() => import("./page/Settlements")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/payment-status",
    exact: true,
    Component: lazy(() => import("./page/PaymentStatus")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/drug-list",
    exact: true,
    Component: lazy(() => import("./page/DrugList")),
    roles: [1, 7, 8],
  },
  {
    path: "/requested-drug",
    exact: true,
    Component: lazy(() => import("./page/RequestedDrug")),
    roles: [1, 7, 8],
  },
  {
    path: "/admin-dashboard",
    exact: true,
    Component: lazy(() => import("./page/AdminDashboard")),
    roles: [1, 7, 8],
  },
  //CONFIG ROUTES
  {
    path: "/config/office-profile",
    exact: true,
    Component: lazy(() => import("./page/Config/OfficeProfile")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/office-details",
    exact: true,
    Component: lazy(() => import("./page/Config/OfficeDetails")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/doctor-profile",
    exact: true,
    Component: DoctorProfile,
    roles: [1, 4, 6, 7, 8],
  },
  {
    path: "/config/prescription",
    exact: true,
    Component: lazy(() => import("./page/Config/PrescriptionNew")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/equeue",
    exact: true,
    Component: lazy(() => import("./page/Config/EqueueSettings/EqueueSettings")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/anatomy",
    exact: true,
    Component: lazy(() => import("./page/Anatomy")),
    roles: [1, 4, 6, 7, 8],
  },
  {
    path: "/pay-out",
    exact: true,
    Component: lazy(() => import("./page/PayOut")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/tv",
    exact: true,
    Component: lazy(() => import("./page/EqueueOnTv")),
    roles: [1, 4, 6, 7, 8],
  },
  {
    path: "/patient-list",
    exact: true,
    Component: lazy(() => import("./page/PatientList")),
    roles: [4, 6, 7, 8],
  },
  {
    path: "/patient-electronic-health-record",
    exact: true,
    Component: lazy(() =>
      import("./page/PatientList/PatientElectronicHealthRecord")
    ),
    roles: [4, 6, 7, 8],
  },
  {
    path: "/config/doctor-profile/accomplishment",
    exact: true,
    Component: lazy(() => import("./page/Profile/Accomplishment")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/doctor-profile/pheripheral-opd",
    exact: true,
    Component: lazy(() => import("./page/Profile/PheripheralOpd")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/doctor-profile/achievement",
    exact: true,
    Component: lazy(() => import("./page/Profile/Achievements")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/doctor-profile/biography",
    exact: true,
    Component: lazy(() => import("./page/Profile/Biography")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/doctor-profile/display-profile",
    exact: true,
    Component: lazy(() => import("./page/Profile/DisplayProfile")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/doctor-profile/experience",
    exact: true,
    Component: lazy(() => import("./page/Profile/Experience")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/doctor-profile/membership",
    exact: true,
    Component: lazy(() => import("./page/Profile/Membership")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/doctor-profile/profile-documents",
    exact: true,
    Component: lazy(() => import("./page/Profile/ProfileDocuments")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/doctor-profile/qualification",
    exact: true,
    Component: lazy(() => import("./page/Profile/Qualification")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/doctor-profile/rmp-authorization",
    exact: true,
    Component: lazy(() => import("./page/Profile/RMPAuthorization")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/doctor-profile/profession-fees",
    exact: true,
    Component: lazy(() => import("./page/Profile/ProfessionFees")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/profile",
    exact: true,
    Component: DoctorProfile,
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/office-details/clinical-registration",
    exact: true,
    Component: lazy(() =>
      import("./page/Config/OfficeDetails/ClinicalRegistration")
    ),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/office-details",
    exact: true,
    Component: lazy(() => import("./page/Config/OfficeDetails/OfficeDetails")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/basic-details",
    exact: true,
    Component: lazy(() => import("./page/Config/BasicDetails")),
    roles: [1, 4, 6, 7, 8],
  },
  {
    path: "/config/office-details/system-type",
    exact: true,
    Component: lazy(() => import("./page/Config/OfficeDetails/SystemType")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/office-details/owner",
    exact: true,
    Component: lazy(() => import("./page/Config/OfficeDetails/Owner")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/office-details/person-incharge",
    exact: true,
    Component: lazy(() => import("./page/Config/OfficeDetails/PersonIncharge")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/office-details/service-areas",
    exact: true,
    Component: lazy(() => import("./page/Config/OfficeDetails/ServiceAreas")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/office-profile/branding",
    exact: true,
    Component: lazy(() => import("./page/Config/OfficeProfile/Branding")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/office-profile/clinical-display",
    exact: true,
    Component: lazy(() =>
      import("./page/Config/OfficeProfile/ClinicalDisplay")
    ),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/office-profile/social-media",
    exact: true,
    Component: lazy(() => import("./page/Config/OfficeProfile/SocialMedia")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/location",
    exact: true,
    Component: lazy(() => import("./page/Config/BasicDetails/Location")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/timings",
    exact: true,
    Component: lazy(() => import("./page/Config/BasicDetails/Timings")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/pricing",
    exact: true,
    Component: lazy(() => import("./page/Config/BasicDetails/Pricing")),
    roles: [1, 4, 6, 7, 8],
  },
  {
    path: "/clinic-premises",
    exact: true,
    Component: lazy(() => import("./page/Config/BasicDetails/Clinic Premises")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/linked-ids-hmis",
    exact: true,
    Component: lazy(() => import("./page/Config/BasicDetails/LinkedIdsAndHmis")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/e-sign-submission-certificate",
    exact: true,
    Component: lazy(() => import("./page/Config/BasicDetails/ESignSubmissionCertificate")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/pan-gst-details",
    exact: true,
    Component: lazy(() => import("./page/Config/BasicDetails/PanGSTDetails")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/bank-details",
    exact: true,
    Component: lazy(() => import("./page/Config/BasicDetails/BankDetails")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/subscription-payment-status",
    exact: true,
    Component: lazy(() => import("./page/SubscriptionPaymentConfirmation")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/medicine",
    exact: true,
    Component: lazy(() => import("./page/Config/MedicineSetting")),
    roles: [4, 7],
  },
  {
    path: "/config/emr",
    exact: true,
    Component: lazy(() => import("./page/Config/EMRSettings/EMRSettings")),
    roles: [4, 7],
  },
  {
    path: "/config/office-invites",
    exact: true,
    Component: lazy(() => import("./page/Config/OfficeInvites/OfficeInvites")),
    roles: [1, 4, 7, 8],
  },
  {
    path: "/config/opd-settings",
    exact: true,
    Component: lazy(() => import("./page/Config/OPDSettings/OPDSettings")),
    roles: [4, 7],
  },
  {
    path: "/canvas",
    exact: true,
    Component: lazy(() => import("./page/ImageCanvas")),
    roles: [4, 7],
  },
  {
    path: "/campaign",
    exact: true,
    Component: lazy(() => import("./page/CampaignManagement")),
    roles: [4, 7],
  },
  {
    path: "/wallet",
    exact: true,
    Component: lazy(() => import("./page/Wallet")),
    roles: [4, 7],
  },
  {
    path: "/manage-devices",
    exact: true,
    Component: lazy(() => import("./page/ManageDevices/ManageDevices")),
    roles: [4, 7],
  },

  {
    path: "/Feedback",
    exact: true,
    Component: lazy(() => import("./page/FeedbackManager")),
    roles: [4, 7],
  }

];

function App() {
  const location = useLocation();

  const authData = useAuth();
  const dataValue = useData();
  const storedData = dataValue?.dataState;
  const { selectedDoctor, selectedBranch } = storedData;
  const { fetchSubscriptionData } = useSubscriptionData();

  const currUserData = authData?.currUser;

  const { globalLoading } = dataValue?.dataState;


  useEffect(() => {
    // Fetch subscription data when component mounts
    if (selectedDoctor && selectedBranch) {
      fetchSubscriptionData({
        doctor: selectedDoctor,
        branch: selectedBranch,
      });
    }
  }, [selectedDoctor, selectedBranch, fetchSubscriptionData]);


  // Master settings loader for active doctor
  useEffect(() => {
    const docId =
      (typeof dataValue?.dataState?.selectedDoctor === "object"
        ? dataValue?.dataState?.selectedDoctor?.id
        : dataValue?.dataState?.selectedDoctor) ||
      dataValue?.dataState?.selectedDoctorDetails?.id ||
      localStorage.getItem("selectedDoctor");
    if (docId) {
      fetchMasterSetting({ doctor: docId });
    }
  }, [dataValue?.dataState?.selectedDoctor, dataValue?.dataState?.selectedDoctorDetails]);

  const fetchMasterSetting = (params = {}) => {
    const docId = params.doctor;
    axios
      .get("/apiV1/master-settings/", { params: { ...params } })
      .then((res) => {
        const raw = res?.data;
        const list = Array.isArray(raw) ? raw : raw?.results ? raw.results : (raw ? [raw] : []);
        if (list.length > 0) {
          const data = list[0];
          const boundedFontSize = Math.min(
            25,
            Math.max(8, Number(data?.font_size) || 14)
          );
          const rawFormat = String(data?.prescription_format || data?.prescription_formate || data?.presciption_formate || "template1").toLowerCase();
          const normalizedFormat = rawFormat.startsWith("template")
            ? rawFormat
            : rawFormat === "classic"
            ? "template1"
            : rawFormat === "modern"
            ? "template2"
            : rawFormat === "compact"
            ? "template3"
            : rawFormat === "detailed"
            ? "template4"
            : "template1";

          const settingsObj = {
            id: data?.id,
            fontSize: boundedFontSize,
            customLayout: data?.custom_layout !== undefined ? Boolean(data?.custom_layout) : !data?.hide_header_footer,
            pageSize: data?.page_size_type || "A4",
            topMargin: Number(data?.top_margin) || 0,
            bottomMargin: Number(data?.bottom_margin) || 0,
            leftMargin: Number(data?.left_margin) || 0,
            rightMargin: Number(data?.right_margin) || 0,
            format: normalizedFormat,
            language: data?.communication_language || "en",
            showBackground: Boolean(data?.show_background),
            headerImage: data?.header_image || null,
            footerImage: data?.footer_image || null,
            backgroundGraphics: data?.background_graphics || null,
            signature: data?.signature || null,
            communicationLanguage: data?.communication_language || "en",
            prescription_type: data?.prescription_type || "digital",
            analogImage: data?.analog_image || null,
            analogDetails: data?.analog_details ?? {
              height: 2000,
              width: 1414,
            },
            headerHeight: Number(data?.header_height) || 0,
            useHeaderHeight: Boolean(data?.use_header_height),
            footerHeight: Number(data?.footer_height) || 0,
            useFooterHeight: Boolean(data?.use_footer_height),
            watermarkIntensity: data?.watermark_intensity ?? 50,
            useCustomWatermark: data?.use_custom_watermark ?? true,
          };

          if (docId) {
            localStorage.setItem(`rx_settings_${docId}`, JSON.stringify(settingsObj));
          }
          localStorage.setItem("rx_settings_default", JSON.stringify(settingsObj));

          dataValue.dispatch({
            type: "SET_STATE",
            payload: {
              key: "settings",
              value: settingsObj,
            },
          });
        }
      })
      .catch((err) => {
        console.log(err, "err of master setting");
        try {
          const cached =
            (docId && localStorage.getItem(`rx_settings_${docId}`)) ||
            localStorage.getItem("rx_settings_default");
          if (cached) {
            dataValue.dispatch({
              type: "SET_STATE",
              payload: {
                key: "settings",
                value: JSON.parse(cached),
              },
            });
          }
        } catch (e) {}
      });
  };




  let dashboardLinks = routes
    ?.filter(
      (each) =>
        !each?.path.includes("/tv") &&
        !each.path.includes("/select-office") &&
        !each.path.includes("/anatomy")
    )
    ?.map((each) => each?.path);

  return (
    <React.Fragment>
      <div>
        <Routes>
          <Route element={<PublicRoutes />}>
            <Route exact path="login" element={<LoginPage />} />
            <Route exact path="accept-invite" element={<AcceptInvite />} />
            <Route exact path="code" element={<ScanRedirect />} />

            {/* Public Profile Routes - for Google Rich Results / SEO */}
            <Route
              exact
              path="doctor/:slug"
              element={<DoctorPublicProfile />}
            />
            <Route
              exact
              path="clinic/:slug"
              element={<ClinicPublicProfile />}
            />
            <Route
              exact
              path="patient/:patientId"
              element={<PatientPublicProfile />}
            />
            {/* Booking routes referenced in schema ReserveAction */}
            <Route
              exact
              path="doctor/:slug/book"
              element={<div>Doctor Booking Page (To Be Implemented)</div>}
            />
            <Route
              exact
              path="clinic/:slug/book"
              element={<div>Clinic Booking Page (To Be Implemented)</div>}
            />

            {/* <Route exact path="register" element={<RegisterPage />} /> */}
          </Route>
          <Route element={<PrivateRoutes />}>
            <Route
              element={
                <DashboardLayout
                  visible={dashboardLinks?.includes(location.pathname)}
                ></DashboardLayout>
              }
            >
              {routes?.map(({ path, Component, exact, roles }, _index) => {
                return (
                  <Route
                    path={path}
                    key={path}
                    exact={exact}
                    element={
                      <Suspense fallback={<GlobalLoading loading={true} />}>
                        {roles?.includes(Number(currUserData?.roles?.id)) ? (
                          <Component />
                        ) : (
                          <NotFound />
                        )}
                      </Suspense>
                    }
                  />
                );
              })}
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>

      <GlobalLoading loading={globalLoading} />
      <OfflineWarning />
    </React.Fragment>
  );
}

export default App;
