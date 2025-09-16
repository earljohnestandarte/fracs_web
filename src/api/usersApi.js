import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const fetchUsersByOrganization = async(organizationId) => {
    try{
        const response = await axios.get(`${API_BASE_URL}/users/organization/${organizationId}`)
        return response.data;
    } catch(error){
        console.error("Error fetching users by organization: ", error)
    }
};

export const fetchUserLimitOrganization = async(userId, organizationId) => {
  try{
    const response = await axios.get(`${API_BASE_URL}/users/${userId}/organization/${organizationId}`)
    return response.data;
  } catch(error){
    console.log("Error fetching user in this organization: "+organizationId, error)
  }
}

export const searchUsersInOrganization = async (query, organizationId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/users/search`, {
      params: { query, organizationId },
    });
    return response.data;
  } catch (error) {
    console.error(
      `Error searching users in organization ${organizationId} with query "${query}":`,
      error
    );
    throw error; 
  }
};

export const fetchRoles = async () => {
  try {
    const res = await axios.get(`${API_BASE_URL}/roles`);
    return res.data;
  } catch (err) {
    console.error("Error fetching roles:", err);
    return [];
  }
};

// Update user role
export const updateUserRole = async (userId, roleId) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/users/updateRole/${userId}`,
      { roleId },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data.status === 'success') {
      console.log('Role updated:', response.data.message);
      return response.data;
    } else {
      console.error('Error updating role:', response.data.message);
    }
  } catch (error) {
    console.error('Request failed:', error);
    throw error;
  }
};

export const markUserAttendance = async (userId, eventId, recordedBy) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/attendances`, {
      userId,
      eventId,
      recordedBy
    });
    return response.data;
  } catch (error) {
    console.error("Error marking attendance:", error);
    throw error;
  }
};





