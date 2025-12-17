import React, { forwardRef, useMemo } from 'react';
import { formatINR, numberToWords } from '../utils/formatters';

const ProfessionalPayslip = forwardRef(({ 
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

  // Earnings
  const allEarnings = useMemo(() => {
    const earnings = [];
    if (employee.basic) earnings.push({ label: 'Basic Salary', value: employee.basic });
    if (employee.hra) earnings.push({ label: 'House Rent Allowance', value: employee.hra });
    if (employee.conveyance) earnings.push({ label: 'Conveyance Allowance', value: employee.conveyance });
    if (employee.travel) earnings.push({ label: 'Travel Allowance', value: employee.travel });
    if (employee.medical) earnings.push({ label: 'Medical Allowance', value: employee.medical });
    if (employee.childrenEducation) earnings.push({ label: 'Children Education', value: employee.childrenEducation });
    if (employee.specialAllowance) earnings.push({ label: 'Special Allowance', value: employee.specialAllowance });
    if (employee.bonus) earnings.push({ label: 'Bonus/Incentive', value: employee.bonus });
    if (employee.overtime) earnings.push({ label: 'Overtime', value: employee.overtime });
    if (employee.otherEarnings) earnings.push({ label: 'Other Earnings', value: employee.otherEarnings });
    
    // Custom earnings
    (employee.customFields?.earnings || []).forEach(field => {
      if (employee[field.id]) {
        earnings.push({ label: field.label, value: employee[field.id], custom: true });
      }
    });
    
    return earnings;
  }, [employee]);

  // Deductions
  const allDeductions = useMemo(() => {
    const deductions = [];
    if (employee.pf) deductions.push({ label: 'Provident Fund (PF)', value: employee.pf });
    if (employee.esi) deductions.push({ label: 'ESI Contribution', value: employee.esi });
    if (employee.tax) deductions.push({ label: 'Income Tax (TDS)', value: employee.tax });
    if (employee.professionalTax) deductions.push({ label: 'Professional Tax', value: employee.professionalTax });
    if (employee.loan) deductions.push({ label: 'Loan Recovery', value: employee.loan });
    if (employee.insurance) deductions.push({ label: 'Insurance Premium', value: employee.insurance });
    if (employee.otherDeductions) deductions.push({ label: 'Other Deductions', value: employee.otherDeductions });
    
    // Custom deductions
    (employee.customFields?.deductions || []).forEach(field => {
      if (employee[field.id]) {
        deductions.push({ label: field.label, value: employee[field.id], custom: true });
      }
    });
    
    return deductions;
  }, [employee]);

  // Summary
  const summary = useMemo(() => ({
    gross: employee.gross || 0,
    totalDeductions: employee.deductions || 0,
    net: employee.net || 0,
    paidDays: employee.paidDays || 26,
    lopDays: employee.lopDays || 0
  }), [employee]);

  return (
    <div ref={ref} className="payslip-content professional-payslip-clean">
      <div className="payslip-wrapper">
        
        {/* Header */}
        <header className="payslip-header">
          <div className="company-section">
            <div className="company-name">
              <h1>{settings.companyName || 'YOUR COMPANY NAME'}</h1>
              <p className="company-address">{settings.address || 'Company Address'}</p>
            </div>
           
          </div>
          
          <div className="payslip-title">
            <h2>SALARY PAYSLIP</h2>
            <div className="pay-period">
              For the month of <strong>{selectedMonth} {selectedYear}</strong>
            </div>
            
          </div>
        </header>

        {/* Employee Details */}
        <section className="employee-section">
          <table className="employee-details-table">
            <tbody>
              <tr>
                <th>Employee Name:</th>
                <td>{employee.name || 'Employee Name'}</td>
                <th>Employee ID:</th>
                <td>{employee.employeeId || 'EMP001'}</td>
              </tr>
              <tr>
                <th>Designation:</th>
                <td>{employee.designation || 'Designation'}</td>
                <th>Department:</th>
                <td>{employee.department || 'Department'}</td>
              </tr>
              <tr>
                <th>Date of Joining:</th>
                <td>{formatDate(employee.joinDate) || '01/01/2023'}</td>
                <th>PAN Number:</th>
                <td>{employee.panNumber || 'ABCDE1234F'}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Bank & Statutory Details */}
        <section className="bank-section">
          <table className="bank-details-table">
            <tbody>
              <tr>
                <th>Bank Name:</th>
                <td>{employee.bankName || 'Bank Name'}</td>
                <th>Account Number:</th>
                <td>{employee.bankAccount || 'XXXX-XXXX-XXXX'}</td>
              </tr>
              <tr>
                <th>IFSC Code:</th>
                <td>{employee.bankIfsc || 'IFSC0000XXX'}</td>
                <th>UAN Number:</th>
                <td>{employee.uanNumber || '111111111111'}</td>
              </tr>
              <tr>
                <th>PF Number:</th>
                <td>{employee.pfNumber || 'PF/12345/1234567'}</td>
                {employee.esiNumber && (
                  <>
                    <th>ESI Number:</th>
                    <td>{employee.esiNumber}</td>
                  </>
                )}
              </tr>
            </tbody>
          </table>
        </section>

        {/* Attendance */}
        <section className="attendance-section">
          <h3>Attendance Summary</h3>
          <div className="attendance-summary">
            <div className="att-item">
              <span>Total Working Days:</span>
              <strong>26</strong>
            </div>
            <div className="att-item">
              <span>Paid Days:</span>
              <strong>{summary.paidDays}</strong>
            </div>
            <div className="att-item">
              <span>Loss of Pay Days:</span>
              <strong>{summary.lopDays}</strong>
            </div>
          </div>
        </section>

        {/* Salary Table */}
        <section className="salary-section">
          <h3>Salary Details</h3>
          <div className="salary-table-container">
            <table className="salary-table">
              <thead>
                <tr>
                  <th>EARNINGS</th>
                  <th>AMOUNT (₹)</th>
                  <th>DEDUCTIONS</th>
                  <th>AMOUNT (₹)</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: Math.max(allEarnings.length, allDeductions.length) }).map((_, index) => (
                  <tr key={index}>
                    <td>{allEarnings[index]?.label || ''}</td>
                    <td>{allEarnings[index]?.value ? formatINR(allEarnings[index].value) : ''}</td>
                    <td>{allDeductions[index]?.label || ''}</td>
                    <td>{allDeductions[index]?.value ? formatINR(allDeductions[index].value) : ''}</td>
                  </tr>
                ))}
                <tr className="total-row">
                  <td><strong>Total Earnings</strong></td>
                  <td><strong>{formatINR(summary.gross)}</strong></td>
                  <td><strong>Total Deductions</strong></td>
                  <td><strong>{formatINR(summary.totalDeductions)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Net Salary */}
        <section className="net-salary-section">
          <div className="net-salary-container">
            <div className="net-calculation">
              <div className="calculation-formula">
                <span>Gross Earnings - Total Deductions = Net Payable</span>
                <span>{formatINR(summary.gross)} - {formatINR(summary.totalDeductions)} = {formatINR(summary.net)}</span>
              </div>
              <div className="amount-in-words">
                <strong>Amount in Words:</strong> {numberToWords(Math.floor(summary.net))} Only
              </div>
            </div>
            <div className="net-amount-display">
              <div className="net-label">NET PAYABLE AMOUNT</div>
              <div className="net-amount">{formatINR(summary.net)}</div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="payslip-footer">
          <div className="signature-section">
            <div className="signature-area">
              <div className="signature-line"></div>
              <div className="signature-details">
                <p className="signatory">{settings.authorizedSignatory || 'Authorized Signatory'}</p>
                <p className="designation">{settings.signatureTitle || 'Director'}</p>
                <p className="company">{settings.companyName || 'Your Company'}</p>
              </div>
            </div>
          </div>
          
          <div className="footer-notes">
            <p>This is a computer generated payslip and does not require signature.</p>
            <p>Please retain this document for your records.</p>
          </div>
        </footer>

      </div>
    </div>
  );
});

ProfessionalPayslip.displayName = "ProfessionalPayslip";
export default ProfessionalPayslip;