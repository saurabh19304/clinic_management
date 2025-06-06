import React from 'react'
import Progress from '../../../component/ABHA/Progress'
import { useProgress } from '../../../../context/ProgressContext'
import ConcentCollection from '../../../component/ABHA/ConcentCollection'
import AadhaarAuthentication from '../../../component/ABHA/AadhaarAuthentication';
import CommunicationDetails from '../../../component/ABHA/CommunicationDetails';
import ABHA_AddressCreation from '../../../component/ABHA/ABHA_AddressCreation';
import './Aadhar.css'
import { ArrowLeft } from 'lucide-react';

function Aadhar() {

    const { currentStep } = useProgress();
    console.log("current step", currentStep)

    return (

        <div className='aadhar-page'>
            <div className='aadhar-container'>

                <button className='back-button' onClick={() => window.history.back()}>
                    <ArrowLeft /> Back
                </button>
                <h1 className="aadhar-title">Create ABHA Number Using Aadhaar</h1>
            </div>

            <Progress />
            {currentStep === 1 && <ConcentCollection />}
            {currentStep === 2 && <AadhaarAuthentication />}
            {currentStep === 3 && <CommunicationDetails />}
            {currentStep === 4 && <ABHA_AddressCreation />}

        </div>

    )
}

export default Aadhar