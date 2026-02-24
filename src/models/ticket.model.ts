import { Role } from "./role.enum";
import { Result } from "./result.type";

// UNION TYPE
export type TicketStatus =
    | "open"
    | "in_progress"
    | "resolved"
    | "closed";

export type TicketEvent =
    | {
        type: "created";
        date: Date;
        createdBy: string;
    }
    | {
        type: "status_changed";
        date: Date;
        from: TicketStatus;
        to: TicketStatus;
        changedBy: string;
    }
    | {
        type: "comment_added";
        date: Date;
        message: string;
        commentedBy: string;
    };

// MODELO BASE
export interface Ticket {
    id: string;
    title: string;
    description: string;
    status: TicketStatus;
    createdAt: Date;
    createdByUserId: string;
    assignedToUserId?: string;
    history: TicketEvent[];
}

export type NewTicketDTO = Pick<
    Ticket,
    "title" | "description" | "createdByUserId"
>;

export type TicketPublicView = Omit<Ticket, "history">;

export type TicketPatch = Partial<
    Pick<Ticket, "title" | "description" | "assignedToUserId">
>;


export function parseNewTicket(input: unknown): Result<NewTicketDTO> {
    if (
        typeof input === "object" &&
        input !== null &&
        "title" in input &&
        "description" in input &&
        "createdByUserId" in input
    ) {
        const obj = input as {
            title: unknown;
            description: unknown;
            createdByUserId: unknown;
        };

        if (
            typeof obj.title === "string" &&
            typeof obj.description === "string" &&
            typeof obj.createdByUserId === "string"
        ) {
            return {
                success: true,
                data: {
                    title: obj.title,
                    description: obj.description,
                    createdByUserId: obj.createdByUserId
                }
            };
        }
    }

    return { success: false, error: "Invalid input" };
}