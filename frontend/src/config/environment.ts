export const API_BASE_URL = (() => {
  const isDev =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  const devBaseUrl = "http://127.0.0.1:5001/demo-no-project/us-central1/api";
  const prodProjectId = "desafio-do-dia-api";
  const prodBaseUrl = `https://us-central1-${prodProjectId}.cloudfunctions.net/api`;

  return isDev ? devBaseUrl : prodBaseUrl;
})();
