import { loginSchema, registerSchema } from '../validation';

const validRegistration = {
  firstName: 'Emily',
  lastName: 'Johnson',
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  password: 'secret1',
  confirmPassword: 'secret1',
};

const errorFor = (
  result: {
    success: boolean;
    error?: { issues: { path: PropertyKey[]; message: string }[] };
  },
  field: string,
) => result.error?.issues.find(issue => issue.path[0] === field)?.message;

describe('loginSchema', () => {
  it('accepts a username and a 6+ character password', () => {
    const result = loginSchema.safeParse({
      username: 'emilys',
      password: 'emilyspass',
      rememberMe: true,
    });
    expect(result.success).toBe(true);
  });

  it('rejects a short password with a clear message', () => {
    const result = loginSchema.safeParse({
      username: 'emilys',
      password: 'abc',
      rememberMe: false,
    });
    expect(result.success).toBe(false);
    expect(errorFor(result, 'password')).toBe(
      'Password must be at least 6 characters',
    );
  });

  it('requires a username, ignoring surrounding spaces', () => {
    const result = loginSchema.safeParse({
      username: '   ',
      password: 'emilyspass',
      rememberMe: false,
    });
    expect(errorFor(result, 'username')).toBe('Username is required');
  });
});

describe('registerSchema', () => {
  it('accepts a complete, valid registration', () => {
    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
  });

  it('reports mismatched passwords on the confirm field', () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      confirmPassword: 'secret2',
    });
    expect(errorFor(result, 'confirmPassword')).toBe('Passwords don’t match');
  });

  it('requires the password to contain a number', () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      password: 'secretpass',
      confirmPassword: 'secretpass',
    });
    expect(errorFor(result, 'password')).toBe('Password must include a number');
  });

  it('rejects an invalid email address', () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      email: 'emily@',
    });
    expect(errorFor(result, 'email')).toBe('Enter a valid email address');
  });

  it('rejects usernames with spaces or symbols', () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      username: 'emily s!',
    });
    expect(errorFor(result, 'username')).toBe(
      'Use only letters, numbers, dots or underscores',
    );
  });
});
