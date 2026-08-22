import React from "react";
import { NavLink } from "react-router-dom";

function Sidebar({ admin = false }) {

  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <h2>Aircraft AI</h2>
      </div>

      <nav>
    
        <NavLink to={admin ? "/admin" : "/dashboard"}>
          Dashboard
        </NavLink>

        {!admin && (
          <>
            <NavLink to="/analyze">
              Analyze Aircraft
            </NavLink>

            <NavLink to="/history">
              Prediction History
            </NavLink>
          </>
        )}

        {admin && (
          <>
            <NavLink to="/admin/users">
              Users
            </NavLink>

            <NavLink to="/admin/predictions">
              Predictions
            </NavLink>
          </>
        )}

      </nav>

    </aside>
  );
}

export default Sidebar;