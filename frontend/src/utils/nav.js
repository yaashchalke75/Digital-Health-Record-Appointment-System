import {
  FiGrid,
  FiUsers,
  FiUserPlus,
  FiCalendar,
  FiFileText,
  FiActivity,
  FiClipboard,
  FiClock,
  FiPieChart,
  FiBookOpen,
  FiPlusCircle,
} from "react-icons/fi";

export const navByRole = {
  admin: [
    { label: "Overview", to: "/admin", icon: FiGrid },
    { label: "Doctors", to: "/admin/doctors", icon: FiUserPlus },
    { label: "Patients", to: "/admin/patients", icon: FiUsers },
    { label: "Appointments", to: "/admin/appointments", icon: FiCalendar },
    { label: "Analytics", to: "/admin/analytics", icon: FiPieChart },
  ],
  doctor: [
    { label: "Overview", to: "/doctor", icon: FiGrid },
    { label: "Appointments", to: "/doctor/appointments", icon: FiCalendar },
    { label: "Patients", to: "/doctor/patients", icon: FiUsers },
    { label: "Prescriptions", to: "/doctor/prescriptions", icon: FiClipboard },
    { label: "Availability", to: "/doctor/availability", icon: FiClock },
  ],
  patient: [
    { label: "Overview", to: "/patient", icon: FiGrid },
    { label: "Book Appointment", to: "/patient/book", icon: FiPlusCircle },
    { label: "Appointments", to: "/patient/appointments", icon: FiCalendar },
    { label: "Records", to: "/patient/records", icon: FiFileText },
    { label: "Prescriptions", to: "/patient/prescriptions", icon: FiBookOpen },
    { label: "Timeline", to: "/patient/timeline", icon: FiActivity },
  ],
};
