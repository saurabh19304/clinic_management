import React, { useMemo } from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import {
  WHO_STANDARDS,
  ADULT_STANDARDS,
  GROWTH_METRICS,
  calculateGrowthStats,
} from './whoGrowthStandards';

/**
 * Determine dynamic styling for the stat cards based on Z-score and clinical status
 * - Normal (-1 to +1 SD): Green
 * - Overweight / Tall / At Risk / Mildly Short: Orange
 * - Very high / Underweight / Stunted (> +2 SD, < -2 SD): Red
 */
const getCardStatusStyles = (status, zScoreVal) => {
  const s = String(status || '').toLowerCase();
  const z = typeof zScoreVal === 'number' ? zScoreVal : parseFloat(zScoreVal);

  if (!isNaN(z)) {
    if (z > 2.0 || z < -2.0) {
      return {
        textColor: '#DC2626',
        bg: '#FEF2F2',
        border: '#FECACA',
        pillBg: '#FEE2E2',
        pillText: '#991B1B',
        pillBorder: '#FCA5A5',
      };
    }
    if ((z > 1.0 && z <= 2.0) || (z >= -2.0 && z < -1.0)) {
      return {
        textColor: '#EA580C',
        bg: '#FFF7ED',
        border: '#FED7AA',
        pillBg: '#FFEDD5',
        pillText: '#9A3412',
        pillBorder: '#FDBA74',
      };
    }
    if (z >= -1.0 && z <= 1.0) {
      return {
        textColor: '#059669',
        bg: '#F0FDF4',
        border: '#BBF7D0',
        pillBg: '#DCFCE7',
        pillText: '#166534',
        pillBorder: '#86EFAC',
      };
    }
  }

  // Fallback if z-score is string or pending
  if (s.includes('normal')) {
    return {
      textColor: '#059669',
      bg: '#F0FDF4',
      border: '#BBF7D0',
      pillBg: '#DCFCE7',
      pillText: '#166534',
      pillBorder: '#86EFAC',
    };
  }
  if (s.includes('low') || s.includes('overweight') || s.includes('tall') || s.includes('risk') || s.includes('short')) {
    return {
      textColor: '#EA580C',
      bg: '#FFF7ED',
      border: '#FED7AA',
      pillBg: '#FFEDD5',
      pillText: '#9A3412',
      pillBorder: '#FDBA74',
    };
  }
  if (s.includes('underweight') || s.includes('stunted') || s.includes('high') || s.includes('severe') || s.includes('below')) {
    return {
      textColor: '#DC2626',
      bg: '#FEF2F2',
      border: '#FECACA',
      pillBg: '#FEE2E2',
      pillText: '#991B1B',
      pillBorder: '#FCA5A5',
    };
  }
  return {
    textColor: '#64748B',
    bg: '#F8FAFC',
    border: '#E2E8F0',
    pillBg: '#F1F5F9',
    pillText: '#475569',
    pillBorder: '#CBD5E1',
  };
};

/**
 * Single Growth Chart Card Component (Supports Pediatrics and Adults)
 */
