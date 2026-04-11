import axios from "axios";

// ── NHPR Registration API calls (ABDM backend) ──

export const nhprIdentityInitiate = async ({ mode, identityNumber, consentAccepted }) => {
  const cookieToken = document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  );
  const authToken = cookieToken || localStorage.getItem("authToken");

  const headers = authToken ? { Authorization: `JWT ${authToken}` } : {};

  const response = await axios.post(
    "/apiV1/abdm/nhpr/identity/initiate/",
    { mode, identityNumber, consentAccepted },
    { headers }
  );
  return response.data;
};

export const nhprIdentityVerifyOtp = async ({ transactionId, otp }) => {
  const response = await axios.post("/apiV1/abdm/nhpr/identity/verify-otp/", {
    transactionId,
    otp,
  });
  return response.data;
};

export const nhprMobileVerify = async ({ transactionId, mobile }) => {
  const response = await axios.post("/apiV1/abdm/nhpr/mobile/verify/", {
    transactionId,
    mobile,
  });
  return response.data;
};

export const nhprRegisterProfessional = async ({
  fullName,
  username,
  roleType,
  registrationMode,
  identityNumber,
  transactionId,
}) => {
  const response = await axios.post("/apiV1/abdm/nhpr/professionals/", {
    fullName,
    username,
    roleType,
    registrationMode,
    identityNumber,
    transactionId,
  });
  return response.data;
};

export const nhprCheckUsername = async (hpid) => {
  const response = await axios.get("/apiV1/abdm/nhpr/professionals/check-username/", {
    params: { hpid },
  });
  return response.data;
};

export const nhprGetUser = async (hpid) => {
  const response = await axios.get(`/apiV1/abdm/nhpr/users/${hpid}/`);
  return response.data;
};

export const nhprGetUsers = async (role) => {
  const response = await axios.get("/apiV1/abdm/nhpr/users/", {
    params: role ? { role } : {},
  });
  return response.data;
};

export const nhprRoleChange = async (hpid, newRole) => {
  const response = await axios.post(`/apiV1/abdm/nhpr/users/${hpid}/role-change/`, {
    new_role: newRole,
  });
  return response.data;
};

export const nhprGetManagedFacilities = async () => {
  const response = await axios.get("/apiV1/abdm/nhpr/facilities/managed/");
  return response.data;
};

export const nhprCreateTransferRequest = async ({ facilityId, toHpid, reason }) => {
  const response = await axios.post("/apiV1/abdm/nhpr/facilities/transfer-requests/", {
    facility_id: facilityId,
    to_hpid: toHpid,
    reason,
  });
  return response.data;
};

export const nhprGetTransferRequests = async () => {
  const response = await axios.get("/apiV1/abdm/nhpr/transfer-requests/");
  return response.data;
};

export const nhprUpdateTransferRequest = async (id, action) => {
  const response = await axios.patch(`/apiV1/abdm/nhpr/transfer-requests/${id}/`, {
    action,
  });
  return response.data;
};

export const nhprGetApprovedTransfers = async () => {
  const response = await axios.get("/apiV1/abdm/managed-facilities/");
  return response.data;
};

// ── Local storage helpers ──

const STORAGE_KEYS = {
  professionals: "nhprHealthcareProfessionals",
  facilityProfessionals: "nhprFacilityProfessionals",
  transferRequests: "nhprTransferRequests",
  managedFacilities: "nhprManagedFacilities",
  managerSession: "nhprManagerSession",
  roleAssignments: "nhprRoleAssignments",
  softwareLinkages: "nhprSoftwareLinkages",
  facilityQrCodes: "nhprFacilityQrCodes",
  pendingProfessionalDeclarations: "nhprPendingProfessionalDeclarations",
};

const DEFAULT_PROFESSIONALS = [
  {
    id: "hp-1",
    name: "Dr. Asha Mehra",
    hpid: "HPID100245",
    mobile: "9876543210",
    roleType: "Healthcare Professional",
  },
  {
    id: "hp-2",
    name: "Dr. Rohan Singh",
    hpid: "HPID100246",
    mobile: "9811122233",
    roleType: "Healthcare Professional and Facility Manager",
  },
  {
    id: "hp-3",
    name: "Nurse Kavita Nair",
    hpid: "HPID100247",
    mobile: "9898989898",
    roleType: "Healthcare Professional",
  },
  {
    id: "hp-4",
    name: "Mr. Arvind Rao",
    hpid: "HPID100248",
    mobile: "9000090000",
    roleType: "Facility Manager / Administration",
  },
];

