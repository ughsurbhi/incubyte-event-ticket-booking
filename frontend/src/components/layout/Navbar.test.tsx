
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Navbar from './Navbar';
import { useAuth } from '../../context/useAuth';

vi.mock('../../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

const mockLogout = vi.fn();

const renderNavbar = (role: 'USER' | 'ADMIN') => {
 vi.mocked(useAuth).mockReturnValue({
  user: {
    id: 'user-1',
    name: 'Test User',
    email: 'test@example.com',
    role,
    createdAt: '2026-01-01',
  },
  isAuthenticated: true,
  isLoading: false,
  login: vi.fn(),
  logout: mockLogout,
});
    

  return render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>
  );
};

describe('Navbar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show normal navigation links for a user', () => {
    renderNavbar('USER');

    expect(screen.getByText('Events')).toBeInTheDocument();
    expect(screen.getByText('My Bookings')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument();
    expect(screen.queryByText('Admin Dashboard')).not.toBeInTheDocument();
  });

  it('should show admin dashboard and handle logout for an admin', () => {
    renderNavbar('ADMIN');

    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));

    expect(mockLogout).toHaveBeenCalledOnce();
  });
});
