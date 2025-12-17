import React, { useState, useCallback } from "react";
import { 
  Save, Building, Shield, CreditCard, Banknote,
  Users, Calculator, Percent, DollarSign
} from "lucide-react";

const DEFAULT_SALARY_COMPONENTS = {
  // Default components that can be enabled/disabled
  earnings: [
    { id: "basic", label: "Basic Salary", enabled: true, required: true },
    { id: "hra", label: "House Rent Allowance", enabled: true },
    { id: "conveyance", label: "Conveyance Allowance", enabled: true },
    { id: "travel", label: "Travel Allowance", enabled: false },
    { id: "medical", label: "Medical Allowance", enabled: false },
    { id: "childrenEducation", label: "Children Education", enabled: false },
    { id: "specialAllowance", label: "Special Allowance", enabled: true },
    { id: "bonus", label: "Bonus/Incentive", enabled: false },
    { id: "overtime", label: "Overtime", enabled: false },
    { id: "otherEarnings", label: "Other Earnings", enabled: true }
  ],
  deductions: [
    { id: "pf", label: "Provident Fund (PF)", enabled: true },
    { id: "esi", label: "ESI Contribution", enabled: false },
    { id: "tax", label: "Income Tax (TDS)", enabled: true },
    { id: "professionalTax", label: "Professional Tax", enabled: true },
    { id: "loan", label: "Loan Recovery", enabled: false },
    { id: "insurance", label: "Insurance Premium", enabled: false },
    { id: "otherDeductions", label: "Other Deductions", enabled: true }
  ]
};

const STATUTORY_RATES = {
  pf: { employee: 12, employer: 12, enabled: true },
  esi: { employee: 0.75, employer: 3.25, enabled: false },

  professionalTax: { amount: 200, enabled: true }
};

