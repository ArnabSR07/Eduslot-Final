import React from "react";

const AppointmentRequestCard = ({ appointment, onApprove, onReject }) => {
  return (
    <div className="border rounded-xl p-4">
      <h3 className="font-semibold">{appointment.student.user.name}</h3>

      <p className="text-gray-500 mt-1">{appointment.timeSlot}</p>

      <p className="text-sm text-gray-400 mt-1">
        {new Date(appointment.date).toDateString()}
      </p>

      <div className="flex gap-3 mt-4">
        <button
          onClick={() => onApprove(appointment._id)}
          className="bg-green-500 text-white px-4 py-2 rounded-lg"
        >
          Approve
        </button>

        <button
          onClick={() => onReject(appointment._id)}
          className="bg-red-500 text-white px-4 py-2 rounded-lg"
        >
          Reject
        </button>
      </div>
    </div>
  );
};

export default AppointmentRequestCard;
