import React from "react";
import { Navigate } from "react-router-dom";

const PrivateRoute: React.FC<{ isLoggedIn: boolean, children: React.ReactNode }> = ({ isLoggedIn, children }) => {
  return isLoggedIn ? <>{children}</> : <Navigate to="/login" />;
};

export default PrivateRoute;