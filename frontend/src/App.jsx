import { useEffect } from "react";
import { useSelector } from "react-redux";
import { ConfigProvider, theme as antdTheme } from "antd";

import AppRoutes from "./routes/AppRoutes";

export default function App() {
  const darkMode = useSelector((state) => state.ui.darkMode);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  return (
    <ConfigProvider
      theme={{
        algorithm: darkMode ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: "#3b6ef6",
          borderRadius: 8,
        },
      }}
    >
      <AppRoutes />
    </ConfigProvider>
  );
}
