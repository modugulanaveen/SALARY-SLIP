import React, { useState, useEffect, useCallback, useMemo } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import Employees from "./components/Employees";
import AddEmployee from "./components/AddEmployee";
import PayslipGenerator from "./components/PayslipGenerator";
import CSVUpload from "./components/CSVUpload";
import Settings from "./components/Settings";
import "./App.css";
import SettingsCompany from "./components/SettingsCompany";
const INITIAL_SETTINGS = {
  companyName: "Your Company Name",
  address: "123 Business Street, City, State - PIN",
  logoDataUrl: null,
  panNumber: "ABCDE1234F",
  tanNumber: "BLRA12345F",
  email: "hr@company.com",
  phone: "+91 1234567890",
  authorizedSignatory: "Director",
  signatureTitle: "Authorized Signatory",
  signatureImage: null,
  maxPayrollYear: new Date().getFullYear() + 5
};

const PAGES = {
  dashboard: Dashboard,
  employees: Employees,
  addEmployee: AddEmployee,
  payslips: PayslipGenerator,
  upload: CSVUpload,
  settings: Settings,
  companySettings: SettingsCompany // Add this
};

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [employees, setEmployees] = useState([]);
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [darkMode, setDarkMode] = useState(false);

  // Memoized app data
  const appData = useMemo(() => ({ employees, settings, darkMode }), [employees, settings, darkMode]);

  // Load from localStorage
  useEffect(() => {
    const savedData = localStorage.getItem("payrollData");
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        setEmployees(data.employees || []);
        setSettings(data.settings || INITIAL_SETTINGS);
        setDarkMode(data.darkMode || false);
      } catch (error) {
        console.error("Error loading data:", error);
        localStorage.removeItem("payrollData");
      }
    }
  }, []);

  // Handle hash-based routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.substring(1) || "dashboard";
      if (PAGES[hash]) {
        setPage(hash);
      } else {
        setPage("dashboard");
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    handleHashChange();

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Save to localStorage with debouncing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      localStorage.setItem("payrollData", JSON.stringify(appData));
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [appData]);

  // Get current page component
  const CurrentPage = useMemo(() => PAGES[page] || Dashboard, [page]);

  return (
    <div className={`app-container ${darkMode ? "dark" : ""}`}>
      <Sidebar 
        page={page} 
        darkMode={darkMode} 
        setDarkMode={setDarkMode} 
      />
      
      <main className="main-content">
        <CurrentPage 
          employees={employees} 
          setEmployees={setEmployees} 
          settings={settings} 
          setSettings={setSettings} 
        />
      </main>
    </div>
  );
}