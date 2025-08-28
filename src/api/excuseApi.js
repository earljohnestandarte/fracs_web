import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

export const fetchExcusesByOrganization = async (organizationId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/excuses/organization/${organizationId}`
    );
    return response.data;
  } catch (error) {
    throw error;
  }
}

export const createExcuse = async (formData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/excuses/submit`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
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
    return response.data;
  } catch (error) {
    throw error;
  }
}

export const updateExcuseRequest = async (excuseId, status, userId) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/excuses/${excuseId}`, {
      status,
      recorded_by: userId, // send the userId from frontend
    });
    return response.data;
  } catch (error) {
    console.error("Error updating excuse:", error);
    throw error;
  }
};
