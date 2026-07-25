import React, { useEffect, useState } from 'react';
import Vaccinationchart from './Vacinationchart';
import { Popover } from 'antd';
import { useLocation } from 'react-router-dom';

const Index = () => {
    const [patientId, SetpatientId] = useState();
    const location = useLocation()

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);

    const id = searchParams.get("patientId");
    

    console.log("id is:",id);

    SetpatientId(id)
   

    // Fetch API here
    // fetchVaccination(patientId)
  }, [location.search]);
    return (
        <div style={{width:"100%", height:"100%"}}>
            <Popover></Popover>
            <Vaccinationchart patientId={patientId}  />
        </div>
    );
}

export default Index;
