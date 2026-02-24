import { Role } from "../models/role.enum.js";
import type { Result } from "../models/result.type.js";

export interface User {
    id: string;
    name: string;
    role: Role;
}

export class UserService {
    private users: User[] = [];

    registerUser(name: string, role: Role): Result<User> {
        const newUser: User = {
            id: crypto.randomUUID(),
            name,
            role
        };

        this.users.push(newUser);

        return { success: true, data: newUser };
    }

    findUserById(id: string): Result<User> {
        const user = this.users.find(u => u.id === id);

        if (!user) {
            return { success: false, error: "User not found" };
        }

        return { success: true, data: user };
    }

    getAllUsers(): User[] {
        return this.users;
    }
}