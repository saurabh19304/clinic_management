import React, { useMemo } from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import {
  WHO_STANDARDS,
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
  if (s.includes('underweight') || s.includes('stunted') || s.includes('high') || s.includes('severe')) {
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
 * Single Growth Chart Card Component
 */
const SingleGrowthChartCard = ({
  metricConfig,
  genderKey,
  patientGender,
  records = [],
  resolvedAgeMonths = 12,
  weightKg = null,
  heightCm = null,
  liveMappedPoint = null,
  savedVitalPoint = null,
  indicator = null,
}) => {
  const metricKey = metricConfig.key;

  // Extract reference curve data for this metric (0 to 30 months)
  const referenceData = useMemo(() => {
    const rawList = WHO_STANDARDS[genderKey]?.[metricKey] || WHO_STANDARDS.boys[metricKey] || WHO_STANDARDS.boys.weight_for_age;
    return rawList.filter((d) => d.age <= 30);
  }, [genderKey, metricKey]);

  // Extract patient actual points from dynamic records or live mapped vital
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

          return {
            x: metricKey === 'weight_for_height' ? (r.height || r.age_months || 0) : (r.age_months !== undefined ? r.age_months : 0),
            y: parseFloat(val),
            visitDate: r.visit_date,
            ageLabel: r.age_label,
            backendPercentile: r.percentiles?.[metricKey] ?? r.percentiles?.weight ?? r.percentiles?.height ?? r.percentile,
            backendZScore: r.z_scores?.[metricKey] ?? r.z_scores?.weight ?? r.z_scores?.height ?? r.z_score ?? r.zScore ?? r.z_index,
          };
        })
        .filter(Boolean)
        .sort((a, b) => a.x - b.x);
    }

    // Include saved/live vital point if applicable to this metric
    let activeVital = savedVitalPoint || liveMappedPoint;
    if (activeVital) {
      let vVal = null;
      let vx = resolvedAgeMonths;
      if (metricKey === 'weight_for_age' && weightKg) {
        vVal = weightKg;
      } else if (metricKey === 'height_for_age' && heightCm) {
        vVal = heightCm;
      } else if (metricKey === 'weight_for_height' && weightKg) {
        vVal = weightKg;
        vx = heightCm || resolvedAgeMonths;
      }

      if (vVal) {
        const alreadyHas = pts.some((p) => Math.abs(p.x - vx) < 0.1 && Math.abs(p.y - vVal) < 0.1);
        if (!alreadyHas) {
          pts.push({
            x: vx,
            y: parseFloat(vVal.toFixed(2)),
            visitDate: 'Current',
          });
          pts.sort((a, b) => a.x - b.x);
        }
      }
    }

    // Default sample curve progression if no records yet
    if (pts.length === 0) {
      if (metricKey === 'weight_for_age') {
        pts = [
          { x: 1, y: 3.6 },
          { x: 3, y: 5.2 },
          { x: 6, y: 7.2 },
          { x: 9, y: 8.4 },
          { x: 12, y: 9.6 },
        ];
      } else if (metricKey === 'height_for_age') {
        pts = [
          { x: 1, y: 53.5 },
          { x: 3, y: 60.2 },
          { x: 6, y: 66.8 },
          { x: 9, y: 71.5 },
          { x: 12, y: 75.3 },
        ];
      } else {
        pts = [
          { x: 3, y: 4.8 },
          { x: 6, y: 6.8 },
          { x: 9, y: 8.1 },
          { x: 12, y: 9.4 },
        ];
      }
    }

    return pts;
  }, [records, metricKey, liveMappedPoint, savedVitalPoint, weightKg, heightCm, resolvedAgeMonths]);

  // Calculate live stats for this specific metric
  const stats = useMemo(() => {
    // 1. If indicator is provided from parent
    if (indicator) {
      return {
        value: indicator.latestValue || '—',
        percentile: indicator.percentile || '—',
        zScore: indicator.zScore || '—',
        status: indicator.status || 'Normal',
        styles: getCardStatusStyles(indicator.status, indicator.zScore),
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
      const res = calculateGrowthStats(patientGender, metricKey, resolvedAgeMonths, val);
      const formattedP = res?.percentile !== null && res?.percentile !== undefined ? `${res.percentile}th` : '—';
      const formattedZ = res?.zScore !== null && res?.zScore !== undefined ? (res.zScore >= 0 ? `+${res.zScore}` : `${res.zScore}`) : '—';
      const status = res?.status || 'Normal';
      return {
        value: `${parseFloat(val).toFixed(1)} ${metricConfig.unit}`,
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
      status: 'Pending',
      styles: getCardStatusStyles('Pending', null),
    };
  }, [indicator, metricKey, weightKg, heightCm, patientPoints, patientGender, resolvedAgeMonths, metricConfig.unit]);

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
          radius: 5,
          fillColor: '#059669',
          lineColor: '#FFFFFF',
          lineWidth: 2,
          symbol: 'circle',
        },
      },
    ];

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
        title: {
          text: metricConfig.xTitle || 'Age (in months)',
          style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
          margin: 18,
        },
        min: 0,
        max: 31,
        tickPositions: [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30],
        lineColor: '#E2E8F0',
        lineWidth: 1,
        labels: {
          style: { color: '#64748B', fontSize: '12px', fontWeight: '500' },
          y: 20,
        },
        gridLineWidth: 0,
      },
      yAxis: {
        title: {
          text: metricConfig.yTitle || 'Weight (Kg)',
          style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
          margin: 18,
        },
        min: metricConfig.yMin !== undefined ? metricConfig.yMin : 0,
        max: metricConfig.yMax !== undefined ? metricConfig.yMax : 16,
        tickPositions: metricConfig.tickPositions || [0, 2, 4, 6, 8, 10, 12, 14, 16],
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
          if (this.series.name === 'Patient Measurements') {
            return `<b>Patient Measurement</b><br/>${metricConfig.xTitle}: <b>${this.x}</b><br/>Value: <b>${this.y} ${metricConfig.unit}</b>`;
          }
          return `<b>${this.series.name} Percentile</b><br/>${metricConfig.xTitle}: <b>${this.x}</b><br/>Value: <b>${this.y} ${metricConfig.unit}</b>`;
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
  }, [referenceData, patientPoints, metricConfig]);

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
 * Main GrowthChartCurves: Renders all 3 WHO standard curves vertically
 */
const GrowthChartCurves = ({
  records = [],
  patientGender = 'male',
  resolvedAgeMonths = 12,
  weight = '',
  weightUnit = 'Kg',
  height = '',
  heightUnit = 'cm',
  liveMappedPoint = null,
  savedVitalPoint = null,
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
          liveMappedPoint={liveMappedPoint}
          savedVitalPoint={savedVitalPoint}
          indicator={indicatorMap[metricConfig.key]}
        />
      ))}
    </div>
  );
};

export default GrowthChartCurves;
