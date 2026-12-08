export const getStoredToken = () => {
  const token = localStorage.getItem("token");
  if (!token || token === "undefined" || token === "null") {
    localStorage.removeItem("token");
    return null;
  }
  return token;
};

export const clearStoredToken = () => {
  localStorage.removeItem("token");
};

export const parseJsonResponse = async (response, fallbackMessage = "Request failed") => {
  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      if (!response.ok) {
        const err = new Error(`${fallbackMessage} (HTTP ${response.status})`);
        err.status = response.status;
        throw err;
      }
      throw new Error("Server returned an invalid response");
    }
  }

  if (!response.ok) {
    const err = new Error(data?.error || `${fallbackMessage} (HTTP ${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data || {};
};
