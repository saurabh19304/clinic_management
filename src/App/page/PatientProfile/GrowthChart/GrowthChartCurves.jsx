import React, { useMemo } from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import {
  LIFECYCLE_STANDARDS,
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
        bg: '#FFFFFF',
        border: '#E2E8F0',
        pillBg: '#FEE2E2',
        pillText: '#991B1B',
        pillBorder: '#FCA5A5',
      };
    }
    if ((z > 1.0 && z <= 2.0) || (z >= -2.0 && z < -1.0)) {
      return {
        textColor: '#EA580C',
        bg: '#FFFFFF',
        border: '#E2E8F0',
        pillBg: '#FFEDD5',
        pillText: '#9A3412',
        pillBorder: '#FDBA74',
      };
    }
    if (z >= -1.0 && z <= 1.0) {
      return {
        textColor: '#059669',
        bg: '#FFFFFF',
        border: '#E2E8F0',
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
      bg: '#FFFFFF',
      border: '#E2E8F0',
      pillBg: '#DCFCE7',
      pillText: '#166534',
      pillBorder: '#86EFAC',
    };
  }
  if (s.includes('low') || s.includes('overweight') || s.includes('tall') || s.includes('risk') || s.includes('short')) {
    return {
      textColor: '#EA580C',
      bg: '#FFFFFF',
      border: '#E2E8F0',
      pillBg: '#FFEDD5',
      pillText: '#9A3412',
      pillBorder: '#FDBA74',
    };
  }
  if (s.includes('underweight') || s.includes('stunted') || s.includes('high') || s.includes('severe') || s.includes('below')) {
    return {
      textColor: '#DC2626',
      bg: '#FFFFFF',
      border: '#E2E8F0',
      pillBg: '#FEE2E2',
      pillText: '#991B1B',
      pillBorder: '#FCA5A5',
    };
  }
  return {
    textColor: '#64748B',
    bg: '#FFFFFF',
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
  ofcCm = null,
  indicator = null,
}) => {
  const metricKey = metricConfig.key;

  const ageYears = parseFloat(((resolvedAgeMonths || 12) / 12).toFixed(2));

  // Determine dynamic age window: 0-5y for pediatric (WHO standard), expanding to 10y, 20y, or 80y as needed
  const ageWindow = useMemo(() => {
    const recAges = (records || [])
      .map((r) => (r.age_months !== undefined && r.age_months !== null ? r.age_months / 12 : null))
      .filter((a) => a !== null && !isNaN(a) && a >= 0);

    const allAges = [ageYears, ...recAges].filter((a) => typeof a === 'number' && !isNaN(a));
    const maxRecAge = allAges.length > 0 ? Math.max(...allAges) : ageYears;

    const startAge = 0;
    let endAge = 5;
    let step = 1;

    if (maxRecAge <= 5) {
      endAge = 5;
      step = 1;
    } else if (maxRecAge <= 10) {
      endAge = 10;
      step = 1;
    } else if (maxRecAge <= 19) {
      endAge = Math.min(20, Math.ceil((maxRecAge + 2) / 2) * 2);
      step = 2;
    } else {
      endAge = Math.min(80, Math.ceil((maxRecAge + 5) / 5) * 5);
      step = endAge <= 40 ? 5 : 10;
    }

    const ticks = [];
    for (let t = startAge; t <= endAge; t += step) {
      ticks.push(t);
    }
    if (ticks[ticks.length - 1] !== endAge) {
      ticks.push(endAge);
    }

    return { startAge, endAge, ticks, step };
  }, [records, ageYears]);

  // Determine dynamic height window: 0 to 125 cm for infants/children (WHO standard 0-5y), expanding appropriately for older
  const heightWindow = useMemo(() => {
    const allHeights = [];
    if (heightCm && !isNaN(heightCm) && heightCm > 0 && heightCm <= 250) allHeights.push(parseFloat(heightCm));
    (records || []).forEach((r) => {
      if (r.height && !isNaN(r.height) && r.height > 0 && r.height <= 250) allHeights.push(parseFloat(r.height));
    });

    const maxH = allHeights.length > 0 ? Math.max(...allHeights) : 80;
    const startHeight = 0;
    let endHeight = 125;
    let step = 25;

    if (ageWindow.endAge <= 5 && maxH <= 120) {
      endHeight = 125;
      step = 25;
    } else if (ageWindow.endAge <= 10 && maxH <= 150) {
      endHeight = 160;
      step = 20;
    } else {
      endHeight = Math.min(250, Math.max(180, Math.ceil((maxH + 10) / 20) * 20));
      step = 20;
    }

    const ticks = [];
    for (let h = startHeight; h <= endHeight; h += step) {
      ticks.push(h);
    }
    if (ticks[ticks.length - 1] !== endHeight) {
      ticks.push(endHeight);
    }

    return { startHeight, endHeight, ticks, step };
  }, [heightCm, records, ageWindow.endAge]);

  // Determine dynamic weight window for Y-axis: 0 to 30 kg for infants/young children (WHO standard), expanding for older
  const weightWindow = useMemo(() => {
    const allWeights = [];
    if (weightKg && !isNaN(weightKg) && weightKg > 0 && weightKg <= 300) allWeights.push(parseFloat(weightKg));
    (records || []).forEach((r) => {
      if (r.weight && !isNaN(r.weight) && r.weight > 0 && r.weight <= 300) allWeights.push(parseFloat(r.weight));
    });
    const maxW = allWeights.length > 0 ? Math.max(...allWeights) : 15;

    let max = 30;
    let tickInterval = 5;

    if (ageWindow.endAge <= 5 && maxW <= 25) {
      max = 30;
      tickInterval = 5;
    } else if (ageWindow.endAge <= 10 && maxW <= 50) {
      max = 60;
      tickInterval = 10;
    } else if (ageWindow.endAge <= 19 && maxW <= 80) {
      max = 90;
      tickInterval = 10;
    } else {
      max = Math.min(250, Math.max(100, Math.ceil((maxW + 10) / 20) * 20));
      tickInterval = 20;
    }

    return { max, tickInterval };
  }, [weightKg, records, ageWindow.endAge]);

  // Head circumference (OFC) window (25 to 60 cm, clinical pediatric focus)
  const ofcWindow = useMemo(() => {
    const allOfcs = [];
    if (ofcCm && !isNaN(ofcCm) && ofcCm > 0 && ofcCm <= 100) allOfcs.push(parseFloat(ofcCm));
    (records || []).forEach((r) => {
      if (r.head_circumference && !isNaN(r.head_circumference) && r.head_circumference > 0 && r.head_circumference <= 100) {
        allOfcs.push(parseFloat(r.head_circumference));
      }
    });
    const maxOfc = allOfcs.length > 0 ? Math.max(...allOfcs) : 50;

    const min = 25;
    const max = maxOfc > 58 || ageWindow.endAge > 10 ? 65 : 60;
    const ticks = [];
    for (let c = min; c <= max; c += 5) {
      ticks.push(c);
    }
    return { min, max, ticks };
  }, [ofcCm, records, ageWindow.endAge]);

  // Extract reference curve data for this metric from LIFECYCLE_STANDARDS starting at 0
  const referenceData = useMemo(() => {
    const standardSet = LIFECYCLE_STANDARDS[genderKey] || LIFECYCLE_STANDARDS.boys;
    const rawList = standardSet[metricKey] || standardSet.weight_for_age || [];

    if (metricKey === 'weight_for_height') {
      const eH = heightWindow.endHeight;
      const inRange = rawList.filter((d) => d.age <= eH);
      const points = [...inRange];
      if (points.length > 0 && points[points.length - 1].age < eH) {
        const last = points[points.length - 1];
        points.push({ ...last, age: eH });
      }
      return points;
    }

    const eAge = ageWindow.endAge;
    const inRange = rawList.filter((d) => d.age <= eAge);
    const points = [...inRange];
    if (points.length > 0 && points[points.length - 1].age < eAge) {
      const last = points[points.length - 1];
      points.push({ ...last, age: eAge });
    }
    return points;
  }, [genderKey, metricKey, ageWindow, heightWindow]);

  // Extract patient actual points from dynamic records or live vitals
  const patientPoints = useMemo(() => {
    let pts = [];
    if (records && records.length > 0) {
      pts = records
        .map((r) => {
          let rawVal = null;
          if (metricKey === 'weight_for_age') rawVal = r.weight;
          else if (metricKey === 'height_for_age') rawVal = r.height;
          else if (metricKey === 'weight_for_height') rawVal = r.weight;
          else if (metricKey === 'head_circumference_for_age') rawVal = r.head_circumference;

          if (rawVal === null || rawVal === undefined || isNaN(rawVal)) return null;
          const val = parseFloat(rawVal);
          // Sanitize: filter out negatives or astronomical values that would break the UI
          if (val <= 0 || val > 1000) return null;

          const rAgeMonths = r.age_months !== undefined && r.age_months !== null ? r.age_months : resolvedAgeMonths;
          const rAgeYears = parseFloat((rAgeMonths / 12).toFixed(2));

          let px = 0;
          if (metricKey === 'weight_for_height') {
            if (!r.height || isNaN(r.height)) return null;
            const h = parseFloat(r.height);
            if (h <= 0 || h > 300) return null;
            px = h;
          } else {
            px = rAgeYears;
          }

          return {
            x: px,
            y: parseFloat(val.toFixed(1)),
            visitDate: r.visit_date,
            ageLabel: metricKey === 'weight_for_height'
              ? `${px} cm`
              : rAgeMonths < 24
                ? `${Math.round(rAgeMonths)} mo (${rAgeYears}y)`
                : `${rAgeYears} yrs`,
            backendPercentile: r.percentiles?.[metricKey] ?? r.percentiles?.weight ?? r.percentiles?.height ?? r.percentile,
            backendZScore: r.z_scores?.[metricKey] ?? r.z_scores?.weight ?? r.z_scores?.height ?? r.z_score ?? r.zScore ?? r.z_index,
          };
        })
        .filter(Boolean)
        .sort((a, b) => a.x - b.x);
    }

    // Dynamically include live/current valid vital if entered and not already plotted
    let liveVal = null;
    let liveX = ageYears;
    if (metricKey === 'weight_for_age' && weightKg) {
      liveVal = weightKg;
    } else if (metricKey === 'height_for_age' && heightCm) {
      liveVal = heightCm;
    } else if (metricKey === 'weight_for_height' && weightKg && heightCm) {
      liveVal = weightKg;
      liveX = heightCm;
    } else if (metricKey === 'head_circumference_for_age' && ofcCm) {
      liveVal = ofcCm;
    }

    if (liveVal !== null && !isNaN(liveVal) && liveVal > 0) {
      const alreadyHas = pts.some(
        (p) => Math.abs(p.x - liveX) < 0.1 && Math.abs(p.y - liveVal) < 0.1
      );
      if (!alreadyHas) {
        pts.push({
          x: liveX,
          y: parseFloat(liveVal.toFixed(1)),
          visitDate: 'Current Entry',
          ageLabel: metricKey === 'weight_for_height'
            ? `${liveX} cm`
            : resolvedAgeMonths < 24
              ? `${Math.round(resolvedAgeMonths)} mo (${ageYears}y)`
              : `${ageYears} yrs`,
          isLive: true,
        });
        pts.sort((a, b) => a.x - b.x);
      }
    }

    return pts;
  }, [records, metricKey, resolvedAgeMonths, ageYears, weightKg, heightCm, ofcCm]);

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

    // 2. Compute from live measurements using calculateGrowthStats
    let val = null;
    if (metricKey === 'weight_for_age') val = weightKg;
    else if (metricKey === 'height_for_age') val = heightCm;
    else if (metricKey === 'weight_for_height') val = weightKg;
    else if (metricKey === 'head_circumference_for_age') val = ofcCm;

    if (!val && patientPoints.length > 0) {
      val = patientPoints[patientPoints.length - 1].y;
    }

    if (val) {
      const targetDim = (metricKey === 'weight_for_height') ? (heightCm || resolvedAgeMonths) : resolvedAgeMonths;
      const res = calculateGrowthStats(patientGender, metricKey, targetDim, val, null, false);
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
  }, [indicator, metricKey, weightKg, heightCm, ofcCm, patientPoints, patientGender, resolvedAgeMonths, metricConfig.unit]);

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
        color: '#0F172A',
        lineWidth: 2.4,
        zIndex: 5,
        marker: {
          enabled: true,
          radius: 6,
          fillColor: '#0F172A',
          lineColor: '#FFFFFF',
          lineWidth: 2,
          symbol: 'circle',
        },
      },
    ];

    // Configure X and Y axes starting strictly from 0
    let xAxisConfig = {};
    let yAxisConfig = {};

    if (metricKey === 'weight_for_height') {
      xAxisConfig = {
        title: {
          text: 'Height (in cm)',
          style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
          margin: 18,
        },
        min: 0,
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
        max: weightWindow.max,
        tickInterval: weightWindow.tickInterval,
      };
    } else if (metricKey === 'weight_for_age') {
      xAxisConfig = {
        title: {
          text: 'Age (in years)',
          style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
          margin: 18,
        },
        min: 0,
        max: ageWindow.endAge,
        tickPositions: ageWindow.ticks,
      };
      yAxisConfig = {
        title: {
          text: 'Weight (Kg)',
          style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
          margin: 18,
        },
        min: 0,
        max: weightWindow.max,
        tickInterval: weightWindow.tickInterval,
      };
    } else if (metricKey === 'head_circumference_for_age') {
      xAxisConfig = {
        title: {
          text: 'Age (in years)',
          style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
          margin: 18,
        },
        min: 0,
        max: ageWindow.endAge,
        tickPositions: ageWindow.ticks,
      };
      yAxisConfig = {
        title: {
          text: 'OFC (cm)',
          style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
          margin: 18,
        },
        min: ofcWindow.min,
        max: ofcWindow.max,
        tickPositions: ofcWindow.ticks,
      };
    } else {
      // height_for_age
      xAxisConfig = {
        title: {
          text: 'Age (in years)',
          style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
          margin: 18,
        },
        min: 0,
        max: ageWindow.endAge,
        tickPositions: ageWindow.ticks,
      };
      yAxisConfig = {
        title: {
          text: 'Height (cm)',
          style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
          margin: 18,
        },
        min: 0,
        max: heightWindow.endHeight,
        tickPositions: heightWindow.ticks,
      };
    }

    return {
      chart: {
        type: 'spline',
        height: 350,
        backgroundColor: '#FFFFFF',
        margin: [20, 60, 65, 80],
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
          let xLabel = '';
          if (metricKey === 'weight_for_height') {
            xLabel = `${this.x} cm`;
          } else {
            const totalMo = Math.round(this.x * 12);
            xLabel = this.x < 2 ? `${totalMo} mo (${this.x} yrs)` : `${this.x} yrs`;
          }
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
  }, [referenceData, patientPoints, metricConfig, metricKey, ageWindow, heightWindow, weightWindow, ofcWindow]);

  const { styles } = stats;

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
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
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: '#0F172A',
              backgroundColor: '#F8FAFC',
              padding: '2px 8px',
              borderRadius: 6,
              border: '1px solid #CBD5E1',
            }}
          >
            {ageWindow.endAge <= 5 ? 'WHO Standard (0–5y)' : ageWindow.endAge <= 19 ? 'WHO Reference (5–19y)' : 'WHO & Lifecycle (0–80y)'}
          </span>
        </div>

        {/* Right: Dynamic Colored Stat Cards */}
        <div
          id={metricConfig.key === 'weight_for_age' ? 'tour-stats-cards' : undefined}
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
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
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
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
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
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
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
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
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
      <div id={metricConfig.key === 'weight_for_age' ? 'tour-chart-area' : undefined} style={{ width: '100%', minHeight: 350 }}>
        <HighchartsReact highcharts={Highcharts} options={chartOptions} />
      </div>
    </div>
  );
};

