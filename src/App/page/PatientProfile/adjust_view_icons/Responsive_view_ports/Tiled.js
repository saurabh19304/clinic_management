const Tiled_view = (width = window.innerWidth) => {
  // Large Desktop
  if (width >= 1440) {
    return {
      display: "grid",
      gridTemplateColumns: "repeat(3, minmax(320px, 1fr))",
      gridAutoRows: "minmax(380px, auto)",
      gap: "20px",
      width: "100%",
      alignItems: "stretch",
    };
  }

  // Desktop
  if (width >= 1224) {
    return {
      display: "grid",
      gridTemplateColumns: "repeat(2, 1fr)",
   
      gap: "20px",
      width: "100%",
      alignItems: "stretch",
    };
  }
    if (width >= 1024) {
    return {
     display: "grid",
      gridTemplateColumns: "repeat(2, 1fr)",
      gap: "20px",
      width: "100%",
      alignItems: "stretch",
    };
    };
  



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
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "12px",
    width: "100%",
    gridAutoRows: "auto",
  };
};

export default Tiled_view;