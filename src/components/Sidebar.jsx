import React, { useMemo, useCallback } from "react";
import { 
  Home, Users, UserPlus, FileText, 
  Upload, Settings as SettingsIcon,
  Sun, Moon, Banknote, Building
} from "lucide-react";

const MENU_ITEMS = [
  { id: "dashboard", icon: Home, label: "Dashboard" },
  { id: "employees", icon: Users, label: "Employees" },
  { id: "addEmployee", icon: UserPlus, label: "Add Employee" },
  { id: "payslips", icon: FileText, label: "Generate Payslips" },
  { id: "upload", icon: Upload, label: "Upload CSV" },
  { id: "companySettings", icon: Building, label: "Company Settings" }, // New
  { id: "settings", icon: SettingsIcon, label: "App Settings" }
];

export default function Sidebar({ page, darkMode, setDarkMode }) {
  const handleNavClick = useCallback((id) => {
    window.location.hash = id;
  }, []);

  const toggleTheme = useCallback(() => {
    setDarkMode(prev => !prev);
  }, [setDarkMode]);

  const themeIcon = useMemo(() => 
    darkMode ? Sun : Moon, 
    [darkMode]
  );

  const themeLabel = useMemo(() => 
    darkMode ? "Light Mode" : "Dark Mode", 
    [darkMode]
  );

  return (
    <aside className="sidebar">
      <div className="logo-section">
        <div className="logo">
          <div className="logo-icon">
            <Banknote size={28} />
          </div>
          <div>
            <h2>Payroll Pro</h2>
            <p className="logo-subtitle">Payroll Management</p>
          </div>
        </div>
      </div>

      <nav className="nav-menu" aria-label="Main Navigation">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`nav-btn ${page === item.id ? "active" : ""}`}
              onClick={() => handleNavClick(item.id)}
              title={item.label}
              aria-label={item.label}
              aria-current={page === item.id ? "page" : undefined}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <footer className="sidebar-footer">
        <div className="theme-toggle">
          <button 
            className="theme-btn"
            onClick={toggleTheme}
            title={themeLabel}
            aria-label={themeLabel}
          >
            {React.createElement(themeIcon, { size: 18 })}
            <span>{themeLabel}</span>
          </button>
        </div>
        
        <div className="version-info">
          <small>Version 2.0.0</small>
        </div>
      </footer>
    </aside>
  );
}