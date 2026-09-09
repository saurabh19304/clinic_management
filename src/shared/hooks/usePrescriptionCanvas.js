import { useCallback, useRef, useEffect, useState } from 'react';
import {
  formatDurationWithLanguage,
  getMedicineInstruction,
  getMedicineNotes,
  getMedicineRoute,
  getMedicineDosage,
  getNoteLabel,
  getRouteLabel,
  translateClinicalText,
  translateFollowupText,
} from '../../App/utils/rxDynamicTranslations';

// Custom hook to track device pixel ratio changes
const useDevicePixelRatio = () => {
  const [dpr, setDpr] = useState(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
  
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const handleDprChange = () => {
      setDpr(window.devicePixelRatio || 1);
    };
    
    // Listen for DPR changes (e.g., when moving between monitors)
    const mediaQuery = window.matchMedia(`screen and (resolution: ${dpr}dppx)`);
    mediaQuery.addEventListener?.('change', handleDprChange);
    
    // Also listen to general resize events as fallback
    window.addEventListener('resize', handleDprChange);
    
    return () => {
      mediaQuery.removeEventListener?.('change', handleDprChange);
      window.removeEventListener('resize', handleDprChange);
    };
  }, [dpr]);
  
  return dpr;
};

const PRESCRIPTION_LAYOUT = {
  width: 800,
  height: 1132, // A4 ratio
  margin: 40,
  headerHeight: 120,
  lineHeight: 24,
  fontSize: {
    heading: 18,
    normal: 14,
    small: 12,
  },
  colors: {
    primary: '#0571d3',
    secondary: '#e7191f',
    text: '#333333',
    lightText: '#666666',
    border: '#ABABAB',
    background: '#ffffff',
  }
};

