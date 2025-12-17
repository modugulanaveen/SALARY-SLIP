import React, { useState, useCallback, useRef } from "react";
import Papa from "papaparse";
import { computeSalary } from "../utils/salary";
import { Upload, AlertCircle, FileSpreadsheet, Download, CheckCircle } from "lucide-react";

const CSV_HEADERS = [
  // Identity & contact
  'Name','EmployeeID','Department','Designation','Email','Phone','PAN','UANNumber','PFNumber','JoinDate',
  // Attendance
  'PaidDays','LOPDays',
  // Earnings
  'Basic','HRA','Conveyance','Travel','Medical','ChildrenEducation','SpecialAllowance','Bonus','Overtime','OtherEarnings',
  // Deductions
  'PF','ESI','Tax','ProfessionalTax','Loan','Insurance','OtherDeductions',
  // Bank
  'BankName','BankAccount','IFSC'
];

// Update SAMPLE_DATA (columns in the same order as CSV_HEADERS):
const SAMPLE_DATA = [
  'John Doe', 'EMP001', 'Engineering', 'Software Engineer', 'john@company.com', '+91 9876543210', 'ABCDE1234F', '111111111111', 'MH/12345/1234567', '2025-12-01',
  '26','0',
  '50000','20000','1600','0','0','0','0','0','0',
  '1800','0','5000','200','0','0','0',
  'HDFC Bank','123456789012','HDFC0001234'
];
export default function CSVUpload({ employees = [], setEmployees }) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fileName, setFileName] = useState("");
  const [parsing, setParsing] = useState(false);
  const fileInputRef = useRef(null);

  const parseNumber = useCallback((value) => {
    if (!value || value === '') return 0;
    const cleaned = value.toString()
      .replace(/[₹,$,]/g, '')
      .replace(/\s+/g, '')
      .trim();
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
  }, []);

  const generateEmployeeId = useCallback((index) => 
    `EMP${String(employees.length + index + 1).padStart(4, '0')}`, 
    [employees.length]
  );

  const processCSVRow = useCallback((row, index) => {
    // Normalize incoming headers: lowercase + strip non-alphanumeric
    const norm = (s) => s?.toString().toLowerCase().replace(/[^a-z0-9]/g, '') || '';

    const normalizedRow = {};
    Object.keys(row).forEach(key => {
      const value = row[key];
      const k = norm(key);
      normalizedRow[k] = value === null || value === undefined || value === ''
        ? ''
        : value.toString().trim();
    });

    // Alias map for common headers to canonical field names
    const FIELD_ALIASES = {
      name: ['name','fullname','full_name'],
      employeeId: ['employeeid','empid','id'],
      department: ['department','dept'],
      designation: ['designation','position','jobtitle'],
      email: ['email','e-mail'],
      phone: ['phone','mobile','phonenumber','contact'],
      panNumber: ['pan','pannumber'],
      uanNumber: ['uan','uannumber'],
      pfNumber: ['pfnumber','pf_no','pfaccount'],
      joinDate: ['joindate','joiningdate','dateofjoining'],
      paidDays: ['paiddays','paid_days'],
      lopDays: ['lopdays','lop_days'],
      basic: ['basic','basicsalary','basicpay','salarybasic'],
      hra: ['hra','houserent','houserentallowance'],
      conveyance: ['conveyance','conveyanceallowance'],
      travel: ['travel','travelallowance'],
      medical: ['medical','medicalallowance'],
      childrenEducation: ['childreneducation','children_education','childreneducationallowance'],
      specialAllowance: ['specialallowance','special_allowance'],
      bonus: ['bonus','incentive'],
      overtime: ['overtime','over_time'],
      otherEarnings: ['other','otherearnings','otherallowances'],
      pf: ['pf','providentfund','providentfundcontribution'],
      esi: ['esi','esicontribution'],
      tax: ['tax','tds','incometax'],
      professionalTax: ['professionaltax','pt'],
      loan: ['loan','loanrecovery'],
      insurance: ['insurance','insurancepremium'],
      otherDeductions: ['otherdeductions','other_deductions'],
      bankName: ['bankname','bank'],
      bankAccount: ['bankaccount','accountno','accountnumber','account_no'],
      bankIfsc: ['ifsc','ifscode','ifsc_code']
    };

    const findFirst = (aliases) => {
      for (const a of aliases) {
        const k = norm(a);
        if (normalizedRow[k] !== undefined) return normalizedRow[k];
      }
      return undefined;
    };

    const mapped = {};
    Object.keys(FIELD_ALIASES).forEach(field => {
      const val = findFirst(FIELD_ALIASES[field]);
      if (val !== undefined) mapped[field] = val;
    });

    // Fallback/id
    const employeeId = mapped.employeeId || normalizedRow.employeeid || normalizedRow.empid || generateEmployeeId(index);

    // Collect unknown numeric columns heuristically into otherEarnings or otherDeductions
    let extraEarnings = 0;
    let extraDeductions = 0;

    Object.keys(normalizedRow).forEach(k => {
      // skip already mapped
      const already = Object.values(FIELD_ALIASES).flat().map(a => norm(a));
      if (already.includes(k)) return;
      const value = normalizedRow[k];
      if (!value) return;
      const num = parseNumber(value);
      if (num === 0) return;
      // heuristics
      if (k.includes('deduct') || k.includes('tax') || k.includes('pf') || k.includes('esi') || k.includes('loan') || k.includes('insur')) {
        extraDeductions += num;
      } else {
        extraEarnings += num;
      }
    });

    return {
      id: `EMP-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`,
      employeeId: employeeId,
      name: mapped.name || normalizedRow.name || normalizedRow.fullname || `Employee ${index + 1}`,
      department: mapped.department || 'General',
      designation: mapped.designation || 'Employee',

      // Earnings (parsed)
      basic: parseNumber(mapped.basic || normalizedRow.basic || 0),
      hra: parseNumber(mapped.hra || normalizedRow.hra || 0),
      conveyance: parseNumber(mapped.conveyance || normalizedRow.conveyance || 0),
      travel: parseNumber(mapped.travel || normalizedRow.travel || 0),
      medical: parseNumber(mapped.medical || normalizedRow.medical || 0),
      childrenEducation: parseNumber(mapped.childrenEducation || normalizedRow.childreneducation || 0),
      specialAllowance: parseNumber(mapped.specialAllowance || normalizedRow.specialallowance || 0),
      bonus: parseNumber(mapped.bonus || normalizedRow.bonus || 0),
      overtime: parseNumber(mapped.overtime || normalizedRow.overtime || 0),
      otherEarnings: parseNumber(mapped.otherEarnings || normalizedRow.other || 0) + extraEarnings,

      // Deductions (parsed)
      pf: parseNumber(mapped.pf || normalizedRow.pf || 0),
      esi: parseNumber(mapped.esi || normalizedRow.esi || 0),
      tax: parseNumber(mapped.tax || normalizedRow.tax || 0),
      professionalTax: parseNumber(mapped.professionalTax || normalizedRow.professionaltax || 200),
      loan: parseNumber(mapped.loan || normalizedRow.loan || 0),
      insurance: parseNumber(mapped.insurance || normalizedRow.insurance || 0),
      otherDeductions: parseNumber(mapped.otherDeductions || normalizedRow.otherdeductions || 0) + extraDeductions,

      bankName: mapped.bankName || normalizedRow.bankname || '',
      bankAccount: mapped.bankAccount || normalizedRow.bankaccount || '',
      bankIfsc: mapped.bankIfsc || normalizedRow.ifsc || '',

      email: mapped.email || normalizedRow.email || '',
      phone: mapped.phone || normalizedRow.phone || '',
      panNumber: mapped.panNumber || normalizedRow.pan || '',
      uanNumber: mapped.uanNumber || normalizedRow.uan || '',
      pfNumber: mapped.pfNumber || normalizedRow.pfnumber || '',

      status: 'active',
      joinDate: mapped.joinDate || normalizedRow.joindate || new Date().toISOString().split('T')[0],
      paidDays: parseInt(mapped.paidDays || normalizedRow.paiddays || '26') || 26,
      lopDays: parseInt(mapped.lopDays || normalizedRow.lopdays || '0') || 0,

      // preserve any unmapped raw values for debugging
      _raw: row,
      customFields: { earnings: [], deductions: [] }
    };
  }, [parseNumber, generateEmployeeId]);

  const handleFileParse = useCallback((results) => {
    if (results.errors.length > 0) {
      setError(`CSV parse errors: ${results.errors.map(e => e.message).join(', ')}`);
      return;
    }

    const parsed = results.data.map((row, index) => 
      computeSalary(processCSVRow(row, index))
    );

    const validEmployees = parsed.filter(emp => emp.name && emp.name !== "Employee");
    
    if (validEmployees.length === 0) {
      setError("No valid employee data found in CSV. Please check the format.");
      return;
    }

    setEmployees(prev => [...prev, ...validEmployees]);
    setSuccess(`Successfully imported ${validEmployees.length} employees`);
    
    setTimeout(() => setSuccess(""), 5000);
  }, [processCSVRow, setEmployees]);

  const handleFile = useCallback((file) => {
    setError("");
    setSuccess("");
    setParsing(true);
    setFileName(file.name);
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setParsing(false);
        handleFileParse(results);
      },
      error: (err) => {
        setParsing(false);
        setError(`CSV parse error: ${err.message}`);
      }
    });
  }, [handleFileParse]);

  const downloadTemplate = useCallback(() => {
    const csvContent = [CSV_HEADERS.join(','), SAMPLE_DATA.join(',')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employee_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }, []);

  const handleFileSelect = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) {
      setError("File size should be less than 5MB");
      return;
    }
    
    if (file.type !== 'text/csv' && !file.name.toLowerCase().endsWith('.csv')) {
      setError("Please upload a CSV file");
      return;
    }
    
    handleFile(file);
  }, [handleFile]);

  const resetFile = useCallback(() => {
    setFileName("");
    setError("");
    setSuccess("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  return (
    <div className="csv-upload-page">
      <header className="page-header">
        <div>
          <h1>Import Employees from CSV</h1>
          <p>Upload CSV file to import multiple employees at once</p>
        </div>
      </header>

      <section className="upload-section">
        <div className="upload-card">
          <div className="upload-header">
            <FileSpreadsheet size={48} />
            <h3>CSV Import</h3>
            <p>Upload a CSV file with employee data</p>
          </div>

          {error && (
            <div className="error-message" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="success-message" role="status">
              <CheckCircle size={16} />
              <span>{success}</span>
            </div>
          )}

          <div className="upload-area">
            <div className="file-upload-container">
              {parsing ? (
                <div className="file-parsing">
                  <div className="spinner" aria-label="Processing"></div>
                  <p>Processing CSV file...</p>
                </div>
              ) : fileName ? (
                <div className="file-selected">
                  <FileSpreadsheet size={24} />
                  <div>
                    <p><strong>Selected file:</strong> {fileName}</p>
                    <button className="btn-text" onClick={resetFile}>
                      Choose different file
                    </button>
                  </div>
                </div>
              ) : (
                <label className="upload-zone" htmlFor="csv-upload-input">
                  <Upload size={32} />
                  <span className="upload-title">Click to browse or drag & drop</span>
                  <span className="file-hint">CSV files only (max 5MB)</span>
                  
                  <div className="upload-button-wrapper">
                    <span className="btn btn-primary">
                      <Upload size={16} />
                      Choose File
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="csv-upload-input"
                      accept=".csv"
                      onChange={handleFileSelect}
                      style={{ display: 'none' }}
                      aria-label="Select CSV file"
                    />
                  </div>
                </label>
              )}
            </div>
          </div>

          <div className="template-section">
            <h4>CSV Format Requirements</h4>
            <div className="format-info">
              <p><strong>Required columns:</strong> Name, Basic</p>
              <p><strong>Optional columns:</strong> EmployeeID, Department, Designation, Email, Phone, PAN, UANNumber, PFNumber, JoinDate, PaidDays, LOPDays, HRA, Conveyance, Travel, Medical, ChildrenEducation, SpecialAllowance, Bonus, Overtime, OtherEarnings, PF, ESI, Tax, ProfessionalTax, Loan, Insurance, OtherDeductions, BankName, BankAccount, IFSC</p>
              <p><strong>Note:</strong> Headers are case-insensitive and can appear in any order; common aliases are supported (e.g., "BasicSalary" → Basic).</p>
            </div>
            
            <button className="btn btn-secondary" onClick={downloadTemplate}>
              <Download size={16} />
              Download Template CSV
            </button>
          </div>

          <div className="instructions">
            <h4>Instructions:</h4>
            <ol>
              <li>Download the template above</li>
              <li>Fill in employee data (at minimum: Name, Basic Salary)</li>
              <li>Save as CSV file</li>
              <li>Click "Choose File" button above to upload</li>
              <li>Imported employees can be edited later in the Employees page</li>
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}