const readJson = (key, fallback) => {
  try {
    const rawValue = localStorage.getItem(key);
    return rawValue ? JSON.parse(rawValue) : fallback;
  } catch (error) {
    return fallback;
  }
};

const writeJson = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("nhpr-storage-updated"));
};

const uniqueFacilities = (facilities = []) => {
  const facilityMap = new Map();

  facilities.forEach((facility) => {
    if (!facility?.facilityId || facilityMap.has(facility.facilityId)) {
      return;
    }

    facilityMap.set(facility.facilityId, facility);
  });

  return Array.from(facilityMap.values());
};

const DEFAULT_MANAGED_FACILITIES = {
  HPID100246: [
    {
      facilityId: "default-facility",
      facilityName: "Krishana Clinic",
      assignedAt: "2026-03-26T09:00:00.000Z",
      source: "primary",
      status: "Active",
    },
  ],
  HPID100248: [
    {
      facilityId: "facility-admin-1",
      facilityName: "Sunrise Diagnostic Centre",
      assignedAt: "2026-03-26T09:15:00.000Z",
      source: "primary",
      status: "Active",
    },
  ],
};

export const getHealthcareProfessionals = () => {
  const professionals = readJson(STORAGE_KEYS.professionals, null);
  if (professionals?.length) {
    return professionals;
  }

  writeJson(STORAGE_KEYS.professionals, DEFAULT_PROFESSIONALS);
  return DEFAULT_PROFESSIONALS;
};

export const isHealthcareProfessionalIdTaken = (hpid) => {
  if (!hpid) {
    return false;
  }

  return getHealthcareProfessionals().some(
    (professional) => professional.hpid?.toLowerCase() === hpid.trim().toLowerCase()
  );
};

export const createHealthcareProfessional = (professional) => {
  if (isHealthcareProfessionalIdTaken(professional?.hpid)) {
    throw new Error("HPID already exists");
  }

  const professionals = getHealthcareProfessionals();
  const updatedProfessionals = [...professionals, professional];
  writeJson(STORAGE_KEYS.professionals, updatedProfessionals);
  return professional;
};

export const updateHealthcareProfessional = (hpid, updates) => {
  let updatedProfessional = null;
  const professionals = getHealthcareProfessionals().map((professional) => {
    if (professional.hpid !== hpid) {
      return professional;
    }

    updatedProfessional = {
      ...professional,
      ...updates,
    };
    return updatedProfessional;
  });

  writeJson(STORAGE_KEYS.professionals, professionals);

  const currentSession = readJson(STORAGE_KEYS.managerSession, null);
  if (currentSession?.hpid === hpid && updatedProfessional) {
    writeJson(STORAGE_KEYS.managerSession, {
      hpid: updatedProfessional.hpid,
      name: updatedProfessional.name,
      roleType: updatedProfessional.roleType,
    });
  }

  return updatedProfessional;
};

export const getCurrentManagerSession = () => {
  const session = readJson(STORAGE_KEYS.managerSession, null);
  if (session?.hpid) {
    return session;
  }

  const professionals = getHealthcareProfessionals();
  const defaultManager =
    professionals.find((professional) =>
      professional.roleType?.toLowerCase().includes("facility manager")
    ) || professionals[0];

  const fallbackSession = defaultManager
    ? {
        hpid: defaultManager.hpid,
        name: defaultManager.name,
        roleType: defaultManager.roleType,
      }
    : null;

  if (fallbackSession) {
    writeJson(STORAGE_KEYS.managerSession, fallbackSession);
  }

  return fallbackSession;
};

export const setCurrentManagerSession = (managerSession) => {
  writeJson(STORAGE_KEYS.managerSession, managerSession);
  return managerSession;
};

export const getTransferEligibleManagers = () =>
  getHealthcareProfessionals().filter((professional) =>
    professional.roleType?.toLowerCase().includes("facility manager")
  );

