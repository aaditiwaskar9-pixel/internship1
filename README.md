# AI Chat Application with JWT Authentication

A full-stack chat application with JWT authentication and Hugging Face AI integration.

## Features

- ✅ JWT-based authentication system
- ✅ User registration and login
- ✅ Protected routes with middleware
- ✅ Modern chat UI with real-time messaging
- ✅ Hugging Face AI integration
- ✅ Responsive design with Tailwind CSS
- ✅ Route protection and authentication context

## Tech Stack

### Frontend
- React 19
- React Router DOM
- Tailwind CSS
- Axios

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT authentication
- bcryptjs for password hashing
- Hugging Face API integration

## Setup Instructions

### Prerequisites
- Node.js installed
- MongoDB database
- Hugging Face API key

### Backend Setup

1. Navigate to the Server directory:
```bash
cd Server
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables in `.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
HUGGINGFACE_API_KEY=your_huggingface_api_key_here
```

4. Start the server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the parthsapp directory:
```bash
cd parthsapp
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

## Usage

1. Register a new account or login with existing credentials
2. Access the chat interface after successful authentication
3. Start chatting with the AI assistant powered by Hugging Face

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify JWT token

### Chat
- `POST /api/chat/message` - Send message to AI (protected route)

## Environment Variables

### Backend (.env)
- `PORT`: Server port (default: 5000)
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT signing
- `HUGGINGFACE_API_KEY`: Your Hugging Face API key

## Getting Hugging Face API Key

1. Go to [Hugging Face](https://huggingface.co/)
2. Create an account or login
3. Navigate to Settings → Access Tokens
4. Create a new token with read permissions
5. Copy the token to your `.env` file

## Project Structure

```
├── Server/
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── models/
│   │   └── User.js          # User model
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   └── chat.js          # Chat API routes
│   ├── .env                 # Environment variables
│   └── index.js             # Server entry point
└── parthsapp/
    ├── src/
    │   ├── AuthContext.jsx  # Authentication context
    │   ├── Chat.jsx         # Chat component
    │   ├── Login.jsx        # Login component
    │   ├── Register.jsx     # Registration component
    │   └── App.jsx          # Main app component
    └── package.json
```

## Security Notes

- JWT tokens expire in 7 days
- Passwords are hashed using bcryptjs
- Protected routes require valid JWT tokens
- Environment variables should never be committed to version control

## Future Enhancements

- Message history persistence
- Multiple AI model selection
- File upload support
- Real-time notifications
- User profile management
