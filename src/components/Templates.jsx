import React from 'react';
import { Layout, FileText, Smartphone, CheckCircle } from 'lucide-react';

const TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern Professional',
    description: 'Based on your first image format',
    icon: <FileText size={24} />,
    features: ['Prepared By/Received By', 'Complete salary breakdown', 'Signature sections']
  },
  {
    id: 'classic',
    name: 'Classic Business',
    description: 'Based on your second image format',
    icon: <Layout size={24} />,
    features: ['YTD Columns', 'Employee summary', 'Professional layout']
  },
  {
    id: 'minimal',
    name: 'Minimal Receipt',
    description: 'Simple and clean design',
    icon: <Smartphone size={24} />,
    features: ['Mobile friendly', 'Essential info only', 'Compact size']
  }
];

export default function Templates({ selectedTemplate, setSelectedTemplate }) {
  return (
    <div className="templates-modal">
      <header>
        <h2>Select Payslip Template</h2>
        <p>Choose a template format for your payslips</p>
      </header>
      
      <div className="templates-grid">
        {TEMPLATES.map(template => (
          <article 
            key={template.id}
            className={`template-card ${selectedTemplate === template.id ? 'selected' : ''}`}
            onClick={() => setSelectedTemplate(template.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedTemplate(template.id)}
          >
            <div className="template-icon">
              {template.icon}
            </div>
            <h3>{template.name}</h3>
            <p>{template.description}</p>
            <div className="features">
              {template.features.map((feature, idx) => (
                <div key={idx} className="feature">
                  <CheckCircle size={12} />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
            {selectedTemplate === template.id && (
              <div className="selected-badge">Selected</div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}