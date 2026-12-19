import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./Components/Context/AuthProvider.jsx";
import { TemaProvider } from "./Components/Tema/TemaProvider.jsx";
import CapturaErrores from "./Components/CapturaErrores/CapturaErrores.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <CapturaErrores>
      <AuthProvider>
        <BrowserRouter>
          <TemaProvider>
            <App />
          </TemaProvider>
        </BrowserRouter>
      </AuthProvider>
    </CapturaErrores>
  </StrictMode>
);
