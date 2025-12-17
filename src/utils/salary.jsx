// Enhanced salary calculation with ESI and custom components
export function computeSalary(employee) {
  if (!employee) return null;
  
  // Helper function to safely parse numbers
  const safeParse = (value) => {
    if (value === null || value === undefined) return 0;
    const num = Number(value);
    return isNaN(num) ? 0 : Math.max(0, num);
  };

  // Standard earnings
  const basic = safeParse(employee.basic);
  const hra = safeParse(employee.hra);
  const conveyance = safeParse(employee.conveyance);
  const travel = safeParse(employee.travel);
  const medical = safeParse(employee.medical);
  const childrenEducation = safeParse(employee.childrenEducation);
  const specialAllowance = safeParse(employee.specialAllowance);
  const bonus = safeParse(employee.bonus);
  const overtime = safeParse(employee.overtime);
  const otherEarnings = safeParse(employee.otherEarnings);

  // Standard deductions
  const pf = safeParse(employee.pf);
  const esi = safeParse(employee.esi);
  const tax = safeParse(employee.tax);
  const professionalTax = safeParse(employee.professionalTax);
  const loan = safeParse(employee.loan);
  const insurance = safeParse(employee.insurance);
  const otherDeductions = safeParse(employee.otherDeductions);

  // Custom fields handling
  const customEarnings = employee.customFields?.earnings || [];
  const customDeductions = employee.customFields?.deductions || [];
  
  // Calculate total custom earnings
  const totalCustomEarnings = customEarnings.reduce((sum, field) => {
    return sum + safeParse(employee[field.id]);
  }, 0);
  
  // Calculate total custom deductions
  const totalCustomDeductions = customDeductions.reduce((sum, field) => {
    return sum + safeParse(employee[field.id]);
  }, 0);

  // Attendance
  const paidDays = safeParse(employee.paidDays) || 26;
  const lopDays = safeParse(employee.lopDays) || 0;
  
  // Calculate total earnings
  const grossEarnings = basic + hra + conveyance + travel + medical + 
                       childrenEducation + specialAllowance + bonus + 
                       overtime + otherEarnings + totalCustomEarnings;
  
  // Calculate total deductions
  const totalDeductions = pf + esi + tax + professionalTax + 
                         loan + insurance + otherDeductions + totalCustomDeductions;
  
  // Calculate net salary
  const net = Math.max(0, grossEarnings - totalDeductions);

  // Calculate prorated salary based on attendance
  const totalDays = paidDays + lopDays;
  const proratedGross = totalDays > 0 ? (grossEarnings * paidDays) / totalDays : 0;
  const proratedNet = totalDays > 0 ? (net * paidDays) / totalDays : 0;

  return {
    ...employee,
    // Earnings
    basic,
    hra,
    conveyance,
    travel,
    medical,
    childrenEducation,
    specialAllowance,
    bonus,
    overtime,
    otherEarnings,
    
    // Deductions
    pf,
    esi,
    tax,
    professionalTax,
    loan,
    insurance,
    otherDeductions,
    
    // Attendance
    paidDays,
    lopDays,
    
    // Totals
    gross: grossEarnings,
    grossProrated: proratedGross,
    deductions: totalDeductions,
    net,
    netProrated: proratedNet,
    
    // For display purposes
    totalEarnings: grossEarnings,
    totalDeductions: totalDeductions,
    
    // Store custom field metadata
    customFields: {
      earnings: customEarnings,
      deductions: customDeductions
    }
  };
}

// ESI Calculation Helper (4.75% of gross)
export function calculateESI(grossSalary) {
  if (grossSalary <= 21000) { // Current ESI threshold
    return Math.min(grossSalary * 0.0475, 0); // Employee contribution
  }
  return 0;
}


// PF Calculation Helper (12% of basic)
export function calculatePF(basicSalary) {
  return basicSalary * 0.12;
}

// Professional Tax calculation based on state
export function calculateProfessionalTax(grossSalary, state = 'default') {
  const slabs = {
    'maharashtra': [
      { min: 0, max: 7500, tax: 0 },
      { min: 7501, max: 10000, tax: 175 },
      { min: 10001, max: Infinity, tax: 200 }
    ],
    'karnataka': [
      { min: 0, max: 15000, tax: 0 },
      { min: 15001, max: Infinity, tax: 200 }
    ],
    'default': [
      { min: 0, max: 5000, tax: 0 },
      { min: 5001, max: 10000, tax: 150 },
      { min: 10001, max: Infinity, tax: 200 }
    ]
  };
  
  const stateSlab = slabs[state] || slabs.default;
  const slab = stateSlab.find(s => grossSalary >= s.min && grossSalary <= s.max);
  return slab ? slab.tax : 200;
}