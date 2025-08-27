import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';

export default function PrescriptionRedirect() {
  const { filename } = useParams();

  useEffect(() => {
    if (filename) {
      const url = `https://dev-welldone.s3.amazonaws.com/prescription/${encodeURIComponent(filename)}`;
      // Use replace to avoid keeping an extra history entry
      window.location.replace(url);
    }
  }, [filename]);

  return null;
}
