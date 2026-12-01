import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import API from './services/api';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Analyze from './pages/Analyze';
import History from './pages/History';

// Jest 27 (react-scripts 5) cannot resolve react-router-dom v7 subpath exports,
// so we provide a lightweight virtual router mock for component & route testing.
const mockNavigate = jest.fn();

jest.mock(
  'react-router-dom',
  () => {
    const React = require('react');
    return {
      BrowserRouter: ({ children }) => <div data-testid="browser-router">{children}</div>,
      Routes: ({ children }) => <div data-testid="routes">{children}</div>,
      Route: ({ element }) => element || null,
      Navigate: ({ to }) => <div data-testid="navigate" data-to={to} />,
      Outlet: () => <div data-testid="outlet" />,
      NavLink: ({ to, children }) => <a href={to}>{children}</a>,
      useNavigate: () => mockNavigate,
    };
  },
  { virtual: true }
);

jest.mock('./services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

function AuthStateProbe() {
  const { isAuthenticated, user, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="auth-status">{isAuthenticated ? 'yes' : 'no'}</span>
      <span data-testid="auth-user">{user ? user.email : 'none'}</span>
      <button onClick={() => login('tok-123', { id: 1, name: 'Test', email: 't@example.com', role: 'user' })}>
        do-login
      </button>
      <button onClick={logout}>do-logout</button>
    </div>
  );
}

describe('Aircraft AI Frontend Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test('AuthContext login and logout update state and localStorage', () => {
    render(
      <AuthProvider>
        <AuthStateProbe />
      </AuthProvider>
    );

    expect(screen.getByTestId('auth-status')).toHaveTextContent('no');
    fireEvent.click(screen.getByText('do-login'));
    expect(screen.getByTestId('auth-status')).toHaveTextContent('yes');
    expect(screen.getByTestId('auth-user')).toHaveTextContent('t@example.com');
    expect(localStorage.getItem('access_token')).toBe('tok-123');

    fireEvent.click(screen.getByText('do-logout'));
    expect(screen.getByTestId('auth-status')).toHaveTextContent('no');
    expect(localStorage.getItem('access_token')).toBeNull();
  });

  test('ProtectedRoute redirects unauthenticated users and allows authenticated users', () => {
    const { rerender } = render(
      <AuthProvider>
        <ProtectedRoute />
      </AuthProvider>
    );
    expect(screen.getByTestId('navigate')).toHaveAttribute('data-to', '/login');

    localStorage.setItem('access_token', 'abc');
    localStorage.setItem('user', JSON.stringify({ id: 1, role: 'user' }));
    rerender(
      <AuthProvider key="authed">
        <ProtectedRoute />
      </AuthProvider>
    );
    expect(screen.getByTestId('outlet')).toBeInTheDocument();
  });

  test('AdminRoute enforces admin role', () => {
    localStorage.setItem('access_token', 'abc');
    localStorage.setItem('user', JSON.stringify({ id: 1, role: 'user' }));

    const { rerender } = render(
      <AuthProvider key="non-admin">
        <AdminRoute />
      </AuthProvider>
    );
    expect(screen.getByTestId('navigate')).toHaveAttribute('data-to', '/dashboard');

    localStorage.setItem('user', JSON.stringify({ id: 2, role: 'admin' }));
    rerender(
      <AuthProvider key="admin">
        <AdminRoute />
      </AuthProvider>
    );
    expect(screen.getByTestId('outlet')).toBeInTheDocument();
  });

  test('Login submits credentials and navigates based on role', async () => {
    API.post.mockResolvedValueOnce({
      data: {
        access_token: 'jwt-token',
        user: { id: 1, name: 'Pilot', email: 'pilot@example.com', role: 'user' },
      },
    });

    render(
      <AuthProvider>
        <Login />
      </AuthProvider>
    );

    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { value: 'pilot@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
      target: { value: 'secret' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(API.post).toHaveBeenCalledWith('/api/auth/login', {
        email: 'pilot@example.com',
        password: 'secret',
      });
    });
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });

  test('Register submits form and displays success message', async () => {
    API.post.mockResolvedValueOnce({ data: { id: 1 } });

    render(<Register />);

    fireEvent.change(screen.getByPlaceholderText('Enter your name'), {
      target: { value: 'Akhil' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { value: 'akhil@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Create a password'), {
      target: { value: 'pass123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));

    await waitFor(() => {
      expect(screen.getByText(/Account created successfully/i)).toBeInTheDocument();
    });
  });

  test('Dashboard fetches and renders statistics', async () => {
    localStorage.setItem('access_token', 'tok');
    localStorage.setItem('user', JSON.stringify({ id: 1, name: 'Akhil', role: 'user' }));
    API.get.mockResolvedValueOnce({
      data: { total_predictions: 17, successful_analysis: 17, average_confidence: 73.1 },
    });

    render(
      <AuthProvider>
        <Dashboard />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('73.1%')).toBeInTheDocument();
    });
    expect(screen.getAllByText('17').length).toBe(2);
  });

  test('Analyze shows validation error when clicked without image', () => {
    localStorage.setItem('access_token', 'tok');
    localStorage.setItem('user', JSON.stringify({ id: 1, name: 'Akhil', role: 'user' }));

    render(
      <AuthProvider>
        <Analyze />
      </AuthProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Analyze Image' }));
    expect(screen.getByText('Please select an aircraft image first.')).toBeInTheDocument();
  });

  test('History renders prediction cards from API', async () => {
    API.get.mockResolvedValueOnce({
      data: {
        predictions: [
          {
            id: 17,
            original_image: 'uploads/orig.jpg',
            segmented_image: 'results/seg.png',
            detection_confidence: 0.964,
            airline: 'AirIndia',
            airline_confidence: 0.999,
            aircraft_type: 'B777-200LR',
            aircraft_type_confidence: 0.482,
            created_at: '2026-09-01T04:45:37.427961',
          },
        ],
      },
    });

    render(<History />);

    await waitFor(() => {
      expect(screen.getByText('AirIndia')).toBeInTheDocument();
    });
    expect(screen.getAllByText('B777-200LR').length).toBeGreaterThanOrEqual(1);
  });
});
