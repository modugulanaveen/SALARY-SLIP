import React, { useRef, useState, useMemo, useCallback, useEffect } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Download, Calendar, Layout, FileText, TrendingUp } from "lucide-react";

import ModernPayslip from "./ModernPayslip";
import ClassicPayslip from "./ClassicPayslip";
import ProfessionalPayslip from "./ProfessionalPayslip";

const TEMPLATES = [
  { 
    id: 'professional', 
    name: 'Professional', 
    description: 'Clean corporate design with all details',
    color: '#2563eb',
    icon: <FileText size={24} />
  },
  { 
    id: 'modern', 
    name: 'Modern', 
    description: 'Contemporary design with smart layout',
    color: '#10b981',
    icon: <TrendingUp size={24} />
  },
  { 
    id: 'classic', 
    name: 'Classic', 
    description: 'Traditional payslip format',
    color: '#f59e0b',
    icon: <Calendar size={24} />
  }
];

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;

export default function PayslipGenerator({ employees = [], settings = {} }) {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toLocaleString('default', { month: 'long' })
  );
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('professional'); // Changed default
  const [showTemplates, setShowTemplates] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  // Use stable id-based refs to avoid issues when employee ordering changes
  const payslipRefs = useRef({});

  useEffect(() => {
    // Cleanup refs for removed employees to avoid stale references
    const existingIds = new Set(employees.map(e => e.id));
    Object.keys(payslipRefs.current).forEach(id => {
      if (!existingIds.has(id)) delete payslipRefs.current[id];
    });
  }, [employees]);

  // Get months for selected year
  const months = useMemo(() => {
    const now = new Date();
    const monthsCount = selectedYear === now.getFullYear() ? now.getMonth() + 1 : 12;
    return Array.from({ length: monthsCount }, (_, i) => 
      new Date(selectedYear, i).toLocaleString('default', { month: 'long' })
    ).reverse();
  }, [selectedYear]);

  // Toggle employee selection
  const toggleEmployeeSelection = useCallback((employeeId) => {
    setSelectedEmployees(prev => 
      prev.includes(employeeId) 
        ? prev.filter(id => id !== employeeId)
        : [...prev, employeeId]
    );
  }, []);

  const toggleAllEmployees = useCallback(() => {
    setSelectedEmployees(prev => 
      prev.length === employees.length ? [] : employees.map(emp => emp.id)
    );
  }, [employees]);

  // Render payslip based on selected template
  const renderPayslip = useCallback((employee) => {
    const templateComponents = {
      professional: ProfessionalPayslip,
      classic: ClassicPayslip,
      modern: ModernPayslip
    };

    const TemplateComponent = templateComponents[selectedTemplate] || ProfessionalPayslip;
    return (
      <TemplateComponent
        key={employee.id}
        ref={(el) => { payslipRefs.current[employee.id] = el; }}
        employee={employee}
        settings={settings}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
      />
    );
  }, [selectedTemplate, settings, selectedMonth, selectedYear]);

  // Generate PDF for a single employee by id
  const generatePDF = useCallback(async (employeeId) => {
    const element = payslipRefs.current[employeeId];
    if (!element) return null;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: (clonedDoc) => {
          const clonedElement = clonedDoc.querySelector('.payslip-content');
          if (clonedElement) {
            clonedElement.style.visibility = 'visible';
            // Ensure cloned payslip can expand to full height to avoid clipping
            clonedElement.style.maxHeight = 'none';
            clonedElement.style.height = 'auto';
            clonedElement.style.overflow = 'visible';
          }
        }
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const margin = 5; // smaller margin to move content closer to top

      // Fit to width initially
      let imgWidth = pdfWidth - (margin * 2);
      let imgHeight = (canvas.height * imgWidth) / canvas.width;

      // If image is too tall, scale down to fit the page height
      if (imgHeight > (pdfHeight - (margin * 2))) {
        const scale = (pdfHeight - (margin * 2)) / imgHeight;
        imgHeight = imgHeight * scale;
        imgWidth = imgWidth * scale;
      }

      const x = (pdfWidth - imgWidth) / 2; // center horizontally
      const y = margin; // place near the top

      pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);
      return pdf.output('blob');
    } catch (error) {
      console.error('PDF generation error:', error);
      throw new Error('Unable to generate PDF');
    }
  }, []);

  // Download single payslip
  const downloadSinglePayslip = useCallback(async (employee) => {
    setIsGenerating(true);
    try {
      const blob = await generatePDF(employee.id);
      if (blob) {
        const fileName = `${employee.name.replace(/\s+/g, '_')}_${selectedMonth}_${selectedYear}.pdf`;
        saveAs(blob, fileName);
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setIsGenerating(false);
    }
  }, [generatePDF, selectedMonth, selectedYear]);

  // Download all selected payslips as ZIP
  const downloadAllPayslips = useCallback(async () => {
    if (selectedEmployees.length === 0) {
      alert("Please select employees first");
      return;
    }

    setIsGenerating(true);
    try {
      const zip = new JSZip();

      for (const id of selectedEmployees) {
        const employee = employees.find(e => e.id === id);
        if (!employee) continue;
        const blob = await generatePDF(id);
        if (blob) {
          const fileName = `${employee.name.replace(/\s+/g, '_')}_${selectedMonth}_${selectedYear}.pdf`;
          zip.file(fileName, blob);
        }
      }

      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `Payslips_${selectedMonth}_${selectedYear}.zip`);
    } catch (error) {
      alert('Error generating payslips: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  }, [employees, selectedEmployees, generatePDF, selectedMonth, selectedYear]);

  // Navigation handlers
  const navigateToPreviousYear = useCallback(() => {
    const newYear = selectedYear - 1;
    setSelectedYear(newYear);
    const newMonths = Array.from({ length: 12 }, (_, i) => 
      new Date(newYear, i).toLocaleString('default', { month: 'long' })
    ).reverse();
    setSelectedMonth(newMonths[0] || '');
  }, [selectedYear]);

  const navigateToNextYear = useCallback(() => {
    const newYear = selectedYear + 1;
    setSelectedYear(newYear);
    const newMonths = Array.from({ length: 12 }, (_, i) => 
      new Date(newYear, i).toLocaleString('default', { month: 'long' })
    ).reverse();
    setSelectedMonth(newMonths[0] || '');
  }, [selectedYear]);

  // Get current template name for display
  const currentTemplateName = useMemo(() => {
    const template = TEMPLATES.find(t => t.id === selectedTemplate);
    return template ? template.name : 'Professional';
  }, [selectedTemplate]);

  return (
    <div className="payslip-generator container">
      <header className="page-header">
        <div>
          <h1>Generate Payslips</h1>
          <p className="small">Select template, month & employees then download</p>
        </div>
        <div className="header-actions">
          <div className="year-stepper">
            <Calendar size={14} />
            <button 
              className="icon-btn" 
              onClick={navigateToPreviousYear}
              aria-label="Previous year"
            >
              -
            </button>
            <div className="year-display">{selectedYear}</div>
            <button 
              className="icon-btn" 
              onClick={navigateToNextYear}
              aria-label="Next year"
            >
              +
            </button>
          </div>

          <div className="month-selector">
            <select 
              value={selectedMonth} 
              onChange={(e) => setSelectedMonth(e.target.value)}
              aria-label="Select month"
            >
              {months.map(month => (
                <option key={month} value={month}>{month}</option>
              ))}
            </select>
          </div>

          <button 
            className="btn btn-secondary" 
            onClick={() => setShowTemplates(true)}
          >
            <Layout size={14} /> Template: {currentTemplateName}
          </button>
          
          <button 
            className="btn btn-primary" 
            onClick={downloadAllPayslips}
            disabled={selectedEmployees.length === 0 || isGenerating}
          >
            <Download size={14} /> 
            {isGenerating ? 'Generating...' : `Download Selected (${selectedEmployees.length})`}
          </button>
        </div>
      </header>

      <div className="controls-bar">
        <label className="checkbox-label">
          <input 
            type="checkbox" 
            checked={selectedEmployees.length === employees.length && employees.length > 0}
            onChange={toggleAllEmployees}
            aria-label="Select all employees"
          /> 
          Select All
        </label>
        <div className="selected-count">Selected: {selectedEmployees.length}</div>
      </div>

      <main className="payslip-preview-grid">
        {employees.length === 0 ? (
          <div className="empty-state">
            <p>No employees found. Add employees first.</p>
          </div>
        ) : (
          employees.map((employee, index) => (
            <article key={employee.id} className="payslip-card">
              <div className="payslip-header">
                <label className="employee-check">
                  <input 
                    type="checkbox" 
                    checked={selectedEmployees.includes(employee.id)}
                    onChange={() => toggleEmployeeSelection(employee.id)}
                    aria-label={`Select ${employee.name}`}
                  />
                  <div className="employee-info">
                    <span>{employee.name}</span>
                    <small>Net: {formatINR(employee.net)}</small>
                  </div>
                </label>
                <div className="payslip-actions">
                  <button 
                    className="btn" 
                    onClick={() => downloadSinglePayslip(employee)}
                    disabled={isGenerating}
                    aria-label={`Download payslip for ${employee.name}`}
                  >
                    <Download size={14} />
                  </button>
                </div>
              </div>

              <div className="payslip-content-wrapper">
                {renderPayslip(employee, index)}
              </div>
            </article>
          ))
        )}
      </main>

      {showTemplates && (
        <div className="modal-overlay" onClick={() => setShowTemplates(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Select Template</h3>
              <button 
                className="close-btn" 
                onClick={() => setShowTemplates(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="templates-grid">
                {TEMPLATES.map(template => (
                  <div 
                    key={template.id}
                    className={`template-card ${selectedTemplate === template.id ? 'selected' : ''}`}
                    onClick={() => setSelectedTemplate(template.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedTemplate(template.id)}
                  >
                    <div 
                      className="template-icon"
                      style={{ backgroundColor: template.color }}
                    >
                      {template.icon}
                    </div>
                    <h3>{template.name}</h3>
                    <p>{template.description}</p>
                    <div className="features">
                      <span>✓ Professional layout</span>
                      <span>✓ Complete breakdown</span>
                      <span>✓ Printable format</span>
                      <span>✓ All statutory details</span>
                    </div>
                    {selectedTemplate === template.id && (
                      <div className="selected-badge">Selected</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={() => setShowTemplates(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={() => setShowTemplates(false)}
              >
                Use Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}