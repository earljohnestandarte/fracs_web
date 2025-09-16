import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const fetchAttendanceByStudentId = async (studentId, organizationId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/attendances/organization`, {
      params: { studentId, organizationId }, 
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching attendance:', error);
    throw error;
  }
};

export const fetchAttendancesByOrganization = async (organizationId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/attendances/organization/${organizationId}`);
    return response.data
  } catch (error) {
    console.error('Error fetching attendances in organization: '+organizationId, error)
  }
}

export const fetchAttendancesByEvent = async (organizationId, eventId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/attendances/organization/${organizationId}/event/${eventId}`);
    return response.data
  } catch(error) {
    console.error("Error fetching attendances in organization "+organizationId+" and event "+eventId, error)
  }
}

export const fetchLegendsByOrganization = async (organizationId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/organization/${organizationId}/legends`);
    return response.data
  } catch (error) {
    console.error("Error fetching legends by organization "+organizationId, error)
  }
}
