import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../src/context/authContextValue';
import LoginPage from '../../src/pages/LoginPage';

describe('LoginPage', () => {
  it('submits email and password to AuthContext login', async () => {
    const user = userEvent.setup();
    const login = vi.fn().mockResolvedValue({ id: '1', role: 'user' });

    render(
      <MemoryRouter>
        <AuthContext.Provider
          value={{
            user: null,
            token: null,
            loading: false,
            isAuthenticated: false,
            isAdmin: false,
            login,
            register: vi.fn(),
            logout: vi.fn(),
          }}
        >
          <LoginPage />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/email address/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(login).toHaveBeenCalledWith({
      email: 'alice@example.com',
      password: 'Password123',
    });
  });
});
