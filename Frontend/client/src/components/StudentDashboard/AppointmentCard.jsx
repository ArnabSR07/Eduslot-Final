import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getStudentAppointments } from "../../api/appointmentApi";
import { getOrCreateChat } from "../../api/chatApi";
import { FiMessageSquare, FiVideo, FiCalendar, FiClock } from "react-icons/fi";

const AppointmentCard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chatLoadingId, setChatLoadingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const data = await getStudentAppointments();
      const active = (data.appointments || []).filter(
        (item) => item.status === "approved" || item.status === "pending"
      );
      setAppointments(active);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChat = async (appointmentId) => {
    try {
      setChatLoadingId(appointmentId);
      const data = await getOrCreateChat(appointmentId);
      if (data.success && data.chat) {
        navigate(`/student/chat?chatId=${data.chat._id}`);
      }
    } catch (error) {
      console.error("Error preparing chat room:", error);
      alert("Could not open chat room. Please verify that the session is active.");
    } finally {
      setChatLoadingId(null);
    }
  };

  const formatDate = (dateString) => {
    try {
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      return new Date(dateString).toLocaleDateString(undefined, options);
    } catch (e) {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-6 text-center text-gray-500">
        <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        Loading appointments...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">Mentor Bookings</h2>
      </div>

      {appointments.length === 0 ? (
        <div className="border border-dashed border-gray-200 rounded-xl p-8 text-center text-gray-500">
          <FiCalendar className="w-10 h-10 mx-auto text-gray-300 mb-3" />
          <p className="font-semibold text-sm">No appointments scheduled</p>
          <p className="text-xs text-gray-400 mt-1">Book a session with a teacher to get started.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((appointment) => {
            const teacherName = appointment.teacher?.user?.name || "Teacher";
            const department = appointment.teacher?.department || "Mentor";
            const isApproved = appointment.status === "approved";
            const isPending = appointment.status === "pending";

            return (
              <div
                key={appointment._id}
                className="border border-gray-150 rounded-xl p-5 hover:shadow-md transition-all duration-200"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-gray-800 text-base">
                      Mentorship Session
                    </h3>
                    <p className="text-gray-500 text-sm mt-0.5 font-medium">
                      {teacherName} ({department})
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                      isApproved
                        ? "bg-green-50 text-green-700 border border-green-150"
                        : isPending
                        ? "bg-amber-50 text-amber-700 border border-amber-150 animate-pulse"
                        : "bg-red-50 text-red-700 border border-red-150"
                    }`}
                  >
                    {appointment.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-gray-500 font-medium">
                  <div className="flex items-center gap-1.5">
                    <FiCalendar className="w-4 h-4 text-purple-500" />
                    <span>{formatDate(appointment.date)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <FiClock className="w-4 h-4 text-purple-500" />
                    <span>{appointment.timeSlot}</span>
                  </div>
                </div>

                {isApproved && (
                  <div className="flex gap-3 mt-5">
                    <button
                      onClick={() => handleOpenChat(appointment._id)}
                      disabled={chatLoadingId === appointment._id}
                      className="bg-gradient-to-r from-purple-600 to-blue-500 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center justify-center gap-2 hover:shadow-md transition-all disabled:opacity-50"
                    >
                      {chatLoadingId === appointment._id ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Opening...
                        </>
                      ) : (
                        <>
                          <FiMessageSquare className="w-4 h-4" />
                          Open Chat
                        </>
                      )}
                    </button>
                    <button className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-2 transition-all">
                      <FiVideo className="w-4 h-4 text-gray-500" />
                      Join Call
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AppointmentCard;
