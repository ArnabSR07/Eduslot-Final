import React, {
  useEffect,
  useState,
} from "react";

import {
  getMyAvailability,
} from "../../api/availabilityApi";

import AvailabilityModal
from "./AvailabilityModal";

const AvailabilityManager = () => {

  const [showModal,
    setShowModal] =
    useState(false);

  const [availability,
    setAvailability] =
    useState([]);

  const [loading,
    setLoading] =
    useState(true);

  useEffect(() => {

    fetchAvailability();

  }, []);

  const fetchAvailability =
  async () => {

    try {

      const data =
        await getMyAvailability();

      setAvailability(
        data.availability
      );

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }

  };

  if (loading) {

    return <p>Loading...</p>;

  }

  return (

    <div className="bg-white rounded-2xl p-6 shadow-sm">

      {/* HEADER */}

      <div className="flex justify-between items-center mb-4">

        <h2 className="text-2xl font-bold">

          Availability

        </h2>

        <button
          onClick={() =>
            setShowModal(true)
          }
          className="bg-blue-500 text-white px-4 py-2 rounded-xl"
        >

          Add Slots

        </button>

      </div>

      {/* AVAILABILITY LIST */}

      <div className="space-y-4">

        {availability.length === 0 ? (

          <p className="text-gray-500">

            No availability added

          </p>

        ) : (

          availability.map(
            (item) => (

              <div
                key={item._id}
                className="border rounded-xl p-4"
              >

                <h3 className="font-semibold text-lg">

                  {item.day}

                </h3>

                <div className="mt-2 space-y-1">

                  {item.slots.map(
                    (slot, index) => (

                      <p
                        key={index}
                        className="text-gray-600"
                      >

                        {slot}

                      </p>

                    )
                  )}

                </div>

              </div>

            )
          )

        )}

      </div>

      {/* MODAL */}

      {showModal && (

        <AvailabilityModal
          onClose={() =>
            setShowModal(false)
          }

          onAvailabilityCreated={
            fetchAvailability
          }
        />

      )}

    </div>

  );

};

export default AvailabilityManager;