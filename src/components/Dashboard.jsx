import React, { useMemo } from "react";
import { 
  Users, CreditCard, TrendingUp, Calendar,
  Award, Shield, Star, Phone, Mail, MapPin,
  FileText, Banknote, Building, CheckCircle,
  UserPlus, Upload, Settings as SettingsIcon
} from "lucide-react";

// Add your photo URL here - you can host it online or use a base64 encoded image
const YOUR_PHOTO_URL = "sirimage.jpg"; // Replace with your actual photo URL

const CA_FIRM_DETAILS = {
  name: "CA Koteswr & Company",
  yourName: "CA Koteswr",
  designation: "Chartered Accountant",
  experience: "10+ Years Experience",
  specialization: "Payroll, Taxation & Compliance",
  phone: "+91 9133250505",
  email: "panuganti@koteshvr.com",
  address: "21-84, Vivekanda Nagar, Gaddiannaram, Hyderabad - 500060",
  services: [
    "Payroll Processing",
    "Tax Filing & Compliance",
    "GST Services",
    "Company Registration",
    "Accounting & Auditing",
    "Business Advisory"
  ]
};

const RECENT_ACTIVITIES = [
  { id: 1, action: "Payroll processed for current month", time: "2 hours ago", icon: CreditCard },
  { id: 2, action: "employees in system", time: "Today", icon: Users },
  { id: 3, action: "Company settings updated", time: "2 days ago", icon: Shield },
  { id: 4, action: "Payslip templates configured", time: "3 days ago", icon: FileText }
];

const QUICK_ACTIONS = [
  { id: "addEmployee", label: "Add Employee", icon: UserPlus, hash: "#addEmployee" },
  { id: "payslips", label: "Generate Payslips", icon: FileText, hash: "#payslips" },
  { id: "upload", label: "Upload CSV", icon: Upload, hash: "#upload" },
  { id: "settings", label: "Settings", icon: SettingsIcon, hash: "#settings" }
];

const SYSTEM_FEATURES = [
  "Professional Payslip Generation",
  "Complete Tax & PF Calculation",
  "Bank Details Management",
  "CSV Import/Export",
  "Digital Signature Support",
  "Dark/Light Mode",
  "Professional Tax Compliance",
  "Multiple Template Designs"
];

