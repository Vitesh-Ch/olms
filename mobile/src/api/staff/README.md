# Staff API

This folder contains all staff-related API functions for the mobile application.

## Structure

```
staff/
├── index.ts          # Main export file
├── staffAuth.ts      # Staff authentication functions
└── README.md         # This documentation
```

## Available Functions

### Authentication

#### `checkStaffAndSendOtp(mobileNumber: string)`

Sends OTP to staff mobile number for authentication.

**Parameters:**
- `mobileNumber` (string): Staff mobile number

**Returns:**
- `Promise<StaffLoginResponse>`: Response with success status and message

**Usage:**
```typescript
import { checkStaffAndSendOtp } from '../api/staff';

const response = await checkStaffAndSendOtp('9876543210');
if (response.success) {
  // OTP sent successfully
}
```

#### `verifyStaffForLogin(username: string, password: string)`

Staff login with username and password.

**Parameters:**
- `username` (string): Staff username
- `password` (string): Staff password

**Returns:**
- `Promise<StaffLoginResponse>`: Response with success status, message, and tokens

**Usage:**
```typescript
import { verifyStaffForLogin } from '../api/staff';

const response = await verifyStaffForLogin('username', 'password');
if (response.success) {
  // Login successful, tokens available in response.tokens
}
```

## Integration

The staff API functions are integrated through the `useStaff` composable:

```typescript
import { useStaff } from '../composable/staff';

const { checkStaffAndSendOtp, verifyStaffForLogin } = useStaff();
```

## Error Handling

All functions include proper error handling and will throw descriptive errors for:
- Network failures
- Invalid responses
- Server errors

## Future Endpoints

This structure is designed to easily accommodate additional staff-related endpoints such as:
- Staff profile management
- Staff permissions
- Staff reports
- Staff notifications
