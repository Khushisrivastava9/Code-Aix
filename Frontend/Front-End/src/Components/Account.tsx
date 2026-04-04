import React from "react";
import { Box, Heading, Text, Center, Button } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import api from "../Data/api";

const Account: React.FC<{ email: string, setIsLoggedIn: (isLoggedIn: boolean) => void }> = ({ email, setIsLoggedIn }) => {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    console.log("User signed out");
    try {
      await api.post("/api/users/logout");
    } catch (e) {
      console.warn("Error during backend logout:", e);
    }

    try {
      localStorage.removeItem("isLoggedIn");
    } catch (e) {
      console.warn("Unable to clear login state from localStorage:", e);
    }

    setIsLoggedIn(false);
    navigate("/");
  };

  return (
    <Center minH="90vh">
      <Box maxW="lg" minH="2xs" mt={4} p={9} borderWidth={1} borderRadius="lg">
        <Heading mb={8}>Account Details</Heading>
        <Text fontSize="lg" mb={6}><strong>Email:</strong> {email}</Text>
        {/* Add more user details here */}
        <Button colorScheme="red" onClick={handleSignOut}>Sign Out</Button>
      </Box>
    </Center>
  );
};

export default Account;