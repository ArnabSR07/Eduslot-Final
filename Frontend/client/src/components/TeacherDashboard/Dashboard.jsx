import React from "react";
import DashboardHeader from "./DashboardHeader";
import StatsCards from "./StatsCard";
import AppointmentRequests from "./AppointmentRequests";
import UpcomingAppointments from "./UpcomingAppointments";
import AvailabilityManager from "./AvailabilityManager";

const Dashboard = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <DashboardHeader />

      <div className="p-6">
        {/* STATS */}

        <StatsCards />

        {/* MAIN GRID */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* LEFT */}

          <div className="lg:col-span-2 space-y-6">
            <AppointmentRequests />
            
            <UpcomingAppointments />
          </div>

          {/* RIGHT */}

          <div>
            <AvailabilityManager />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
