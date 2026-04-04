import React, { useEffect, useState } from 'react';
import { Box, Heading, Text, Center } from '@chakra-ui/react';
import { useLocation } from 'react-router-dom';

const VerifyEmail: React.FC = () => {
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const token = query.get('token');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const api = await import("../Data/api");
        const res = await api.default.get(`/api/users/verify-email?token=${token}`);
        setMessage(res.data?.message || "");
      } catch (error) {
        setMessage("Email verification failed");
      }
    };
    verifyEmail();
  }, [token]);

  return (
    <Center minH="90vh">
      <Box maxW="lg" minH="2xs" mt={4} p={9} borderWidth={1} borderRadius="lg">
        <Heading mb={8}>Email Verification</Heading>
        <Text>{message}</Text>
      </Box>
    </Center>
  );
};

export default VerifyEmail;
