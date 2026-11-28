import axios from 'axios';
import { calculateGrowthStats, calculateAgeInMonths } from '../page/PatientProfile/GrowthChart/whoGrowthStandards';
import dayjs from 'dayjs';

/**
 * Growth Chart Service
 * Directly integrates with backend Pediatric Growth Chart endpoints:
 * - GET    /apiV1/growth-chart/patient/<patient_id>/records/
 * - POST   /apiV1/growth-chart/patient/<patient_id>/records/
 * - DELETE /apiV1/growth-chart/patient/<patient_id>/records/<record_id>/
 * With fallback to the patient vitals history endpoint if growth chart endpoint is unreachable.
 */

// Track whether dedicated backend growth chart endpoint is implemented
let isGrowthChartDedicatedSupported = process.env.REACT_APP_ENABLE_DEDICATED_GROWTH_CHART === 'true';

export const getGrowthChartRecords = async (patientId, patientDob, patientGender = 'male', patientAge = null) => {
  if (isGrowthChartDedicatedSupported) {
    try {
      // 1. Hit dedicated backend growth-chart endpoint (Tasks 1, 2 & 3)
      const res = await axios.get(`/apiV1/growth-chart/patient/${patientId}/records/`);
      const dedicatedList = res.data?.records || res.data?.data || (Array.isArray(res.data) ? res.data : null);

      if (dedicatedList && Array.isArray(dedicatedList)) {
        const effectiveDob = res.data?.dob || patientDob;
        const effectiveGender = (res.data?.gender || patientGender || 'male').toLowerCase();
        const effectiveAge = res.data?.age || patientAge;

        const records = dedicatedList.map((item, idx) => {
          const w = item.weight !== null && item.weight !== undefined ? parseFloat(item.weight) : null;
          const h = item.height !== null && item.height !== undefined ? parseFloat(item.height) : null;
          const hc = item.head_circumference !== null && item.head_circumference !== undefined ? parseFloat(item.head_circumference) : null;

          // Calculate BMI client-side if null from backend (Task 5 pending on backend)
          let computedBmi = item.bmi !== null && item.bmi !== undefined ? parseFloat(item.bmi) : null;
          if (computedBmi === null && w && h && h > 0) {
            computedBmi = parseFloat((w / Math.pow(h / 100, 2)).toFixed(1));
          }

          // age_months is computed by backend Task 2 & 3 from patient.dob and visit_date
          const ageM = item.age_months !== undefined && item.age_months !== null
            ? parseFloat(item.age_months)
            : (calculateAgeInMonths(effectiveDob, effectiveAge) || 12);

          // Calculate WHO percentiles & Z-scores client-side if null from backend (Task 6 pending on backend)
          const backendWeightStats = {
            percentile: item.percentile ?? item.percentiles?.weight,
            z_score: item.z_score ?? item.zScore ?? item.z_index ?? item.z_scores?.weight,
          };
          const weightStats = w ? calculateGrowthStats(effectiveGender, 'weight_for_age', ageM, w, backendWeightStats) : null;

          const backendHeightStats = {
            percentile: item.height_percentile ?? item.percentiles?.height,
            z_score: item.height_z_score ?? item.height_z_index ?? item.z_scores?.height,
          };
          const heightStats = h ? calculateGrowthStats(effectiveGender, 'height_for_age', ageM, h, backendHeightStats) : null;

          return {
            id: item.id || `gc-${idx}`,
            visit_date: item.visit_date || item.created_at || dayjs().format('YYYY-MM-DD'),
            age_months: ageM,
            age_label: item.age_label || `${Math.round(ageM)}m`,
            weight: w,
            height: h,
            head_circumference: hc,
            bmi: computedBmi,
            percentiles: {
              weight: weightStats?.percentile ?? (item.percentile ?? 50),
              height: heightStats?.percentile ?? (item.height_percentile ?? 50),
            },
            z_scores: {
              weight: weightStats?.zScore ?? (item.z_score ?? 0),
              height: heightStats?.zScore ?? (item.height_z_score ?? 0),
            },
            status: item.growth_status && item.growth_status !== 'Normal' ? item.growth_status : (heightStats?.status || weightStats?.status || 'Normal'),
            badgeColor: heightStats?.badgeColor || weightStats?.badgeColor || '#10B981',
            notes: item.notes || '',
          };
        }).sort((a, b) => a.age_months - b.age_months);

        // Attach root demographics for caller convenience
        records.patientInfo = {
          id: res.data?.patient_id,
          name: res.data?.patient_name,
          gender: res.data?.gender,
          dob: res.data?.dob,
          age: res.data?.age,
        };

        return records;
      }
    } catch (err) {
      if (err?.response?.status === 404) {
        isGrowthChartDedicatedSupported = false;
      } else {
        console.info('[GrowthChartService] Dedicated records endpoint not available, falling back to vitals history');
      }
    }
  }

  // 2. Fallback: Reconstruct growth records from patient vitals history
  try {
    const res = await axios.get(`/apiV1/patient/${patientId}/vitals/history`, {
      params: { days: 3650, fields: 'weight,height,head_circumference,bmi,created_at,percentile,z_score,z_index' }
    });

    const rawHistory = res.data?.history || res.data?.data || [];
    const birthDate = patientDob ? dayjs(patientDob) : null;
    const fallbackBaseAgeMonths = calculateAgeInMonths(patientDob, patientAge) || 12;

    const records = rawHistory
      .filter(item => item.weight || item.height || item.head_circumference)
      .map((item, index) => {
        const visitDate = item.created_at || item.date || dayjs().format('YYYY-MM-DD');
        let ageMonths = fallbackBaseAgeMonths;
        let ageLabel = `${Math.round(fallbackBaseAgeMonths)}m`;

        if (birthDate && birthDate.isValid()) {
          const totalDays = Math.max(0, dayjs(visitDate).diff(birthDate, 'day'));
          ageMonths = parseFloat((totalDays / 30.4375).toFixed(1));
          const years = Math.floor(totalDays / 365.25);
          const remDays = totalDays % 365.25;
          const months = Math.floor(remDays / 30.4375);
          ageLabel = years > 0 ? `${years}y ${months}m` : `${months}m`;
        } else if (patientAge) {
          const daysFromVisit = Math.max(0, dayjs().diff(dayjs(visitDate), 'day'));
          ageMonths = Math.max(0, parseFloat((fallbackBaseAgeMonths - daysFromVisit / 30.4375).toFixed(1)));
          ageLabel = `${Math.round(ageMonths)}m`;
        }

        const weight = item.weight ? parseFloat(item.weight) : null;
        const height = item.height ? parseFloat(item.height) : null;
        const hc = item.head_circumference ? parseFloat(item.head_circumference) : null;
        const bmi = item.bmi
          ? parseFloat(item.bmi)
          : weight && height
            ? parseFloat((weight / Math.pow(height / 100, 2)).toFixed(1))
            : null;

        const backendStats = {
          percentile: item.percentile ?? item.percentiles?.weight,
          z_score: item.z_score ?? item.zScore ?? item.z_index ?? item.z_scores?.weight,
        };

        const weightStats = weight ? calculateGrowthStats(patientGender, 'weight_for_age', ageMonths, weight, backendStats) : null;
        const heightStats = height ? calculateGrowthStats(patientGender, 'height_for_age', ageMonths, height, {
          percentile: item.height_percentile ?? item.percentiles?.height,
          z_score: item.height_z_score ?? item.height_z_index ?? item.z_scores?.height,
        }) : null;

        return {
          id: item.id || `rec-${index}`,
          visit_date: dayjs(visitDate).format('YYYY-MM-DD'),
          age_months: ageMonths,
          age_label: ageLabel,
          weight,
          height,
          head_circumference: hc,
          bmi,
          percentiles: {
            weight: weightStats?.percentile ?? 50,
            height: heightStats?.percentile ?? 50,
          },
          z_scores: {
            weight: weightStats?.zScore ?? 0,
            height: heightStats?.zScore ?? 0,
          },
          status: heightStats?.status || weightStats?.status || 'Normal',
          badgeColor: heightStats?.badgeColor || weightStats?.badgeColor || '#10B981',
          notes: item.notes || 'Routine checkup',
        };
      })
      .sort((a, b) => a.age_months - b.age_months);

    return records;
  } catch (err) {
    console.warn('[GrowthChartService] Error fetching vitals history:', err);
    return [];
  }
};

