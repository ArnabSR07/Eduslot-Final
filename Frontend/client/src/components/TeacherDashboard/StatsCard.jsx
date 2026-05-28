import React from "react";

const StatsCards = () => {
  const stats = [
    {
      title: "Pending Requests",
      value: 4,
    },
    {
      title: "Approved",
      value: 8,
    },
    {
      title: "Completed",
      value: 12,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {stats.map((item, index) => (
        <div key={index} className="bg-white p-6 rounded-2xl shadow-sm">
          <h3 className="text-gray-500">{item.title}</h3>

          <p className="text-3xl font-bold mt-2">{item.value}</p>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
