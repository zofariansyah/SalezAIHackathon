import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import App from './App';
import ChatPage from './pages/ChatPage';
import UploadPage from './pages/UploadPage';
import AdminPage from './pages/AdminPage';

const router = createBrowserRouter([
    {
        path: '/',
        element: <App />,
        children: [
            {
                index: true,
                element: <ChatPage />,
            },
            {
                path: 'admin',
                element: <AdminPage />,
            },
            {
                path: 'upload',
                element: <UploadPage />,
            },
            {
                path: 'chat',
                element: <Navigate to="/" replace />,
            }
        ],
    },
    {
        path: '*',
        element: <Navigate to="/" replace />,
    }
]);

export default router;
