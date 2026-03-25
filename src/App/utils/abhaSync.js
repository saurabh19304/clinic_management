export const notifyABHAVerificationUpdate = () => {
    try {
        const timestamp = Date.now().toString();
        localStorage.setItem('abhaStatusSync', timestamp);
        window.dispatchEvent(new Event('abhaStatusUpdated'));
    } catch (error) {
        console.error('Failed to broadcast ABHA verification sync:', error);
    }
};
