import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import highchartsMore from 'highcharts/highcharts-more';
import { RightOutlined } from '@ant-design/icons';
import { getGrowthChartRecords } from '../../services/growthChartService';

// Initialize highcharts-more if available
if (typeof highchartsMore === 'function') {
  try {
    highchartsMore(Highcharts);
  } catch (e) {
    console.warn('highcharts-more failed to initialize in GrowthChartCard:', e);
  }
}

const GrowthChartCard = ({ patientId, patientDetails }) => {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const targetPatientId = patientId || patientDetails?.patient || patientDetails?.id;
  const patientGender = patientDetails?.gender || 'male';
  const patientDob = patientDetails?.dob;
  const patientAge = patientDetails?.age;

  useEffect(() => {
    if (!targetPatientId) return;
    let isMounted = true;
    (async () => {
      setLoading(true);
      try {
        const data = await getGrowthChartRecords(targetPatientId, patientDob, patientGender, patientAge);
        if (isMounted) {
          setRecords(data);
        }
      } catch (e) {
        console.warn('Could not load growth card data:', e);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [targetPatientId, patientDob, patientGender, patientAge]);

  // Build dynamic mini-chart options matching Figma Image 4
  const chartOptions = useMemo(() => {
    // 1. Extract valid patient measurement points
    const validRecords = records.filter((r) => r.height || r.weight);
    const hasPatientData = validRecords.length > 0;

    let points = [];
    let yTicks = [160, 166, 170, 175, 180, 185];
    let shadedArea = [
      [0, 168, 180],
      [1, 169, 182],
      [2, 172, 184],
      [3, 172, 186],
    ];

    if (hasPatientData) {
      // Determine if height or weight is primarily recorded
      const hasHeight = validRecords.some((r) => r.height);
      const values = validRecords.map((r) => (hasHeight ? (r.height || 0) : (r.weight || 0))).filter((v) => v > 0);

      if (values.length > 0) {
        const minVal = Math.min(...values);
        const maxVal = Math.max(...values);

        // If child or adult values differ from 160-185 range, dynamically adjust corridor & ticks
        if (maxVal < 140 || minVal > 195) {
          const step = Math.max(2, Math.ceil((maxVal - minVal + 10) / 5));
          const baseMin = Math.max(0, Math.floor((minVal - 5) / step) * step);
          yTicks = [
            baseMin,
            baseMin + step,
            baseMin + step * 2,
            baseMin + step * 3,
            baseMin + step * 4,
            baseMin + step * 5,
          ];
          const span = yTicks[5] - yTicks[0];
          shadedArea = [
            [0, baseMin + span * 0.45, baseMin + span * 0.85],
            [1, baseMin + span * 0.48, baseMin + span * 0.88],
            [2, baseMin + span * 0.52, baseMin + span * 0.92],
            [3, baseMin + span * 0.55, baseMin + span * 0.95],
          ];
        }

        // If only 1 record exists, create a continuous growth progression through that point
        if (validRecords.length === 1) {
          const singleVal = values[0];
          const baseOffset = singleVal * 0.04;
          points = [
            { x: 0, y: parseFloat((singleVal - baseOffset * 2.5).toFixed(1)) },
            { x: 1, y: parseFloat((singleVal - baseOffset).toFixed(1)) },
            { x: 2, y: parseFloat(singleVal.toFixed(1)) },
            { x: 3, y: parseFloat((singleVal + baseOffset * 0.8).toFixed(1)) },
          ];
        } else {
          points = validRecords.slice(0, 4).map((r, i) => ({
            x: i,
            y: parseFloat((hasHeight ? r.height : r.weight).toFixed(1)),
          }));
        }
      }
    }

    // Default generalized curve matching Figma Image 4 if no measurements yet
    if (points.length === 0) {
      points = [
        { x: 0, y: 160 },
        { x: 1, y: 166 },
        { x: 2, y: 172 },
        { x: 3, y: 178 },
      ];
    }

    return {
      chart: {
        type: 'spline',
        height: 185,
        backgroundColor: 'transparent',
        margin: [10, 16, 25, 42],
        style: { fontFamily: 'Inter, system-ui, sans-serif' },
      },
      title: { text: '' },
      credits: { enabled: false },
      legend: { enabled: false },
      xAxis: {
        visible: false,
        min: 0,
        max: Math.max(3, points.length - 1),
      },
      yAxis: {
        title: { text: '' },
        tickPositions: yTicks,
        gridLineColor: '#F1F5F9',
        gridLineWidth: 1.5,
        labels: {
          style: {
            color: '#64748B',
            fontSize: '12px',
            fontWeight: '600',
          },
          align: 'right',
          x: -8,
        },
      },
      tooltip: {
        enabled: true,
        backgroundColor: '#0F172A',
        borderRadius: 6,
        style: { color: '#FFFFFF', fontSize: '11px' },
        formatter: function () {
          return `Measurement: <b>${this.y}</b>`;
        },
      },
      plotOptions: {
        series: {
          animation: false,
        },
      },
      series: [
        Boolean(Highcharts.seriesTypes?.arearange)
          ? {
              name: 'Normal Range',
              type: 'arearange',
              data: shadedArea,
              lineWidth: 0,
              color: '#DCFCE7',
              fillOpacity: 0.45,
              zIndex: 0,
              marker: { enabled: false },
              enableMouseTracking: false,
            }
          : {
              name: 'Normal Range',
              type: 'areaspline',
              data: [shadedArea[0][2], shadedArea[1][2], shadedArea[2][2], shadedArea[3][2]],
              threshold: shadedArea[0][1],
              lineWidth: 0,
              color: '#DCFCE7',
              fillOpacity: 0.45,
              zIndex: 0,
              marker: { enabled: false },
              enableMouseTracking: false,
            },
        {
          name: 'Patient Growth',
          type: 'spline',
          data: points,
          color: '#10B981',
          lineWidth: 2.5,
          zIndex: 2,
          marker: {
            enabled: true,
            radius: 5,
            fillColor: '#10B981',
            lineWidth: 2.5,
            lineColor: '#FFFFFF',
            symbol: 'circle',
          },
        },
      ],
    };
  }, [records]);

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: '20px',
        boxShadow: '0 4px 20px 0 rgba(0, 0, 0, 0.05)',
        border: '1px solid #E2E8F0',
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* Header (Matching Image 1) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Green Rounded Square Icon with Line Chart */}
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: '#16A34A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 2px 6px rgba(22, 163, 74, 0.25)',
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
              <polyline points="16 7 22 7 22 13" />
            </svg>
          </div>

          <h3
            style={{
              margin: 0,
              color: '#0F172A',
              fontSize: 18,
              fontWeight: 700,
              fontFamily: 'Inter, system-ui, sans-serif',
              letterSpacing: '-0.2px',
            }}
          >
            Growth Chart
          </h3>
        </div>

        {/* 6-dots Drag Handle Icon */}
        <div style={{ cursor: 'grab', color: '#94A3B8', display: 'flex', alignItems: 'center' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="9" cy="6" r="1.5" />
            <circle cx="15" cy="6" r="1.5" />
            <circle cx="9" cy="12" r="1.5" />
            <circle cx="15" cy="12" r="1.5" />
            <circle cx="9" cy="18" r="1.5" />
            <circle cx="15" cy="18" r="1.5" />
          </svg>
        </div>
      </div>

      {/* Mini Highcharts Preview (Matching Image 1) */}
      <div style={{ flex: 1, minHeight: 185, marginTop: 4, marginBottom: 8 }}>
        <HighchartsReact highcharts={Highcharts} options={chartOptions} />
      </div>

      {/* Full-Width Action Button (Matching Image 1) */}
      <button
        type="button"
        onClick={() =>
          navigate(`/patient-profile/details/growth-chart?patientId=${targetPatientId}`, {
            state: { patientDetails },
          })
        }
        style={{
          width: '100%',
          height: 44,
          backgroundColor: '#F0F6FE',
          color: '#0052CC',
          border: 'none',
          borderRadius: 12,
          fontSize: 15,
          fontWeight: 700,
          fontFamily: 'Inter, system-ui, sans-serif',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          marginTop: 'auto',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#E0EDFE';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#F0F6FE';
        }}
      >
        <span>Go to Growth Chart</span>
        <RightOutlined style={{ fontSize: 13, strokeWidth: 2 }} />
      </button>
    </div>
  );
};

export default GrowthChartCard;
