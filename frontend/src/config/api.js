const API_BASE_URL = "http://localhost:8000";

export const API_ENDPOINTS = {
  login: `${API_BASE_URL}/login.php`,
  signup: `${API_BASE_URL}/signup.php`,
  profile: `${API_BASE_URL}/profile.php`,
  logout: `${API_BASE_URL}/logout.php`,
  books: `${API_BASE_URL}/pdf_files.php`,
  handouts: `${API_BASE_URL}/download_handouts.php`,
};

export default API_BASE_URL;
