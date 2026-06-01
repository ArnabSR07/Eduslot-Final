import axios from "axios";

const BASE_URL = "https://eduslot-final.onrender.com/api/appointments";

export const getTeacherAppointments = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}/teacher`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// CREATE APPOINTMENT
export const createAppointment = async (appointmentData) => {
  const token = localStorage.getItem("token");

  const response = await axios.post(BASE_URL, appointmentData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// GET STUDENT APPOINTMENTS
export const getStudentAppointments = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}/student`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// APPROVE APPOINTMENT
export const approveAppointment = async (appointmentId) => {
  const token = localStorage.getItem("token");

  const response = await axios.put(
    `${BASE_URL}/approve/${appointmentId}`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

// REJECT APPOINTMENT
export const rejectAppointment = async (appointmentId) => {
  const token = localStorage.getItem("token");

  const response = await axios.put(
    `${BASE_URL}/reject/${appointmentId}`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

// COMPLETE APPOINTMENT
export const completeAppointment = async (appointmentId) => {
  const token = localStorage.getItem("token");

  const response = await axios.put(
    `${BASE_URL}/complete/${appointmentId}`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};
