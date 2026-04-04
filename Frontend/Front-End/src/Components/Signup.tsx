import React, { useState } from "react";
import { Box, Button, FormControl, FormLabel, Input, Heading, Center, Text } from "@chakra-ui/react";
import { useNavigate, Link } from "react-router-dom";
import api from "../Data/api";

const Signup: React.FC<{ setIsLoggedIn: (isLoggedIn: boolean) => void, setUserName: (name: string) => void, setUserEmail: (email: string) => void }> = ({ setIsLoggedIn, setUserName, setUserEmail }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); // Reset error state
    try {
      const res = await api.post(`/api/users/register`, { name, email, password });
      const data = res.data;
      console.log("Signup successful:", data);

      // Set message to inform the user to check their email for verification
      setMessage("Signup successful! Please check your email to verify your account.");
      setUserName(name);
      setUserEmail(email);
    } catch (error: any) {
      console.error('Error during signup:', error);
      const message = error?.response?.data?.message || error.message || 'Signup failed';
      setError(message);
    }
  };

  return (
    <Center minH="90vh">
      <Box maxW="lg" minH="md" mt={4} p={9} borderWidth={1} borderRadius="lg">
        <Heading mb={6}>Sign Up</Heading>
        {error && <Text color="red.500" mb={4}>{error}</Text>}
        {message ? (
          <Text>{message}</Text>
        ) : (
          <form onSubmit={handleSignup}>
            <FormControl id="name" mb={4}>
              <FormLabel>Name</FormLabel>
              <Input type="text" value={name} onChange={(e) => setName(e.target.value)} width="400px" required />
            </FormControl>
            <FormControl id="email" mb={4}>
              <FormLabel>Email address</FormLabel>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} width="400px" required />
            </FormControl>
            <FormControl id="password" mb={6}>
              <FormLabel>Password</FormLabel>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} width="400px" required />
            </FormControl>
            <Button colorScheme="teal" type="submit">Sign Up</Button>
          </form>
        )}
        <Text mt={4}>
          Already have an account? <Link to="/login" style={{ color: 'teal' }}>Log In</Link>
        </Text>
      </Box>
    </Center>
  );
};

export default Signup;