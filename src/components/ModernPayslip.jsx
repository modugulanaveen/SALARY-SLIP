import React, { forwardRef, useMemo } from 'react';
import { 
  Building, Calendar, User, CreditCard, Banknote, Shield, 
  FileText, Mail, Phone, MapPin, DollarSign, TrendingUp,
  Percent, CheckCircle
} from 'lucide-react';
import { formatINR, numberToWords } from '../utils/formatters';

const ModernPayslip = forwardRef(({ 
  employee = {}, 
  settings = {}, 
  selectedMonth = '', 
  selectedYear = '' 
}, ref) => {
  
  const currentDate = useMemo(() => new Date(), []);
  
  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
    } catch {
      return dateString;
    }
  };

  // Get all earnings
  const allEarnings = useMemo(() => {
    const standardEarnings = [
      { label: 'Basic Salary', value: employee.basic || 0, color: '#2563eb' },
      { label: 'House Rent Allowance', value: employee.hra || 0, color: '#059669' },
      { label: 'Conveyance Allowance', value: employee.conveyance || 0, color: '#7c3aed' },
      { label: 'Travel Allowance', value: employee.travel || 0, color: '#0d9488' },
      { label: 'Medical Allowance', value: employee.medical || 0, color: '#dc2626' },
      { label: 'Children Education', value: employee.childrenEducation || 0, color: '#d97706' },
      { label: 'Special Allowance', value: employee.specialAllowance || 0, color: '#0891b2' },
      { label: 'Bonus/Incentive', value: employee.bonus || 0, color: '#10b981' },
      { label: 'Overtime', value: employee.overtime || 0, color: '#ea580c' },
      { label: 'Other Earnings', value: employee.otherEarnings || 0, color: '#6b7280' }
    ].filter(item => item.value > 0);
    
    const customEarnings = (employee.customFields?.earnings || []).map(field => ({
      label: field.label,
      value: employee[field.id] || 0,
      color: '#8b5cf6',
      custom: true
    })).filter(item => item.value > 0);
    
    return [...standardEarnings, ...customEarnings];
  }, [employee]);

  // Get all deductions
  const allDeductions = useMemo(() => {
    const standardDeductions = [
      { label: 'Provident Fund (PF)', value: employee.pf || 0, color: '#2563eb' },
      { label: 'ESI Contribution', value: employee.esi || 0, color: '#0d9488' },
      { label: 'Income Tax (TDS)', value: employee.tax || 0, color: '#dc2626' },
      { label: 'Professional Tax', value: employee.professionalTax || 0, color: '#d97706' },
      { label: 'Loan Recovery', value: employee.loan || 0, color: '#7c3aed' },
      { label: 'Insurance Premium', value: employee.insurance || 0, color: '#0891b2' },
      { label: 'Other Deductions', value: employee.otherDeductions || 0, color: '#6b7280' }
    ].filter(item => item.value > 0);
    
    const customDeductions = (employee.customFields?.deductions || []).map(field => ({
      label: field.label,
      value: employee[field.id] || 0,
      color: '#ef4444',
      custom: true
    })).filter(item => item.value > 0);
    
    return [...standardDeductions, ...customDeductions];
  }, [employee]);

  // Summary stats
  const summary = useMemo(() => ({
    gross: employee.gross || 0,
    totalDeductions: employee.deductions || 0,
    net: employee.net || 0,
    paidDays: employee.paidDays || 26,
    lopDays: employee.lopDays || 0
  }), [employee]);

  return (
    <div ref={ref} className="payslip-content modern-payslip-clean">
      <div className="clean-payslip">
        
        {/* Header */}
        <header className="clean-header">
          <div className="company-info">
            {settings.logoDataUrl ? (
              <img 
                src={settings.logoDataUrl} 
                alt="Company Logo" 
                className="company-logo" 
              />
            ) : (
              <div className="company-logo-placeholder">
                <Building size={36} />
              </div>
            )}
            <div className="company-details">
              <h2>{settings.companyName || 'Your Company'}</h2>
              <p className="company-address">{settings.address || 'Company Address'}</p>
              {settings.email && <p className="company-email"><Mail size={12} /> {settings.email}</p>}
              {settings.phone && <p className="company-phone"><Phone size={12} /> {settings.phone}</p>}
            </div>
          </div>
          
          <div className="payslip-title">
            <h1>SALARY PAYSLIP</h1>
            <div className="pay-period">
              <Calendar size={14} />
              <span>For the month of <strong>{selectedMonth} {selectedYear}</strong></span>
            </div>
            <div className="document-info">
              <p>Generated on: {currentDate.toLocaleDateString('en-IN')}</p>
              <p>ID: {employee.employeeId || 'EMP001'}</p>
            </div>
          </div>
        </header>

        <div className="section-divider"></div>

        {/* Employee Details */}
        <section className="employee-details">
          <div className="section-title">
            <User size={16} />
            <h3>EMPLOYEE DETAILS</h3>
          </div>
          
          <div className="details-grid">
            <div className="detail-row">
              <span className="detail-label">Employee Name</span>
              <span className="detail-value">{employee.name || 'Employee Name'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Employee ID</span>
              <span className="detail-value">{employee.employeeId || 'EMP001'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Designation</span>
              <span className="detail-value">{employee.designation || 'Designation'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Department</span>
              <span className="detail-value">{employee.department || 'Department'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Date of Joining</span>
              <span className="detail-value">{formatDate(employee.joinDate) || '01/01/2023'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">PAN Number</span>
              <span className="detail-value">{employee.panNumber || 'ABCDE1234F'}</span>
            </div>
          </div>
        </section>

        {/* Bank & Statutory Details */}
        <section className="bank-statutory">
          <div className="section-title">
            <Shield size={16} />
            <h3>BANK & STATUTORY DETAILS</h3>
          </div>
          
          <div className="details-grid">
            <div className="detail-row">
              <span className="detail-label">Bank Name</span>
              <span className="detail-value">{employee.bankName || 'Bank Name'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Account Number</span>
              <span className="detail-value">{employee.bankAccount || 'XXXX-XXXX-XXXX'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">IFSC Code</span>
              <span className="detail-value">{employee.bankIfsc || 'IFSC0000XXX'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">UAN Number</span>
              <span className="detail-value">{employee.uanNumber || '111111111111'}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">PF Number</span>
              <span className="detail-value">{employee.pfNumber || 'PF/12345/1234567'}</span>
            </div>
            {employee.esiNumber && (
              <div className="detail-row">
                <span className="detail-label">ESI Number</span>
                <span className="detail-value">{employee.esiNumber}</span>
              </div>
            )}
          </div>
        </section>

        {/* Salary Breakdown */}
        <section className="salary-breakdown">
          <div className="section-title">
            <CreditCard size={16} />
            <h3>SALARY BREAKDOWN</h3>
          </div>
          
          <div className="breakdown-grid">
            {/* Earnings */}
            <div className="earnings-section">
              <h4 className="subsection-title">EARNINGS</h4>
              {allEarnings.map((earning, index) => (
                <div key={index} className="salary-item">
                  <span className="item-label">{earning.label}</span>
                  <span className="item-amount">{formatINR(earning.value)}</span>
                </div>
              ))}
              <div className="salary-total">
                <span className="total-label">Total Earnings</span>
                <span className="total-amount">{formatINR(summary.gross)}</span>
              </div>
            </div>
            
            {/* Deductions */}
            <div className="deductions-section">
              <h4 className="subsection-title">DEDUCTIONS</h4>
              {allDeductions.map((deduction, index) => (
                <div key={index} className="salary-item">
                  <span className="item-label">{deduction.label}</span>
                  <span className="item-amount">{formatINR(deduction.value)}</span>
                </div>
              ))}
              <div className="salary-total">
                <span className="total-label">Total Deductions</span>
                <span className="total-amount">{formatINR(summary.totalDeductions)}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Attendance Summary */}
        <section className="attendance-summary">
          <div className="section-title">
            <Calendar size={16} />
            <h3>ATTENDANCE SUMMARY</h3>
          </div>
          
          <div className="attendance-grid">
            <div className="attendance-item">
              <span className="att-label">Total Working Days</span>
              <span className="att-value">26</span>
            </div>
            <div className="attendance-item">
              <span className="att-label">Paid Days</span>
              <span className="att-value paid">{summary.paidDays}</span>
            </div>
            <div className="attendance-item">
              <span className="att-label">Loss of Pay Days</span>
              <span className="att-value lop">{summary.lopDays}</span>
            </div>
          </div>
        </section>

        {/* Net Salary */}
        <section className="net-salary">
          <div className="net-amount">
            <div className="net-label">
              <h3>NET PAYABLE AMOUNT</h3>
              <p>Gross Earnings - Total Deductions</p>
              <div className="amount-words">
                <strong>In Words:</strong> {numberToWords(Math.floor(summary.net))} Only
              </div>
            </div>
            <div className="net-display">
              <div className="net-figure">{formatINR(summary.net)}</div>
              <div className="net-subtitle">Net Salary</div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="payslip-footer">
          <div className="signature-section">
            <div className="signature-line"></div>
            <div className="signatory-details">
              <p className="signatory-name">{settings.authorizedSignatory || 'Authorized Signatory'}</p>
              <p className="signatory-title">{settings.signatureTitle || 'Director'}</p>
              <p className="company-name">{settings.companyName || 'Your Company'}</p>
            </div>
          </div>
          
          <div className="footer-note">
            <p>
              <strong>Note:</strong> This is a computer generated payslip and does not require signature.
              Please keep this payslip for your records.
            </p>
          </div>
        </footer>

      </div>
    </div>
  );
});

ModernPayslip.displayName = "ModernPayslip";
export default ModernPayslip;