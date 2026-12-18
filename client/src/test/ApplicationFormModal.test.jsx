import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApplicationFormModal } from '../components/applications/ApplicationFormModal';

describe('ApplicationFormModal', () => {
  it('validates job URL format and submits structured payload', async () => {
    const onSubmit = vi.fn().mockResolvedValue({});
    const onClose = vi.fn();

    render(
      <ApplicationFormModal
        open
        onClose={onClose}
        initialData={null}
        onSubmit={onSubmit}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('e.g. Frigga Cloud'), {
      target: { value: 'Frigga Cloud' },
    });
    fireEvent.change(screen.getByPlaceholderText('e.g. Software Developer Intern'), {
      target: { value: 'Software Developer Intern' },
    });
    fireEvent.change(screen.getByPlaceholderText('https://company.com/careers/role'), {
      target: { value: 'not-a-valid-url' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Create Application' }));

    expect(
      await screen.findByText(/Job posting URL must start with http:\/\/ or https:\/\//i)
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByPlaceholderText('https://company.com/careers/role'), {
      target: { value: 'https://friggacloud.com/careers' },
    });
    fireEvent.change(screen.getByPlaceholderText('e.g. MERN, React, Node.js, Remote'), {
      target: { value: 'MERN, React' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Create Application' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        company: 'Frigga Cloud',
        roleTitle: 'Software Developer Intern',
        jobUrl: 'https://friggacloud.com/careers',
        tags: ['MERN', 'React'],
      }),
      undefined
    );
  });
});
