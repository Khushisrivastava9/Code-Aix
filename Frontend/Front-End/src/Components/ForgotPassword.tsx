import React, { useState } from "react";
import { Box, Button, FormControl, FormLabel, Input, Heading, Center, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8080/api/users/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        throw new Error('Failed to send reset email');
      }

      setMessage("Password reset email sent. Please check your inbox.");
    } catch (error) {
      console.error('Error during forgot password:', error);
      setMessage("Error sending reset email. Please try again.");
    }
  };

  return (
    <Center minH="90vh">
      <Box maxW="lg" minH="md" mt={4} p={9} borderWidth={1} borderRadius="lg">
        <Heading mb={6}>Forgot Password</Heading>
        {message && <Text mb={4} color={message.includes("Password reset email sent") ? "green.500" : "red.500"}>{message}</Text>}
        <form onSubmit={handleForgotPassword}>
          <FormControl id="email" mb={8}>
            <FormLabel>Email address</FormLabel>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} width="400px" required />
          </FormControl>
          <Button colorScheme="teal" type="submit">Send Reset Email</Button>
        </form>
      </Box>
    </Center>
  );
};

export default ForgotPassword;