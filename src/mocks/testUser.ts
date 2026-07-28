export interface UserSession {
  readonly id: string;
  readonly email: string;
  readonly role: 'ADMIN' | 'OPERATOR' | 'TESTER';
  readonly token: string;
}

export const MOCK_TEST_USER: UserSession = Object.freeze({
  id: 'test-user-uuid-999',
  email: 'test-operator@soilprove.internal',
  role: 'TESTER',
  token: 'mock-jwt-secure-token-bypass',
});