import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';
import { DataTable, type Column } from './DataTable';
import { FormField } from './FormField';
import { Modal } from './Modal';
import { Select } from './Select';
import { StatusPill } from './Badge';
import { TextInput } from './TextInput';
import { ToastProvider } from './Toast';
import { useToast } from './toast-context';

describe('Button', () => {
  it('disables itself and marks busy while loading', () => {
    render(<Button isLoading>Save</Button>);
    const button = screen.getByRole('button', { name: /save/i });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('defaults to type="button" so it cannot submit a form by accident', () => {
    render(<Button>Open</Button>);
    expect(screen.getByRole('button', { name: 'Open' })).toHaveAttribute('type', 'button');
  });

  it('does not fire while loading', async () => {
    const onClick = vi.fn();
    render(
      <Button isLoading onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole('button', { name: /save/i }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('FormField', () => {
  it('labels the control and links its error message', () => {
    render(
      <FormField label="Email" error="Enter a valid email." required>
        {({ id, describedBy, invalid }) => (
          <TextInput id={id} aria-describedby={describedBy} invalid={invalid} />
        )}
      </FormField>,
    );

    const input = screen.getByLabelText(/email/i);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Enter a valid email.');
  });

  it('links a hint as the description when there is no error', () => {
    render(
      <FormField label="Email" hint="Use your work address.">
        {({ id, describedBy }) => <TextInput id={id} aria-describedby={describedBy} />}
      </FormField>,
    );
    expect(screen.getByLabelText(/email/i)).toHaveAccessibleDescription(
      'Use your work address.',
    );
  });
});

describe('Select', () => {
  it('renders its options and a disabled placeholder', () => {
    render(
      <FormField label="Priority">
        {({ id }) => (
          <Select
            id={id}
            placeholder="Choose a priority"
            value=""
            onChange={() => {}}
            options={[
              { value: 'low', label: 'Low' },
              { value: 'urgent', label: 'Urgent' },
            ]}
          />
        )}
      </FormField>,
    );

    const select = screen.getByLabelText('Priority');
    expect(within(select).getByRole('option', { name: 'Choose a priority' })).toBeDisabled();
    expect(within(select).getByRole('option', { name: 'Urgent' })).toBeInTheDocument();
  });
});

describe('StatusPill', () => {
  it('spells the mapped statuses with a space, never as the enum key', () => {
    const { rerender } = render(<StatusPill status="In_Progress" />);
    expect(screen.getByText('In Progress')).toBeInTheDocument();

    rerender(<StatusPill status="On_Hold" />);
    expect(screen.getByText('On Hold')).toBeInTheDocument();
    expect(screen.queryByText('On_Hold')).not.toBeInTheDocument();
  });
});

interface Row {
  id: string;
  name: string;
}

const columns: Column<Row>[] = [
  { key: 'name', header: 'Name', render: (row) => row.name },
];

describe('DataTable', () => {
  it('marks the body busy while loading', () => {
    const { container } = render(
      <DataTable
        caption="Tickets"
        columns={columns}
        rows={[]}
        rowKey={(row) => row.id}
        isLoading
      />,
    );
    expect(container.querySelector('tbody')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText(/loading tickets/i)).toBeInTheDocument();
  });

  it('shows the empty message when there are no rows', () => {
    render(
      <DataTable
        caption="Tickets"
        columns={columns}
        rows={[]}
        rowKey={(row) => row.id}
        emptyMessage="No tickets to show."
      />,
    );
    expect(screen.getByText('No tickets to show.')).toBeInTheDocument();
  });

  it('shows an error instead of rows when a load failed', () => {
    render(
      <DataTable
        caption="Tickets"
        columns={columns}
        rows={[{ id: '1', name: 'Ignored' }]}
        rowKey={(row) => row.id}
        errorMessage="Could not load tickets."
      />,
    );
    expect(screen.getByText('Could not load tickets.')).toBeInTheDocument();
    expect(screen.queryByText('Ignored')).not.toBeInTheDocument();
  });

  it('renders rows with a column header scope', () => {
    render(
      <DataTable
        caption="Tickets"
        columns={columns}
        rows={[{ id: '1', name: 'TK-2026-0001' }]}
        rowKey={(row) => row.id}
      />,
    );
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('scope', 'col');
    expect(screen.getByText('TK-2026-0001')).toBeInTheDocument();
  });
});

describe('Modal', () => {
  it('renders nothing while closed', () => {
    render(<Modal open={false} onClose={() => {}} title="Confirm" />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('exposes an accessible name and description', () => {
    render(
      <Modal open onClose={() => {}} title="Confirm" description="This cannot be undone.">
        <p>Body</p>
      </Modal>,
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName('Confirm');
    expect(dialog).toHaveAccessibleDescription('This cannot be undone.');
  });

  it('closes on Escape and on the close button', async () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Confirm">
        <button type="button">Inside</button>
      </Modal>,
    );

    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('button', { name: /close dialog/i }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('moves focus into the dialog when it opens', () => {
    render(
      <Modal open onClose={() => {}} title="Confirm">
        <button type="button">First action</button>
      </Modal>,
    );
    // The first focusable is the close button, which sits in the header above
    // the content — what matters is that focus is inside the dialog.
    const dialog = screen.getByRole('dialog');
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(screen.getByRole('button', { name: /close dialog/i })).toHaveFocus();
  });

  it('cycles focus inside the dialog rather than escaping to the page', async () => {
    render(
      <>
        <button type="button">Outside</button>
        <Modal open onClose={() => {}} title="Confirm">
          <button type="button">First action</button>
        </Modal>
      </>,
    );

    const dialog = screen.getByRole('dialog');
    await userEvent.tab();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    await userEvent.tab();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(screen.getByRole('button', { name: 'Outside' })).not.toHaveFocus();
  });
});

function ToastTrigger() {
  const { showToast } = useToast();
  return (
    <button type="button" onClick={() => showToast('Saved successfully', 'success', 0)}>
      Notify
    </button>
  );
}

describe('Toast', () => {
  it('announces a toast in a live region and dismisses it on request', async () => {
    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Notify' }));
    const status = screen.getByRole('status');
    expect(within(status).getByText('Saved successfully')).toBeInTheDocument();
    expect(status).toHaveAttribute('aria-live', 'polite');

    await userEvent.click(screen.getByRole('button', { name: /dismiss notification/i }));
    expect(screen.queryByText('Saved successfully')).not.toBeInTheDocument();
  });

  it('throws when useToast is used outside a provider', () => {
    const onError = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ToastTrigger />)).toThrow(/ToastProvider/);
    onError.mockRestore();
  });
});
