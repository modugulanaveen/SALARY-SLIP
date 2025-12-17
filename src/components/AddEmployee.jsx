import React, { useState, useCallback, useMemo } from "react";
import { Save, UserPlus, Banknote, Calculator, Shield, Plus, Minus } from "lucide-react";
import { computeSalary } from "../utils/salary";

const DEPARTMENTS = [
  "Engineering", "Sales", "Marketing", "HR", 
  "Finance", "Operations", "Support", "Management", "General"
];

const BANK_NAMES = [
  "State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank",
  "Kotak Mahindra Bank", "Punjab National Bank", "Bank of Baroda", "Other"
];

// Customizable salary components
const DEFAULT_EARNINGS = [
  { id: "basic", label: "Basic Salary", value: "", editable: true, required: true },
  { id: "hra", label: "House Rent Allowance (HRA)", value: "", editable: true },
  { id: "conveyance", label: "Conveyance Allowance", value: "", editable: true },
  { id: "travel", label: "Travel Allowance", value: "", editable: true },
  { id: "medical", label: "Medical Allowance", value: "", editable: true },
  { id: "childrenEducation", label: "Children Education Allowance", value: "", editable: true },
  { id: "specialAllowance", label: "Special Allowance", value: "", editable: true },
  { id: "bonus", label: "Bonus/Incentive", value: "", editable: true },
  { id: "overtime", label: "Overtime", value: "", editable: true },
  { id: "otherEarnings", label: "Other Earnings", value: "", editable: true }
];

const DEFAULT_DEDUCTIONS = [
  { id: "pf", label: "Provident Fund (PF)", value: "", editable: true },
  { id: "esi", label: "ESI Contribution", value: "", editable: true },
  { id: "tax", label: "Income Tax (TDS)", value: "", editable: true },
  { id: "professionalTax", label: "Professional Tax", value: "200", editable: true },
  { id: "loan", label: "Loan Recovery", value: "", editable: true },
  { id: "insurance", label: "Insurance Premium", value: "", editable: true },
  { id: "otherDeductions", label: "Other Deductions", value: "", editable: true }
];

const INITIAL_FORM_DATA = {
  // Personal Details
  name: "",
  employeeId: "",
  department: "",
  designation: "",
  email: "",
  phone: "",
  
  // Salary Details
  paidDays: "26",
  lopDays: "0",
  
  // Bank Details
  bankName: "",
  bankAccount: "",
  bankIfsc: "",
  
  // Statutory Details
  panNumber: "",
  uanNumber: "",
  pfNumber: "",
  esiNumber: "",
  joinDate: "",
  
  // Custom salary components (will be populated from DEFAULT_EARNINGS/DEDUCTIONS)
};

