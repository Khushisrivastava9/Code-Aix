# Capstone Project - BackEnd

## Overview
This project is the backend component of the Capstone Project. It provides the necessary APIs and services to support the frontend application.

## Features
- User authentication and authorization
- CRUD operations for user data
- Integration with external APIs
- Data validation and error handling

## Technologies Used
- Node.js
- Express.js
- MongoDB
- JWT for authentication

## Installation
1. Clone the repository:
    ```bash
    git clone https://github.com/yourusername/capstone-backend.git
    ```
2. Navigate to the project directory:
    ```bash
    cd capstone-backend
    ```
3. Install dependencies:
    ```bash
    npm install
    ```

## Usage
1. Start the development server:
    ```bash
    npm run dev
    ```
2. The server will be running at `http://localhost:3000`.

## API Endpoints
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login a user
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user by ID
- `DELETE /api/users/:id` - Delete user by ID

## Contributing
Contributions are welcome! Please fork the repository and submit a pull request.

## License
This project is licensed under the MIT License.