const SingleGrowthChartCard = ({
  metricConfig,
  genderKey,
  patientGender,
  records = [],
  resolvedAgeMonths = 12,
  weightKg = null,
  heightCm = null,
  indicator = null,
}) => {
  const metricKey = metricConfig.key;

  // Detect life stage: adult if age >= 19 years (228 months)
  const isAdult = (resolvedAgeMonths || 0) >= 228;
  const ageYears = parseFloat(((resolvedAgeMonths || 12) / 12).toFixed(1));

  // Dynamic window for adult patients (covers recorded visits up to current age + 2 years)
  const adultWindow = useMemo(() => {
    if (!isAdult) return null;

    const recAges = (records || [])
      .map((r) => (r.age_months !== undefined && r.age_months !== null ? r.age_months / 12 : null))
      .filter((a) => a !== null && !isNaN(a) && a > 0);

    const minRecAge = recAges.length > 0 ? Math.min(...recAges, ageYears) : ageYears;
    const maxRecAge = recAges.length > 0 ? Math.max(...recAges, ageYears) : ageYears;

    const startAge = minRecAge < 16 ? 0 : 18;
    const minSpan = 8;
    const rawEnd = Math.max(startAge + minSpan, Math.ceil(maxRecAge + 2));
    const span = rawEnd - startAge;
    const step = span <= 12 ? 2 : span <= 24 ? 2 : 5;
    const endAge = startAge + Math.ceil((rawEnd - startAge) / step) * step;

    const ticks = [];
    for (let t = startAge; t <= endAge; t += step) {
      ticks.push(t);
    }

    return { startAge, endAge, ticks };
  }, [isAdult, records, ageYears]);

  // Dynamic height window for weight_for_height (adapts to patient's actual height)
  const heightWindow = useMemo(() => {
    const allHeights = [];
    if (heightCm) allHeights.push(heightCm);
    (records || []).forEach((r) => {
      if (r.height && !isNaN(r.height)) allHeights.push(parseFloat(r.height));
    });

    const minH = allHeights.length > 0 ? Math.min(...allHeights) : (isAdult ? 140 : 45);
    const maxH = allHeights.length > 0 ? Math.max(...allHeights) : (isAdult ? 200 : 110);

    const startHeight = isAdult
      ? Math.max(50, Math.min(140, Math.floor((minH - 5) / 10) * 10))
      : Math.max(40, Math.min(45, Math.floor(minH / 5) * 5));
    const endHeight = isAdult
      ? Math.min(230, Math.max(200, Math.ceil((maxH + 5) / 10) * 10))
      : Math.min(130, Math.max(110, Math.ceil(maxH / 5) * 5));

    const step = (endHeight - startHeight) > 80 ? 20 : 10;
    const ticks = [];
    for (let h = startHeight; h <= endHeight; h += step) {
      ticks.push(h);
    }
    if (ticks[ticks.length - 1] !== endHeight) {
      ticks.push(endHeight);
    }

    return { startHeight, endHeight, ticks };
  }, [heightCm, records, isAdult]);

  // Extract reference curve data for this metric
  const referenceData = useMemo(() => {
    if (!isAdult) {
      const rawList = WHO_STANDARDS[genderKey]?.[metricKey] || WHO_STANDARDS.boys[metricKey] || WHO_STANDARDS.boys.weight_for_age;
      return rawList.filter((d) => d.age <= 30);
    }

    // Adult standards
    if (metricKey === 'weight_for_height') {
      const rawList = ADULT_STANDARDS[genderKey]?.weight_for_height || ADULT_STANDARDS.boys.weight_for_height;
      const sH = heightWindow.startHeight;
      const eH = heightWindow.endHeight;
      const inRange = rawList.filter((d) => d.age >= sH && d.age <= eH);
      const points = [...inRange];

      if (points.length === 0 || points[0].age > sH) {
        const lower = rawList.filter((d) => d.age <= sH).pop() || rawList[0];
        points.unshift({ ...lower, age: sH });
      }
      if (points[points.length - 1].age < eH) {
        const upper = rawList.filter((d) => d.age >= eH)[0] || rawList[rawList.length - 1];
        points.push({ ...upper, age: eH });
      }

      return points;
    }

    const rawList = ADULT_STANDARDS[genderKey]?.[metricKey] || ADULT_STANDARDS.boys[metricKey] || ADULT_STANDARDS.boys.weight_for_age;
    const sAge = adultWindow?.startAge ?? 18;
    const eAge = adultWindow?.endAge ?? 30;

    const inRange = rawList.filter((d) => d.age >= sAge && d.age <= eAge);
    const points = [...inRange];

    if (points.length === 0 || points[0].age > sAge) {
      const lower = rawList.filter((d) => d.age <= sAge).pop() || rawList[0];
      points.unshift({ ...lower, age: sAge });
    }
    if (points[points.length - 1].age < eAge) {
      const upper = rawList.filter((d) => d.age >= eAge)[0] || rawList[rawList.length - 1];
      points.push({ ...upper, age: eAge });
    }

    return points;
  }, [isAdult, genderKey, metricKey, adultWindow, heightWindow]);

  // Extract patient actual points from dynamic records or live vitals
  const patientPoints = useMemo(() => {
    let pts = [];
    if (records && records.length > 0) {
      pts = records
        .map((r) => {
          let val = null;
          if (metricKey === 'weight_for_age') val = r.weight;
          else if (metricKey === 'height_for_age') val = r.height;
          else if (metricKey === 'weight_for_height') val = r.weight;

          if (val === null || val === undefined || isNaN(val)) return null;

          const rAgeMonths = r.age_months !== undefined && r.age_months !== null ? r.age_months : resolvedAgeMonths;
          const rAgeYears = parseFloat((rAgeMonths / 12).toFixed(1));

          let px = 0;
          if (metricKey === 'weight_for_height') {
            px = r.height ? parseFloat(r.height) : (isAdult ? rAgeYears : rAgeMonths);
          } else {
            px = isAdult ? rAgeYears : rAgeMonths;
          }

          return {
            x: px,
            y: parseFloat(val),
            visitDate: r.visit_date,
            ageLabel: r.age_label || (isAdult ? `${rAgeYears} yrs` : `${Math.round(rAgeMonths)}m`),
            backendPercentile: r.percentiles?.[metricKey] ?? r.percentiles?.weight ?? r.percentiles?.height ?? r.percentile,
            backendZScore: r.z_scores?.[metricKey] ?? r.z_scores?.weight ?? r.z_scores?.height ?? r.z_score ?? r.zScore ?? r.z_index,
          };
        })
        .filter(Boolean)
        .sort((a, b) => a.x - b.x);
    }

    // Always include current vital point if entered or loaded in top vitals bar
    let vVal = null;
    let vx = null;
    let xLabel = '';

    if (metricKey === 'weight_for_age' && weightKg) {
      vVal = weightKg;
      vx = isAdult ? ageYears : resolvedAgeMonths;
      xLabel = isAdult ? `${ageYears} yrs` : `${Math.round(resolvedAgeMonths)}m`;
    } else if (metricKey === 'height_for_age' && heightCm) {
      vVal = heightCm;
      vx = isAdult ? ageYears : resolvedAgeMonths;
      xLabel = isAdult ? `${ageYears} yrs` : `${Math.round(resolvedAgeMonths)}m`;
    } else if (metricKey === 'weight_for_height' && weightKg && heightCm) {
      vVal = weightKg;
      vx = heightCm;
      xLabel = `${heightCm} cm`;
    }

    if (vVal !== null && vx !== null) {
      const alreadyHas = pts.some((p) => Math.abs(p.x - vx) < 0.1 && Math.abs(p.y - vVal) < 0.1);
      if (!alreadyHas) {
        pts.push({
          x: vx,
          y: parseFloat(vVal.toFixed(2)),
          visitDate: 'Current',
          ageLabel: xLabel,
        });
        pts.sort((a, b) => a.x - b.x);
      }
    }

    return pts;
  }, [records, metricKey, weightKg, heightCm, resolvedAgeMonths, isAdult, ageYears]);

  // Calculate live stats for this specific metric
  const stats = useMemo(() => {
    // 1. If indicator is provided from parent
    if (indicator) {
      const isRecorded = indicator.latestValue && indicator.latestValue !== 'Not recorded';
      return {
        value: isRecorded ? indicator.latestValue : '—',
        percentile: isRecorded ? (indicator.percentile || '—') : '—',
        zScore: isRecorded ? (indicator.zScore || '—') : '—',
        status: isRecorded ? (indicator.status || 'Normal') : 'No data',
        styles: getCardStatusStyles(isRecorded ? indicator.status : 'Pending', isRecorded ? indicator.zScore : null),
      };
    }

    // 2. Compute from live measurements
    let val = null;
    if (metricKey === 'weight_for_age') val = weightKg;
    else if (metricKey === 'height_for_age') val = heightCm;
    else if (metricKey === 'weight_for_height') val = weightKg;

    if (!val && patientPoints.length > 0) {
      val = patientPoints[patientPoints.length - 1].y;
    }

    if (val) {
      const targetDim = (metricKey === 'weight_for_height') ? (heightCm || resolvedAgeMonths) : resolvedAgeMonths;
      const res = calculateGrowthStats(patientGender, metricKey, targetDim, val, null, isAdult);
      const formattedP = res?.percentile !== null && res?.percentile !== undefined ? `${res.percentile}th` : '—';
      const formattedZ = res?.zScore !== null && res?.zScore !== undefined ? (res.zScore >= 0 ? `+${res.zScore}` : `${res.zScore}`) : '—';
      const status = res?.status || 'Normal';
      const displayVal = (metricKey === 'weight_for_height' && heightCm)
        ? `${parseFloat(val).toFixed(1)} ${metricConfig.unit} (at ${parseFloat(heightCm).toFixed(0)} cm)`
        : `${parseFloat(val).toFixed(1)} ${metricConfig.unit}`;
      return {
        value: displayVal,
        percentile: formattedP,
        zScore: formattedZ,
        status: status,
        styles: getCardStatusStyles(status, res?.zScore),
      };
    }

    return {
      value: '—',
      percentile: '—',
      zScore: '—',
      status: 'No data',
      styles: getCardStatusStyles('Pending', null),
    };
  }, [indicator, metricKey, weightKg, heightCm, patientPoints, patientGender, resolvedAgeMonths, isAdult, metricConfig.unit]);

  // Highcharts chart options for this metric
  const chartOptions = useMemo(() => {
    const p3Data = referenceData.map((d) => [d.age, d.p3]);
    const p15Data = referenceData.map((d) => [d.age, d.p15]);
    const p50Data = referenceData.map((d) => [d.age, d.p50]);
    const p85Data = referenceData.map((d) => [d.age, d.p85]);
    const p97Data = referenceData.map((d) => [d.age, d.p97]);

    const createEndDataLabel = (name) => ({
      enabled: true,
      formatter: function () {
        if (this.point.index === this.series.data.length - 1) {
          return `<span style="color: #0F172A; font-weight: 600; font-size: 11px;">${name}</span>`;
        }
        return null;
      },
      useHTML: true,
      align: 'left',
      verticalAlign: 'middle',
      x: 6,
      crop: false,
      overflow: 'allow',
    });

    const series = [
      {
        name: '97th',
        type: 'spline',
        data: p97Data,
        color: '#DC2626',
        lineWidth: 1.8,
        marker: { enabled: false },
        dataLabels: createEndDataLabel('97th'),
        zIndex: 1,
      },
      {
        name: '85th',
        type: 'spline',
        data: p85Data,
        color: '#EA580C',
        lineWidth: 1.8,
        marker: { enabled: false },
        dataLabels: createEndDataLabel('85th'),
        zIndex: 1,
      },
      {
        name: '50th',
        type: 'spline',
        data: p50Data,
        color: '#059669',
        lineWidth: 2.4,
        marker: { enabled: false },
        dataLabels: createEndDataLabel('50th'),
        zIndex: 2,
      },
      {
        name: '15th',
        type: 'spline',
        data: p15Data,
        color: '#EA580C',
        lineWidth: 1.8,
        marker: { enabled: false },
        dataLabels: createEndDataLabel('15th'),
        zIndex: 1,
      },
      {
        name: '3rd',
        type: 'spline',
        data: p3Data,
        color: '#DC2626',
        lineWidth: 1.8,
        marker: { enabled: false },
        dataLabels: createEndDataLabel('3rd'),
        zIndex: 1,
      },
      {
        name: 'Patient Measurements',
        type: 'spline',
        data: patientPoints.map((p) => ({
          x: p.x,
          y: p.y,
          visitDate: p.visitDate,
        })),
        color: '#059669',
        lineWidth: 2.4,
        zIndex: 5,
        marker: {
          enabled: true,
          radius: 6,
          fillColor: '#059669',
          lineColor: '#FFFFFF',
          lineWidth: 2,
          symbol: 'circle',
        },
      },
    ];

    // Configure X and Y axes depending on adult vs pediatric
    let xAxisConfig = {};
    let yAxisConfig = {};

    if (!isAdult) {
      xAxisConfig = {
        title: {
          text: metricConfig.xTitle || 'Age (in months)',
          style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
          margin: 18,
        },
        min: 0,
        max: 31,
        tickPositions: [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30],
      };
      yAxisConfig = {
        title: {
          text: metricConfig.yTitle || 'Weight (Kg)',
          style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
          margin: 18,
        },
        min: metricConfig.yMin !== undefined ? metricConfig.yMin : 0,
        max: metricConfig.yMax !== undefined ? metricConfig.yMax : 16,
        tickPositions: metricConfig.tickPositions || [0, 2, 4, 6, 8, 10, 12, 14, 16],
      };
    } else {
      // Adult Configuration
      if (metricKey === 'weight_for_height') {
        xAxisConfig = {
          title: {
            text: 'Height (in cm)',
            style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
            margin: 18,
          },
          min: heightWindow.startHeight,
          max: heightWindow.endHeight,
          tickPositions: heightWindow.ticks,
        };
        yAxisConfig = {
          title: {
            text: 'Weight (Kg)',
            style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
            margin: 18,
          },
          min: 0,
          max: 120,
          tickPositions: [0, 20, 40, 60, 80, 100, 120],
        };
      } else if (metricKey === 'weight_for_age') {
        xAxisConfig = {
          title: {
            text: 'Age (in years)',
            style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
            margin: 18,
          },
          min: adultWindow?.startAge ?? 18,
          max: adultWindow?.endAge ?? 30,
          tickPositions: adultWindow?.ticks ?? [18, 20, 22, 24, 26],
        };
        yAxisConfig = {
          title: {
            text: 'Weight (Kg)',
            style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
            margin: 18,
          },
          min: 0,
          max: 120,
          tickPositions: [0, 20, 40, 60, 80, 100, 120],
        };
      } else {
        // height_for_age
        xAxisConfig = {
          title: {
            text: 'Age (in years)',
            style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
            margin: 18,
          },
          min: adultWindow?.startAge ?? 18,
          max: adultWindow?.endAge ?? 30,
          tickPositions: adultWindow?.ticks ?? [18, 20, 22, 24, 26],
        };
        yAxisConfig = {
          title: {
            text: 'Height (cm)',
            style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
            margin: 18,
          },
          min: 80,
          max: 200,
          tickPositions: [80, 100, 120, 140, 160, 180, 200],
        };
      }
    }

    return {
      chart: {
        type: 'spline',
        height: 350,
        backgroundColor: '#FFFFFF',
        margin: [20, 55, 60, 55],
        style: { fontFamily: 'Inter, system-ui, sans-serif' },
      },
      title: { text: '' },
      credits: { enabled: false },
      legend: { enabled: false },
      xAxis: {
        ...xAxisConfig,
        lineColor: '#E2E8F0',
        lineWidth: 1,
        labels: {
          style: { color: '#64748B', fontSize: '12px', fontWeight: '500' },
          y: 20,
        },
        gridLineWidth: 0,
      },
      yAxis: {
        ...yAxisConfig,
        gridLineColor: '#F1F5F9',
        gridLineWidth: 1,
        labels: {
          style: { color: '#64748B', fontSize: '12px', fontWeight: '500' },
        },
      },
      tooltip: {
        backgroundColor: '#0F172A',
        borderRadius: 8,
        borderWidth: 0,
        style: { color: '#FFFFFF', fontSize: '12px' },
        formatter: function () {
          const xLabel = metricKey === 'weight_for_height' ? `${this.x} cm` : isAdult ? `${this.x} yrs` : `${this.x}m`;
          if (this.series.name === 'Patient Measurements') {
            return `<b>Patient Measurement</b><br/>${xAxisConfig.title.text}: <b>${xLabel}</b><br/>Value: <b>${this.y} ${metricConfig.unit}</b>`;
          }
          return `<b>${this.series.name} Percentile</b><br/>${xAxisConfig.title.text}: <b>${xLabel}</b><br/>Value: <b>${this.y} ${metricConfig.unit}</b>`;
        },
      },
      plotOptions: {
        spline: {
          animation: false,
          enableMouseTracking: true,
        },
      },
      series,
    };
  }, [referenceData, patientPoints, metricConfig, isAdult, metricKey, adultWindow, heightWindow]);

  const { styles } = stats;

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: '20px 24px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        border: '1px solid #E2E8F0',
        marginBottom: 20,
      }}
    >
      {/* Chart Header: Title on Left + Vitals Stat Cards on Right */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 16,
          paddingBottom: 16,
          borderBottom: '1px solid #F1F5F9',
        }}
      >
        {/* Left: Metric Title with Status Color Indicator Dot */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: styles.textColor,
              display: 'inline-block',
              flexShrink: 0,
            }}
          />
          <h3
            style={{
              margin: 0,
              fontSize: 17,
              fontWeight: 700,
              color: '#0F172A',
              fontFamily: 'Inter, system-ui, sans-serif',
            }}
          >
            {metricConfig.label}
          </h3>
          {isAdult && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: '#64748B',
                backgroundColor: '#F1F5F9',
                padding: '2px 8px',
                borderRadius: 4,
              }}
            >
              Adult Standard
            </span>
          )}
        </div>

        {/* Right: Dynamic Colored Stat Cards */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          {/* 1. Current Value Card */}
          <div
            style={{
              backgroundColor: styles.bg,
              border: `1px solid ${styles.border}`,
              borderRadius: 8,
              padding: '8px 18px',
              textAlign: 'center',
              minWidth: 95,
              transition: 'all 0.2s ease',
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: '#64748B',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.02em',
              }}
            >
              Current Value
            </div>
            <div
              style={{
                fontSize: 17,
                fontWeight: 700,
                color: styles.textColor,
                marginTop: 2,
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              {stats.value}
            </div>
          </div>

          {/* 2. Percentile Card */}
          <div
            style={{
              backgroundColor: styles.bg,
              border: `1px solid ${styles.border}`,
              borderRadius: 8,
              padding: '8px 18px',
              textAlign: 'center',
              minWidth: 85,
              transition: 'all 0.2s ease',
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: '#64748B',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.02em',
              }}
            >
              Percentile
            </div>
            <div
              style={{
                fontSize: 17,
                fontWeight: 700,
                color: styles.textColor,
                marginTop: 2,
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              {stats.percentile}
            </div>
          </div>

          {/* 3. Z-Score Card */}
          <div
            style={{
              backgroundColor: styles.bg,
              border: `1px solid ${styles.border}`,
              borderRadius: 8,
              padding: '8px 18px',
              textAlign: 'center',
              minWidth: 85,
              transition: 'all 0.2s ease',
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: '#64748B',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.02em',
              }}
            >
              Z-Score
            </div>
            <div
              style={{
                fontSize: 17,
                fontWeight: 700,
                color: styles.textColor,
                marginTop: 2,
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              {stats.zScore}
            </div>
          </div>

          {/* 4. Status Badge Card */}
          <div
            style={{
              backgroundColor: styles.bg,
              border: `1px solid ${styles.border}`,
              borderRadius: 8,
              padding: '8px 18px',
              textAlign: 'center',
              minWidth: 95,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease',
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: '#64748B',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.02em',
                marginBottom: 2,
              }}
            >
              Status
            </div>
            <div>
              <span
                style={{
                  display: 'inline-block',
                  padding: '2px 10px',
                  borderRadius: 12,
                  fontSize: 12,
                  fontWeight: 700,
                  color: styles.pillText,
                  backgroundColor: styles.pillBg,
                  border: `1px solid ${styles.pillBorder}`,
                  fontFamily: 'Inter, system-ui, sans-serif',
                }}
              >
                {stats.status}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Highcharts Graph */}
      <div style={{ width: '100%', minHeight: 350 }}>
        <HighchartsReact highcharts={Highcharts} options={chartOptions} />
      </div>
    </div>
  );
};

/**
 * Main GrowthChartCurves: Renders all 3 curves vertically
 */
const GrowthChartCurves = ({
  records = [],
  patientGender = 'male',
  resolvedAgeMonths = 12,
  weight = '',
  weightUnit = 'Kg',
  height = '',
  heightUnit = 'cm',
  indicators = [],
}) => {
  const genderKey = String(patientGender).toLowerCase().startsWith('f') ? 'girls' : 'boys';

  const currentWeight = parseFloat(weight);
  const currentHeight = parseFloat(height);
  const weightKg = currentWeight > 0 ? (weightUnit === 'lbs' ? currentWeight * 0.453592 : currentWeight) : null;
  const heightCm = currentHeight > 0 ? (heightUnit === 'Feet' ? currentHeight * 30.48 : heightUnit === 'inch' ? currentHeight * 2.54 : currentHeight) : null;

  // Map indicators by key
  const indicatorMap = useMemo(() => {
    const map = {};
    if (indicators && Array.isArray(indicators)) {
      indicators.forEach((ind) => {
        const nameLower = String(ind.name || '').toLowerCase();
        if (nameLower.includes('weight for age')) {
          map.weight_for_age = ind;
        } else if (nameLower.includes('height for age')) {
          map.height_for_age = ind;
        } else if (nameLower.includes('weight for height')) {
          map.weight_for_height = ind;
        }
      });
    }
    return map;
  }, [indicators]);

  return (
    <div style={{ width: '100%' }}>
      {GROWTH_METRICS.map((metricConfig) => (
        <SingleGrowthChartCard
          key={metricConfig.key}
          metricConfig={metricConfig}
          genderKey={genderKey}
          patientGender={patientGender}
          records={records}
          resolvedAgeMonths={resolvedAgeMonths}
          weightKg={weightKg}
          heightCm={heightCm}
          indicator={indicatorMap[metricConfig.key]}
        />
      ))}
    </div>
  );
};

export default GrowthChartCurves;
