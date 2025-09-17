import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const user = localStorage.getItem('user');

export const fetchExcusesByOrganization = async (organizationId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/organization/excuses`, {
        params: {
          organizationId: organizationId, 
        }
      });
    return response.data.data || []; // Ensure it returns an array
  } catch (error) {
    throw error;
  }
}

export const createExcuse = async (formData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/excuses`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data.data || null;
  } catch (error) {
    console.error("Error creating excuse:", error);
    throw error;
  }
};

export const fetchExcusesByStudentId = async (studentID) => {
  try{
    const response = await axios.get(
      `${API_BASE_URL}/excuses/${studentID}`
    );
    return response.data.data || []; // Ensure it returns an array
  } catch (error) {
    throw error;
  }
}

export const updateExcuseRequest = async (excuseId, status, userId) => {
  try {
    const response = await axios.patch(`${API_BASE_URL}/excuses/${excuseId}/status`, {
      status,
      recorded_by: userId, // send the userId from frontend
    });
    return response.data || null;
  } catch (error) {
    console.error("Error updating excuse:", error);
    throw error;
  }
};

export const deleteExcuse = async (excuseId) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/excuses/${excuseId}`);
    return response.data || null;
  } catch (error) {
    console.error("Error deleting excuse:", error);
    throw error;
  }
};

export const downloadExcuseFile = (fileUrl) => {
  // triggers download
  const link = document.createElement('a');
  link.href = `${API_BASE_URL}/${fileUrl}`; // prepend backend URL
  link.download = fileUrl.split("/").pop(); // file name
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const updateExcuse = async (excuseId, formData) => {
  try {
    // Tell CI this is a PUT operation
    formData.append("_method", "PUT");

    const response = await axios.post(
      `${API_BASE_URL}/excuses/${excuseId}`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return response.data || null;
  } catch (error) {
    console.error("Error updating excuse:", error);
    throw error;
  }
};


