import React from 'react';
import { Skeleton, Card, Row, Col, Space } from 'antd';

const MedicalHistoryLoadingSkeleton = () => {
  return (
    <Card className="medical-history-loading-skeleton" style={{ marginBottom: 16 }}>
      {/* Search bar skeleton */}
      <Skeleton.Input 
        style={{ width: '100%', marginBottom: 16 }} 
        active 
        size="large"
      />

      {/* Most used items skeleton */}
      <div style={{ marginBottom: 20 }}>
        <Skeleton.Button 
          style={{ width: 120, marginBottom: 12 }} 
          active 
          size="small"
        />
        <Row gutter={[8, 8]}>
          {[...Array(6)].map((_, index) => (
            <Col key={index}>
              <Skeleton.Button 
                style={{ width: 80 + Math.random() * 40, height: 32 }} 
                active 
                size="small"
              />
            </Col>
          ))}
        </Row>
      </div>

      {/* Categories skeleton */}
      <div>
        <Skeleton.Button 
          style={{ width: 100, marginBottom: 12 }} 
          active 
          size="small"
        />
        <Space direction="vertical" style={{ width: '100%' }}>
          {[...Array(5)].map((_, index) => (
            <div key={index} style={{ marginBottom: 12 }}>
              <Skeleton.Button 
                style={{ width: 120, marginBottom: 8 }} 
                active 
                size="small"
              />
              <Row gutter={[8, 8]}>
                {[...Array(4)].map((_, chipIndex) => (
                  <Col key={chipIndex}>
                    <Skeleton.Button 
                      style={{ width: 70 + Math.random() * 30, height: 28 }} 
                      active 
                      size="small"
                    />
                  </Col>
                ))}
              </Row>
            </div>
          ))}
        </Space>
      </div>
    </Card>
  );
};

export default MedicalHistoryLoadingSkeleton;
