/**
 * Mock Diagnostic Tests Service
 * Aligned with backend requirements from DIAGNOSTIC_TESTS_BACKEND_REQUIREMENTS.md
 * Provides fallback functionality when backend APIs are not available
 */

const MOCK_CATEGORIES = [
  { id: 'routine',      name: 'Routine Tests',    icon: 'test-tube', display_order: 1 },
  { id: 'cardiac',      name: 'Cardiac Tests',    icon: 'heart',     display_order: 2 },
  { id: 'imaging',      name: 'Imaging Studies',  icon: 'x-ray',     display_order: 3 },
  { id: 'biochemistry', name: 'Biochemistry',     icon: 'flask',     display_order: 4 },
  { id: 'endocrine',    name: 'Endocrine Tests',  icon: 'hormone',   display_order: 5 },
];

const MOCK_TESTS_MASTER = [
  // Routine
  { id: 'test_001', category_id: 'routine',      name: 'Complete blood count (CBC)',   is_active: true, display_order: 1 },
  { id: 'test_002', category_id: 'routine',      name: 'Urine routine',                is_active: true, display_order: 2 },
  { id: 'test_003', category_id: 'routine',      name: 'Blood glucose',                is_active: true, display_order: 3 },
  { id: 'test_004', category_id: 'routine',      name: 'Kidney profile',               is_active: true, display_order: 4 },
  // Cardiac
  { id: 'test_005', category_id: 'cardiac',      name: 'ECG',                          is_active: true, display_order: 1 },
  { id: 'test_006', category_id: 'cardiac',      name: 'Echocardiography',             is_active: true, display_order: 2 },
  { id: 'test_007', category_id: 'cardiac',      name: 'Stress test',                  is_active: true, display_order: 3 },
  { id: 'test_008', category_id: 'cardiac',      name: 'Holter monitoring',            is_active: true, display_order: 4 },
  // Imaging
  { id: 'test_009', category_id: 'imaging',      name: 'X-ray - PA view of chest',     is_active: true, display_order: 1 },
  { id: 'test_010', category_id: 'imaging',      name: 'CT scan',                      is_active: true, display_order: 2 },
  { id: 'test_011', category_id: 'imaging',      name: 'MRI',                          is_active: true, display_order: 3 },
  { id: 'test_012', category_id: 'imaging',      name: 'Ultrasound',                   is_active: true, display_order: 4 },
  // Biochemistry
  { id: 'test_013', category_id: 'biochemistry', name: 'Lipid profile',                is_active: true, display_order: 1 },
  { id: 'test_014', category_id: 'biochemistry', name: 'Liver function test (LFT)',    is_active: true, display_order: 2 },
  { id: 'test_015', category_id: 'biochemistry', name: 'Serum creatinine',             is_active: true, display_order: 3 },
  { id: 'test_016', category_id: 'biochemistry', name: 'ALT/SGPT, serum',             is_active: true, display_order: 4 },
  { id: 'test_017', category_id: 'biochemistry', name: 'Triglycerides, serum',         is_active: true, display_order: 5 },
  { id: 'test_018', category_id: 'biochemistry', name: 'Apolipoprotein a1, serum',     is_active: true, display_order: 6 },
  { id: 'test_019', category_id: 'biochemistry', name: 'Lipoprotein a, serum',         is_active: true, display_order: 7 },
  // Endocrine
  { id: 'test_020', category_id: 'endocrine',    name: 'Thyroid function test',        is_active: true, display_order: 1 },
  { id: 'test_021', category_id: 'endocrine',    name: 'HbA1c',                        is_active: true, display_order: 2 },
  { id: 'test_022', category_id: 'endocrine',    name: 'Blood sugar, fasting',         is_active: true, display_order: 3 },
  { id: 'test_023', category_id: 'endocrine',    name: 'Blood sugar, postprandial',    is_active: true, display_order: 4 },
  { id: 'test_024', category_id: 'endocrine',    name: 'Abdominal aortic aneurysm',    is_active: true, display_order: 5 },
];

const MOCK_DOCTOR_CUSTOM = {};  // keyed by doctorId

const MOCK_GROUPS = {};  // keyed by doctorId

const MOCK_USAGE = {};  // keyed by `${doctorId}_${testId}` → count

