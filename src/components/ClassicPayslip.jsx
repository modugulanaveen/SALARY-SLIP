import React, { forwardRef, useMemo } from 'react';
import { FileText, Calendar, Banknote } from 'lucide-react';
import { formatINR, numberToWords } from '../utils/formatters';

const ClassicPayslip = forwardRef(({ employee, settings, selectedMonth, selectedYear }, ref) => {
  
  const currentDate = useMemo(() => new Date(), []);
  
  const employeeDetails = useMemo(() => [
    { label: 'Employee Name', value: employee.name || 'Employee Name' },
    { label: 'Employee ID', value: employee.employeeId || 'EMP001' },
    { label: 'Designation', value: employee.designation || 'Designation' },
    { label: 'Department', value: employee.department || 'Department' },
    { label: 'UAN Number', value: employee.uanNumber || 'Not Provided' },
    { label: 'PF Number', value: employee.pfNumber || 'Not Provided' },
  ], [employee]);

  // Get ALL earnings including custom fields
  const allEarnings = useMemo(() => {
    const standardEarnings = [
      { label: 'Basic Salary', value: employee.basic || 0 },
      { label: 'House Rent Allowance', value: employee.hra || 0 },
      { label: 'Conveyance Allowance', value: employee.conveyance || 0 },
      { label: 'Travel Allowance', value: employee.travel || 0 },
      { label: 'Medical Allowance', value: employee.medical || 0 },
      { label: 'Children Education', value: employee.childrenEducation || 0 },
      { label: 'Special Allowance', value: employee.specialAllowance || 0 },
      { label: 'Bonus/Incentive', value: employee.bonus || 0 },
      { label: 'Overtime', value: employee.overtime || 0 },
      { label: 'Other Earnings', value: employee.otherEarnings || 0 }
    ];
    
    // Add custom earnings
    const customEarnings = (employee.customFields?.earnings || []).map(field => ({
      label: field.label,
      value: employee[field.id] || 0
    }));
    
    return [...standardEarnings, ...customEarnings].filter(item => item.value > 0);
  }, [employee]);

  // Get ALL deductions including custom fields
  const allDeductions = useMemo(() => {
    const standardDeductions = [
      { label: 'Provident Fund', value: employee.pf || 0 },
      { label: 'ESI Contribution', value: employee.esi || 0 },
      { label: 'Income Tax', value: employee.tax || 0 },
      { label: 'Professional Tax', value: employee.professionalTax || 0 },
      { label: 'Loan Recovery', value: employee.loan || 0 },
      { label: 'Insurance Premium', value: employee.insurance || 0 },
      { label: 'Other Deductions', value: employee.otherDeductions || 0 }
    ];
    
    // Add custom deductions
    const customDeductions = (employee.customFields?.deductions || []).map(field => ({
      label: field.label,
      value: employee[field.id] || 0
    }));
    
    return [...standardDeductions, ...customDeductions].filter(item => item.value > 0);
  }, [employee]);

  // Summary stats
  const summary = useMemo(() => ({
    gross: employee.gross || 0,
    totalDeductions: employee.deductions || 0,
    net: employee.net || 0,
  }), [employee]);

  // Create table rows - show up to 4 main items, others in "Other" if needed
  const earningsToShow = allEarnings.slice(0, 4);
  const deductionsToShow = allDeductions.slice(0, 4);
  
  // Calculate "Other" amounts if there are more items
  const otherEarnings = allEarnings.length > 4 ? 
    allEarnings.slice(4).reduce((sum, item) => sum + item.value, 0) : 0;
  
  const otherDeductions = allDeductions.length > 4 ? 
    allDeductions.slice(4).reduce((sum, item) => sum + item.value, 0) : 0;

  return (
    <div ref={ref} className="payslip-content classic-template">
      <div className="classic-payslip">
        
        {/* Traditional Header - UNCHANGED */}
        <header className="classic-header">
          <div className="classic-company">
            <h2>{settings.companyName || 'COMPANY NAME'}</h2>
            <p className="classic-subtitle">SALARY PAYSLIP</p>
          </div>
          <div className="classic-period">
            <Calendar size={16} />
            <span>Pay Period: {selectedMonth} {selectedYear}</span>
          </div>
        </header>

        {/* Employee Details - UNCHANGED */}
        <div className="classic-details">
          {employeeDetails.map((detail, index) => (
            <div key={index} className="classic-detail-item">
              <strong>{detail.label}:</strong>
              <span>{detail.value}</span>
            </div>
          ))}
        </div>

        {/* Salary Table - UPDATED to show all earnings/deductions */}
        <table className="classic-salary-table">
          <thead>
            <tr>
              <th>EARNINGS</th>
              <th>AMOUNT (₹)</th>
              <th>DEDUCTIONS</th>
              <th>AMOUNT (₹)</th>
            </tr>
          </thead>
          <tbody>
            {/* Show up to 4 rows of earnings/deductions */}
            {[0, 1, 2, 3].map((index) => (
              <tr key={index}>
                <td>{earningsToShow[index]?.label || ''}</td>
                <td>{formatINR(earningsToShow[index]?.value || 0)}</td>
                <td>{deductionsToShow[index]?.label || ''}</td>
                <td>{formatINR(deductionsToShow[index]?.value || 0)}</td>
              </tr>
            ))}
            
            {/* Show "Other" row if there are more items */}
            {(otherEarnings > 0 || otherDeductions > 0) && (
              <tr>
                <td>Other Allowances</td>
                <td>{formatINR(otherEarnings)}</td>
                <td>Other Deductions</td>
                <td>{formatINR(otherDeductions)}</td>
              </tr>
            )}
            
            <tr className="classic-total-row">
              <td><strong>Total Earnings</strong></td>
              <td><strong>{formatINR(summary.gross)}</strong></td>
              <td><strong>Total Deductions</strong></td>
              <td><strong>{formatINR(summary.totalDeductions)}</strong></td>
            </tr>
          </tbody>
        </table>

        {/* Net Pay Section - UNCHANGED */}
        <div className="classic-netpay">
          <div className="netpay-calculation">
            <h3>NET PAYABLE AMOUNT</h3>
            <p>Gross Earnings - Total Deductions</p>
          </div>
          <div className="netpay-amount">
            {formatINR(summary.net)}
          </div>
        </div>

        {/* Amount in Words - UNCHANGED */}
        <div className="classic-amount-words">
          <strong>Amount in Words:</strong> {numberToWords(Math.floor(summary.net || 0))} Only
        </div>

        {/* Footer - UNCHANGED */}
        <footer className="classic-footer">
          <div className="footer-signature">
            <div className="signature-line"></div>
            <p>Authorized Signatory</p>
          </div>
          <div className="footer-info">
            <p>Document ID: PS-{employee.id?.slice(-8) || '00000000'}</p>
          </div>
        </footer>

      </div>
    </div>
  );
});

ClassicPayslip.displayName = "ClassicPayslip";
export default ClassicPayslip;