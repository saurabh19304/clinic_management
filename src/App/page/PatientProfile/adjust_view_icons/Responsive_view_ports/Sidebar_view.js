const SidebarView = (width = window.innerWidth) => {
  // Desktop
  if (width >= 1024) {
    return {
      display: "grid",
      gridTemplateColumns: "260px minmax(0,1fr) 300px",
      gridAutoRows: "min-content",
      columnGap: "20px",
      rowGap: "20px",
      alignItems: "start",
      width: "100%",
    };
  }

  // Tablet
  if (width >= 768) {
    return {
      display: "grid",
      gridTemplateColumns: "1fr",
      gap: "16px",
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