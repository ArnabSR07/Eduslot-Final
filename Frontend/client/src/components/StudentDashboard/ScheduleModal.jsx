import React, { useEffect, useState } from "react";

import axios from "axios";
import { getTeacherAvailability } from "../../api/availabilityApi";

import { createAppointment } from "../../api/appointmentApi";

const ScheduleModal = ({ teacher, onClose }) => {
  const [availability, setAvailability] = useState([]);

  const [selectedSlot, setSelectedSlot] = useState("");

  const [selectedDate, setSelectedDate] = useState("");

  const [filteredSlots, setFilteredSlots] = useState([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAvailability();
  }, []);

  const fetchAvailability = async () => {
    try {
      const data = await getTeacherAvailability(teacher._id);

      setAvailability(data.availability);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSchedule = async () => {
    try {
      setLoading(true);

      if (!selectedDate) {
        return alert("Please select a date");
      }

      if (!selectedSlot) {
        return alert("Please select a slot");
      }

      const data = await createAppointment({
        teacherId: teacher._id,
        date: selectedDate,
        timeSlot: selectedSlot,
      });

      alert(data.message);

      onClose();
    } catch (error) {
      console.log(error);

      alert(error.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  const getDayFromDate = (dateString) => {
    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];

    const date = new Date(dateString);

    return days[date.getDay()];
  };

  useEffect(() => {
    if (!selectedDate) return;

    const selectedDay = getDayFromDate(selectedDate);

    const matchingAvailability = availability.find(
      (item) => item.day === selectedDay,
    );

    if (matchingAvailability) {
      setFilteredSlots(matchingAvailability.slots);
    } else {
      setFilteredSlots([]);
    }
  }, [selectedDate, availability]);

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-lg rounded-2xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Schedule Appointment</h2>

          <button onClick={onClose} className="text-gray-500">
            ✕
          </button>
        </div>

        <div className="mb-4">
          <h3 className="font-semibold">{teacher.user.name}</h3>

          <p className="text-gray-500">{teacher.department}</p>
        </div>

        <div className="mb-4">
          <label className="block mb-2 font-medium">Select Date</label>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full border rounded-xl p-3"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">Select Slot</label>

          <div className="grid grid-cols-2 gap-3">
            {filteredSlots.length === 0 ? (
              <p className="text-gray-500">
                No slots available for selected date
              </p>
            ) : (
              filteredSlots.map((slot, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedSlot(slot)}
                  className={`border rounded-xl p-3 ${
                    selectedSlot === slot ? "bg-blue-500 text-white" : ""
                  }`}
                >
                  {slot}
                </button>
              ))
            )}
          </div>
        </div>

        <button
          onClick={handleSchedule}
          disabled={!selectedSlot || !selectedDate || loading}
          className="w-full bg-blue-500 text-white py-3 rounded-xl mt-6"
        >
          {loading ? "Scheduling..." : "Confirm Appointment"}
        </button>
      </div>
    </div>
  );
};

export default ScheduleModal;