export const saveGrowthMeasurement = async (patientId, data) => {
  // Convert measurements if needed for standard metric units
  let weightKg = parseFloat(data.weight);
  if (data.weight_unit && String(data.weight_unit).toLowerCase() === 'lbs') {
    weightKg = parseFloat((weightKg * 0.453592).toFixed(2));
  }

  let heightCm = parseFloat(data.height);
  if (data.height_unit) {
    const u = String(data.height_unit).toLowerCase();
    if (u === 'feet' || u === 'ft') {
      heightCm = parseFloat((heightCm * 30.48).toFixed(1));
    } else if (u === 'inch' || u === 'in') {
      heightCm = parseFloat((heightCm * 2.54).toFixed(1));
    }
  }

  let computedBmi = data.bmi;
  if (!computedBmi && weightKg && heightCm && heightCm > 0) {
    computedBmi = parseFloat((weightKg / Math.pow(heightCm / 100, 2)).toFixed(2));
  }

  // 1. Clean payload strictly conforming to backend GrowthChartRecord POST endpoint
  const growthPayload = {
    visit_date: data.visit_date || dayjs().format('YYYY-MM-DD'),
    notes: data.notes || '',
  };

  if (!isNaN(weightKg) && weightKg > 0) {
    growthPayload.weight = weightKg;
    growthPayload.weight_unit = 'kg';
  }
  if (!isNaN(heightCm) && heightCm > 0) {
    growthPayload.height = heightCm;
    growthPayload.height_unit = 'cm';
  }
  if (data.head_circumference && !isNaN(parseFloat(data.head_circumference))) {
    growthPayload.head_circumference = parseFloat(data.head_circumference);
    growthPayload.head_circumference_unit = 'cm';
  }

  // 2. Clean vitals payload with strictly paired values and units (no orphaned units!)
  const vitalsPayload = {
    vital_updated_date: dayjs().format('YYYY-MM-DD'),
    notes: data.notes || '',
  };

  if (growthPayload.weight !== undefined) {
    vitalsPayload.weight = growthPayload.weight;
    vitalsPayload.weight_unit = 'kg';
  }
  if (growthPayload.height !== undefined) {
    vitalsPayload.height = growthPayload.height;
    vitalsPayload.height_unit = 'cm';
  }
  if (computedBmi && !isNaN(computedBmi)) {
    vitalsPayload.bmi = computedBmi;
  }
  if (growthPayload.head_circumference !== undefined) {
    vitalsPayload.head_circumference = growthPayload.head_circumference;
    vitalsPayload.head_circumference_unit = 'cm';
  }

  // First try the dedicated growth-chart endpoint
  let dedicatedSaved = false;
  let result = null;
  try {
    const res = await axios.post(`/apiV1/growth-chart/patient/${patientId}/records/`, growthPayload);
    result = res.data;
    dedicatedSaved = true;
  } catch (err) {
    console.info('[GrowthChartService] Dedicated POST record not yet deployed/available, falling back to vitals endpoint:', err?.message);
  }

  // Always sync to vitals endpoint (for prescription draft / profile, and as primary fallback if dedicated endpoint is not yet deployed)
  try {
    const vitalsRes = await axios.put(`/apiV1/patient/${patientId}/vitals/`, vitalsPayload);
    if (!dedicatedSaved) {
      result = vitalsRes.data;
    }
  } catch (vitalsErr) {
    console.warn('[GrowthChartService] Vitals PUT save error:', vitalsErr?.response?.data || vitalsErr?.message);
    if (!dedicatedSaved) {
      throw vitalsErr;
    }
  }

  return result;
};

/**
 * Delete a growth chart record by ID (Task 2 endpoint)
 */
export const deleteGrowthChartRecord = async (patientId, recordId) => {
  const res = await axios.delete(`/apiV1/growth-chart/patient/${patientId}/records/${recordId}/`);
  return res.data;
};