export default function SettingsCompany({ settings = {}, setSettings }) {
  const [localSettings, setLocalSettings] = useState({
    salaryComponents: settings.salaryComponents || DEFAULT_SALARY_COMPONENTS,
    statutoryRates: settings.statutoryRates || STATUTORY_RATES,
    companyType: settings.companyType || "private",
    defaultPaidDays: settings.defaultPaidDays || 26,
    salaryCalculation: settings.salaryCalculation || "monthly"
  });

  const handleToggleComponent = useCallback((type, id) => {
    setLocalSettings(prev => ({
      ...prev,
      salaryComponents: {
        ...prev.salaryComponents,
        [type]: prev.salaryComponents[type].map(comp =>
          comp.id === id ? { ...comp, enabled: !comp.enabled } : comp
        )
      }
    }));
  }, []);

  const handleComponentLabelChange = useCallback((type, id, label) => {
    setLocalSettings(prev => ({
      ...prev,
      salaryComponents: {
        ...prev.salaryComponents,
        [type]: prev.salaryComponents[type].map(comp =>
          comp.id === id ? { ...comp, label } : comp
        )
      }
    }));
  }, []);

  const handleRateChange = useCallback((component, field, value) => {
    setLocalSettings(prev => ({
      ...prev,
      statutoryRates: {
        ...prev.statutoryRates,
        [component]: {
          ...prev.statutoryRates[component],
          [field]: parseFloat(value) || 0
        }
      }
    }));
  }, []);

  const handleToggleStatutory = useCallback((component) => {
    setLocalSettings(prev => ({
      ...prev,
      statutoryRates: {
        ...prev.statutoryRates,
        [component]: {
          ...prev.statutoryRates[component],
          enabled: !prev.statutoryRates[component].enabled
        }
      }
    }));
  }, []);

  const handleSave = useCallback(() => {
    setSettings(prev => ({
      ...prev,
      salaryComponents: localSettings.salaryComponents,
      statutoryRates: localSettings.statutoryRates,
      companyType: localSettings.companyType,
      defaultPaidDays: localSettings.defaultPaidDays,
      salaryCalculation: localSettings.salaryCalculation
    }));
    
    // Save to localStorage
    const existingData = JSON.parse(localStorage.getItem("payrollData") || "{}");
    localStorage.setItem("payrollData", JSON.stringify({
      ...existingData,
      settings: {
        ...existingData.settings,
        salaryComponents: localSettings.salaryComponents,
        statutoryRates: localSettings.statutoryRates,
        companyType: localSettings.companyType,
        defaultPaidDays: localSettings.defaultPaidDays,
        salaryCalculation: localSettings.salaryCalculation
      }
    }));
    
    alert("Company settings saved successfully!");
  }, [localSettings, setSettings]);

  return (
    <div className="settings-company-page">
      <header className="page-header">
        <div>
          <h1>Company Payroll Configuration</h1>
          <p>Customize salary components and statutory rates for your company</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={handleSave}>
            <Save size={16} />
            Save Configuration
          </button>
        </div>
      </header>

      <div className="settings-container">
        {/* Company Type */}
        <section className="settings-section">
          <h3><Building size={18} /> Company Type</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Company Type</label>
              <select
                value={localSettings.companyType}
                onChange={(e) => setLocalSettings(prev => ({ ...prev, companyType: e.target.value }))}
              >
                <option value="private">Private Limited</option>
                <option value="public">Public Limited</option>
                <option value="llp">LLP</option>
                <option value="proprietorship">Proprietorship</option>
                <option value="partnership">Partnership</option>
                <option value="ngo">NGO/Trust</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Default Paid Days</label>
              <input
                type="number"
                value={localSettings.defaultPaidDays}
                onChange={(e) => setLocalSettings(prev => ({ ...prev, defaultPaidDays: e.target.value }))}
                min="1"
                max="31"
              />
            </div>
            
            <div className="form-group">
              <label>Salary Calculation</label>
              <select
                value={localSettings.salaryCalculation}
                onChange={(e) => setLocalSettings(prev => ({ ...prev, salaryCalculation: e.target.value }))}
              >
                <option value="monthly">Monthly</option>
                <option value="daily">Daily Rate</option>
                <option value="hourly">Hourly Rate</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
          </div>
        </section>

        {/* Salary Components Configuration */}
        <section className="settings-section">
          <h3><CreditCard size={18} /> Salary Components</h3>
          
          <div className="components-config-grid">
            <div className="earnings-config">
              <h4>Earnings Components</h4>
              <div className="components-list">
                {localSettings.salaryComponents.earnings.map((component) => (
                  <div key={component.id} className="component-item">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={component.enabled}
                        onChange={() => handleToggleComponent('earnings', component.id)}
                      />
                      <div className="component-controls">
                        <input
                          type="text"
                          value={component.label}
                          onChange={(e) => handleComponentLabelChange('earnings', component.id, e.target.value)}
                          disabled={component.required}
                          className={component.required ? "required-field" : ""}
                        />
                        {component.required && (
                          <span className="required-badge">Required</span>
                        )}
                      </div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="deductions-config">
              <h4>Deductions Components</h4>
              <div className="components-list">
                {localSettings.salaryComponents.deductions.map((component) => (
                  <div key={component.id} className="component-item">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={component.enabled}
                        onChange={() => handleToggleComponent('deductions', component.id)}
                      />
                      <div className="component-controls">
                        <input
                          type="text"
                          value={component.label}
                          onChange={(e) => handleComponentLabelChange('deductions', component.id, e.target.value)}
                        />
                      </div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Statutory Rates Configuration */}
        <section className="settings-section">
          <h3><Shield size={18} /> Statutory Rates</h3>
          
          <div className="statutory-rates-grid">
            {/* PF Configuration */}
            <div className={`rate-card ${localSettings.statutoryRates.pf.enabled ? 'enabled' : 'disabled'}`}>
              <div className="rate-header">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={localSettings.statutoryRates.pf.enabled}
                    onChange={() => handleToggleStatutory('pf')}
                  />
                  <h4>Provident Fund (PF)</h4>
                </label>
              </div>
              
              <div className="rate-fields">
                <div className="form-group">
                  <label>Employee Contribution (%)</label>
                  <div className="input-with-suffix">
                    <input
                      type="number"
                      value={localSettings.statutoryRates.pf.employee}
                      onChange={(e) => handleRateChange('pf', 'employee', e.target.value)}
                      min="0"
                      max="100"
                      step="0.01"
                      disabled={!localSettings.statutoryRates.pf.enabled}
                    />
                    <span className="suffix">%</span>
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Employer Contribution (%)</label>
                  <div className="input-with-suffix">
                    <input
                      type="number"
                      value={localSettings.statutoryRates.pf.employer}
                      onChange={(e) => handleRateChange('pf', 'employer', e.target.value)}
                      min="0"
                      max="100"
                      step="0.01"
                      disabled={!localSettings.statutoryRates.pf.enabled}
                    />
                    <span className="suffix">%</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* ESI Configuration */}
            <div className={`rate-card ${localSettings.statutoryRates.esi.enabled ? 'enabled' : 'disabled'}`}>
              <div className="rate-header">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={localSettings.statutoryRates.esi.enabled}
                    onChange={() => handleToggleStatutory('esi')}
                  />
                  <h4>ESI Contribution</h4>
                </label>
              </div>
              
              <div className="rate-fields">
                <div className="form-group">
                  <label>Employee Contribution (%)</label>
                  <div className="input-with-suffix">
                    <input
                      type="number"
                      value={localSettings.statutoryRates.esi.employee}
                      onChange={(e) => handleRateChange('esi', 'employee', e.target.value)}
                      min="0"
                      max="100"
                      step="0.01"
                      disabled={!localSettings.statutoryRates.esi.enabled}
                    />
                    <span className="suffix">%</span>
                  </div>
                </div>
                
                <div className="form-group">
                  <label>Employer Contribution (%)</label>
                  <div className="input-with-suffix">
                    <input
                      type="number"
                      value={localSettings.statutoryRates.esi.employer}
                      onChange={(e) => handleRateChange('esi', 'employer', e.target.value)}
                      min="0"
                      max="100"
                      step="0.01"
                      disabled={!localSettings.statutoryRates.esi.enabled}
                    />
                    <span className="suffix">%</span>
                  </div>
                </div>
              </div>
            </div>
            

            
            {/* Professional Tax */}
            <div className={`rate-card ${localSettings.statutoryRates.professionalTax.enabled ? 'enabled' : 'disabled'}`}>
              <div className="rate-header">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={localSettings.statutoryRates.professionalTax.enabled}
                    onChange={() => handleToggleStatutory('professionalTax')}
                  />
                  <h4>Professional Tax</h4>
                </label>
              </div>
              
              <div className="rate-fields">
                <div className="form-group">
                  <label>Amount (₹)</label>
                  <input
                    type="number"
                    value={localSettings.statutoryRates.professionalTax.amount}
                    onChange={(e) => handleRateChange('professionalTax', 'amount', e.target.value)}
                    min="0"
                    disabled={!localSettings.statutoryRates.professionalTax.enabled}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="info-note">
          <h4>Note:</h4>
          <p>These settings will be applied to all new employees. Existing employees will retain their current salary structure unless manually updated.</p>
          <p>Enabled statutory components will automatically calculate contributions based on the rates specified above.</p>
        </div>
      </div>
    </div>
  );
}