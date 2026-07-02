import { Provider, Type } from '@nestjs/common';

/**
 * Mocks data type
 */
export function mock<T>(data: Partial<T>): T {
    return data as T;
}

export type MockedClass<T> = jest.Mocked<T> & { constructor: jest.Mock<T> };

export function mockClass<T>(className: Type<T>, overrides?: Partial<T>): MockedClass<T> {
    const mockConstructor = jest.fn();
    const mockInstance = mock<jest.Mocked<T> & { constructor: jest.Mock<T> }>({
        constructor: mockConstructor,
        ...(overrides as jest.Mocked<T>),
    });
    (className as jest.Mock<T>).mockImplementation((...args: unknown[]) => {
        mockConstructor(...args);
        return mockInstance;
    });
    return mockInstance;
}

/**
 * Extracts parameters type of a class method
 * @example
 * ```typescript
 * abstract class TestClass {
 *    public testMethod(a: string, b: number): Promise<number>;
 * }
 * const v: MethodParameters<TestClass, 'testMethod'>;
 * // v: [a: string, b: number];
 * ```
 */
type MethodParameters<T, K extends keyof T> = T[K] extends (...args: infer P) => any ? P : never;

/**
 * Extracts returning type of a class method
 * @example
 * ```typescript
 * abstract class TestClass {
 *    public testMethod(a: string, b: number): Promise<number>;
 * }
 * const v: MethodParameters<TestClass, 'testMethod'>;
 * // v: Promise<number>;
 * ```
 */
type MethodReturn<T, K extends keyof T> = T[K] extends (...args: any) => infer P ? P : never;

/**
 * Extracts type of a class method
 * @example
 * ```typescript
 * abstract class TestClass {
 *    public testMethod(a: string, b: number): Promise<number>;
 * }
 * const v: MethodParameters<TestClass, 'testMethod'>;
 * // v: (a: string, b: number) => Promise<number>;
 * ```
 */
type Method<T, K extends keyof T> = (...args: MethodParameters<T, K>) => MethodReturn<T, K>;

/**
 * @example
 * ```typescript
 * authService.validateUser = mockFn<AuthService, 'validateUser'>(() => Promise.resolve(testUser));
 * ```
 */
export function mockFn<T, K extends keyof T>(implementation?: Method<T, K>): jest.Mock<MethodReturn<T, K>, MethodParameters<T, K>> {
    return jest.fn<MethodReturn<T, K>, MethodParameters<T, K>>(implementation);
}

/**
 * Mocks provider
 * @example
 * ```typescript
 * const mockAuthService = mockProvider(AuthService, {
 *   login: mockFn<AuthService, 'login'>().mockResolvedValue(new LoginResponse()),
 *   getPermissions: mockFn<AuthService, 'getPermissions'>().mockResolvedValue([]),
 * });
 * ```
 */
export function mockProvider<T>(provide: Type<T>, overrides?: Partial<T>): Provider {
    return { provide, useFactory: () => overrides ?? {} };
}

/**
 * Mocks a provider by auto set up mock for its methods
 * @example
 * ```typescript
 * const mockAuthService = mockProviderAuto(AuthService, o => {
 *   o.login.mockResolvedValue(new LoginResponse());
 *   o.getPermissions.mockResolvedValue([]);
 * });
 * ```
 */
export function mockProviderAuto<T>(provide: Type<T>, overrides?: (obj: jest.Mocked<T>) => void): Provider {
    return {
        provide,
        useFactory: () => {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
            const objMethodNames = Object.getOwnPropertyNames(provide.prototype).filter(key => typeof provide.prototype[key] === 'function') as (keyof T)[];
            const obj: { [P in keyof T]?: jest.Mock } = {};
            objMethodNames.forEach(method => (obj[method] = jest.fn()));
            if (overrides) {
                overrides(obj as jest.Mocked<T>);
            }
            return obj;
        },
    };
}
