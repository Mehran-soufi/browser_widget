import { createRoot } from "react-dom/client";
import Dashboard from "../../components/dashboard/Dashboard";
import "../../styles/base.css";
import "../../styles/settings.css";

createRoot(document.getElementById("root")!).render(<Dashboard />);
