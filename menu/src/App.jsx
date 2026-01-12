import { ThemeProvider } from "@/components/theme-provider";

import { BrowserRouter } from "react-router-dom";
import Route from "./route";

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <BrowserRouter>
        <Route />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
