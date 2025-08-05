# Error Handling Test Examples

This file demonstrates how to test the improved error handling with specific, meaningful error messages.

## Backend API Tests (Using Jest/Supertest)

### 1. Token Verification Tests

```javascript
describe('Auth Controller - Token Verification', () => {
    test('should return specific error for expired token', async () => {
        const expiredToken = 'expired_token_string';
        
        const response = await request(app)
            .post('/api/auth/verifyToken')
            .send({ idToken: expiredToken })
            .expect(401);
            
        expect(response.body).toEqual({
            error: 'ID_TOKEN_EXPIRED',
            message: 'Firebase ID token has expired. Please sign in again.'
        });
    });

    test('should return specific error for missing token', async () => {
        const response = await request(app)
            .post('/api/auth/verifyToken')
            .send({})
            .expect(400);
            
        expect(response.body).toEqual({
            error: 'MISSING_TOKEN',
            message: 'ID token is required but was not provided'
        });
    });

    test('should return specific error for disabled user', async () => {
        const disabledUserToken = 'disabled_user_token';
        
        const response = await request(app)
            .post('/api/auth/verifyToken')
            .send({ idToken: disabledUserToken })
            .expect(403);
            
        expect(response.body).toEqual({
            error: 'USER_DISABLED',
            message: 'User account has been disabled by an administrator.'
        });
    });
});
```

### 2. User Registration Tests

```javascript
describe('User Service - Registration', () => {
    test('should return specific error for duplicate email', async () => {
        const userData = {
            email: 'existing@example.com',
            password: 'password123',
            name: 'Test User',
            role: 'student'
        };
        
        const response = await request(app)
            .post('/api/users/signup')
            .send(userData)
            .expect(409);
            
        expect(response.body).toEqual({
            error: 'EMAIL_ALREADY_EXISTS',
            message: 'An account with this email address already exists.'
        });
    });

    test('should return specific error for weak password', async () => {
        const userData = {
            email: 'new@example.com',
            password: '123',
            name: 'Test User',
            role: 'student'
        };
        
        const response = await request(app)
            .post('/api/users/signup')
            .send(userData)
            .expect(400);
            
        expect(response.body).toEqual({
            error: 'WEAK_PASSWORD',
            message: 'Password must be at least 6 characters long'
        });
    });

    test('should return specific error for missing email', async () => {
        const userData = {
            password: 'password123',
            name: 'Test User',
            role: 'student'
        };
        
        const response = await request(app)
            .post('/api/users/signup')
            .send(userData)
            .expect(400);
            
        expect(response.body).toEqual({
            error: 'MISSING_EMAIL',
            message: 'Email is required for user registration'
        });
    });
});
```

## Frontend Component Tests (Using React Testing Library)

### 1. Sign Up Form Error Handling

```javascript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import AuthContextProvider from '../contexts/AuthContext';
import SignUpForm from '../components/SignUpForm';

// Mock Firebase
vi.mock('firebase/auth', () => ({
    createUserWithEmailAndPassword: vi.fn(),
}));

describe('SignUp Form Error Handling', () => {
    test('should display specific error for duplicate email', async () => {
        const mockCreateUser = vi.mocked(createUserWithEmailAndPassword);
        mockCreateUser.mockRejectedValue({
            code: 'auth/email-already-in-use',
            message: 'The email address is already in use'
        });

        render(
            <AuthContextProvider>
                <SignUpForm />
            </AuthContextProvider>
        );

        // Fill form
        fireEvent.change(screen.getByLabelText(/email/i), {
            target: { value: 'existing@example.com' }
        });
        fireEvent.change(screen.getByLabelText(/password/i), {
            target: { value: 'password123' }
        });
        
        // Submit form
        fireEvent.click(screen.getByRole('button', { name: /sign up/i }));

        // Assert specific error message appears
        await waitFor(() => {
            expect(screen.getByText('An account with this email already exists. Please sign in instead.')).toBeInTheDocument();
        });
    });

    test('should display specific error for weak password', async () => {
        const mockCreateUser = vi.mocked(createUserWithEmailAndPassword);
        mockCreateUser.mockRejectedValue({
            code: 'auth/weak-password',
            message: 'Password should be at least 6 characters'
        });

        render(
            <AuthContextProvider>
                <SignUpForm />
            </AuthContextProvider>
        );

        fireEvent.change(screen.getByLabelText(/email/i), {
            target: { value: 'test@example.com' }
        });
        fireEvent.change(screen.getByLabelText(/password/i), {
            target: { value: '123' }
        });
        
        fireEvent.click(screen.getByRole('button', { name: /sign up/i }));

        await waitFor(() => {
            expect(screen.getByText('Password is too weak. Please choose a stronger password (at least 6 characters).')).toBeInTheDocument();
        });
    });

    test('should display specific error for network issues', async () => {
        const mockCreateUser = vi.mocked(createUserWithEmailAndPassword);
        mockCreateUser.mockRejectedValue({
            code: 'auth/network-request-failed',
            message: 'Network request failed'
        });

        render(
            <AuthContextProvider>
                <SignUpForm />
            </AuthContextProvider>
        );

        fireEvent.change(screen.getByLabelText(/email/i), {
            target: { value: 'test@example.com' }
        });
        fireEvent.change(screen.getByLabelText(/password/i), {
            target: { value: 'password123' }
        });
        
        fireEvent.click(screen.getByRole('button', { name: /sign up/i }));

        await waitFor(() => {
            expect(screen.getByText('Network error. Please check your internet connection and try again.')).toBeInTheDocument();
        });
    });
});
```

