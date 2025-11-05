import React, { useState } from "react";
import Login from "./Login";
import Signup from "./Signup";
import "./Join.css";

const Join = () => {
  const [showLogin, setShowLogin] = useState(true);

  return (
    <div className="join-container">
      <div className="join-box">
        <h2>{showLogin ? "Welcome Back!" : "Create an Account"}</h2>

        {showLogin ? <Login /> : <Signup />}
      </div>
    </div>
  );
};

export default Join;
