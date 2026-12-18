import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../components/common/Toast';
import { AuthPage } from '../pages/AuthPage';

const mockLoginDemo = vi.fn().mockResolvedValue({ id: '1', name: 'Demo' });
const mockLogin = vi.fn();
const mockRegister = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    isAuthenticated: false,
    login: mockLogin,
    register: mockRegister,
    loginDemo: mockLoginDemo,
  }),
}));

describe('AuthPage', () => {
  it('switches between sign in and create account modes and supports 1-click demo login', async () => {
    render(
      <MemoryRouter>
        <ToastProvider>
          <AuthPage />
        </ToastProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Sign in to your pipeline')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(screen.getByText('Create your HireTrack account')).toBeInTheDocument();

    // Validates consistent 8+ char letter+number password rule
    fireEvent.change(screen.getByPlaceholderText('Kosuru David Vignish'), {
      target: { value: 'David Vignish' },
    });
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'david@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('At least 8 characters (letter + number)'), {
      target: { value: 'onlyletters' },
    });
    const createButtons = screen.getAllByRole('button', { name: /Create Account/i });
    fireEvent.click(createButtons[1]);
    expect(
      await screen.findByText(/Password must include at least one letter and one number/i)
    ).toBeInTheDocument();
    expect(mockRegister).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /1-Click Demo Workspace/i }));
    await waitFor(() => {
      expect(mockLoginDemo).toHaveBeenCalledTimes(1);
    });
  });
});
