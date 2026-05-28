import axios from "axios";

const BASE_URL =
  "http://localhost:3000/api/teachers";

// GET ALL TEACHERS
export const getAllTeachers =
  async () => {

    const token =
      localStorage.getItem("token");

    const response = await axios.get(
      BASE_URL,
      {
        headers: {
          Authorization:
            `Bearer ${token}`,
        },
      }
    );

    return response.data;
};