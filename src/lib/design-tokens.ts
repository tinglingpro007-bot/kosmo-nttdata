export interface BrandTokens {
  personality: string;
  domain: string;
}

export interface ColorTokens {
  primary: string;
  primaryRgb: string;
  secondary: string;
  secondaryRgb: string;
  success: string;
  successRgb: string;
  warning: string;
  warningRgb: string;
  danger: string;
  dangerRgb: string;
  accent: string;
  accentRgb: string;
  bodyBg: string;
  cardBg: string;
  mutedBg: string;
  mutedText: string;
  border: string;
  text: string;
  textSecondary: string;
}

export interface TypographyTokens {
  fontFamily: string;
  fontHeading: string;
}

export interface ShapeTokens {
  radius: string;
  radiusSm: string;
  radiusLg: string;
  shadowSm: string;
  shadow: string;
  shadowLg: string;
}

export interface LayoutTokens {
  shell: "sidebar" | "top_nav" | "minimal";
  density: "compact" | "comfortable" | "spacious";
}

export interface DesignTokens {
  brand: BrandTokens;
  colors: ColorTokens;
  typography: TypographyTokens;
  shape: ShapeTokens;
  layout: LayoutTokens;
}

export const designTokens: DesignTokens = {
  brand: {
    personality: "ordenado, corporativo, enfocado",
    domain: "workflow",
  },
  colors: {
    primary: "#0074af",
    primaryRgb: "0, 116, 175",
    secondary: "#806d62",
    secondaryRgb: "128, 109, 98",
    success: "#36912e",
    successRgb: "54, 145, 46",
    warning: "#cd8800",
    warningRgb: "205, 136, 0",
    danger: "#cc2827",
    dangerRgb: "204, 40, 39",
    accent: "#7573d1",
    accentRgb: "117, 115, 209",
    bodyBg: "#f5fbff",
    cardBg: "#ffffff",
    mutedBg: "#e5f1f7",
    mutedText: "#64748b",
    border: "#e2e8f0",
    text: "#1e293b",
    textSecondary: "#475569",
  },
  typography: {
    fontFamily: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
    fontHeading: "system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif",
  },
  shape: {
    radius: "0.5rem",
    radiusSm: "0.25rem",
    radiusLg: "0.75rem",
    shadowSm: "0 1px 2px rgba(0, 0, 0, 0.05)",
    shadow: "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
    shadowLg: "0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.04)",
  },
  layout: {
    shell: "sidebar",
    density: "compact",
  },
};