export default function AddEmployee({ employees = [], setEmployees, settings = {} }) {
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [earnings, setEarnings] = useState(DEFAULT_EARNINGS);
  const [deductions, setDeductions] = useState(DEFAULT_DEDUCTIONS);
  const [customFields, setCustomFields] = useState({
    customEarnings: [],
    customDeductions: []
  });

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'panNumber' || name === 'bankIfsc' ? value.toUpperCase() : value 
    }));
  }, []);

  const handleSalaryComponentChange = useCallback((type, id, value) => {
    // sanitize common formatting (remove commas/whitespace)
    const sanitized = value?.toString().replace(/[,\s]/g, '');

    if (type === 'earning') {
      setEarnings(prev => prev.map(item => 
        item.id === id ? { ...item, value: sanitized } : item
      ));
    } else {
      setDeductions(prev => prev.map(item => 
        item.id === id ? { ...item, value: sanitized } : item
      ));
    }
  }, []);

  // Normalize value on blur to avoid floating precision issues
  const normalizeSalaryComponent = useCallback((type, id) => {
    if (type === 'earning') {
      setEarnings(prev => prev.map(item => {
        if (item.id !== id) return item;
        const num = Math.round(Number(item.value) || 0);
        return { ...item, value: num === 0 ? '' : String(num) };
      }));
    } else {
      setDeductions(prev => prev.map(item => {
        if (item.id !== id) return item;
        const num = Math.round(Number(item.value) || 0);
        return { ...item, value: num === 0 ? '' : String(num) };
      }));
    }
  }, []);

  // Advance focus to next input on Enter
  const handleEnterAdvance = useCallback((e) => {
    if (e.key !== 'Enter') return;
    const form = e.target?.form;
    if (!form) return;
    const elements = Array.from(form.elements).filter(el => {
      if (!el) return false;
      if (el.disabled) return false;
      if (el.type === 'hidden') return false;
      if (el.tagName === 'BUTTON' || el.type === 'button') return false;
      // ensure visible
      if (el.offsetParent === null) return false;
      return true;
    });
    const idx = elements.indexOf(e.target);
    for (let i = idx + 1; i < elements.length; i++) {
      const el = elements[i];
      if (el && el.focus) {
        el.focus();
        if (el.select) el.select();
        e.preventDefault();
        return;
      }
    }
    // no next element: allow Enter to submit the form
  }, []);

  const addCustomField = useCallback((type) => {
    const fieldName = window.prompt(`Enter name for new ${type}:`);
    if (!fieldName) return;
    
    const newField = {
      id: `custom_${Date.now()}`,
      label: fieldName,
      value: "",
      editable: true,
      custom: true
    };
    
    if (type === 'earning') {
      setCustomFields(prev => ({
        ...prev,
        customEarnings: [...prev.customEarnings, newField]
      }));
    } else {
      setCustomFields(prev => ({
        ...prev,
        customDeductions: [...prev.customDeductions, newField]
      }));
    }
  }, []);

  const removeCustomField = useCallback((type, id) => {
    if (type === 'earning') {
      setCustomFields(prev => ({
        ...prev,
        customEarnings: prev.customEarnings.filter(field => field.id !== id)
      }));
    } else {
      setCustomFields(prev => ({
        ...prev,
        customDeductions: prev.customDeductions.filter(field => field.id !== id)
      }));
    }
  }, []);

  const generateEmployeeId = useCallback(() => 
    `EMP${String(employees.length + 1).padStart(4, '0')}`, 
    [employees.length]
  );

  const handleSubmit = useCallback((e) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      alert("Please enter employee name");
      return;
    }
    
    // Collect all salary components
    const allEarnings = [...earnings, ...customFields.customEarnings];
    const allDeductions = [...deductions, ...customFields.customDeductions];
    
    // Create salary object
    const salaryData = {};
    allEarnings.forEach(item => {
      salaryData[item.id] = Math.round(Number(item.value) || 0);
    });
    allDeductions.forEach(item => {
      salaryData[item.id] = Math.round(Number(item.value) || 0);
    });

    // Prepare employee data
    const employeePayload = {
      name: formData.name.trim(),
      employeeId: formData.employeeId || generateEmployeeId(),
      department: formData.department || "General",
      designation: formData.designation || "Employee",
      email: formData.email || "",
      phone: formData.phone || "",
      
      // Salary components
      ...salaryData,
      
      paidDays: parseInt(formData.paidDays) || 26,
      lopDays: parseInt(formData.lopDays) || 0,
      
      // Bank details
      bankName: formData.bankName || "",
      bankAccount: formData.bankAccount || "",
      bankIfsc: formData.bankIfsc || "",
      
      // Statutory details
      panNumber: formData.panNumber || "",
      uanNumber: formData.uanNumber || "",
      pfNumber: formData.pfNumber || "",
      esiNumber: formData.esiNumber || "",
      
      joinDate: formData.joinDate || new Date().toISOString().split('T')[0],
      status: "active",
      
      // Store custom field metadata
      customFields: {
        earnings: customFields.customEarnings.map(f => ({ id: f.id, label: f.label })),
        deductions: customFields.customDeductions.map(f => ({ id: f.id, label: f.label }))
      }
    };

    // Compute salary
    const computedEmployee = computeSalary(employeePayload);
    const newEmployee = {
      ...computedEmployee,
      id: `EMP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };

    // Add to employees list
    setEmployees(prev => [...prev, newEmployee]);
    
    // Reset form
    setFormData(INITIAL_FORM_DATA);
    setEarnings(DEFAULT_EARNINGS);
    setDeductions(DEFAULT_DEDUCTIONS);
    setCustomFields({ customEarnings: [], customDeductions: [] });
    
    alert("Employee added successfully!");
  }, [formData, earnings, deductions, customFields, employees.length, setEmployees, generateEmployeeId]);

  const formSections = useMemo(() => [
    {
      title: "Personal Details",
      fields: [
        { name: "name", label: "Full Name *", type: "text", placeholder: "John Doe", required: true },
        { name: "employeeId", label: "Employee ID", type: "text", placeholder: "EMP001" },
        { name: "department", label: "Department", type: "select", options: DEPARTMENTS },
        { name: "designation", label: "Designation", type: "text", placeholder: "Software Engineer" },
        { name: "email", label: "Email Address", type: "email", placeholder: "john@company.com" },
        { name: "phone", label: "Phone Number", type: "tel", placeholder: "+91 9876543210" }
      ]
    },
    {
      title: "Salary Details",
      icon: Calculator,
      customComponent: (
        <div className="salary-components-section">
          <div className="salary-components-grid">
            {/* Earnings */}
            <div className="earnings-section">
              <div className="section-header">
                <h4>Earnings</h4>
                <button 
                  type="button" 
                  className="btn btn-sm btn-outline"
                  onClick={() => addCustomField('earning')}
                >
                  <Plus size={14} /> Add Custom
                </button>
              </div>
              
              <div className="salary-fields">
                {earnings.map((item) => (
                  <div key={item.id} className="salary-field">
                    <label>{item.label}{item.required && ' *'}</label>
                    <input
                      type="number"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={item.value}
                      onChange={(e) => handleSalaryComponentChange('earning', item.id, e.target.value)}
                      onBlur={() => normalizeSalaryComponent('earning', item.id)}
                      onKeyDown={handleEnterAdvance}
                      placeholder="0"
                      min="0"
                      step="1"
                      required={item.required}
                    />
                  </div>
                ))}
                
                {customFields.customEarnings.map((item) => (
                  <div key={item.id} className="salary-field custom-field">
                    <div className="field-header">
                      <label>{item.label}</label>
                      <button 
                        type="button"
                        className="icon-btn danger btn-sm"
                        onClick={() => removeCustomField('earning', item.id)}
                        title="Remove"
                      >
                        <Minus size={14} />
                      </button>
                    </div>
                    <input
                      type="number"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={item.value}
                      onChange={(e) => handleSalaryComponentChange('earning', item.id, e.target.value)}
                      onBlur={() => normalizeSalaryComponent('earning', item.id)}
                      onKeyDown={handleEnterAdvance}
                      placeholder="0"
                      min="0"
                      step="1"
                    />
                  </div>
                ))}
              </div>
            </div>
            
            {/* Deductions */}
            <div className="deductions-section">
              <div className="section-header">
                <h4>Deductions</h4>
                <button 
                  type="button" 
                  className="btn btn-sm btn-outline"
                  onClick={() => addCustomField('deduction')}
                >
                  <Plus size={14} /> Add Custom
                </button>
              </div>
              
              <div className="salary-fields">
                {deductions.map((item) => (
                  <div key={item.id} className="salary-field">
                    <label>{item.label}</label>
                    <input
                      type="number"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={item.value}
                      onChange={(e) => handleSalaryComponentChange('deduction', item.id, e.target.value)}
                      onBlur={() => normalizeSalaryComponent('deduction', item.id)}                      onKeyDown={handleEnterAdvance}                      placeholder="0"
                      min="0"
                      step="1"
                    />
                  </div>
                ))}
                
                {customFields.customDeductions.map((item) => (
                  <div key={item.id} className="salary-field custom-field">
                    <div className="field-header">
                      <label>{item.label}</label>
                      <button 
                        type="button"
                        className="icon-btn danger btn-sm"
                        onClick={() => removeCustomField('deduction', item.id)}
                        title="Remove"
                      >
                        <Minus size={14} />
                      </button>
                    </div>
                    <input
                      type="number"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={item.value}
                      onChange={(e) => handleSalaryComponentChange('deduction', item.id, e.target.value)}
                      onBlur={() => normalizeSalaryComponent('deduction', item.id)}
                      onKeyDown={handleEnterAdvance}
                      placeholder="0"
                      min="0"
                      step="1"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="attendance-section">
            <div className="form-row">
              <div className="form-group">
                <label>Paid Days *</label>
                <input
                  type="number"
                  name="paidDays"
                  value={formData.paidDays}
                  onChange={handleChange}                  onKeyDown={handleEnterAdvance}                  min="0"
                  max="31"
                  required
                />
              </div>
              <div className="form-group">
                <label>LOP Days</label>
                <input
                  type="number"
                  name="lopDays"
                  value={formData.lopDays}
                  onChange={handleChange}
                  onKeyDown={handleEnterAdvance}
                  min="0"
                  max="31"
                />
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Bank Details",
      icon: Banknote,
      fields: [
        { name: "bankName", label: "Bank Name", type: "select", options: BANK_NAMES },
        { name: "bankAccount", label: "Account No", type: "text" },
        { name: "bankIfsc", label: "IFSC", type: "text", transform: 'uppercase' }
      ]
    },
    {
      title: "Statutory Details",
      icon: Shield,
      fields: [
        { name: "panNumber", label: "PAN Number", type: "text", placeholder: "ABCDE1234F", transform: 'uppercase' },
        { name: "uanNumber", label: "UAN Number", type: "text", placeholder: "111111111111" },
        { name: "pfNumber", label: "PF Number", type: "text", placeholder: "MH/12345/1234567" },
        { name: "esiNumber", label: "ESI Number", type: "text", placeholder: "ESI Number" },
        { name: "joinDate", label: "Date of Joining", type: "date" }
      ]
    }
  ], [formData, earnings, deductions, customFields, handleChange, handleSalaryComponentChange, addCustomField, removeCustomField]);

  return (
    <div className="add-employee-page">
      <header className="page-header">
        <div>
          <h1><UserPlus size={24} /> Add New Employee</h1>
          <p>Enter complete employee details including custom salary components</p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="employee-form">
        {formSections.map((section) => (
          <section key={section.title} className="form-section">
            <h3>
              {section.icon && <section.icon size={16} />}
              {section.title}
            </h3>
            
            {section.customComponent ? (
              section.customComponent
            ) : (
              <div className="form-row">
                {section.fields.map((field) => (
                  <div key={field.name} className="form-group">
                    <label>{field.label}</label>
                    {field.type === 'select' ? (
                      <select
                        name={field.name}
                        value={formData[field.name] || ""}
                        onChange={handleChange}
                        onKeyDown={handleEnterAdvance}
                        required={field.required}
                      >
                        <option value="">Select {field.label}</option>
                        {field.options.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={field.type}
                        name={field.name}
                        value={formData[field.name] || ""}
                        onChange={handleChange}
                        onKeyDown={handleEnterAdvance}
                        placeholder={field.placeholder}
                        required={field.required}
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        style={field.transform ? { textTransform: field.transform } : {}}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary btn-lg">
            <Save size={16} /> Save Employee
          </button>
        </div>
      </form>
    </div>
  );
}