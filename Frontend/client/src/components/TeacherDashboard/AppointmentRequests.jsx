import React, { useEffect, useState } from "react";

import {
  approveAppointment,
  rejectAppointment,
  getTeacherAppointments,
} from "../../api/appointmentApi";

import AppointmentRequestCard from "./AppointmentRequestCard";

const AppointmentRequests = () => {
  const [appointments, setAppointments] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const data = await getTeacherAppointments();

      const pending = data.appointments.filter(
        (item) => item.status === "pending",
      );

      setAppointments(pending);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveAppointment(id);

      fetchAppointments();
    } catch (error) {
      console.log(error);
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectAppointment(id);

      fetchAppointments();
    } catch (error) {
      console.log(error);
    }
  };

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <h2 className="text-2xl font-bold mb-4">Appointment Requests</h2>

      <div className="space-y-4">
        {appointments.length === 0 ? (
          <p className="text-gray-500">No pending requests</p>
        ) : (
          appointments.map((appointment) => (
            <AppointmentRequestCard
              key={appointment._id}
              appointment={appointment}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default AppointmentRequests;