/**
 * Main GrowthChartCurves: Renders all curves vertically
 */
const GrowthChartCurves = ({
  records = [],
  patientGender = 'male',
  resolvedAgeMonths = 12,
  weight = '',
  weightUnit = 'Kg',
  height = '',
  heightUnit = 'cm',
  ofc = '',
  ofcUnit = 'cm',
  indicators = [],
}) => {
  const genderKey = String(patientGender).toLowerCase().startsWith('f') ? 'girls' : 'boys';

  const currentWeight = parseFloat(weight);
  const currentHeight = parseFloat(height);
  const currentOfc = parseFloat(ofc);

  const weightKg = (!isNaN(currentWeight) && currentWeight >= 0.5 && currentWeight <= 300)
    ? (weightUnit === 'lbs' ? currentWeight * 0.453592 : currentWeight)
    : null;
  const heightCm = (!isNaN(currentHeight) && currentHeight >= 25 && currentHeight <= 250)
    ? (heightUnit === 'Feet' ? currentHeight * 30.48 : heightUnit === 'inch' ? currentHeight * 2.54 : currentHeight)
    : null;
  const ofcCm = (!isNaN(currentOfc) && currentOfc >= 20 && currentOfc <= 75)
    ? (ofcUnit === 'inch' ? currentOfc * 2.54 : currentOfc)
    : null;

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
        } else if (nameLower.includes('head circumference') || nameLower.includes('ofc')) {
          map.head_circumference_for_age = ind;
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
          ofcCm={ofcCm}
          indicator={indicatorMap[metricConfig.key]}
        />
      ))}
    </div>
  );
};

export default GrowthChartCurves;
