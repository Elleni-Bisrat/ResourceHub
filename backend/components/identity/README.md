# Identity component

The identity component owns ResourceHub account registration, credential verification,
role assignment, and authenticated-user lookup.

## Provided interface

`AuthService` provides:

- `signup($username, $email, $password, $confirmPassword)` to validate input, hash the
  password, and create an active student account.
- `login($username, $email, $password)` to verify credentials and return the authenticated
  user, role, and bearer token.
- `getUserSummary($userId)` to return a safe account summary without exposing password data.

## Required interfaces

The service requires the shared `RH_DB` database adapter and `TokenService` supplied by
the backend component layer. It uses the existing `login` table and never accepts a role
from public registration input; new accounts are assigned the `student` role.

## Security rules

- Passwords are stored with PHP's `password_hash` and checked with `password_verify`.
- Invalid credentials return an error and never a successful login response.
- Inactive accounts cannot authenticate.
- User summaries exclude password hashes.