const MOCK_TEST_TYPES = [
  { id: 'requested',         name: 'Tests Requested',    description: 'Tests requested during current visit', is_default: true,  display_order: 1 },
  { id: 'next-visit',        name: 'Test for next visit', description: 'Tests to be done in next follow-up',  is_default: false, display_order: 2 },
  { id: 'routine-screening', name: 'Routine Screening',   description: 'Annual/routine screening tests',      is_default: false, display_order: 3 },
  { id: 'pre-operative',     name: 'Pre-operative Tests', description: 'Tests required before surgery',       is_default: false, display_order: 4 },
];

const MOCK_DELAY = 300;
const delay = (ms = MOCK_DELAY) => new Promise(r => setTimeout(r, ms));

// ─────────────────────────────────────────────
// Helper: get all tests (master + doctor custom)
// ─────────────────────────────────────────────
function allTests(doctorId) {
  const custom = (MOCK_DOCTOR_CUSTOM[doctorId] || []).map(t => ({ ...t, is_custom: true }));
  return [...MOCK_TESTS_MASTER, ...custom];
}

// ─────────────────────────────────────────────
// 1. GET CATALOG
// ─────────────────────────────────────────────
export async function getDiagnosticTestsCatalog(doctorId) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };
  await delay();

  const custom = (MOCK_DOCTOR_CUSTOM[doctorId] || []).map(t => ({ ...t, is_custom: true }));

  // Build categorised structure
  const categories = MOCK_CATEGORIES.map(cat => ({
    ...cat,
    tests: MOCK_TESTS_MASTER
      .filter(t => t.category_id === cat.id && t.is_active)
      .sort((a, b) => a.display_order - b.display_order),
  }));

  // Most-used based on MOCK_USAGE
  const usage = MOCK_USAGE;
  const sortedByUsage = allTests(doctorId)
    .filter(t => t.is_active)
    .map(t => ({ ...t, usage_count: usage[`${doctorId}_${t.id}`] || 0 }))
    .sort((a, b) => b.usage_count - a.usage_count)
    .slice(0, 10);

  // Recent: top 5 of most-used
  const recent = sortedByUsage.slice(0, 5);

  return {
    success: true,
    data: {
      doctor_id: doctorId,
      categories,
      recent_tests: recent,
      most_used: sortedByUsage,
      doctor_custom: custom,
    },
  };
}

// ─────────────────────────────────────────────
// 2. SEARCH
// ─────────────────────────────────────────────
export async function searchDiagnosticTests(doctorId, query = '', categoryId = null, limit = 10) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };
  await delay(150);

  let tests = allTests(doctorId).filter(t => t.is_active);

  if (categoryId && categoryId !== 'all') {
    tests = tests.filter(t => t.category_id === categoryId);
  }

  if (query) {
    const q = query.toLowerCase();
    tests = tests.filter(t => t.name.toLowerCase().includes(q));
  }

  const results = tests.slice(0, limit).map(t => {
    const cat = MOCK_CATEGORIES.find(c => c.id === t.category_id);
    return { ...t, category: t.category_id, category_name: cat?.name || t.category_id };
  });

  return {
    success: true,
    data: {
      query,
      category: categoryId,
      total_found: results.length,
      results,
    },
  };
}

// ─────────────────────────────────────────────
// 3. ADD CUSTOM TEST
// ─────────────────────────────────────────────
export async function createCustomDiagnosticTest(doctorId, testData) {
  if (!doctorId || !testData?.name) {
    return { success: false, error: 'Doctor ID and test name are required' };
  }
  await delay();

  const newTest = {
    id: `custom_${Date.now()}`,
    category_id: testData.category || 'routine',
    name: testData.name,
    is_active: true,
    is_custom: true,
    doctor_id: doctorId,
    created_at: new Date().toISOString(),
  };

  if (!MOCK_DOCTOR_CUSTOM[doctorId]) MOCK_DOCTOR_CUSTOM[doctorId] = [];
  MOCK_DOCTOR_CUSTOM[doctorId].push(newTest);

  const cat = MOCK_CATEGORIES.find(c => c.id === newTest.category_id);
  return { success: true, data: { ...newTest, category_name: cat?.name || newTest.category_id } };
}

