const Tiled_view = (width = window.innerWidth) => {
  // Desktop (standard and large displays)
  if (width >= 1024) {
    return {
      display: "grid",
      gridTemplateColumns: "repeat(3, minmax(280px, 1fr))",
      gridAutoRows: "minmax(380px, auto)",
      gap: "20px",
      width: "100%",
      alignItems: "stretch",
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
    display: "grid",
    gridTemplateColumns: "1fr",
    gap: "12px",
    width: "100%",
    gridAutoRows: "auto",
  };
};

export default Tiled_view;