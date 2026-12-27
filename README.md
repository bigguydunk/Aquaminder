# Aquaminder

![Aquaminder: aquarium care schedule with email reminders](docs/cover.jpg)

A web app for teams that look after aquariums: a shared care schedule, fish disease records for each aquarium, email reminders, and user management for managers.

**Status:** the online demo at aquaminder.vercel.app is offline. Its free Supabase database has been paused since June 2025, so login no longer works there. To run the app, connect it to your own Supabase project.

---

## Tentang Aplikasi
Aquaminder adalah aplikasi web yang dirancang untuk membantu pengguna dalam manajemen perikanan, mulai dari penjadwalan hingga pengingat aktivitas penting. Selain itu, Aquaminder memudahkan pencarian informasi penyakit pada ikan dan memungkinkan pengguna menambahkannya ke akuarium untuk memantau serta menginformasikan adanya penyakit secara efisien.

---

## Tim Kami

-  MUHAMMAD DZAKY HANIF	(G6401231014)  - Backend developer
-  MUHAMMAD FARID HILMI (G6401231034) - Frontend developer, UI-UX Designer
-  ADAM NAUFAL (G6401231082) - Frontend developer, Backend developer, Website Integration
-  BENADEO ELDIAN MANTING (G6401231117) - Frontend developer
-  RIZAL HABIBI (G6401231152) - Backend developer

---

## Features
Semua fitur yang ditunjukkan sudah ada dan terintegrasi.

### Login Page
![login](https://github.com/user-attachments/assets/e2facd19-2e56-4a0b-95c6-b930ad777642)

### Homepage
![Homepage](https://github.com/user-attachments/assets/bb509bb1-63bb-4fac-b80d-5a219814fe34)

### Add Schedule
![AddSchedule](https://github.com/user-attachments/assets/64e7614b-caa8-4cda-8a9d-a14f55a3e168)

### Schedule
![Schedule](https://github.com/user-attachments/assets/82d458c0-1561-4b62-92eb-84cd931eec9d)

### Encyclopedia
![Encyclopedia](https://github.com/user-attachments/assets/b3619635-e93b-422e-b801-f8a3e91f3a4b)

### Add New Sickness
![AddSickness](https://github.com/user-attachments/assets/7b8ff90c-5e4f-4fb1-9048-3912e5b431ed)

### Sickness Details
![SickDeet](https://github.com/user-attachments/assets/e95cd29a-08ea-4bb2-90ab-4d4834fbad8e)

### Add Sickness to Aquarium
![adsa](https://github.com/user-attachments/assets/a2072989-0931-4b13-a30b-a94d3de0ade0)

### Edit Aquarium Data
![EditAquarium](https://github.com/user-attachments/assets/3804c95b-297b-40bb-91e8-4770f81b871d)

### Settings
![setting](https://github.com/user-attachments/assets/42b90caf-199c-4733-a019-5d06e41cfb8b)

### User Management
![UserManagement](https://github.com/user-attachments/assets/b4459b1e-d35a-46e2-a403-5b3b82555353)

### Notification by Email
![email](https://github.com/user-attachments/assets/bc350a7f-537f-422c-ae80-aed1fbdab0f0)

---

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Supabase, Resend (Email API)
- **Database:** Supabase (PostgreSQL)
- **Deployment:** Vercel

---

## Installation

1. **Clone this repository:**
   ```bash
   git clone https://github.com/bigguydunk/Aquaminder.git
   cd Aquaminder/REAL/Aqua/Aquaminder
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Setup environment variables:**
   - Copy `.env.example` to `.env` and fill in your Supabase and Resend credentials.

4. **Run the development server:**
   ```bash
   npm run dev
   ```

---

## Usage

- Buka [http://localhost:5173](http://localhost:5173) di browser untuk melihat aplikasi.
- Untuk build production:
  ```bash
  npm run build
  npm run preview
  ```

---

## Contributing

1. Fork repo ini
2. Buat branch baru (`git checkout -b fitur-baru`)
3. Commit perubahan Anda (`git commit -am 'Add fitur baru'`)
4. Push ke branch (`git push origin fitur-baru`)
5. Buat Pull Request

---

## License

This project is licensed under the MIT License.

