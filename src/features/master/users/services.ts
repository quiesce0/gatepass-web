import { http } from "@/lib/http";
import { getData, toSearchParams } from "@/lib/utils/api";
import type {
  CreatedUser,
  CreateUserInput,
  UpdateUserInput,
  User,
  UserList,
  UserListParams,
  UserOptions,
} from "./types";

export const userService = {
  list: (params: UserListParams, signal?: AbortSignal): Promise<UserList> =>
    http.get("master/users", { searchParams: toSearchParams(params), signal }).json<UserList>(),

  detail: (id: string, signal?: AbortSignal): Promise<User> =>
    getData<User>(http.get(`master/users/${id}`, { signal })),

  options: (signal?: AbortSignal): Promise<UserOptions> =>
    getData<UserOptions>(http.get("master/users/options", { signal })),

  create: (input: CreateUserInput): Promise<CreatedUser> =>
    http.post("master/users", { json: input }).json<CreatedUser>(),

  update: (id: string, input: UpdateUserInput): Promise<User> =>
    getData<User>(http.put(`master/users/${id}`, { json: input })),

  deactivate: async (id: string): Promise<void> => {
    await http.delete(`master/users/${id}`);
  },

  resetPassword: (id: string): Promise<{ temporary_password: string }> =>
    http.post(`master/users/${id}/reset-password`).json<{ temporary_password: string }>(),
};
