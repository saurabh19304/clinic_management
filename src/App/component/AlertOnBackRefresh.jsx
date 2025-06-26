import { Button } from "antd";
import { useEffect, useState } from "react";


const AlertOnBackRefresh = () => {
    const [showDialog, setShowDialog] = useState(false);
    const [nextAction, setNextAction] = useState(null);

    useEffect(() => {
        const handleBeforeUnload = (e) => {
            e.preventDefault();
            e.returnValue = ''; // Required for Chrome
        };

        const handlePopState = (e) => {
            e.preventDefault();
            setShowDialog(true);
            setNextAction(() => () => window.history.go(-1));
        };

        window.history.pushState(null, '', window.location.href);

        window.addEventListener('beforeunload', handleBeforeUnload);
        window.addEventListener('popstate', handlePopState);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            window.removeEventListener('popstate', handlePopState);
        };
    }, []);

    const confirmLeave = () => {
        setShowDialog(false);
        if (nextAction) nextAction();
    };

    const cancelLeave = () => {
        setShowDialog(false);
        // Push current state to block going back
        window.history.pushState(null, '', window.location.href);
    };

    return (
    <>
        {showDialog && (
        <div
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 9999
          }}
        >
          <div style={{ background: 'white', padding: 20, borderRadius: 10 }}>
            <p>Are you sure you want to leave this page?</p>
            <p className="mt-0">Changes won't be saved</p>
            <div className="mt-3 mx-auto" style={{ display: 'flex', justifyContent: 'space-between', width: '50%' }}>
                <Button type="primary" onClick={cancelLeave}>No</Button>
                <Button danger onClick={confirmLeave}>Yes</Button>
            </div>
          </div>
        </div>
        )}
    </>
  )
}

export default AlertOnBackRefresh