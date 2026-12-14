import axios from "axios";

export const handleErrorMessage = (error: unknown) => {
  
  if (!axios.isAxiosError(error)) {
    return "Unknown error";
  }

  if (!error.response) {
    return error.message;
  }

  const data = error.response.data as any;

  // Backend error bodies vary: {error, code}, {message, ...}, {title, detail}.
  if (data && typeof data === "object") {
    const message = data.message ?? data.error ?? data.detail ?? data.title;
    const code = data.code ? ` (${data.code})` : "";
    if (typeof message === "string" && message.length > 0) {
      return `${message}${code}`;
    }
  }

  return error.message;
};

/**
 * Actionable hint for reporting resource-limit errors (HTTP 413, REPORT_* codes).
 */
export const getReportLimitHint = (error: unknown): string | undefined => {
  if (!axios.isAxiosError(error)) return undefined;
  const code = (error.response?.data as { code?: string } | undefined)?.code;
  switch (code) {
    case "REPORT_DIMENSION_LIMIT":
    case "REPORT_ROW_LIMIT":
    case "REPORT_CELL_LIMIT":
    case "REPORT_OUTPUT_LIMIT":
      return "The result is too large. Select fewer fields in the ERD, or open the analysis to add filters or aggregation.";
    case "REPORT_VALUE_LIMIT":
      return "A value is too long to display.";
    case "REPORT_TIMEOUT":
    case "REPORT_CANCELLED":
      return "The query took too long. Try narrowing it.";
    default:
      return undefined;
  }
};
