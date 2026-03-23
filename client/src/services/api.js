/**
 * API Service Layer
 * Connects frontend to backend MongoDB database
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Generic fetch wrapper with error handling
async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  
  const response = await fetch(url, { ...defaultOptions, ...options });
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }
  
  return data;
}

// ============================================
// CLIENTS API
// ============================================
export const clientsAPI = {
  // Get all clients
  getAll: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/clients${query ? `?${query}` : ''}`);
  },
  
  // Get single client by ID
  getById: async (id) => {
    return fetchAPI(`/clients/${id}`);
  },
  
  // Create new client
  create: async (clientData) => {
    return fetchAPI('/clients', {
      method: 'POST',
      body: JSON.stringify(clientData),
    });
  },
  
  // Update client
  update: async (id, clientData) => {
    return fetchAPI(`/clients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(clientData),
    });
  },
  
  // Archive client
  archive: async (id) => {
    return fetchAPI(`/clients/${id}`, {
      method: 'DELETE',
    });
  },
  
  // Get client candidates
  getCandidates: async (clientId, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/clients/${clientId}/candidates${query ? `?${query}` : ''}`);
  },
  
  // Get client workshops
  getWorkshops: async (clientId, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/clients/${clientId}/workshops${query ? `?${query}` : ''}`);
  },
};

// ============================================
// CANDIDATES API
// ============================================
export const candidatesAPI = {
  // Get all candidates
  getAll: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/candidates${query ? `?${query}` : ''}`);
  },
  
  // Get single candidate
  getById: async (id) => {
    return fetchAPI(`/candidates/${id}`);
  },
  
  // Create candidate
  create: async (candidateData) => {
    return fetchAPI('/candidates', {
      method: 'POST',
      body: JSON.stringify(candidateData),
    });
  },
  
  // Bulk create candidates
  bulkCreate: async (candidates, clientId) => {
    return fetchAPI('/candidates/bulk', {
      method: 'POST',
      body: JSON.stringify({ candidates, clientId }),
    });
  },
  
  // Update candidate
  update: async (id, candidateData) => {
    return fetchAPI(`/candidates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(candidateData),
    });
  },
  
  // Archive candidate
  archive: async (id) => {
    return fetchAPI(`/candidates/${id}`, {
      method: 'DELETE',
    });
  },
};

// ============================================
// WORKSHOPS API
// ============================================
export const workshopsAPI = {
  // Get all workshops
  getAll: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/workshops${query ? `?${query}` : ''}`);
  },
  
  // Get single workshop
  getById: async (id) => {
    return fetchAPI(`/workshops/${id}`);
  },
  
  // Create workshop
  create: async (workshopData) => {
    return fetchAPI('/workshops', {
      method: 'POST',
      body: JSON.stringify(workshopData),
    });
  },
  
  // Update workshop
  update: async (id, workshopData) => {
    return fetchAPI(`/workshops/${id}`, {
      method: 'PUT',
      body: JSON.stringify(workshopData),
    });
  },
  
  // Get workshop candidates
  getCandidates: async (workshopId, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/workshops/${workshopId}/candidates${query ? `?${query}` : ''}`);
  },
  
  // Add candidates to workshop
  addCandidates: async (workshopId, candidateIds) => {
    return fetchAPI(`/workshops/${workshopId}/candidates`, {
      method: 'POST',
      body: JSON.stringify({ candidateIds }),
    });
  },
  
  // Send invitations
  sendInvitations: async (workshopId, workshopCandidateIds) => {
    return fetchAPI(`/workshops/${workshopId}/invite`, {
      method: 'POST',
      body: JSON.stringify({ workshopCandidateIds }),
    });
  },
};

// ============================================
// ASSESSMENTS API
// ============================================
export const assessmentsAPI = {
  // Get all assessments
  getAll: async () => {
    return fetchAPI('/assessments');
  },
  
  // Get single assessment with versions
  getById: async (id) => {
    return fetchAPI(`/assessments/${id}`);
  },
  
  // Create assessment
  create: async (assessmentData) => {
    return fetchAPI('/assessments', {
      method: 'POST',
      body: JSON.stringify(assessmentData),
    });
  },
  
  // Get assessment version with full details
  getVersion: async (versionId) => {
    return fetchAPI(`/assessments/versions/${versionId}`);
  },
  
  // Create assessment version
  createVersion: async (assessmentId, versionData) => {
    return fetchAPI(`/assessments/${assessmentId}/versions`, {
      method: 'POST',
      body: JSON.stringify(versionData),
    });
  },
  
  // Activate version
  activateVersion: async (versionId) => {
    return fetchAPI(`/assessments/versions/${versionId}/activate`, {
      method: 'PUT',
    });
  },
  
  // Add questions to version
  addQuestions: async (versionId, questions) => {
    return fetchAPI(`/assessments/versions/${versionId}/questions`, {
      method: 'POST',
      body: JSON.stringify({ questions }),
    });
  },
  
  // Add answer scale to version
  addAnswerScale: async (versionId, answerScale) => {
    return fetchAPI(`/assessments/versions/${versionId}/answer-scale`, {
      method: 'POST',
      body: JSON.stringify({ answerScale }),
    });
  },
  
  // Add band definitions to version
  addBands: async (versionId, bands) => {
    return fetchAPI(`/assessments/versions/${versionId}/bands`, {
      method: 'POST',
      body: JSON.stringify({ bands }),
    });
  },
};

// ============================================
// REPORTS API
// ============================================
export const reportsAPI = {
  // Get all reports
  getAll: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/reports${query ? `?${query}` : ''}`);
  },
  
  // Get single report
  getById: async (id) => {
    return fetchAPI(`/reports/${id}`);
  },
  
  // Generate report for assignment
  generate: async (assignmentId) => {
    return fetchAPI(`/reports/generate/${assignmentId}`, {
      method: 'POST',
    });
  },
  
  // Release report
  release: async (id) => {
    return fetchAPI(`/reports/${id}/release`, {
      method: 'PUT',
    });
  },
  
  // Get reports by workshop
  getByWorkshop: async (workshopId) => {
    return fetchAPI(`/reports/workshop/${workshopId}`);
  },
  
  // Get reports by client
  getByClient: async (clientId) => {
    return fetchAPI(`/reports/client/${clientId}`);
  },
};

// ============================================
// ASSESSMENT TAKING API (Candidate Side)
// ============================================
export const takeAssessmentAPI = {
  // Get assessment by access code
  getByAccessCode: async (accessCode) => {
    return fetchAPI(`/assessments/take/${accessCode}`);
  },
  
  // Start assessment
  start: async (accessCode, metadata = {}) => {
    return fetchAPI(`/assessments/take/${accessCode}/start`, {
      method: 'POST',
      body: JSON.stringify({ metadata }),
    });
  },
  
  // Save response
  saveResponse: async (accessCode, questionId, selectedValue) => {
    return fetchAPI(`/assessments/take/${accessCode}/respond`, {
      method: 'POST',
      body: JSON.stringify({ questionId, selectedValue }),
    });
  },
  
  // Submit assessment
  submit: async (accessCode) => {
    return fetchAPI(`/assessments/take/${accessCode}/submit`, {
      method: 'POST',
    });
  },
};

export default {
  clients: clientsAPI,
  candidates: candidatesAPI,
  workshops: workshopsAPI,
  assessments: assessmentsAPI,
  reports: reportsAPI,
  takeAssessment: takeAssessmentAPI,
};
