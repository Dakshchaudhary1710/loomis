import SidebarMain from "../components/layout/SidebarMain";
import HeaderMain from "../components/layout/HeaderMain"
import {  Routes ,Route  } from "react-router-dom";
import { Outlet } from "react-router-dom";
export default function Main(){
  return(
<div className="main-page">
      <SidebarMain />

      <div className="right-section">
        <div className="headermain-body"><HeaderMain /></div>
        

        <div className="main-content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
