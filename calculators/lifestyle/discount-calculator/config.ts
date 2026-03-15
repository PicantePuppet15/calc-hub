import type { CalculatorConfig } from "@/types/calculator";

export const config: CalculatorConfig = {
  name: "Discount Calculator",
  slug: "discount-calculator",
  category: "lifestyle",
  tier: "medium",
  description:
    "Calculate the final price after applying a discount and sales tax to see your total savings.",
  metaTitle: "Discount Calculator - Sale Price & Savings Tool",
  metaDescription:
    "Calculate your savings, sale price, and final cost after discount and tax instantly. Compare discounts from 10% to 50%. Free, fast, no sign-up.",
  keywords: [
    "discount",
    "sale price",
    "savings",
    "discount calculator",
    "percent off",
    "tax",
  ],
  inputs: [
    {
      name: "originalPrice",
      label: "Original Price",
      type: "number",
      default: 100,
      min: 0,
      step: 0.01,
      unit: "$",
      placeholder: "Enter original price",
    },
    {
      name: "discountPercent",
      label: "Discount",
      type: "slider",
      default: 20,
      min: 0,
      max: 90,
      step: 1,
      unit: "%",
    },
    {
      name: "taxRate",
      label: "Tax Rate",
      type: "number",
      default: 8,
      min: 0,
      max: 20,
      step: 0.1,
      unit: "%",
      placeholder: "Enter sales tax rate",
    },
  ],
  results: [
    {
      name: "finalPrice",
      label: "Sale Price",
      format: "currency",
      primary: true,
    },
    { name: "savings", label: "You Save", format: "currency" },
    { name: "priceAfterTax", label: "After Tax", format: "currency" },
  ],
  breakdownColumns: [
    { key: "discount", label: "Discount", format: "percentage" },
    { key: "savings", label: "Savings", format: "currency" },
    { key: "salePrice", label: "Sale Price", format: "currency" },
    { key: "afterTax", label: "After Tax", format: "currency" },
  ],
  calculate: (inputs) => {
    const originalPrice = Number(inputs.originalPrice);
    const discountPercent = Number(inputs.discountPercent);
    const taxRate = Number(inputs.taxRate);

    const savings = Math.round(originalPrice * (discountPercent / 100) * 100) / 100;
    const finalPrice = Math.round((originalPrice - savings) * 100) / 100;
    const priceAfterTax = Math.round(finalPrice * (1 + taxRate / 100) * 100) / 100;

    const discounts = [10, 20, 30, 40, 50];
    const breakdown = discounts.map((d) => {
      const s = Math.round(originalPrice * (d / 100) * 100) / 100;
      const sp = Math.round((originalPrice - s) * 100) / 100;
      const at = Math.round(sp * (1 + taxRate / 100) * 100) / 100;
      return {
        discount: d,
        savings: s,
        salePrice: sp,
        afterTax: at,
      };
    });

    return {
      values: {
        finalPrice,
        savings,
        priceAfterTax,
      },
      breakdown,
    };
  },
  validate: (inputs) => {
    if (Number(inputs.originalPrice) < 0)
      return { originalPrice: "Price cannot be negative" };
    return null;
  },
  relatedCalculators: ["percentage-calculator", "tip-calculator", "kg-to-lbs-converter", "celsius-to-fahrenheit-converter"],
};