export const getManagedFacilities = (hpid) => {
  if (!hpid) {
    return [];
  }

  const managedFacilities = readJson(STORAGE_KEYS.managedFacilities, null);
  if (managedFacilities) {
    return managedFacilities[hpid] || [];
  }

  writeJson(STORAGE_KEYS.managedFacilities, DEFAULT_MANAGED_FACILITIES);
  return DEFAULT_MANAGED_FACILITIES[hpid] || [];
};

export const syncManagedFacilities = (hpid, facilities = []) => {
  if (!hpid || facilities.length === 0) {
    return getManagedFacilities(hpid);
  }

  const managedFacilities = readJson(
    STORAGE_KEYS.managedFacilities,
    DEFAULT_MANAGED_FACILITIES
  );
  const currentFacilities = managedFacilities[hpid] || [];

  managedFacilities[hpid] = uniqueFacilities([
    ...currentFacilities,
    ...facilities.map((facility) => ({
      ...facility,
      status: facility.status || "Active",
      source: facility.source || "primary",
      assignedAt: facility.assignedAt || new Date().toISOString(),
    })),
  ]);

  writeJson(STORAGE_KEYS.managedFacilities, managedFacilities);
  return managedFacilities[hpid];
};

const removeManagedFacility = (hpid, facilityId) => {
  if (!hpid || !facilityId) {
    return;
  }

  const managedFacilities = readJson(
    STORAGE_KEYS.managedFacilities,
    DEFAULT_MANAGED_FACILITIES
  );
  const currentFacilities = managedFacilities[hpid] || [];
  managedFacilities[hpid] = currentFacilities.filter(
    (facility) => facility.facilityId !== facilityId
  );
  writeJson(STORAGE_KEYS.managedFacilities, managedFacilities);
};

export const addProfessionalToFacilityStore = (facilityId, professionalRecord) => {
  const facilityProfessionals = readJson(STORAGE_KEYS.facilityProfessionals, {});
  const currentFacilityProfessionals = facilityProfessionals[facilityId] || [];
  facilityProfessionals[facilityId] = [...currentFacilityProfessionals, professionalRecord];
  writeJson(STORAGE_KEYS.facilityProfessionals, facilityProfessionals);
  return facilityProfessionals[facilityId];
};

export const getFacilityProfessionals = (facilityId) => {
  const facilityProfessionals = readJson(STORAGE_KEYS.facilityProfessionals, {});
  return facilityProfessionals[facilityId] || [];
};

export const getTransferRequests = () =>
  readJson(STORAGE_KEYS.transferRequests, []);

export const getTransferRequestsForManager = (hpid) => {
  if (!hpid) {
    return [];
  }

  return getTransferRequests().filter((request) => request.targetUser === hpid);
};

export const createTransferRequest = (request) => {
  const requests = getTransferRequests();
  const updatedRequests = [request, ...requests];
  writeJson(STORAGE_KEYS.transferRequests, updatedRequests);
  return request;
};

export const updateTransferRequestStatus = (requestId, status, actingManagerHpid) => {
  let updatedRequest = null;
  const requests = getTransferRequests().map((request) => {
    if (request.id !== requestId) {
      return request;
    }

    updatedRequest = {
      ...request,
      status,
      resolvedAt: new Date().toISOString(),
      resolvedBy: actingManagerHpid || request.resolvedBy,
    };
    return updatedRequest;
  });

  writeJson(STORAGE_KEYS.transferRequests, requests);

  if (updatedRequest && status === "Accepted") {
    syncManagedFacilities(updatedRequest.targetUser, [
      {
        facilityId: updatedRequest.facilityId,
        facilityName: updatedRequest.facilityName,
        source: "transferred",
        assignedAt: updatedRequest.resolvedAt,
        status: "Transferred",
      },
    ]);
    removeManagedFacility(updatedRequest.sourceManagerHpid, updatedRequest.facilityId);
  }

  return updatedRequest;
};

export const getRoleAssignments = (facilityId) => {
  const assignments = readJson(STORAGE_KEYS.roleAssignments, {});
  return assignments[facilityId] || [];
};

