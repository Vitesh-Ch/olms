# Auth Context & Login Service

This folder contains the refactored authentication system for the mobile application, designed for better maintainability and easier context sharing.

## Structure

```
composable/
├── auth.tsx              # Main auth context provider
├── loginService.ts       # Login API service layer
├── staff.ts              # Staff-specific composable (legacy)
└── README.md             # This documentation
```

## Auth Context (`auth.tsx`)

The main authentication context that manages user state and provides login functions.

### Features

- **Unified State Management**: Manages both applicant and staff authentication state
- **Role-based Access**: Supports 'applicant' and 'staff' roles
- **Method Switching**: Supports 'otp' and 'credentials' login methods
- **Automatic Token Storage**: Handles token storage and retrieval
- **Error Handling**: Centralized error handling with toast notifications

### Usage

```typescript
import { useAuth } from '../composable/auth';

function MyComponent() {
  const {
    // State
    user,
    staff,
    mobileNumber,
    isAuthenticated,
    role,
    method,
    
    // Actions
    setRole,
    setMethod,
    logout,
    
    // Applicant Functions
    loginApplicant,
    verifyApplicantLoginWithOtp,
    registerApplicant,
    verifyApplicantWithOtp,
    
    // Staff Functions
    loginStaffWithOtp,
    verifyStaffLoginWithOtp,
    loginStaffWithCredentials,
  } = useAuth();

  // Example: Login applicant
  const handleApplicantLogin = async () => {
    try {
      const otpResponse = await loginApplicant('9876543210');
      if (otpResponse.success) {
        // OTP sent successfully
      }
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  // Example: Login staff
  const handleStaffLogin = async () => {
    try {
      const otpResponse = await loginStaffWithOtp('9876543210');
      if (otpResponse.success) {
        // OTP sent successfully
      }
    } catch (error) {
      console.error('Staff login failed:', error);
    }
  };

  return (
    <View>
      {isAuthenticated ? (
        <Text>Welcome, {role === 'applicant' ? user?.name : staff?.name}</Text>
      ) : (
        <Text>Please login</Text>
      )}
    </View>
  );
}
```

## Login Service (`loginService.ts`)

A service layer that handles all login-related API calls, separated from the context for better testability and reusability.

### Structure

```typescript
export const loginService = {
  applicant: {
    sendOtp: (phoneNumber) => Promise<OtpResponse>,
    verifyOtp: (phoneNumber, otp) => Promise<UserResponse>,
    register: (applicantData) => Promise<Applicant>,
    verifyRegistrationOtp: (phoneNumber, otp, applicantData, txn?, aadharNumber?) => Promise<UserResponse>,
  },
  staff: {
    sendOtp: (phoneNumber) => Promise<StaffLoginResponse>,
    verifyOtp: (phoneNumber, otp) => Promise<UserResponse>,
    loginWithCredentials: (username, password) => Promise<StaffLoginResponse>,
  },
};
```

### Usage

```typescript
import { loginService } from '../composable/loginService';

// Applicant login
const applicantOtp = await loginService.applicant.sendOtp('9876543210');
const applicantLogin = await loginService.applicant.verifyOtp('9876543210', '123456');

// Staff login
const staffOtp = await loginService.staff.sendOtp('9876543210');
const staffLogin = await loginService.staff.loginWithCredentials('username', 'password');
```

## Benefits of Refactoring

### 1. **Separation of Concerns**
- **Auth Context**: Manages state and provides UI-friendly functions
- **Login Service**: Handles pure API calls and data transformation

### 2. **Better Testability**
- Login service can be easily mocked for testing
- Context logic can be tested independently

### 3. **Easier Context Sharing**
- Clean interface with organized functions
- Clear separation between applicant and staff functions
- Consistent error handling

### 4. **Maintainability**
- Single source of truth for login logic
- Easy to add new login methods
- Centralized token management

### 5. **Type Safety**
- Proper TypeScript interfaces
- Clear function signatures
- Better IDE support

## Migration Guide

### From Old Auth Context

**Before:**
```typescript
const { loginApplicant, verifyStaffLoginWithOtp } = useAuth();
const { checkStaffAndSendOtp } = useStaff();
```

**After:**
```typescript
const { loginApplicant, loginStaffWithOtp } = useAuth();
```

### From Direct API Calls

**Before:**
```typescript
const response = await axios.post('/api/staff/login', {
  mobileNumber,
  recaptchaToken,
});
```

**After:**
```typescript
const response = await loginService.staff.sendOtp(mobileNumber);
```

## Future Enhancements

1. **Token Refresh**: Automatic token refresh handling
2. **Session Management**: Better session persistence
3. **Biometric Auth**: Support for biometric authentication
4. **Multi-factor Auth**: Enhanced security options
5. **Offline Support**: Cached authentication state
