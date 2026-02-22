export const confirmDelete = (
  message: string,
  onConfirm: () => void,
  heading?: string
) => {
  const confirmed = window.confirm(`${heading ?? 'Confirm Deletion'}\n\n${message}`);
  if (confirmed) onConfirm();
};
