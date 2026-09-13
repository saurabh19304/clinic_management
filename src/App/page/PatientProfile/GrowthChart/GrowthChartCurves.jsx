import React, { useMemo } from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import {
  WHO_STANDARDS,
  GROWTH_METRICS,
  calculateGrowthStats,
} from './whoGrowthStandards';

const GrowthChartCurves = ({
  activeMetric = 'weight_for_age',
  setActiveMetric,
  records = [],
  patientGender = 'male',
  currentPercentile = '—',
  currentZScore = '—',
  liveMappedPoint = null,
  savedVitalPoint = null,
}) => {
  const genderKey = String(patientGender).toLowerCase().startsWith('f') ? 'girls' : 'boys';

  const currentMetricConfig = useMemo(() => {
    return (
      GROWTH_METRICS.find((m) => m.key === activeMetric) || GROWTH_METRICS[0]
    );
  }, [activeMetric]);

  // Extract reference curve data for active metric (0 to 30 months)
  const referenceData = useMemo(() => {
    const rawList = WHO_STANDARDS[genderKey]?.[activeMetric] || WHO_STANDARDS.boys.weight_for_age;
    return rawList.filter((d) => d.age <= 30);
  }, [genderKey, activeMetric]);

  // Extract patient actual points from dynamic records or live mapped vital
  const patientPoints = useMemo(() => {
    let pts = [];
    if (records && records.length > 0) {
      pts = records
        .map((r) => {
          let val = null;
          if (activeMetric === 'weight_for_age') val = r.weight;
          else if (activeMetric === 'height_for_age') val = r.height;
          else if (activeMetric === 'weight_for_height') val = r.weight;

          if (val === null || val === undefined || isNaN(val)) return null;

          return {
            x: activeMetric === 'weight_for_height' ? (r.height || r.age_months || 0) : (r.age_months !== undefined ? r.age_months : 0),
            y: parseFloat(val),
            visitDate: r.visit_date,
            ageLabel: r.age_label,
            backendPercentile: r.percentiles?.[activeMetric] ?? r.percentiles?.weight ?? r.percentiles?.height ?? r.percentile,
            backendZScore: r.z_scores?.[activeMetric] ?? r.z_scores?.weight ?? r.z_scores?.height ?? r.z_score ?? r.zScore ?? r.z_index,
          };
        })
        .filter(Boolean)
        .sort((a, b) => a.x - b.x);
    }

    // Include saved/live vital point if available
    const activeVital = savedVitalPoint || liveMappedPoint;
    if (activeVital && activeVital.y) {
      const vx = activeVital.x !== undefined ? activeVital.x : (activeMetric === 'weight_for_height' ? (activeVital.height || 0) : 0);
      const alreadyHas = pts.some((p) => Math.abs(p.x - vx) < 0.1 && Math.abs(p.y - activeVital.y) < 0.1);
      if (!alreadyHas) {
        pts.push({
          x: vx,
          y: parseFloat(activeVital.y),
          visitDate: 'Current',
          backendPercentile: activeVital.percentile,
          backendZScore: activeVital.zScore,
        });
        pts.sort((a, b) => a.x - b.x);
      }
    }

    // Default sample curve progression matching Figma if no records yet
    if (pts.length === 0) {
      if (activeMetric === 'weight_for_age') {
        pts = [
          { x: 1, y: 3.6 },
          { x: 3, y: 5.2 },
          { x: 6, y: 7.2 },
          { x: 9, y: 8.4 },
          { x: 12, y: 9.6 },
        ];
      } else if (activeMetric === 'height_for_age') {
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
  }, [records, activeMetric, liveMappedPoint, savedVitalPoint]);

  // Calculate live latest stats for the top cards dynamically
  const stats = useMemo(() => {
    // 1. If live stats are provided from current vitals input bar, show them
    if (currentPercentile && currentPercentile !== '—') {
      const pStr = String(currentPercentile).trim();
      const formattedP =
        pStr.endsWith('th') || pStr.endsWith('st') || pStr.endsWith('nd') || pStr.endsWith('rd')
          ? pStr
          : `${pStr}th`;
      return {
        percentile: formattedP,
        zScore: currentZScore !== undefined && currentZScore !== null ? String(currentZScore) : '—',
      };
    }

    // 2. Otherwise calculate dynamically from the latest measurement point
    if (patientPoints.length > 0) {
      const latest = patientPoints[patientPoints.length - 1];
      const res = calculateGrowthStats(patientGender, activeMetric, latest.x, latest.y, {
        percentile: latest.backendPercentile,
        z_score: latest.backendZScore,
      });
      if (res?.percentile !== null && res?.percentile !== undefined) {
        return {
          percentile: `${res.percentile}th`,
          zScore: res.zScore >= 0 ? `+${res.zScore}` : `${res.zScore}`,
        };
      }
    }

    return {
      percentile: '48th',
      zScore: '-0.05',
    };
  }, [currentPercentile, currentZScore, patientPoints, patientGender, activeMetric]);

  // Highcharts options matching Figma
  const chartOptions = useMemo(() => {
    const p3Data = referenceData.map((d) => [d.age, d.p3]);
    const p15Data = referenceData.map((d) => [d.age, d.p15]);
    const p50Data = referenceData.map((d) => [d.age, d.p50]);
    const p85Data = referenceData.map((d) => [d.age, d.p85]);
    const p97Data = referenceData.map((d) => [d.age, d.p97]);

    // Data label config that displays curve rank ("97th", "85th", etc.) at the right end of the line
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
        height: 360,
        backgroundColor: '#FFFFFF',
        margin: [20, 55, 60, 55],
        style: { fontFamily: 'Inter, system-ui, sans-serif' },
      },
      title: { text: '' },
      credits: { enabled: false },
      legend: { enabled: false },
      xAxis: {
        title: {
          text: currentMetricConfig.xTitle || 'Age (in months)',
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
          text: currentMetricConfig.yTitle || 'Weight (Kg)',
          style: { color: '#0F172A', fontWeight: '700', fontSize: '13px' },
          margin: 18,
        },
        min: currentMetricConfig.yMin !== undefined ? currentMetricConfig.yMin : 0,
        max: currentMetricConfig.yMax !== undefined ? currentMetricConfig.yMax : 16,
        tickPositions: currentMetricConfig.tickPositions || [0, 2, 4, 6, 8, 10, 12, 14, 16],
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
            return `<b>Patient Measurement</b><br/>${currentMetricConfig.xTitle}: <b>${this.x}</b><br/>Value: <b>${this.y} ${currentMetricConfig.unit}</b>`;
          }
          return `<b>${this.series.name} Percentile</b><br/>${currentMetricConfig.xTitle}: <b>${this.x}</b><br/>Value: <b>${this.y} ${currentMetricConfig.unit}</b>`;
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
  }, [referenceData, patientPoints, currentMetricConfig]);

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: '20px 24px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        border: '1px solid #E2E8F0',
        marginBottom: 16,
      }}
    >
      {/* Title */}
      <div
        style={{
          fontSize: 15,
          fontWeight: 700,
          color: '#0F172A',
          fontFamily: 'Inter, system-ui, sans-serif',
          marginBottom: 16,
        }}
      >
        Infant Growth chart
      </div>

      {/* Top Header Row: Tabs on Left + Percentile & Z-score on Right */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 12,
        }}
      >
        {/* Metric Selector Pill Tabs (Matching Image) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {GROWTH_METRICS.map((metric) => {
            const isActive = activeMetric === metric.key;
            return (
              <button
                key={metric.key}
                type="button"
                onClick={() => setActiveMetric(metric.key)}
                style={{
                  height: 38,
                  padding: '0 20px',
                  borderRadius: 20,
                  fontSize: 13,
                  fontWeight: isActive ? 600 : 500,
                  cursor: 'pointer',
                  border: isActive ? 'none' : '1px solid #E2E8F0',
                  backgroundColor: isActive ? '#0A4D92' : '#FFFFFF',
                  color: isActive ? '#FFFFFF' : '#475569',
                  transition: 'all 0.15s ease',
                  outline: 'none',
                }}
              >
                {metric.tabLabel}
              </button>
            );
          })}
        </div>

        {/* 2 Stat Display Boxes (Matching Image) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Percentile Box */}
          <div
            style={{
              backgroundColor: '#F8FAFC',
              borderRadius: 8,
              padding: '8px 24px',
              textAlign: 'center',
              minWidth: 100,
            }}
          >
            <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>
              Percentile
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: '#059669',
                marginTop: 2,
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              {stats.percentile}
            </div>
          </div>

          {/* Z score Box */}
          <div
            style={{
              backgroundColor: '#F8FAFC',
              borderRadius: 8,
              padding: '8px 24px',
              textAlign: 'center',
              minWidth: 100,
            }}
          >
            <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600 }}>
              Z score
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: '#059669',
                marginTop: 2,
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              {stats.zScore}
            </div>
          </div>
        </div>
      </div>


      {/* Highcharts Graph */}
      <div style={{ width: '100%', minHeight: 360 }}>
        <HighchartsReact highcharts={Highcharts} options={chartOptions} />
      </div>
    </div>
  );
};

export default GrowthChartCurves;
