export const fixtures = {
  finance: {
    mortgage: {
      valid: { loanAmount: 300000, interestRate: 6.5, loanTerm: 30 },
      zeroInterest: { loanAmount: 300000, interestRate: 0, loanTerm: 30 },
      maxValues: { loanAmount: 10000000, interestRate: 15, loanTerm: 30 },
    },
    tip: {
      valid: { billAmount: 50, tipPercentage: 18, numberOfPeople: 1 },
      zeroBill: { billAmount: 0, tipPercentage: 18, numberOfPeople: 1 },
      largeSplit: { billAmount: 200, tipPercentage: 20, numberOfPeople: 10 },
    },
    compoundInterest: {
      valid: { principal: 10000, monthlyContribution: 200, annualRate: 7, years: 20 },
      zeroPrincipal: { principal: 0, monthlyContribution: 200, annualRate: 7, years: 20 },
      zeroRate: { principal: 10000, monthlyContribution: 200, annualRate: 0, years: 20 },
    },
    roi: {
      valid: { initialInvestment: 10000, finalValue: 15000 },
      loss: { initialInvestment: 10000, finalValue: 5000 },
      breakEven: { initialInvestment: 10000, finalValue: 10000 },
    },
  },
  health: {
    bmi: {
      valid: { weight: 150, height: 67 },
      underweight: { weight: 100, height: 72 },
      obese: { weight: 300, height: 65 },
      edgeMin: { weight: 50, height: 36 },
    },
    calorie: {
      valid: { weight: 150, height: 67, age: 30, gender: 'male', activityLevel: 'moderate' },
    },
  },
  math: {
    percentage: {
      valid: { value: 200, percentage: 25 },
      zero: { value: 0, percentage: 50 },
      over100: { value: 200, percentage: 150 },
    },
    fraction: {
      valid: { num1: 1, den1: 2, operation: 'add', num2: 1, den2: 3 },
      zeroDenominator: { num1: 1, den1: 0, operation: 'add', num2: 1, den2: 3 },
      divideByZero: { num1: 1, den1: 2, operation: 'divide', num2: 0, den2: 3 },
    },
  },
  date: {
    age: {
      valid: { birthYear: 1990, birthMonth: 1, birthDay: 1, currentYear: 2026, currentMonth: 3, currentDay: 14 },
      sameDay: { birthYear: 2000, birthMonth: 6, birthDay: 15, currentYear: 2026, currentMonth: 6, currentDay: 15 },
      leapYear: { birthYear: 2000, birthMonth: 2, birthDay: 29, currentYear: 2026, currentMonth: 3, currentDay: 1 },
    },
  },
  lifestyle: {
    celsius: {
      boiling: { value: 100, direction: 'c-to-f' },
      freezing: { value: 0, direction: 'c-to-f' },
      bodyTemp: { value: 37, direction: 'c-to-f' },
      negative: { value: -40, direction: 'c-to-f' },
    },
    kgToLbs: {
      valid: { value: 70, direction: 'kg-to-lbs' },
      zero: { value: 0, direction: 'kg-to-lbs' },
    },
  },
} as const
