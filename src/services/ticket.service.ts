import type {
    Ticket,
    TicketStatus,
    TicketEvent,
    NewTicketDTO
} from "../models/ticket.model.js";

import type { Result } from "../models/result.type.js";
import { Role } from "../models/role.enum.js";
import { UserService } from "./user.service.js";

export class TicketService {
    private tickets: Ticket[] = [];

    constructor(private userService: UserService) { }

    createTicket(dto: NewTicketDTO): Result<Ticket> {
        const userResult = this.userService.findUserById(dto.createdByUserId);

        if (!userResult.success) {
            return { success: false, error: "User not found" };
        }

        const newTicket: Ticket = {
            id: crypto.randomUUID(),
            title: dto.title,
            description: dto.description,
            status: "open",
            createdAt: new Date(),
            createdByUserId: dto.createdByUserId,
            history: [
                {
                    type: "created",
                    date: new Date(),
                    createdBy: dto.createdByUserId
                }
            ]
        };

        this.tickets.push(newTicket);

        return { success: true, data: newTicket };
    }

    addComment(
        ticketId: string,
        message: string,
        userId: string
    ): Result<Ticket> {

        const ticket = this.tickets.find(t => t.id === ticketId);
        if (!ticket) {
            return { success: false, error: "Ticket not found" };
        }

        const userResult = this.userService.findUserById(userId);
        if (!userResult.success) {
            return { success: false, error: "User not found" };
        }

        const event: TicketEvent = {
            type: "comment_added",
            date: new Date(),
            message,
            commentedBy: userId
        };

        ticket.history.push(event);

        return { success: true, data: ticket };
    }

    changeStatus(
        ticketId: string,
        newStatus: TicketStatus,
        userId: string
    ): Result<Ticket> {

        const ticket = this.tickets.find(t => t.id === ticketId);
        if (!ticket) {
            return { success: false, error: "Ticket not found" };
        }

        const userResult = this.userService.findUserById(userId);
        if (!userResult.success) {
            return { success: false, error: "User not found" };
        }

        const user = userResult.data;

        // Regla 1: no se puede cerrar directamente desde open
        if (ticket.status === "open" && newStatus === "closed") {
            return {
                success: false,
                error: "Must go through in_progress first"
            };
        }

        // Regla 3: solo Agent o Admin pueden resolver o cerrar
        if (
            (newStatus === "resolved" || newStatus === "closed") &&
            !(user.role === Role.Admin || user.role === Role.Agent)
        ) {
            return {
                success: false,
                error: "Permission denied"
            };
        }

        const oldStatus = ticket.status;
        ticket.status = newStatus;

        const event: TicketEvent = {
            type: "status_changed",
            date: new Date(),
            from: oldStatus,
            to: newStatus,
            changedBy: userId
        };

        ticket.history.push(event);

        return { success: true, data: ticket };
    }

    assignTicket(
        ticketId: string,
        agentId: string,
        assignedByUserId: string
    ): Result<Ticket> {

        const ticket = this.tickets.find(t => t.id === ticketId);
        if (!ticket) {
            return { success: false, error: "Ticket not found" };
        }

        const agentResult = this.userService.findUserById(agentId);
        const assignedByResult = this.userService.findUserById(assignedByUserId);

        if (!agentResult.success || !assignedByResult.success) {
            return { success: false, error: "User not found" };
        }

        const assignedBy = assignedByResult.data;

        if (
            !(assignedBy.role === Role.Admin || assignedBy.role === Role.Agent)
        ) {
            return {
                success: false,
                error: "Only Agent or Admin can assign tickets"
            };
        }

        ticket.assignedToUserId = agentId;

        return { success: true, data: ticket };
    }
}