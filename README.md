# 🛡️ Urban Sentinel — CivicLens Ecosystem

[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

**Urban Sentinel** is a premium, full-stack civic engagement platform designed to bridge the gap between citizens and local authorities. By combining real-time IoT environmental monitoring, AI-driven issue reporting, and centralized governance, CivicLens empowers communities to build smarter, safer, and more accountable cities.

---

## ✨ Key Features

### 🏛️ For Authorities (Admin)
- **Centralized Dashboard**: High-level KPIs for tracking city-wide issues, resolution rates, and trending problems.
- **Live Surveillance**: Real-time P2P stream integration with ESP32-CAM sentinel units.
- **Scheme Management**: Effortlessly publish and manage government schemes for citizen awareness.
- **Issue Lifecycle Control**: Manage reported issues from "Reported" to "Resolved" with detailed history logs.
- **Environmental Watch**: Monitor live AQI, temperature, and humidity telemetry from city sensors.

### 📱 For Citizens
- **AI-Enhanced Reporting**: Report civic issues with photos, descriptions, and precise GPS location.
- **Smart Scheme Matching**: Filter government schemes based on income, occupation, and age for eligibility tracking.
- **Real-Time Alerts**: Receive immediate hardware-linked safety warnings (Gas/Proximity) directly on the portal.
- **Interactive Map**: Visualize local issues and their status on a geographic city overview.
- **Personal Dashboard**: Track the status of every report you've raised in one place.

---

## 🚀 Tech Stack

- **Frontend**: React (Vite) + TypeScript
- **Styling**: Tailwind CSS + Shadcn UI + Lucide Icons
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **IoT Integration**: P2P HTTP Telemetry & MJPEG Stream handling
- **State Management**: React Query + Context API

---

## 🛠️ Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/your-username/urban-sentinel.git
cd urban-sentinel
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory and add your Supabase credentials (use `.env.example` as a template):
```env
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### 4. Start Development Server
```bash
npm run dev
```

---

## 🔐 Demo Credentials

To explore the platform's dual functionality, use the following demo accounts:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Authority** | `authority@civiclens.gov` | `authority123` |
| **Citizen** | `citizen@example.com` | `citizen123` |

---

## 🛰️ IoT Hardware Integration

Urban Sentinel is designed to work seamlessly with **ESP32** and **ESP32-CAM** units. 
- **Sentinel Core**: Reports AQI (MQ sensors), Temperature/Humidity (DHT), and Proximity (Ultrasonic).
- **Sentinel Vision**: Provides the live MJPEG stream for the Surveillance module.

*Ensure your local network allows P2P communication between the browser and the hardware IP.*

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

Developed with ❤️ by the CivicLens Team.
