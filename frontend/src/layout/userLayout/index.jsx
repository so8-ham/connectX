import React from 'react'
import Navbar from "@/Components/Navbar/navbar";
const UserLayout = ({ children }) => {
  return (

    <div>
      <Navbar />
      {children}
    </div>
  )
}

export default UserLayout