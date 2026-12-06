import type { DataTag, DefinedInitialDataOptions, DefinedUseQueryResult, QueryClient, QueryKey, UndefinedInitialDataOptions, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import type { CalendarComment, CalendarCommentInput, HealthStatus } from './api.schemas';
import { customFetch } from '../custom-fetch';
import type { ErrorType, BodyType } from '../custom-fetch';
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
export declare const getHealthCheckUrl: () => string;
/**
 * Returns server health status
 * @summary Health check
 */
export declare const healthCheck: (options?: Parameters<typeof customFetch>[1]) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof healthCheck>>, TError, Awaited<ReturnType<typeof healthCheck>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof healthCheck>>, TError, Awaited<ReturnType<typeof healthCheck>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getListCalendarCommentsUrl: () => string;
/**
 * Lists comments for the calendar owner. Requires an owner session.
 * @summary List calendar comments
 */
export declare const listCalendarComments: (options?: Parameters<typeof customFetch>[1]) => Promise<CalendarComment[]>;
export declare const getListCalendarCommentsQueryKey: () => readonly ["/api/comments"];
export declare const getListCalendarCommentsQueryOptions: <TData = Awaited<ReturnType<typeof listCalendarComments>>, TError = ErrorType<void>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listCalendarComments>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listCalendarComments>>, TError, TData> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export type ListCalendarCommentsQueryResult = NonNullable<Awaited<ReturnType<typeof listCalendarComments>>>;
export type ListCalendarCommentsQueryError = ErrorType<void>;
export declare function useListCalendarComments<TData = Awaited<ReturnType<typeof listCalendarComments>>, TError = ErrorType<void>>(options: {
    query: Partial<UseQueryOptions<Awaited<ReturnType<typeof listCalendarComments>>, TError, TData>> & Pick<DefinedInitialDataOptions<Awaited<ReturnType<typeof listCalendarComments>>, TError, Awaited<ReturnType<typeof listCalendarComments>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): DefinedUseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListCalendarComments<TData = Awaited<ReturnType<typeof listCalendarComments>>, TError = ErrorType<void>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listCalendarComments>>, TError, TData>> & Pick<UndefinedInitialDataOptions<Awaited<ReturnType<typeof listCalendarComments>>, TError, Awaited<ReturnType<typeof listCalendarComments>>>, 'initialData'>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare function useListCalendarComments<TData = Awaited<ReturnType<typeof listCalendarComments>>, TError = ErrorType<void>>(options?: {
    query?: Partial<UseQueryOptions<Awaited<ReturnType<typeof listCalendarComments>>, TError, TData>>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient): UseQueryResult<TData, TError> & {
    queryKey: DataTag<QueryKey, TData, TError>;
};
export declare const getCreateCalendarCommentUrl: () => string;
/**
 * Creates a comment for a revealed calendar day.
 * @summary Leave a calendar comment
 */
export declare const createCalendarComment: (calendarCommentInput: CalendarCommentInput, options?: Parameters<typeof customFetch>[1]) => Promise<CalendarComment>;
export declare const getCreateCalendarCommentMutationKey: () => readonly ["createCalendarComment"];
export declare const getCreateCalendarCommentMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createCalendarComment>>, TError, CreateCalendarCommentMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createCalendarComment>>, TError, CreateCalendarCommentMutationVariables, TContext>;
export type CreateCalendarCommentMutationResult = NonNullable<Awaited<ReturnType<typeof createCalendarComment>>>;
export type CreateCalendarCommentMutationBody = BodyType<CalendarCommentInput>;
export type CreateCalendarCommentMutationError = ErrorType<void>;
export type CreateCalendarCommentMutationVariables = {
    data: BodyType<CalendarCommentInput>;
};
/**
* @summary Leave a calendar comment
*/
export declare const useCreateCalendarComment: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createCalendarComment>>, TError, CreateCalendarCommentMutationVariables, TContext>;
    request?: SecondParameter<typeof customFetch>;
}, queryClient?: QueryClient) => UseMutationResult<Awaited<ReturnType<typeof createCalendarComment>>, TError, CreateCalendarCommentMutationVariables, TContext>;
export {};
//# sourceMappingURL=api.d.ts.map