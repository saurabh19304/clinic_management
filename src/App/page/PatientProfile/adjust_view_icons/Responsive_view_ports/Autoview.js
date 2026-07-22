const Auto_view = (width = window.innerWidth) => {
  // Desktop
  if (width >= 1024) {
    return {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "20px",
      width: "100%",
      height:"100%",
      
    };
  }

  // Tablet
  if (width >= 768) {
    return {
      display: "grid",
      gridTemplateColumns: "1fr",
      gap: "16px",
      alignItems: "stretch",
    };
  }

  // Mobile
  return {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    alignItems: "stretch",
  };
};

export default Auto_view;