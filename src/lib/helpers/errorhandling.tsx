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
