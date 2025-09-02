export interface TVMParams {
  n?: number;
  iy?: number;
  pv?: number;
  pmt?: number;
  fv?: number;
  py?: number;
  cy?: number;
  timing?: 'end' | 'beginning';
}

export interface TVMResult {
  calculatedValue: number;
  totalPayments: number;
  totalInterest: number;
  schedule: ScheduleRow[];
}

export interface ScheduleRow {
  period: number;
  pv: number;
  pmt: number;
  interest: number;
  fv: number;
}

// Core TVM calculation functions
export function calculateFutureValue(params: TVMParams): number {
  const { n, iy, pv, pmt, py = 1, cy = 1, timing = 'end' } = params;
  
  if (!n || iy === undefined || pv === undefined || pmt === undefined) {
    throw new Error('Missing required parameters for FV calculation');
  }

  const r = (iy / 100) / cy; // Periodic interest rate
  const nper = n * (py / cy); // Total number of compounding periods
  
  if (r === 0) {
    return -pv - (pmt * nper);
  }

  const pvFactor = Math.pow(1 + r, nper);
  const pmtFactor = ((Math.pow(1 + r, nper) - 1) / r) * (timing === 'beginning' ? (1 + r) : 1);
  
  return -(pv * pvFactor + pmt * pmtFactor);
}

export function calculatePresentValue(params: TVMParams): number {
  const { n, iy, fv, pmt, py = 1, cy = 1, timing = 'end' } = params;
  
  if (!n || iy === undefined || fv === undefined || pmt === undefined) {
    throw new Error('Missing required parameters for PV calculation');
  }

  const r = (iy / 100) / cy;
  const nper = n * (py / cy);
  
  if (r === 0) {
    return -fv - (pmt * nper);
  }

  const pvFactor = Math.pow(1 + r, -nper);
  const pmtFactor = ((1 - Math.pow(1 + r, -nper)) / r) * (timing === 'beginning' ? (1 + r) : 1);
  
  return -(fv * pvFactor + pmt * pmtFactor);
}

export function calculatePayment(params: TVMParams): number {
  const { n, iy, pv, fv, py = 1, cy = 1, timing = 'end' } = params;
  
  if (!n || iy === undefined || pv === undefined || fv === undefined) {
    throw new Error('Missing required parameters for PMT calculation');
  }

  const r = (iy / 100) / cy;
  const nper = n * (py / cy);
  
  if (r === 0) {
    return -(pv + fv) / nper;
  }

  const pvFactor = Math.pow(1 + r, nper);
  const numerator = -(pv * pvFactor + fv);
  const denominator = ((pvFactor - 1) / r) * (timing === 'beginning' ? (1 + r) : 1);
  
  return numerator / denominator;
}

export function calculateInterestRate(params: TVMParams): number {
  const { n, pv, pmt, fv, py = 1, cy = 1 } = params;
  
  if (!n || pv === undefined || pmt === undefined || fv === undefined) {
    throw new Error('Missing required parameters for I/Y calculation');
  }

  // Use Newton-Raphson method to solve for interest rate
  let rate = 0.1; // Initial guess
  let tolerance = 1e-6;
  let maxIterations = 100;
  
  for (let i = 0; i < maxIterations; i++) {
    const r = rate / cy;
    const nper = n * (py / cy);
    
    if (r === 0) {
      const f = pv + fv + pmt * nper;
      return f === 0 ? 0 : NaN;
    }
    
    const pvFactor = Math.pow(1 + r, nper);
    const f = pv * pvFactor + pmt * ((pvFactor - 1) / r) + fv;
    
    if (Math.abs(f) < tolerance) {
      return rate * 100;
    }
    
    // Calculate derivative
    const df = pv * nper * Math.pow(1 + r, nper - 1) + 
               pmt * (nper * Math.pow(1 + r, nper - 1) / r - (Math.pow(1 + r, nper) - 1) / (r * r));
    
    rate = rate - f / df;
    
    if (rate < 0) rate = 0.01;
  }
  
  return rate * 100;
}

export function calculatePeriods(params: TVMParams): number {
  const { iy, pv, pmt, fv, py = 1, cy = 1 } = params;
  
  if (iy === undefined || pv === undefined || pmt === undefined || fv === undefined) {
    throw new Error('Missing required parameters for N calculation');
  }

  const r = (iy / 100) / cy;
  
  if (r === 0) {
    return -(pv + fv) / pmt / (py / cy);
  }

  if (pmt === 0) {
    if (pv === 0 || fv / pv <= 0) {
      throw new Error('Invalid parameters for N calculation');
    }
    return Math.log(fv / -pv) / Math.log(1 + r) / (py / cy);
  }

  const numerator = Math.log((pmt - fv * r) / (pmt + pv * r));
  const denominator = Math.log(1 + r);
  
  return numerator / denominator / (py / cy);
}

export function generateAmortizationSchedule(params: TVMParams, calculatedParam: string, calculatedValue: number): ScheduleRow[] {
  const schedule: ScheduleRow[] = [];
  
  // Set up complete parameters
  const completeParams = { ...params };
  (completeParams as any)[calculatedParam] = calculatedValue;
  
  const { n, iy, pv, pmt, py = 1, cy = 1 } = completeParams;
  
  if (!n || iy === undefined || pv === undefined || pmt === undefined) {
    return [];
  }

  const r = (iy / 100) / cy; // Periodic interest rate
  const periodsPerYear = py / cy;
  const totalPeriods = Math.ceil(n * periodsPerYear);
  
  let currentPV = pv;
  
  for (let period = 1; period <= totalPeriods; period++) {
    const interest = currentPV * r;
    const newFV = currentPV + interest + pmt;
    
    schedule.push({
      period,
      pv: currentPV,
      pmt: pmt,
      interest,
      fv: newFV
    });
    
    currentPV = newFV;
  }
  
  return schedule;
}

export function calculateTVM(params: TVMParams, calculateParam: string): TVMResult {
  let calculatedValue: number;
  
  try {
    switch (calculateParam) {
      case 'fv':
        calculatedValue = calculateFutureValue(params);
        break;
      case 'pv':
        calculatedValue = calculatePresentValue(params);
        break;
      case 'pmt':
        calculatedValue = calculatePayment(params);
        break;
      case 'iy':
        calculatedValue = calculateInterestRate(params);
        break;
      case 'n':
        calculatedValue = calculatePeriods(params);
        break;
      default:
        throw new Error('Invalid parameter to calculate');
    }
  } catch (error) {
    throw new Error(`Calculation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  const schedule = generateAmortizationSchedule(params, calculateParam, calculatedValue);
  
  const totalPayments = (params.pmt || 0) * (params.n || 0);
  const totalInterest = schedule.reduce((sum, row) => sum + row.interest, 0);
  
  return {
    calculatedValue,
    totalPayments,
    totalInterest,
    schedule
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

export function formatNumber(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
}
