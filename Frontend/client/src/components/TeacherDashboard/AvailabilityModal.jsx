import React, { useState } from "react";

import { createAvailability } from "../../api/availabilityApi";

const AvailabilityModal = ({ onClose, onAvailabilityCreated }) => {
  const [day, setDay] = useState("Monday");

  const [slot, setSlot] = useState("");

  const [slots, setSlots] = useState([]);

  const [loading, setLoading] = useState(false);

  // ADD SLOT
  const addSlot = () => {
    // empty check
    if (!slot.trim()) {
      return;
    }

    // duplicate prevention
    if (slots.includes(slot)) {
      return alert("Slot already added");
    }

    setSlots((prev) => [...prev, slot]);

    setSlot("");
  };

  // REMOVE SLOT
  const removeSlot = (slotToRemove) => {
    setSlots((prev) => prev.filter((item) => item !== slotToRemove));
  };

  // SUBMIT
  const handleSubmit = async () => {
    try {
      // validation
      if (slots.length === 0) {
        return alert("Please add at least one slot");
      }

      setLoading(true);

      const data = await createAvailability({
        day,
        slots,
      });

      alert(data.message);

      // refresh parent UI
      if (onAvailabilityCreated) {
        onAvailabilityCreated();
      }

      onClose();
    } catch (error) {
      console.log(error);

      alert(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 px-4">
      <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl">
        {/* HEADER */}

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Add Availability</h2>

          <button onClick={onClose} className="text-gray-500 text-xl">
            ✕
          </button>
        </div>

        {/* DAY */}

        <div className="mb-5">
          <label className="block mb-2 font-medium">Select Day</label>

          <select
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="w-full border rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option>Monday</option>

            <option>Tuesday</option>

            <option>Wednesday</option>

            <option>Thursday</option>

            <option>Friday</option>

            <option>Saturday</option>

            <option>Sunday</option>
          </select>
        </div>

        {/* SLOT */}

        <div className="mb-5">
          <label className="block mb-2 font-medium">Add Slot</label>

          <div className="flex gap-2">
            <input
              type="text"
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
              placeholder="10:00 - 10:30"
              className="flex-1 border rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              onClick={addSlot}
              className="bg-blue-500 hover:bg-blue-600 text-white px-5 rounded-xl transition"
            >
              Add
            </button>
          </div>

          <p className="text-sm text-gray-400 mt-2">Example: 10:00 - 10:30</p>
        </div>

        {/* SLOT LIST */}

        <div className="mb-6">
          <h3 className="font-semibold mb-3">Added Slots</h3>

          {slots.length === 0 ? (
            <p className="text-gray-400 text-sm">No slots added yet</p>
          ) : (
            <div className="space-y-2">
              {slots.map((item, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center border rounded-lg px-4 py-2"
                >
                  <span>{item}</span>

                  <button
                    onClick={() => removeSlot(item)}
                    className="text-red-500 text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SUBMIT */}

        <button
          onClick={handleSubmit}
          disabled={loading || slots.length === 0}
          className={`w-full py-3 rounded-xl text-white font-medium transition ${
            loading || slots.length === 0
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-500 hover:bg-green-600"
          }`}
        >
          {loading ? "Saving..." : "Save Availability"}
        </button>
      </div>
    </div>
  );
};

export default AvailabilityModal;