export const saveRoleAssignment = (facilityId, roleAssignment) => {
  const assignments = readJson(STORAGE_KEYS.roleAssignments, {});
  const facilityAssignments = assignments[facilityId] || [];
  const filteredAssignments = facilityAssignments.filter(
    (assignment) => assignment.hpid !== roleAssignment.hpid
  );
  assignments[facilityId] = [...filteredAssignments, roleAssignment];
  writeJson(STORAGE_KEYS.roleAssignments, assignments);
  return assignments[facilityId];
};

export const getSoftwareLinkages = (facilityId) => {
  const linkages = readJson(STORAGE_KEYS.softwareLinkages, {});
  return linkages[facilityId] || [];
};

export const saveSoftwareLinkage = (facilityId, linkageRecord) => {
  const linkages = readJson(STORAGE_KEYS.softwareLinkages, {});
  const currentLinkages = linkages[facilityId] || [];
  const existingIndex = currentLinkages.findIndex(
    (record) => record.bridgeId === linkageRecord.bridgeId
  );

  if (existingIndex >= 0) {
    currentLinkages[existingIndex] = linkageRecord;
  } else {
    currentLinkages.push(linkageRecord);
  }

  linkages[facilityId] = currentLinkages;
  writeJson(STORAGE_KEYS.softwareLinkages, linkages);
  return linkages[facilityId];
};

export const getFacilityQrCodes = (facilityId) => {
  const qrCodes = readJson(STORAGE_KEYS.facilityQrCodes, {});
  return qrCodes[facilityId] || [];
};

export const saveFacilityQrCode = (facilityId, qrCodeRecord) => {
  const qrCodes = readJson(STORAGE_KEYS.facilityQrCodes, {});
  const currentQrCodes = qrCodes[facilityId] || [];
  qrCodes[facilityId] = [qrCodeRecord, ...currentQrCodes];
  writeJson(STORAGE_KEYS.facilityQrCodes, qrCodes);
  return qrCodes[facilityId];
};

export const deleteFacilityQrCode = (facilityId, qrCodeId) => {
  const qrCodes = readJson(STORAGE_KEYS.facilityQrCodes, {});
  const currentQrCodes = qrCodes[facilityId] || [];
  qrCodes[facilityId] = currentQrCodes.filter((record) => record.id !== qrCodeId);
  writeJson(STORAGE_KEYS.facilityQrCodes, qrCodes);
  return qrCodes[facilityId];
};

const DEFAULT_PENDING_DECLARATIONS = {
  "default-facility": [
    {
      id: "pending-hp-1",
      name: "Dr. Sneha Kapoor",
      hpid: "HPID100310",
      mobile: "9000011111",
      designation: "Consultant",
      department: "General Medicine",
      requestedAt: "2026-03-26T10:00:00.000Z",
      status: "Pending",
      source: "self-declared",
    },
  ],
};

export const getPendingProfessionalDeclarations = (facilityId) => {
  const declarations = readJson(STORAGE_KEYS.pendingProfessionalDeclarations, null);
  if (declarations) {
    return declarations[facilityId] || [];
  }

  writeJson(STORAGE_KEYS.pendingProfessionalDeclarations, DEFAULT_PENDING_DECLARATIONS);
  return DEFAULT_PENDING_DECLARATIONS[facilityId] || [];
};

export const createPendingProfessionalDeclaration = (facilityId, declarationRecord) => {
  const declarations = readJson(
    STORAGE_KEYS.pendingProfessionalDeclarations,
    DEFAULT_PENDING_DECLARATIONS
  );
  const currentDeclarations = declarations[facilityId] || [];
  declarations[facilityId] = [declarationRecord, ...currentDeclarations];
  writeJson(STORAGE_KEYS.pendingProfessionalDeclarations, declarations);
  return declarations[facilityId];
};

export const updatePendingProfessionalDeclarationStatus = (
  facilityId,
  declarationId,
  status
) => {
  const declarations = readJson(
    STORAGE_KEYS.pendingProfessionalDeclarations,
    DEFAULT_PENDING_DECLARATIONS
  );
  const currentDeclarations = declarations[facilityId] || [];
  declarations[facilityId] = currentDeclarations.map((record) =>
    record.id === declarationId ? { ...record, status } : record
  );
  writeJson(STORAGE_KEYS.pendingProfessionalDeclarations, declarations);
  return declarations[facilityId];
};
