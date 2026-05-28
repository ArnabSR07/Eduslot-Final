import React from "react";

const VideoCallCard = () => {
  return (
    <div className="bg-gradient-to-br from-purple-600 to-blue-500 text-white p-6 rounded-2xl">
      <h2 className="text-2xl font-bold mb-2">Quick Video Call</h2>

      <p className="text-sm opacity-90 mb-4">
        Start instant communication with teachers.
      </p>

      <button className="bg-white text-purple-600 px-4 py-2 rounded-xl font-semibold">
        Start Call
      </button>
    </div>
  );
};

export default VideoCallCard;
