import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.tsx";
import Home from "./pages/Home.tsx";
import Employer from "./pages/Employer.tsx";
import VirtualHR from "./pages/VirtualHR.tsx";
import CallRoom from "./pages/CallRoom.tsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/employer" element={<Employer />} />
        <Route path="/virtual-hr" element={<VirtualHR />} />
        <Route path="/call-room/:roomId" element={<CallRoom />} />
      </Route>
    </Routes>
  );
}
