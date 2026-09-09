import React from 'react';

const GrowthIndicatorsSection = ({
  indicators = [
    {
      name: 'Weight for age',
      latestValue: '12.8 Kg',
      percentile: '45th',
      zScore: '-0.13',
      status: 'Normal',
      statusColor: '#059669',
      statusBg: '#E6F9F0',
      statusBorder: '#A7F3D0',
    },
    {
      name: 'Height for Age',
      latestValue: '89 cm',
      percentile: '48th',
      zScore: '-0.05',
      status: 'Normal',
      statusColor: '#059669',
      statusBg: '#E6F9F0',
      statusBorder: '#A7F3D0',
    },
    {
      name: 'Weight for height',
      latestValue: '12.8 Kg (at 89 cm)',
      percentile: '60th',
      zScore: '-0.25',
      status: 'Normal',
      statusColor: '#059669',
      statusBg: '#E6F9F0',
      statusBorder: '#A7F3D0',
    },
  ],
}) => {
  const zScoreLegends = [
    { range: '> +2 SD', label: 'Very high', color: '#DC2626' },
    { range: '+1 to +2 SD', label: 'Overweight', color: '#EA580C' },
    { range: '-1 to +1 SD', label: 'Normal', color: '#059669' },
    { range: '-2 to +1 SD', label: 'At risk', color: '#EA580C' },
    { range: '< -2 SD', label: 'Underweight', color: '#B45309' },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '340px 1fr',
        gap: 20,
        alignItems: 'stretch',
        width: '100%',
      }}
    >
      {/* 1. Left Card: Z-Score Reference Guide (Matching Image) */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-around',
        }}
      >
        {zScoreLegends.map((item, idx) => (
          <div
            key={item.range}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 22px',
              borderBottom: idx < zScoreLegends.length - 1 ? '1px solid #F1F5F9' : 'none',
            }}
          >
            {/* Left: Dot + Range */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  color: item.color,
                  fontSize: 18,
                  lineHeight: 1,
                }}
              >
                ●
              </span>
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#1E293B',
                  fontFamily: 'Inter, system-ui, sans-serif',
                }}
              >
                {item.range}
              </span>
            </div>

            {/* Right: Category Label */}
            <span
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: '#1E293B',
                fontFamily: 'Inter, system-ui, sans-serif',
              }}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* 2. Right Card: Indicators Summary Table (Matching Image) */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 12,
          border: '1px solid #E2E8F0',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
          overflow: 'hidden',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#EBF3FE' }}>
              <th
                style={{
                  padding: '14px 20px',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#1E293B',
                  fontFamily: 'Inter, system-ui, sans-serif',
                }}
              >
                Indicator
              </th>
              <th
                style={{
                  padding: '14px 20px',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#1E293B',
                  fontFamily: 'Inter, system-ui, sans-serif',
                }}
              >
                Latest Value
              </th>
              <th
                style={{
                  padding: '14px 20px',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#1E293B',
                  fontFamily: 'Inter, system-ui, sans-serif',
                }}
              >
                Percentile
              </th>
              <th
                style={{
                  padding: '14px 20px',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#1E293B',
                  fontFamily: 'Inter, system-ui, sans-serif',
                }}
              >
                Z score
              </th>
              <th
                style={{
                  padding: '14px 20px',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#1E293B',
                  fontFamily: 'Inter, system-ui, sans-serif',
                }}
              >
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {indicators.map((ind, idx) => (
              <tr
                key={ind.name}
                style={{
                  borderTop: '1px solid #F1F5F9',
                  backgroundColor: '#FFFFFF',
                }}
              >
                {/* Indicator Name */}
                <td
                  style={{
                    padding: '18px 20px',
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#1E293B',
                    fontFamily: 'Inter, system-ui, sans-serif',
                  }}
                >
                  {ind.name}
                </td>

                {/* Latest Value */}
                <td
                  style={{
                    padding: '18px 20px',
                    fontSize: 14,
                    color: '#334155',
                    fontFamily: 'Inter, system-ui, sans-serif',
                  }}
                >
                  {ind.latestValue}
                </td>

                {/* Percentile */}
                <td
                  style={{
                    padding: '18px 20px',
                    fontSize: 14,
                    color: '#334155',
                    fontFamily: 'Inter, system-ui, sans-serif',
                  }}
                >
                  {ind.percentile}
                </td>

                {/* Z score */}
                <td
                  style={{
                    padding: '18px 20px',
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#1E293B',
                    fontFamily: 'Inter, system-ui, sans-serif',
                  }}
                >
                  {ind.zScore}
                </td>

                {/* Status Pill Badge */}
                <td style={{ padding: '18px 20px' }}>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '4px 18px',
                      borderRadius: 16,
                      fontSize: 13,
                      fontWeight: 600,
                      color: ind.statusColor || '#059669',
                      backgroundColor: ind.statusBg || '#E6F9F0',
                      border: `1px solid ${ind.statusBorder || '#A7F3D0'}`,
                      fontFamily: 'Inter, system-ui, sans-serif',
                    }}
                  >
                    {ind.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GrowthIndicatorsSection;
