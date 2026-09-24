import React, { useEffect, useState } from 'react';
import Vaccinationchart from './Vacinationchart';
import { useLocation } from 'react-router-dom';

const Index = () => {
  const [patientId, setPatientId] = useState();
  const location = useLocation();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get('patientId');
    setPatientId(id);
  }, [location.search]);

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Vaccinationchart patientId={patientId} />
    </div>
  );
};

export default Index;
