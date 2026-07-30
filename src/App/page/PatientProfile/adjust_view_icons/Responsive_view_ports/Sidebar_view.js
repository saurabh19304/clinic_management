const SidebarView = (width = window.innerWidth) => {
  // Desktop
  if (width >= 1024) {
    return {
      display: "grid",
      gridTemplateColumns: "260px minmax(0,1fr) 300px",
      gridAutoRows: "min-content",
      columnGap: "20px",
      rowGap: "20px",
      alignItems: "start",     // keeps the 3 top-level columns from stretching to each other
      alignContent: "start",   // prevents the whole grid from stretching to fill parent height
      width: "100%",
    };
  }

  // Tablet
  if (width >= 768) {
    return {
      display: "grid",
      gridTemplateColumns: "1fr",
      gap: "16px",
      alignItems: "start",
      width: "100%",
    };
  }

  // Mobile
  return {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    width: "100%",
  };
};

export default SidebarView;