### 2. Admin Login Error Testing

```javascript
describe('Admin Login Error Handling', () => {
    test('should display admin-specific error for wrong credentials', async () => {
        const mockSignIn = vi.mocked(signInWithEmailAndPassword);
        mockSignIn.mockRejectedValue({
            code: 'auth/wrong-password',
            message: 'Wrong password'
        });

        render(<AdminSignIn />);

        fireEvent.change(screen.getByLabelText(/email/i), {
            target: { value: 'admin@example.com' }
        });
        fireEvent.change(screen.getByLabelText(/password/i), {
            target: { value: 'wrongpassword' }
        });
        
        fireEvent.click(screen.getByRole('button', { name: /sign in as administrator/i }));

        await waitFor(() => {
            expect(screen.getByText('Incorrect password. Please verify your admin credentials.')).toBeInTheDocument();
        });
    });

    test('should display specific error for disabled admin account', async () => {
        const mockSignIn = vi.mocked(signInWithEmailAndPassword);
        mockSignIn.mockRejectedValue({
            code: 'auth/user-disabled',
            message: 'User account has been disabled'
        });

        render(<AdminSignIn />);

        fireEvent.change(screen.getByLabelText(/email/i), {
            target: { value: 'admin@example.com' }
        });
        fireEvent.change(screen.getByLabelText(/password/i), {
            target: { value: 'password123' }
        });
        
        fireEvent.click(screen.getByRole('button', { name: /sign in as administrator/i }));

        await waitFor(() => {
            expect(screen.getByText('This administrator account has been disabled. Contact system administrator.')).toBeInTheDocument();
        });
    });

    test('should display specific error for too many attempts', async () => {
        const mockSignIn = vi.mocked(signInWithEmailAndPassword);
        mockSignIn.mockRejectedValue({
            code: 'auth/too-many-requests',
            message: 'Too many requests'
        });

        render(<AdminSignIn />);

        fireEvent.change(screen.getByLabelText(/email/i), {
            target: { value: 'admin@example.com' }
        });
        fireEvent.change(screen.getByLabelText(/password/i), {
            target: { value: 'password123' }
        });
        
        fireEvent.click(screen.getByRole('button', { name: /sign in as administrator/i }));

        await waitFor(() => {
            expect(screen.getByText('Too many failed login attempts. Please wait 15 minutes before trying again.')).toBeInTheDocument();
        });
    });
});
```

## E2E Tests (Using Playwright/Cypress)

```javascript
// cypress/e2e/auth-errors.cy.js
describe('Authentication Error Handling', () => {
    it('should show specific error for duplicate email during signup', () => {
        cy.visit('/signup');
        
        // Fill form with existing email
        cy.get('[data-testid="email-input"]').type('existing@example.com');
        cy.get('[data-testid="password-input"]').type('password123');
        cy.get('[data-testid="name-input"]').type('Test User');
        
        // Submit form
        cy.get('[data-testid="signup-button"]').click();
        
        // Assert specific error message
        cy.contains('An account with this email already exists. Please sign in instead.')
          .should('be.visible');
    });

    it('should show specific error for admin with wrong credentials', () => {
        cy.visit('/admin/signin');
        
        cy.get('[data-testid="admin-email"]').type('admin@example.com');
        cy.get('[data-testid="admin-password"]').type('wrongpassword');
        
        cy.get('[data-testid="admin-signin-button"]').click();
        
        cy.contains('Incorrect password. Please verify your admin credentials.')
          .should('be.visible');
    });

    it('should show network error when offline', () => {
        cy.visit('/signup');
        
        // Simulate network failure
        cy.intercept('POST', '**/identitytoolkit.googleapis.com/**', {
            statusCode: 500,
            body: { error: { code: 'auth/network-request-failed' } }
        });
        
        cy.get('[data-testid="email-input"]').type('test@example.com');
        cy.get('[data-testid="password-input"]').type('password123');
        cy.get('[data-testid="signup-button"]').click();
        
        cy.contains('Network error. Please check your internet connection and try again.')
          .should('be.visible');
    });
});
```

## Testing Benefits Summary

### Before Improvements:
- ❌ Generic "An error occurred" messages
- ❌ No way to test specific error scenarios
- ❌ Users get unhelpful feedback
- ❌ Debugging is difficult

### After Improvements:
- ✅ Specific error codes and messages
- ✅ Each error scenario can be tested independently
- ✅ Users get actionable feedback
- ✅ Easy to debug and monitor issues
- ✅ Better test coverage and reliability
- ✅ Consistent error response format

## Running the Tests

```bash
# Backend tests
npm run test:backend

# Frontend unit tests
npm run test:frontend

# E2E tests
npm run test:e2e

# All tests with coverage
npm run test:all --coverage
```

These improved error messages make testing much more reliable and provide better user experience!