import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import VerificationNotice from "./VerificationNotice.jsx";
import AppFooter from "./AppFooter.jsx";

function AppLayout() {
    return (
        <>
            <Navbar />
            <VerificationNotice />
            <div className="pb-20 md:pb-0">
                <Outlet />
                <AppFooter />
            </div>
        </>
    );
}

export default AppLayout;