import React from 'react';
import { useProgress } from '../../../../context/ProgressContext';
import './Progress.css';

function Progress() {
    const { currentStep } = useProgress();
    console.log("progress", currentStep);

    const steps = [
        { id: 1, label: 'Consent Collection' },
        { id: 2, label: 'Aadhaar Authentication' },
        { id: 3, label: 'Communication Details' },
        { id: 4, label: 'ABHA Address Creation' },
    ];

    return (
        <div className="progress-container">
            <div className="progress-bar">
                <div className="progress-line"></div>

                <div className="progress-steps">
                    {steps.map((step) => (
                        <div key={step.id} className="step">
                            <div
                                className={`step-circle ${currentStep >= step.id ? 'active' : ''}`}
                            >
                                {step.id}
                            </div>
                            <span
                                className={`step-label ${currentStep >= step.id ? 'active' : ''}`}
                            >
                                {step.label}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default Progress;
