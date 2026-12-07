import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";

function AppLayout() {
    return (
        <>
            <Navbar />
            <Outlet />
        </>
    );
}

export default AppLayout;