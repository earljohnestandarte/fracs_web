import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const user = localStorage.getItem('user');

export const fetchAttendanceByStudentId = async (studentId, organizationId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/attendances/student`, {
      params: { studentId, organizationId }, 
    });
    console.log("Attendance response data:", response.data);
    return response.data.data || []; // Ensure it returns an array
  } catch (error) {
    console.error('Error fetching attendance:', error);
    throw error;
  }
};

export const fetchAttendancesByOrganization = async (organizationId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/attendances/organization`, {
      params: { organizationId } 
    });
    return response.data|| []; // Ensure it returns an array
  } catch (error) {
    console.error('Error fetching attendances in organization: '+organizationId, error)
  }
}

export const fetchAttendancesByEvent = async (organizationId, eventId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/attendances/event`, {
      params: { organizationId, eventId } 
    });
    return response.data.data || []; // Ensure it returns an array
  } catch(error) {
    console.error("Error fetching attendances in organization "+organizationId+" and event "+eventId, error)
  }
}

export const fetchLegendsByOrganization = async (organizationId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/organization/${organizationId}/legends`);
    return response.data || []; // Ensure it returns an array
  } catch (error) {
    console.error("Error fetching legends by organization "+organizationId, error)
  }
}

export const fetchAttendanceSummary = async (studentId, organizationId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/attendances/student/${studentId}/summary`,
      { params: { organizationId } }
    );
    return response.data || null;
  } catch (error) {
    console.error(`Error fetching attendance summary for student ${studentId}`, error);
    return null;
  }
};

export const fetchRecentAttendance = async (studentId, organizationId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/attendances/student/${studentId}/recent`,
      { params: { organizationId } }
    );
    return response.data || [];
  } catch (error) {
    console.error(`Error fetching recent attendance for student ${studentId}`, error);
    return [];
  }
};

export const fetchOrganizationAttendanceSummary = async (organizationId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/attendances/organization/summary`, {
        params: {
          organizationId: organizationId
        }
      }
    );
    return response.data || null;
  }
  catch (error) {
    console.error(`Error fetching organization attendance summary for organization ${organizationId}`, error);
    return null;
  }
}

export const fetchProgramAttendanceSummary = async (organizationId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/attendances/organization/summary-by-program`, {
        params: {
          organizationId: organizationId
        }
      }
    );
    return response.data || null;
  }
  catch (error) {
    console.error(`Error fetching program attendance summary for organization ${organizationId}`, error);
    return null;
  }
}

export const fetchYearLevelAttendanceSummary = async (organizationId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/attendances/organization/summary-by-year-level`, {
        params: {
          organizationId: organizationId 
        }
      }
    );
    return response.data || null;
  } 
  catch (error) {
    console.error(`Error fetching year level attendance summary for organization ${organizationId}`, error);
    return null;
  }
}

