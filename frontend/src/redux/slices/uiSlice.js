import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  darkMode: localStorage.getItem("ems_theme") === "dark",
  sidebarCollapsed: false,
  mobileDrawerOpen: false,
  commandPaletteOpen: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem("ems_theme", state.darkMode ? "dark" : "light");
    },
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    openMobileDrawer: (state) => {
      state.mobileDrawerOpen = true;
    },
    closeMobileDrawer: (state) => {
      state.mobileDrawerOpen = false;
    },
    openCommandPalette: (state) => {
      state.commandPaletteOpen = true;
    },
    closeCommandPalette: (state) => {
      state.commandPaletteOpen = false;
    },
  },
});

export const {
  toggleDarkMode,
  toggleSidebar,
  openMobileDrawer,
  closeMobileDrawer,
  openCommandPalette,
  closeCommandPalette,
} = uiSlice.actions;
export default uiSlice.reducer;
