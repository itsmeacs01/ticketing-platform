const MAX_FIELD_LENGTH = 255;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return (
    trimmed.length > 0 &&
    trimmed.length <= MAX_FIELD_LENGTH &&
    EMAIL_PATTERN.test(trimmed)
  );
}

export interface CustomerInput {
  email: string;
  fullName: string;
}

export interface CustomerErrors {
  email?: string;
  fullName?: string;
}

export function validateCustomer({ email, fullName }: CustomerInput): CustomerErrors {
  const errors: CustomerErrors = {};

  const trimmedEmail = email.trim();
  if (trimmedEmail.length === 0) {
    errors.email = "Email is required.";
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = "Enter a valid email address.";
  }

  const trimmedName = fullName.trim();
  if (trimmedName.length === 0) {
    errors.fullName = "Full name is required.";
  } else if (trimmedName.length > MAX_FIELD_LENGTH) {
    errors.fullName = `Full name must be ${MAX_FIELD_LENGTH} characters or fewer.`;
  }

  return errors;
}
