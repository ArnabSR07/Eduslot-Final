import React, { useEffect, useState } from "react";

import { getAllTeachers } from "../../api/teacherApi";

import ScheduleModal from "./ScheduleModal";

const TeacherList = () => {
  const [teachers, setTeachers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [selectedTeacher, setSelectedTeacher] = useState(null);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const data = await getAllTeachers();

      setTeachers(data.teachers);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <p>Loading teachers...</p>;
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <h2 className="text-2xl font-bold mb-4">Available Teachers</h2>

      <div className="space-y-4">
        {teachers.map((teacher) => (
          <div
            key={teacher._id}
            className="border rounded-xl p-4 flex justify-between items-center"
          >
            <div>
              <h3 className="font-semibold">{teacher.user.name}</h3>

              <p className="text-gray-500">{teacher.department}</p>

              <p className="text-sm text-gray-400">
                {teacher.subjects.join(", ")}
              </p>
            </div>

            <button
              onClick={() => setSelectedTeacher(teacher)}
              className="bg-blue-500 text-white px-4 py-2 rounded-xl"
            >
              Schedule
            </button>
          </div>
        ))}
      </div>

      {selectedTeacher && (
        <ScheduleModal
          teacher={selectedTeacher}
          onClose={() => setSelectedTeacher(null)}
        />
      )}
    </div>
  );
};

export default TeacherList;
