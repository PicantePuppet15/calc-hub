import type { MDXComponents } from "mdx/types";
import { FormulaDisplay } from "@/components/content/FormulaDisplay";
import { FAQSection } from "@/components/content/FAQSection";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
    FormulaDisplay,
    FAQSection,
  };
}
