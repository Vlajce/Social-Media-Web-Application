import React from "react";
import { Routes, Route } from "react-router-dom";
import SignUpUser from "./pages/SignUpUser";
import SignUpMenager from "./pages/SignUpMenager";
import LogIn from "./pages/LogIn";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Header from "./components/Header";
import RequireAuth from "./components/RequireAuth";
import Layout from "./components/Layout";
import PersistLogin from "./components/PersistLogin";
import { Flowbite } from "flowbite-react";
import ManagerDashboard from "./pages/ManagerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Place from "./pages/Place";
import Friends from "./pages/Friends";

export default function App() {
  return (
    <Flowbite>
      <Header />
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* public routes */}
          <Route path="signUpUser" element={<SignUpUser />} />
          <Route path="signUpMenager" element={<SignUpMenager />} />
          <Route path="logIn" element={<LogIn />} />

          {/* protected routes */}
          <Route element={<PersistLogin />}>
            <Route element={<RequireAuth allowedRoles={["User"]} />}>
              <Route path="/" element={<Home />} />
              <Route path="/place/:id" element={<Place />} />
              <Route path="Friends" element={<Friends />} />
            </Route>
            <Route
              element={
                <RequireAuth allowedRoles={["User", "Manager", "Admin"]} />
              }
            >
              <Route path="profile" element={<Profile />} />
            </Route>
            <Route element={<RequireAuth allowedRoles={["Manager"]} />}>
              <Route path="ManagerDashboard" element={<ManagerDashboard />} />
            </Route>
            <Route element={<RequireAuth allowedRoles={["Admin"]} />}>
              <Route path="AdminDashboard" element={<AdminDashboard />}></Route>
            </Route>
          </Route>
        </Route>
      </Routes>
    </Flowbite>
  );
}