export default function Dashboard({ employees = [], settings }) {
  // Calculate stats with memoization
  const stats = useMemo(() => {
    const totalEmployees = employees.length;
    const totalNetSalary = employees.reduce((sum, emp) => sum + (emp.net || 0), 0);
    const totalGrossSalary = employees.reduce((sum, emp) => sum + (emp.gross || 0), 0);
    const totalDeductions = employees.reduce((sum, emp) => sum + (emp.deductions || 0), 0);
    const avgSalary = totalEmployees > 0 ? Math.round(totalNetSalary / totalEmployees) : 0;
    
    return { 
      totalEmployees, 
      totalNetSalary, 
      totalGrossSalary, 
      totalDeductions, 
      avgSalary 
    };
  }, [employees]);

  const statsCards = useMemo(() => [
    { 
      title: "Total Employees", 
      value: stats.totalEmployees, 
      subtitle: "Active in system", 
      icon: Users, 
      color: "blue" 
    },
    { 
      title: "Total Payroll", 
      value: `₹${stats.totalNetSalary.toLocaleString('en-IN')}`, 
      subtitle: "Monthly payout", 
      icon: CreditCard, 
      color: "green" 
    },
    { 
      title: "Average Salary", 
      value: `₹${stats.avgSalary.toLocaleString('en-IN')}`, 
      subtitle: "Per employee", 
      icon: TrendingUp, 
      color: "purple" 
    },
    { 
      title: "Total Deductions", 
      value: `₹${stats.totalDeductions.toLocaleString('en-IN')}`, 
      subtitle: "PF, Tax & PT", 
      icon: null, 
      color: "orange" 
    }
  ], [stats]);

  const currentDate = useMemo(() => 
    new Date().toLocaleDateString('en-IN', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }), []);

  const systemInfo = useMemo(() => [
    { label: "Version:", value: "2.0.0 (Professional Edition)" },
    { label: "Developed By:", value: CA_FIRM_DETAILS.name },
    { label: "Company:", value: settings.companyName || "Your Company" },
    { label: "Employees:", value: `${stats.totalEmployees} Registered` },
    { label: "Data Security:", value: "Local Storage Encryption" },
    { label: "Support:", value: CA_FIRM_DETAILS.phone }
  ], [settings.companyName, stats.totalEmployees]);

  return (
    <div className="dashboard-page">
      {/* Header */}
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to Professional Payroll Management System</p>
        </div>
        <div className="current-date">
          <Calendar size={16} />
          {currentDate}
        </div>
      </header>

      {/* CA Firm Introduction */}
      <section className="ca-firm-section">
        <div className="ca-profile">
          <div className="ca-photo-container">
            <div className="ca-photo">
              {/* Your Photo Here */}
              <img 
                src={YOUR_PHOTO_URL} 
                alt="CA Koteswr" 
                onError={(e) => {
                  // Fallback if image fails to load
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = `
                    <div class="ca-photo-placeholder">
                      <Award size={48} />
                    </div>
                  `;
                }}
              />
              <div className="ca-badge">
                <Award size={16} />
                <span>CA</span>
              </div>
            </div>
            <div className="ca-info">
              <h2>{CA_FIRM_DETAILS.yourName}</h2>
              <p className="ca-designation">{CA_FIRM_DETAILS.designation}</p>
              <p className="ca-experience">{CA_FIRM_DETAILS.experience}</p>
              <div className="ca-specialization">
                <Shield size={14} />
                <span>{CA_FIRM_DETAILS.specialization}</span>
              </div>
            </div>
          </div>
          
          <div className="ca-firm-details">
            <h3>{CA_FIRM_DETAILS.name}</h3>
            <div className="contact-details">
              <div className="contact-item">
                <Phone size={16} />
                <span>{CA_FIRM_DETAILS.phone}</span>
              </div>
              <div className="contact-item">
                <Mail size={16} />
                <span>{CA_FIRM_DETAILS.email}</span>
              </div>
              <div className="contact-item">
                <MapPin size={16} />
                <span>{CA_FIRM_DETAILS.address}</span>
              </div>
            </div>
            
            <div className="services-section">
              <h4>Our Services:</h4>
              <div className="services-grid">
                {CA_FIRM_DETAILS.services.map((service, index) => (
                  <div key={index} className="service-badge">
                    <Star size={12} />
                    <span>{service}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="ca-message">
              <p>
                <strong>Professional Payroll Solution:</strong> This system is designed by {CA_FIRM_DETAILS.name} 
                to provide efficient, accurate, and compliant payroll management for businesses of all sizes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="stats-section">
        <h3>Payroll Overview</h3>
        <div className="stats-grid">
          {statsCards.map((card, index) => (
            <div key={index} className={`stat-card ${card.color}`}>
              {card.icon && (
                <div className="stat-icon">
                  <card.icon size={24} />
                </div>
              )}
              <div className="stat-content">
                <h4>{card.title}</h4>
                <div className="stat-value">{card.value}</div>
                <p className="stat-sub">{card.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Actions & Recent Activity */}
      <div className="dashboard-content">
        <div className="content-left">
          <section className="quick-actions-card">
            <h3>Quick Actions</h3>
            <div className="actions-grid">
              {QUICK_ACTIONS.map((action) => (
                <button 
                  key={action.id}
                  className="action-btn" 
                  onClick={() => {
                    window.location.hash = action.hash;
                  }}
                >
                  <action.icon size={20} />
                  <span>{action.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="recent-activity-card">
            <h3>Recent Activity</h3>
            <div className="activity-list">
              {RECENT_ACTIVITIES.map((activity) => {
                const ActivityIcon = activity.icon;
                return (
                  <div key={activity.id} className="activity-item">
                    <div className="activity-icon">
                      <ActivityIcon size={16} />
                    </div>
                    <div className="activity-content">
                      <p>{activity.id === 2 ? `${stats.totalEmployees} ${activity.action}` : activity.action}</p>
                      <span className="activity-time">{activity.time}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="content-right">
          <section className="system-info-card">
            <h3>System Information</h3>
            <div className="system-info">
              {systemInfo.map((info, index) => (
                <div key={index} className="info-item">
                  <strong>{info.label}</strong>
                  <span>{info.value}</span>
                </div>
              ))}
            </div>
            
            <div className="features-list">
              <h4>Key Features:</h4>
              <ul>
                {SYSTEM_FEATURES.map((feature, index) => (
                  <li key={index}>
                    <CheckCircle size={12} /> {feature}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="ca-contact-box">
              <h4>Need Professional Help?</h4>
              <p>Contact {CA_FIRM_DETAILS.yourName} for:</p>
              <div className="contact-services">
                <span>📊 Payroll Outsourcing</span>
                <span>📋 Tax Filing Services</span>
                <span>🏢 Business Registration</span>
                <span>💰 Financial Advisory</span>
              </div>
              <div className="contact-info">
                <p><Phone size={16} /> {CA_FIRM_DETAILS.phone}</p>
                <p><Mail size={16} /> {CA_FIRM_DETAILS.email}</p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Footer Message */}
      <footer className="dashboard-footer">
        <div className="footer-message">
          <Award size={20} />
          <div>
            <p>
              <strong>Professional Payroll Management System</strong> - 
              Designed and developed by {CA_FIRM_DETAILS.name} for accurate, 
              compliant, and efficient payroll processing.
            </p>
            <p className="footer-note">
              For customization, support, or consultation services, please contact us.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}