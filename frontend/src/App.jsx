import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import API from "./services/api.js";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";

// Admin
import AdminOverview from "./pages/admin/Overview.jsx";
import AdminDoctors from "./pages/admin/Doctors.jsx";
import AdminPatients from "./pages/admin/Patients.jsx";
import AdminAppointments from "./pages/admin/Appointments.jsx";
import AdminAnalytics from "./pages/admin/Analytics.jsx";

// Doctor
import DoctorOverview from "./pages/doctor/Overview.jsx";
import DoctorAppointments from "./pages/doctor/Appointments.jsx";
import DoctorPatients from "./pages/doctor/Patients.jsx";
import DoctorPrescriptions from "./pages/doctor/Prescriptions.jsx";
import DoctorAvailability from "./pages/doctor/Availability.jsx";

// Patient
import PatientOverview from "./pages/patient/Overview.jsx";
import PatientBook from "./pages/patient/BookAppointment.jsx";
import PatientAppointments from "./pages/patient/Appointments.jsx";
import PatientRecords from "./pages/patient/Records.jsx";
import PatientPrescriptions from "./pages/patient/Prescriptions.jsx";
import PatientTimeline from "./pages/patient/Timeline.jsx";

import Profile from "./pages/Profile.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  useEffect(() => {
    API.get("/health").catch(() => {});
  }, []);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin */}
      <Route
        element={
          <ProtectedRoute roles={["admin"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/admin" element={<AdminOverview />} />
        <Route path="/admin/doctors" element={<AdminDoctors />} />
        <Route path="/admin/patients" element={<AdminPatients />} />
        <Route path="/admin/appointments" element={<AdminAppointments />} />
        <Route path="/admin/analytics" element={<AdminAnalytics />} />
        <Route path="/admin/profile" element={<Profile />} />
      </Route>

      {/* Doctor */}
      <Route
        element={
          <ProtectedRoute roles={["doctor"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/doctor" element={<DoctorOverview />} />
        <Route path="/doctor/appointments" element={<DoctorAppointments />} />
        <Route path="/doctor/patients" element={<DoctorPatients />} />
        <Route path="/doctor/prescriptions" element={<DoctorPrescriptions />} />
        <Route path="/doctor/availability" element={<DoctorAvailability />} />
        <Route path="/doctor/profile" element={<Profile />} />
      </Route>

      {/* Patient */}
      <Route
        element={
          <ProtectedRoute roles={["patient"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/patient" element={<PatientOverview />} />
        <Route path="/patient/book" element={<PatientBook />} />
        <Route path="/patient/appointments" element={<PatientAppointments />} />
        <Route path="/patient/records" element={<PatientRecords />} />
        <Route
          path="/patient/prescriptions"
          element={<PatientPrescriptions />}
        />
        <Route path="/patient/timeline" element={<PatientTimeline />} />
        <Route path="/patient/profile" element={<Profile />} />
      </Route>

      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
