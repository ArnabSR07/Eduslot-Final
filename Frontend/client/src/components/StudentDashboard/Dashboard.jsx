import React from "react";

import DashboardHeader from "./DashboardHeader";

import StatsCards from "./StatsCard";

import TeacherList from "./TeacherList";

import VideoCallCard from "./VideoCallCard";

import AppointmentCard from "./AppointmentCard";

const Dashboard = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <DashboardHeader />

      <div className="p-6">
        <StatsCards />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* LEFT SIDE */}

          <div className="lg:col-span-2 space-y-6">
            <TeacherList />

            <AppointmentCard />
          </div>

          {/* RIGHT SIDE */}

          <div>
            <VideoCallCard />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
