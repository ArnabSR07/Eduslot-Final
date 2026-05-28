import axios from "axios";

const BASE_URL =
  "http://localhost:3000/api/availability";

  export const getMyAvailability =
async () => {

  const token =
    localStorage.getItem("token");

  const response = await axios.get(
    `${BASE_URL}/my-availability`,
    {
      headers: {
        Authorization:
          `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// GET TEACHER AVAILABILITY
export const getTeacherAvailability =
  async (teacherId) => {

    const token =
      localStorage.getItem("token");

    const response = await axios.get(
      `${BASE_URL}/${teacherId}`,
      {
        headers: {
          Authorization:
            `Bearer ${token}`,
        },
      }
    );

    return response.data;
};

// CREATE AVAILABILITY
export const createAvailability =
  async (availabilityData) => {

    const token =
      localStorage.getItem("token");

    const response = await axios.post(
      BASE_URL,
      availabilityData,
      {
        headers: {
          Authorization:
            `Bearer ${token}`,
        },
      }
    );

    return response.data;
};