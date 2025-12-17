import React, { useState, useCallback } from "react";
import { Save, Upload, Building, MapPin, Mail, Phone, User, PenTool } from "lucide-react";

const FILE_SIZE_LIMITS = {
  LOGO: 2 * 1024 * 1024, // 2MB
  SIGNATURE: 1 * 1024 * 1024 // 1MB
};

const DIMENSION_LIMITS = {
  LOGO: { width: 800, height: 800 },
  SIGNATURE: { width: 400, height: 200 }
};

export default function Settings({ settings = {}, setSettings }) {
  const [local, setLocal] = useState({
    companyName: settings.companyName || "Your Company Name",
    address: settings.address || "123 Business Street, City, State - PIN",
    logoDataUrl: settings.logoDataUrl || null,
    panNumber: settings.panNumber || "ABCDE1234F",
    tanNumber: settings.tanNumber || "BLRA12345F",
    email: settings.email || "hr@company.com",
    phone: settings.phone || "+91 1234567890",
    authorizedSignatory: settings.authorizedSignatory || "Director",
    signatureTitle: settings.signatureTitle || "Authorized Signatory",
    signatureImage: settings.signatureImage || null
  });

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setLocal(prev => ({ ...prev, [name]: value }));
  }, []);

  const validateImage = useCallback((file, type) => {
    if (file.size > FILE_SIZE_LIMITS[type]) {
      alert(`${type} image should be less than ${FILE_SIZE_LIMITS[type] / 1024 / 1024}MB`);
      return false;
    }
    return true;
  }, []);

  const handleImageUpload = useCallback((e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!validateImage(file, type)) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const limits = DIMENSION_LIMITS[type];
        if (img.width > limits.width || img.height > limits.height) {
          alert(`${type} dimensions should be less than ${limits.width}x${limits.height} pixels`);
          return;
        }
        setLocal(prev => ({
          ...prev, 
          [`${type.toLowerCase()}DataUrl`]: event.target.result
        }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  }, [validateImage]);

  const handleLogoUpload = useCallback((e) => handleImageUpload(e, 'LOGO'), [handleImageUpload]);
  const handleSignatureUpload = useCallback((e) => handleImageUpload(e, 'SIGNATURE'), [handleImageUpload]);

  const handleSave = useCallback(() => {
    setSettings(local);
    const existingData = JSON.parse(localStorage.getItem("payrollData") || "{}");
    localStorage.setItem("payrollData", JSON.stringify({
      ...existingData,
      settings: local
    }));
    alert("Settings saved successfully!");
  }, [local, setSettings]);

  const formFields = [
    {
      title: "Company Information",
      icon: Building,
      fields: [
        { name: "companyName", label: "Company Name *", type: "text", placeholder: "Your Company Pvt Ltd", required: true },
        { name: "address", label: "Company Address *", type: "textarea", placeholder: "123 Business Street, City, State - PIN Code", rows: 3, required: true },
        { name: "email", label: "Email Address", type: "email", placeholder: "hr@company.com" },
        { name: "phone", label: "Phone Number", type: "tel", placeholder: "+91 1234567890" }
      ]
    },
    {
      title: "Legal Information",
      fields: [
        { name: "panNumber", label: "PAN Number", type: "text", placeholder: "ABCDE1234F", maxLength: 10, transform: 'uppercase' },
        { name: "tanNumber", label: "TAN Number", type: "text", placeholder: "BLRA12345F", maxLength: 10, transform: 'uppercase' }
      ]
    }
  ];

  return (
    <div className="settings-page">
      <header className="page-header">
        <div>
          <h1>Company Settings</h1>
          <p>Configure company details for payslips</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={handleSave}>
            <Save size={16} />
            Save Settings
          </button>
        </div>
      </header>

      <div className="settings-container">
        {formFields.map((section) => (
          <section key={section.title} className="settings-section">
            <h3>
              {section.icon && <section.icon size={18} />}
              {section.title}
            </h3>
            <div className="form-grid">
              {section.fields.map((field) => (
                <div key={field.name} className="form-group">
                  <label>{field.label}</label>
                  {field.type === 'textarea' ? (
                    <textarea
                      name={field.name}
                      value={local[field.name] || ""}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      rows={field.rows}
                      required={field.required}
                      style={field.transform ? { textTransform: field.transform } : {}}
                    />
                  ) : (
                    <input
                      type={field.type}
                      name={field.name}
                      value={local[field.name] || ""}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      required={field.required}
                      maxLength={field.maxLength}
                      style={field.transform ? { textTransform: field.transform } : {}}
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* Company Logo */}
        <section className="settings-section">
          <h3>Company Logo</h3>
          <div className="logo-upload-section">
            <div className="current-logo">
              {local.logoDataUrl ? (
                <div className="logo-preview">
                  <img 
                    src={local.logoDataUrl} 
                    alt="Company Logo" 
                    className="company-logo-preview"
                    loading="lazy"
                  />
                  <p className="logo-info">Logo will appear on payslips</p>
                </div>
              ) : (
                <div className="logo-placeholder">
                  <Building size={48} />
                  <p>No logo uploaded</p>
                  <small>Recommended: 200x80px, PNG with transparent background</small>
                </div>
              )}
            </div>
            
            <div className="upload-controls">
              <label className="btn btn-secondary">
                <Upload size={16} />
                Upload Logo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  style={{ display: 'none' }}
                />
              </label>
              <p className="upload-hint">
                Recommended: PNG with transparent background, max 800x800px
              </p>
              
              {local.logoDataUrl && (
                <button
                  className="btn btn-danger"
                  onClick={() => setLocal(prev => ({...prev, logoDataUrl: null}))}
                >
                  Remove Logo
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Signature Section */}
        <section className="settings-section">
          <h3><PenTool size={18} /> Signature Details</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Authorized Signatory Name *</label>
              <input
                type="text"
                name="authorizedSignatory"
                value={local.authorizedSignatory}
                onChange={handleChange}
                placeholder="e.g., Rajesh Kumar, Director"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Signature Title</label>
              <input
                type="text"
                name="signatureTitle"
                value={local.signatureTitle}
                onChange={handleChange}
                placeholder="e.g., Director, HR Manager, CEO"
              />
            </div>
          </div>

          {/* Signature Image Upload */}
          <div className="signature-upload-section">
            <h4>Signature Image (Optional)</h4>
            <div className="signature-preview-area">
              {local.signatureImage ? (
                <div className="signature-preview">
                  <img 
                    src={local.signatureImage} 
                    alt="Signature" 
                    className="signature-image"
                    loading="lazy"
                  />
                  <p className="signature-info">Digital signature will appear on payslips</p>
                </div>
              ) : (
                <div className="signature-placeholder">
                  <PenTool size={32} />
                  <p>No signature image uploaded</p>
                  <small>Signature will be printed as text if no image</small>
                </div>
              )}
            </div>
            
            <div className="signature-controls">
              <label className="btn btn-secondary">
                <Upload size={16} />
                Upload Signature Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleSignatureUpload}
                  style={{ display: 'none' }}
                />
              </label>
              <p className="upload-hint">
                Upload a scanned signature (PNG with transparent background)
              </p>
              
              {local.signatureImage && (
                <button
                  className="btn btn-danger"
                  onClick={() => setLocal(prev => ({...prev, signatureImage: null}))}
                >
                  Remove Signature
                </button>
              )}
            </div>

            <div className="signature-preview-box">
              <h5>Preview:</h5>
              <div className="preview-signature">
                {local.signatureImage ? (
                  <div className="signature-with-image">
                    <img 
                      src={local.signatureImage} 
                      alt="Signature" 
                      className="preview-signature-img"
                    />
                    <div className="signature-text">
                      <p><strong>{local.authorizedSignatory}</strong></p>
                      <p>{local.signatureTitle}</p>
                      <p>{local.companyName}</p>
                    </div>
                  </div>
                ) : (
                  <div className="signature-text-only">
                    <div className="signature-line"></div>
                    <div className="signature-text">
                      <p><strong>{local.authorizedSignatory}</strong></p>
                      <p>{local.signatureTitle}</p>
                      <p>{local.companyName}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="preview-note">
          <h4>Note:</h4>
          <p>All settings will be applied to newly generated payslips. Signature and logo will appear on every payslip.</p>
        </div>
      </div>
    </div>
  );
}