export const usePrescriptionCanvas = (options = {}) => {
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [isRendering, setIsRendering] = useState(false);
  const [renderError, setRenderError] = useState(null);
  const dpr = useDevicePixelRatio();

  const { width = PRESCRIPTION_LAYOUT.width, height = PRESCRIPTION_LAYOUT.height } = options;

  // Initialize canvas context - re-run when DPR changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctxRef.current = ctx;
  }, [width, height, dpr]);

  const wrapText = useCallback((ctx, text, maxWidth) => {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';

    for (let i = 0; i < words.length; i++) {
      const testLine = currentLine + words[i] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;

      if (testWidth > maxWidth && i > 0) {
        lines.push(currentLine);
        currentLine = words[i] + ' ';
      } else {
        currentLine = testLine;
      }
    }
    lines.push(currentLine);
    return lines;
  }, []);

  const drawHeader = useCallback((ctx, doctor, clinicDetails, y) => {
    const { margin, colors, fontSize } = PRESCRIPTION_LAYOUT;
    let currentY = y;

    // Doctor name
    ctx.font = `bold ${fontSize.heading}px Arial`;
    ctx.fillStyle = colors.text;
    const doctorName = `Dr. ${[doctor?.first_name, doctor?.middle_name, doctor?.last_name].filter(Boolean).join(' ')}`;
    ctx.fillText(doctorName.toUpperCase(), margin, currentY);
    currentY += fontSize.heading + 4;

    // Specialty
    if (doctor?.practice_specialty__specialty) {
      ctx.font = `${fontSize.normal}px Arial`;
      ctx.fillStyle = colors.lightText;
      ctx.fillText(doctor.practice_specialty__specialty.toUpperCase(), margin, currentY);
      currentY += fontSize.normal + 4;
    }

    // Registration number
    if (doctor?.registration_no) {
      ctx.font = `${fontSize.small}px Arial`;
      ctx.fillText(`REG NO: ${doctor.registration_no}`, margin, currentY);
      currentY += fontSize.small + 4;
    }

    // Qualification
    if (doctor?.qualification) {
      ctx.fillText(doctor.qualification.toUpperCase(), margin, currentY);
      currentY += fontSize.small + 8;
    }

    // Separator lines
    ctx.strokeStyle = colors.primary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin, currentY);
    ctx.lineTo(width - margin, currentY);
    ctx.stroke();

    currentY += 4;

    ctx.strokeStyle = colors.secondary;
    ctx.beginPath();
    ctx.moveTo(margin, currentY);
    ctx.lineTo(width - margin, currentY);
    ctx.stroke();

    currentY += 8;

    ctx.strokeStyle = colors.primary;
    ctx.beginPath();
    ctx.moveTo(margin, currentY);
    ctx.lineTo(width - margin, currentY);
    ctx.stroke();

    return currentY + 20;
  }, [width]);

  const drawPatientInfo = useCallback((ctx, patient, appointment_number, date, vitalSigns, y) => {
    const { margin, colors, fontSize, width: layoutWidth } = PRESCRIPTION_LAYOUT;
    let currentY = y;

    // Box border
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(margin, currentY, layoutWidth - (margin * 2), 100);

    const col1X = margin + 10;
    const col2X = layoutWidth / 2;
    let rowY = currentY + 20;

    ctx.font = `${fontSize.normal}px Arial`;
    ctx.fillStyle = colors.text;

    // Column 1
    ctx.fillText(`Reg No. : ${appointment_number || patient?.appointment__appointment_number || '-'}`, col1X, rowY);
    rowY += fontSize.normal + 8;

    const patientName = [patient?.prefix, patient?.first_name, patient?.middle_name, patient?.last_name].filter(Boolean).join(' ');
    ctx.fillText(`Name : ${patientName}`, col1X, rowY);
    rowY += fontSize.normal + 8;

    const ageGender = [];
    if (patient?.age) ageGender.push(patient.age);
    if (patient?.gender) ageGender.push(patient.gender.toUpperCase());
    ctx.fillText(`${patient?.age && patient?.gender ? 'Age / Gender' : 'Age/Gender'} : ${ageGender.join(' / ') || '-'}`, col1X, rowY);

    // Column 2
    rowY = currentY + 20;
    ctx.fillText(`Date : ${date || '-'}`, col2X, rowY);
    rowY += fontSize.normal + 8;

    if (vitalSigns?.referred_by) {
      ctx.fillText(`Referred By : ${vitalSigns.referred_by}`, col2X, rowY);
      rowY += fontSize.normal + 8;
    }

    if (vitalSigns?.weight || patient?.weight) {
      const weight = vitalSigns?.weight || patient?.weight;
      const unit = vitalSigns?.weight_unit || 'kg';
      ctx.fillText(`Weight : ${weight} ${unit}`, col2X, rowY);
    }

    return currentY + 120;
  }, []);

  const drawVitals = useCallback((ctx, vitalSigns, y) => {
    if (!vitalSigns || Object.keys(vitalSigns).length === 0) return y;

    const { margin, colors, fontSize, width: layoutWidth } = PRESCRIPTION_LAYOUT;
    let currentY = y;

    const vitals = [];
    const w = vitalSigns?.weight ?? vitalSigns?.patient_weight;
    if (w != null && String(w).trim() !== "" && String(w).trim() !== "0") {
      vitals.push(`Weight: ${w} ${vitalSigns?.weight_unit || "kg"}`);
    }
    const h = vitalSigns?.height;
    if (h != null && String(h).trim() !== "" && String(h).trim() !== "0") {
      vitals.push(`Height: ${h} ${vitalSigns?.height_unit || "cm"}`);
    }
    if (vitalSigns?.temperature) vitals.push(`Temp: ${vitalSigns.temperature}°F`);
    if (vitalSigns?.pulse) vitals.push(`Pulse: ${vitalSigns.pulse} bpm`);
    if (vitalSigns?.respiratory_rate) vitals.push(`RR: ${vitalSigns.respiratory_rate}/min`);
    if (vitalSigns?.high_bp && vitalSigns?.low_bp) {
      vitals.push(`BP: ${vitalSigns.high_bp}/${vitalSigns.low_bp} mmHg`);
    }
    if (vitalSigns?.spo2) vitals.push(`SpO2: ${vitalSigns.spo2}%`);
    if (vitalSigns?.glucose_level) vitals.push(`Blood Glucose: ${vitalSigns.glucose_level} mg/dL`);
    if (vitalSigns?.blood_group) vitals.push(`Blood Group: ${String(vitalSigns.blood_group).toUpperCase()}`);
    if (vitalSigns?.bmi) vitals.push(`BMI: ${vitalSigns.bmi}`);
    if (vitalSigns?.bsa) vitals.push(`BSA: ${vitalSigns.bsa} m²`);
    if (vitalSigns?.waist && vitalSigns?.hip && vitalSigns?.waist_hip) {
      vitals.push(`WHR: ${vitalSigns.waist_hip}`);
    }

    if (vitals.length === 0) return y;

    ctx.font = `bold ${fontSize.normal}px Arial`;
    ctx.fillStyle = colors.text;
    ctx.fillText('VITAL SIGNS:', margin, currentY);

    ctx.font = `${fontSize.normal}px Arial`;
    ctx.fillStyle = colors.lightText;
    const vitalsText = vitals.join(', ');
    const labelWidth = 105;
    const lines = wrapText(ctx, vitalsText, layoutWidth - margin * 2 - labelWidth);
    lines.forEach((line, index) => {
      ctx.fillText(line, margin + labelWidth, currentY + (index * (fontSize.normal + 4)));
    });

    return currentY + (lines.length * (fontSize.normal + 4)) + 16;
  }, [wrapText]);

  const drawSection = useCallback((ctx, title, items, y, lang = 'en') => {
    if (!items || items.length === 0) return y;

    const { margin, colors, fontSize, width: layoutWidth } = PRESCRIPTION_LAYOUT;
    let currentY = y;

    // Separator line
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(margin, currentY);
    ctx.lineTo(layoutWidth - margin, currentY);
    ctx.stroke();
    currentY += 12;

    const localizedTitle = title;
    ctx.font = `bold ${fontSize.normal}px Arial`;
    ctx.fillStyle = colors.text;
    ctx.fillText(`${localizedTitle}:`, margin, currentY);

    ctx.font = `${fontSize.normal}px Arial`;
    ctx.fillStyle = colors.lightText;
    const rawItemsText = Array.isArray(items) ? items.join(', ') : items;
    const shouldTranslate = (title === 'MEDICINE NOTE' || title === 'INSTRUCTIONS' || title === 'NEXT VISIT');
    const itemsText = (shouldTranslate && lang && lang !== 'en') ? translateClinicalText(rawItemsText, lang) : rawItemsText;
    const labelOffset = Math.max(100, Math.min(180, ctx.measureText(`${localizedTitle}:`).width + 12));
    const lines = wrapText(ctx, itemsText, layoutWidth - margin * 2 - labelOffset);
    lines.forEach((line, index) => {
      ctx.fillText(line, margin + labelOffset, currentY + (index * (fontSize.normal + 4)));
    });

    return currentY + (lines.length * (fontSize.normal + 4)) + 12;
  }, [wrapText]);

  const drawMedicines = useCallback((ctx, prescription, y, lang = 'en') => {
    if (!prescription || prescription.length === 0) return y;

    const { margin, colors, fontSize, width: layoutWidth } = PRESCRIPTION_LAYOUT;
    let currentY = y;

    // Separator line
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(margin, currentY);
    ctx.lineTo(layoutWidth - margin, currentY);
    ctx.stroke();
    currentY += 20;

    // Rx symbol
    ctx.font = `bold ${fontSize.large}px Arial`;
    ctx.fillStyle = colors.primary;
    ctx.fillText('Rx', margin, currentY);
    currentY += 10;

    // Table Header - 4 clean columns in English
    ctx.font = `bold ${fontSize.small}px Arial`;
    ctx.fillStyle = colors.lightText;
    ctx.fillText('MEDICINE', margin + 40, currentY);
    ctx.fillText('DOSAGE', margin + 250, currentY);
    ctx.fillText('INSTRUCTION', margin + 360, currentY);
    ctx.fillText('DURATION', layoutWidth - margin - 60, currentY);
    currentY += 16;

    // Medicines list
    prescription.forEach((med, index) => {
      ctx.font = `${fontSize.normal}px Arial`;
      ctx.fillStyle = colors.text;

      // Drug number
      ctx.fillText(`${index + 1}.`, margin + 15, currentY);

      // Drug Name
      const drugName = med.drug_name || med.name || 'Unknown';
      const drugType = med.type ? `${med.type.toUpperCase()} ` : '';
      ctx.font = `bold ${fontSize.normal}px Arial`;
      ctx.fillText(`${drugType}${drugName}`, margin + 40, currentY);
      ctx.font = `${fontSize.normal}px Arial`;

      // Composition (small text below drug name)
      if (med.composition_name && med.composition_name.length <= 40) {
        ctx.font = `${fontSize.small}px Arial`;
        ctx.fillStyle = colors.lightText;
        ctx.fillText(med.composition_name.toUpperCase(), margin + 40, currentY + 14);
        ctx.font = `${fontSize.normal}px Arial`;
        ctx.fillStyle = colors.text;
      }

      // Dosage
      const dosageText = getMedicineDosage(med, lang);
      ctx.font = `bold ${fontSize.normal}px Arial`;
      ctx.fillText(dosageText, margin + 250, currentY);
      ctx.font = `${fontSize.normal}px Arial`;

      // Instructions column (Instruction, Note below, Route below)
      const instructionText = getMedicineInstruction(med, lang);
      const noteText = getMedicineNotes(med, lang);
      const routeText = getMedicineRoute(med, lang);

      let subYOffset = 0;
      if (instructionText && instructionText !== '—') {
        ctx.font = `${fontSize.small}px Arial`;
        ctx.fillStyle = colors.text;
        ctx.fillText(instructionText, margin + 360, currentY + subYOffset);
        subYOffset += 14;
      }

      if (noteText) {
        ctx.font = `${fontSize.small}px Arial`;
        ctx.fillStyle = colors.lightText;
        ctx.fillText(`${getNoteLabel(lang)}: ${noteText}`, margin + 360, currentY + subYOffset);
        subYOffset += 14;
      }

      if (routeText) {
        ctx.font = `${fontSize.small}px Arial`;
        ctx.fillStyle = colors.lightText;
        ctx.fillText(`${getRouteLabel(lang)}: ${routeText}`, margin + 360, currentY + subYOffset);
        subYOffset += 14;
      }

      // Duration
      const duration = formatDurationWithLanguage(med.durationNumber, med.duration, lang);
      ctx.font = `bold ${fontSize.normal}px Arial`;
      ctx.fillStyle = colors.text;
      ctx.fillText(duration, layoutWidth - margin - 60, currentY);
      ctx.font = `${fontSize.normal}px Arial`;

      const isTapering = med.is_tapering || med.tapering;
      const steps = med.tapering_steps || med.steps || [];

      const baseRowHeight = Math.max(subYOffset + 6, 38);
      currentY += isTapering ? baseRowHeight + 10 : baseRowHeight;

      // Tapering steps
      if (isTapering && steps && steps.length > 0) {
        steps.forEach((step, stepIndex) => {
          ctx.fillStyle = colors.secondary;
          ctx.fillText('↳', margin + 15, currentY);

          ctx.font = `bold ${fontSize.small}px Arial`;
          ctx.fillText(`Step ${stepIndex + 1}`, margin + 40, currentY);
          ctx.font = `${fontSize.normal}px Arial`;
          ctx.fillStyle = colors.lightText;

          const stepDosage = getMedicineDosage(step, lang);
          ctx.font = `bold ${fontSize.small}px Arial`;
          ctx.fillStyle = colors.text;
          ctx.fillText(stepDosage, margin + 250, currentY);
          ctx.font = `${fontSize.normal}px Arial`;

          const stepInstruction = getMedicineInstruction(step, lang);
          if (stepInstruction && stepInstruction !== '—') {
            ctx.font = `${fontSize.small}px Arial`;
            ctx.fillStyle = colors.lightText;
            ctx.fillText(stepInstruction, margin + 360, currentY);
            ctx.font = `${fontSize.normal}px Arial`;
            ctx.fillStyle = colors.text;
          }

          const stepDuration = formatDurationWithLanguage(step.durationNumber, step.duration, lang);
          ctx.fillText(stepDuration, layoutWidth - margin - 60, currentY);

          currentY += 22;
          ctx.fillStyle = colors.text;
        });
        currentY += 8;
      }
    });

    return currentY + 20;
  }, []);

  const drawFooter = useCallback((ctx, revisit, advice, instruction, tests, investigations, followupNote, medicinalNote, y, lang = 'en') => {
    const { margin, colors, fontSize, width: layoutWidth } = PRESCRIPTION_LAYOUT;
    let currentY = y;

    // Post-Rx sections in exact sequence: Investigations -> Follow up -> Advice -> Instructions -> Lab Tests
    if (investigations && investigations.length > 0) {
      const invText = investigations
        .filter(inv => typeof inv === 'string' ? inv.trim() : (inv.parameter && inv.parameter.trim()))
        .map(inv => {
          if (typeof inv === 'string') return inv;
          let text = inv.parameter.trim();
          if (inv.result && String(inv.result).trim()) text += ` - ${String(inv.result).trim()}`;
          if (inv.unit && String(inv.unit).trim()) text += ` ${String(inv.unit).trim()}`;

          // Past result
          let pastVal = "";
          if (Array.isArray(inv.past_results) && inv.past_results.length > 0) {
            const v = inv.past_results.find(pr => pr && pr.value && String(pr.value).trim());
            if (v) pastVal = String(v.value).trim() + (v.date ? ` (${v.date})` : '');
          } else if (inv.past_result && String(inv.past_result).trim()) {
            pastVal = String(inv.past_result).trim();
          } else {
            const pk = Object.keys(inv).find(k => k.startsWith('past_result_') && inv[k] && String(inv[k]).trim());
            if (pk) pastVal = String(inv[pk]).trim();
          }
          if (pastVal) {
            text += ` (Past: ${pastVal}${inv.unit && !pastVal.includes(inv.unit) ? ' ' + String(inv.unit).trim() : ''})`;
          }
          return text;
        })
        .join(', ');
      if (invText) {
        currentY = drawSection(ctx, 'INVESTIGATIONS', [invText], currentY, lang);
      }
    }

    if (revisit) {
      const revisitText = (lang && lang !== 'en') ? translateFollowupText(revisit, lang) : revisit;
      const noteText = followupNote ? ` (${(lang && lang !== 'en') ? translateClinicalText(followupNote, lang) : followupNote})` : '';
      currentY = drawSection(ctx, 'NEXT VISIT', [revisitText + noteText], currentY, lang);
    }

    if (advice && advice.length > 0) {
      currentY = drawSection(ctx, 'ADVICE', advice, currentY, 'en');
    }

    if (instruction && instruction.length > 0) {
      currentY = drawSection(ctx, 'INSTRUCTIONS', instruction, currentY, lang);
    }

    if (tests && tests.length > 0) {
      currentY = drawSection(ctx, 'LAB TESTS', tests, currentY, lang);
    }

    // Footer with QR code placeholder
    const footerY = Math.min(currentY + 40, PRESCRIPTION_LAYOUT.height - 100);
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(margin, footerY);
    ctx.lineTo(layoutWidth - margin, footerY);
    ctx.stroke();

    ctx.font = `${fontSize.small}px Arial`;
    ctx.fillStyle = colors.lightText;
    ctx.fillText('Generated via Welldone Health', margin, footerY + 20);

    return footerY;
  }, [drawSection]);

  const renderPrescription = useCallback(async (data) => {
    const ctx = ctxRef.current;
    if (!ctx) {
      setRenderError('Canvas context not available');
      return;
    }

    setIsRendering(true);
    setRenderError(null);

    try {
      const { 
        doctor, 
        patient, 
        appointment_number, 
        date,
        vitalSigns,
        symptoms,
        findings,
        observations,
        diagnosis,
        summary,
        prescription,
        advice,
        instruction,
        revisit,
        tests,
        investigations,
        followupNote,
        clinicDetails,
        medicinalNote,
        medicalHistory,
        language = 'en',
        translatedRx,
      } = data;

      const isEn = !language || language === 'en';
      const tr = !isEn ? (translatedRx?.translated_prescription || translatedRx?.translated_data || translatedRx || data.translated_prescription || null) : null;

      const activeSymptoms = symptoms;
      const activeFindings = findings;
      const activeObservations = observations;
      const activeDiagnosis = diagnosis;
      const activeMedicalHistory = medicalHistory;
      const activeSummary = summary;
      const activeAdvice = advice;
      const activeInstruction = (!isEn && ((tr?.instruction && tr.instruction.length > 0) || (tr?.instructions && tr.instructions.length > 0)))
        ? (tr.instruction || tr.instructions)
        : instruction;
      const activePrescription = (!isEn && tr?.prescription && tr.prescription.length > 0) ? tr.prescription : prescription;

      const { margin, colors, width: layoutWidth, height: layoutHeight } = PRESCRIPTION_LAYOUT;

      // Clear canvas
      ctx.fillStyle = colors.background;
      ctx.fillRect(0, 0, layoutWidth, layoutHeight);

      let currentY = margin;

      // Header
      currentY = drawHeader(ctx, doctor, clinicDetails, currentY);

      // Patient info box
      currentY = drawPatientInfo(ctx, patient, appointment_number, date, vitalSigns, currentY);

      // Pre-Rx Sequence: Medical History -> Vitals -> Symptoms -> Findings -> Observations -> Diagnosis -> Summary
      if (activeMedicalHistory && activeMedicalHistory.length > 0) {
        currentY = drawSection(ctx, 'MEDICAL HISTORY', activeMedicalHistory, currentY, language);
      }

      // Vitals
      currentY = drawVitals(ctx, vitalSigns, currentY);

      // Symptoms / Complaints
      currentY = drawSection(ctx, 'COMPLAINTS / SYMPTOMS', activeSymptoms, currentY, language);

      // Findings
      currentY = drawSection(ctx, 'FINDINGS', activeFindings, currentY, language);

      // Observations
      const obsText = activeObservations?.map(obs => 
        typeof obs === 'string' ? obs : (obs.text || obs.name || obs.label || '')
      ).filter(Boolean);
      if (obsText && obsText.length > 0) {
        currentY = drawSection(ctx, 'OBSERVATIONS', obsText, currentY, language);
      }

      // Diagnosis
      currentY = drawSection(ctx, 'DIAGNOSIS', activeDiagnosis, currentY, language);

      // Summary
      currentY = drawSection(ctx, 'SUMMARY', activeSummary, currentY, language);

      // Medicines
      currentY = drawMedicines(ctx, activePrescription, currentY, language);

      // Medicinal Note right below Rx
      if (medicinalNote && medicinalNote.length > 0) {
        currentY = drawSection(ctx, 'MEDICINE NOTE', medicinalNote, currentY, language);
      }

      // Footer Post-Rx: Investigations -> Next Visit -> Advice -> Instructions -> Lab Tests
      drawFooter(ctx, revisit, activeAdvice, activeInstruction, tests, investigations, followupNote, medicinalNote, currentY, language);

      setIsRendering(false);
    } catch (error) {
      setRenderError(error.message);
      setIsRendering(false);
    }
  }, [drawHeader, drawPatientInfo, drawVitals, drawSection, drawMedicines, drawFooter]);

  const downloadImage = useCallback((filename = 'prescription.png') => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  const getImageData = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.toDataURL('image/png');
  }, []);

  const clearCanvas = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    ctx.fillStyle = PRESCRIPTION_LAYOUT.colors.background;
    ctx.fillRect(0, 0, width, height);
  }, [width, height]);

  return {
    canvasRef,
    renderPrescription,
    downloadImage,
    getImageData,
    clearCanvas,
    scale,
    setScale,
    isRendering,
    renderError,
    layout: PRESCRIPTION_LAYOUT,
  };
};

export default usePrescriptionCanvas;
