import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { StoreProvider } from './store.jsx';
import { RoleProvider } from './role.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StoreProvider>
      <RoleProvider>
        <App />
      </RoleProvider>
    </StoreProvider>
  </React.StrictMode>
);
