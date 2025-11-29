import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import App from './App';
import ChatPage from './pages/ChatPage';
import UploadPage from './pages/UploadPage';

const router = createBrowserRouter([
    {
        path: '/',
        element: <App />,
        children: [
            {
                index: true,
                element: <Navigate to="/chat" replace />,
            },
            {
                path: 'upload',
                element: <UploadPage />,
            },
            // Add other routes here as needed (e.g., deals, insights)
        ],
    },
    {
        path: '/chat',
        element: <ChatPage />,
    },
    {
        path: '*',
        element: <Navigate to="/chat" replace />,
    }
]);

export default router;
