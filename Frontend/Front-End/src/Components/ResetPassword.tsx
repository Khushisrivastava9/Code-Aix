import React, { useState } from "react";
import { Box, Button, FormControl, FormLabel, Input, Heading, Center, Text } from "@chakra-ui/react";
import { useNavigate, useParams } from "react-router-dom";

const ResetPassword: React.FC = () => {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8080/api/users/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, password }),
      });

      if (!response.ok) {
        throw new Error('Failed to reset password');
      }

      setMessage("Password has been reset. You can now log in with your new password.");
      navigate("/login");
    } catch (error) {
      console.error('Error during reset password:', error);
      setMessage("Error resetting password. Please try again.");
    }
  };

  return (
    <Center minH="90vh">
      <Box maxW="lg" minH="md" mt={4} p={9} borderWidth={1} borderRadius="lg">
        <Heading mb={6}>Reset Password</Heading>
        {message && <Text mb={4}>{message}</Text>}
        <form onSubmit={handleResetPassword}>
          <FormControl id="password" mb={8}>
            <FormLabel>New Password</FormLabel>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} width="400px" required />
          </FormControl>
          <Button colorScheme="teal" type="submit">Reset Password</Button>
        </form>
      </Box>
    </Center>
  );
};

export default ResetPassword;