// ─────────────────────────────────────────────
// 4. UPDATE CUSTOM TEST
// ─────────────────────────────────────────────
export async function updateCustomDiagnosticTest(doctorId, testId, testData) {
  if (!doctorId || !testId) return { success: false, error: 'Doctor ID and Test ID required' };
  await delay();

  const list = MOCK_DOCTOR_CUSTOM[doctorId] || [];
  const idx = list.findIndex(t => t.id === testId);
  if (idx === -1) return { success: false, error: 'Test not found' };

  list[idx] = { ...list[idx], ...testData, updated_at: new Date().toISOString() };
  return { success: true, data: list[idx] };
}

// ─────────────────────────────────────────────
// 5. DELETE CUSTOM TEST
// ─────────────────────────────────────────────
export async function deleteCustomDiagnosticTest(doctorId, testId) {
  if (!doctorId || !testId) return { success: false, error: 'Doctor ID and Test ID required' };
  await delay();

  const list = MOCK_DOCTOR_CUSTOM[doctorId] || [];
  const idx = list.findIndex(t => t.id === testId);
  if (idx === -1) return { success: false, error: 'Test not found' };

  list.splice(idx, 1);
  return { success: true, data: { deleted: true } };
}

// ─────────────────────────────────────────────
// 6. TEST TYPES
// ─────────────────────────────────────────────
export async function getDiagnosticTestTypes(doctorId) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };
  await delay(100);
  return {
    success: true,
    data: { doctor_id: doctorId, test_types: MOCK_TEST_TYPES },
  };
}

// ─────────────────────────────────────────────
// 7. GET GROUPS
// ─────────────────────────────────────────────
export async function getDiagnosticTestGroups(doctorId) {
  if (!doctorId) return { success: false, error: 'Doctor ID required' };
  await delay();

  const groups = MOCK_GROUPS[doctorId] || [
    { id: 'group_001', name: 'Cardiac Workup',        description: 'Standard cardiac investigation panel', tests: ['ECG', 'Echocardiography', 'Lipid profile', 'Blood glucose', 'Serum creatinine'] },
    { id: 'group_002', name: 'Diabetes Panel',         description: 'Comprehensive diabetes assessment',    tests: ['Blood sugar, fasting', 'Blood sugar, postprandial', 'HbA1c', 'Complete blood count (CBC)', 'Kidney profile'] },
    { id: 'group_003', name: 'Pre-operative Assessment', description: 'Tests required before surgery',    tests: ['Complete blood count (CBC)', 'Urine routine', 'Liver function test (LFT)', 'Kidney profile', 'ECG', 'X-ray - PA view of chest'] },
  ];

  return { success: true, data: { doctor_id: doctorId, groups } };
}

// ─────────────────────────────────────────────
// 8. CREATE GROUP
// ─────────────────────────────────────────────
export async function createDiagnosticTestGroup(doctorId, groupData) {
  if (!doctorId || !groupData?.name) {
    return { success: false, error: 'Doctor ID and group name are required' };
  }
  await delay();

  const newGroup = {
    id: `group_${Date.now()}`,
    name: groupData.name,
    description: groupData.description || '',
    tests: groupData.tests || [],
    doctor_id: doctorId,
    created_at: new Date().toISOString(),
    is_active: true,
  };

  if (!MOCK_GROUPS[doctorId]) MOCK_GROUPS[doctorId] = [];
  MOCK_GROUPS[doctorId].push(newGroup);

  return { success: true, data: newGroup };
}

// ─────────────────────────────────────────────
// 9. USAGE TRACKING
// ─────────────────────────────────────────────
export async function trackDiagnosticTestUsage(doctorId, usageData) {
  if (!doctorId || !usageData?.test_id) {
    return { success: false, error: 'Doctor ID and test ID required' };
  }
  await delay(50);

  const key = `${doctorId}_${usageData.test_id}`;
  MOCK_USAGE[key] = (MOCK_USAGE[key] || 0) + 1;

  return { success: true, data: { tracked: true, ...usageData } };
}

// ─────────────────────────────────────────────
// 10. PATIENT DIAGNOSTIC HISTORY
// ─────────────────────────────────────────────
export async function getPatientDiagnosticHistory(patientId, limit = 20, offset = 0) {
  if (!patientId) return { success: false, error: 'Patient ID required' };
  await delay();

  return {
    success: true,
    data: {
      patient_id: patientId,
      total_records: 0,
      diagnostic_history: [],
    },
  };
}
