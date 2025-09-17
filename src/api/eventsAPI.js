import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const user = localStorage.getItem('user');

export const fetchEventsByOrganization = async (organizationId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/events/organization`, {
        params: { 
          organizationId: organizationId,
        }
      });
    return response.data.data || []; // Ensure it returns an array
  } catch (error) {
    console.error("Error fetching events:", error);
    throw error;
  }
};

export const fetchCategories = async (organizationId) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/categories/organization`, {
        params: { organizationId: organizationId }
      }
    );
    return response.data || []; // Ensure it returns an array
  } catch(error){
    console.error("Error fetching categories: ", error);
  }
}

export const fetchImportances = async (organizationId) => {
  try{
    const response = await axios.get(
      `${API_BASE_URL}/event-importances/organization`, {
        params: { organizationId: organizationId }
      }
    );
    return response.data || []; // Ensure it returns an array
  } catch(error){
    console.error("Error fetching importances: ", error)
  }
}

export const fetchAudiences = async (organizationId) => {
  try{
    const response = await axios.get(`${API_BASE_URL}/organization/audiences`,
      { 
        params: { 
          organizationId: organizationId,
          roleId: user ? JSON.parse(user).role_id : null
        } 
      }
    );
    return response.data.data || []; // Ensure it returns an array
  } catch(error) {
    console.error("Error fetching audiences: ", error)
  }
}

export const createEvent = async (eventData) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/events/create`,
      eventData
    );
    return response.data || null;
  } catch (error) {
    console.error("Error creating event:", error);
    throw error;
  }
};

export const updateEvent = async (newEventData) => {
  if (!newEventData?.id) {
    throw new Error("Event ID is required for updating an event.");
  }

  try {
    const response = await axios.put(
      `${API_BASE_URL}/events/${newEventData.id}`,
      newEventData,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data || null;
  } catch (error) {
    console.error("Error updating event:", error.response?.data || error.message);
    throw error;
  }
};

export const deleteEvent = async (eventId, organizationId) => {
  if (!eventId) throw new Error("Event ID is required to delete an event.");
  if (!organizationId) throw new Error("Organization ID is required.");

  try {
    const response = await axios.delete(
      `${API_BASE_URL}/events/${eventId}`, 
      {
        headers: { "Content-Type": "application/json" },
        params: { organizationId: organizationId }
      }
    );
    return response.data || null;
  } catch (error) {
    console.error(
      "Error deleting event:",
      error.response?.data || error.message
    );
    throw error;
  }
};






