import { UserService } from "./user.service.js";
import { TicketService } from "./ticket.service.js";

export class HelpdeskSystem {
    public userService: UserService;
    public ticketService: TicketService;

    constructor() {
        this.userService = new UserService();
        this.ticketService = new TicketService(this.userService);
    }
}