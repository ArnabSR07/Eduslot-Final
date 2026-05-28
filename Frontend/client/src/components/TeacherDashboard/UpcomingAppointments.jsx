import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTeacherAppointments } from "../../api/appointmentApi";
import { getOrCreateChat } from "../../api/chatApi";
import { FiMessageSquare, FiVideo, FiCalendar, FiClock } from "react-icons/fi";

const UpcomingAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chatLoadingId, setChatLoadingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const data = await getTeacherAppointments();
      // Filter for approved appointments only
      const approved = (data.appointments || []).filter(
        (item) => item.status === "approved"
      );
      setAppointments(approved);
    } catch (error) {
      console.error("Error fetching approved appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChat = async (appointmentId) => {
    try {
      setChatLoadingId(appointmentId);
      const data = await getOrCreateChat(appointmentId);
      if (data.success && data.chat) {
        navigate(`/teacher/chat?chatId=${data.chat._id}`);
      }
    } catch (error) {
      console.error("Error opening chat:", error);
      alert("Could not open chat room. Please try again.");
    } finally {
      setChatLoadingId(null);
    }
  };

  const formatDate = (dateString) => {
    try {
      const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
      return new Date(dateString).toLocaleDateString(undefined, options);
    } catch (e) {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-6 text-center text-gray-500 shadow-sm">
        <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        Loading upcoming sessions...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Upcoming Sessions</h2>

      {appointments.length === 0 ? (
        <div className="border border-dashed border-gray-200 rounded-xl p-8 text-center text-gray-500">
          <FiCalendar className="w-8 h-8 mx-auto text-gray-300 mb-2" />
          <p className="font-semibold text-sm">No upcoming sessions</p>
          <p className="text-xs text-gray-400 mt-1">Approved slots will be listed here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((appointment) => {
            const studentName = appointment.student?.user?.name || "Student";
            const roll = appointment.student?.roll || "N/A";

            return (
              <div
                key={appointment._id}
                className="border border-gray-150 rounded-xl p-4 hover:shadow-md transition-all duration-200"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-gray-800 text-sm">
                      Mentorship Session
                    </h3>
                    <p className="text-gray-500 text-xs mt-0.5 font-medium">
                      Student: {studentName} (Roll: {roll})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-3 text-[11px] text-gray-500 font-medium">
                  <div className="flex items-center gap-1.5">
                    <FiCalendar className="w-3.5 h-3.5 text-purple-500" />
                    <span>{formatDate(appointment.date)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <FiClock className="w-3.5 h-3.5 text-purple-500" />
                    <span>{appointment.timeSlot}</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => handleOpenChat(appointment._id)}
                    disabled={chatLoadingId === appointment._id}
                    className="bg-gradient-to-r from-purple-600 to-blue-500 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-xl flex items-center justify-center gap-1.5 hover:shadow-md transition-all disabled:opacity-50"
                  >
                    {chatLoadingId === appointment._id ? (
                      <>
                        <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Opening...
                      </>
                    ) : (
                      <>
                        <FiMessageSquare className="w-3.5 h-3.5" />
                        Open Chat
                      </>
                    )}
                  </button>
                  <button className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold text-[10px] px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all">
                    <FiVideo className="w-3.5 h-3.5 text-gray-500" />
                    Join Call
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UpcomingAppointments;
