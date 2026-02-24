import { HelpdeskSystem } from "./services/helpdesk.system.js";
import { Role } from "./models/role.enum.js";

function section(title: string) {
    console.log("\n========================================");
    console.log(title.toUpperCase());
    console.log("========================================\n");
}

function success(title: string, data: unknown) {
    console.log(`[OK] ${title}`);
    console.log(JSON.stringify(data, null, 2));
    console.log("");
}

function error(title: string, data: unknown) {
    console.log(`[ERROR] ${title}`);
    console.log(JSON.stringify(data, null, 2));
    console.log("");
}

section("Sistema iniciado");

const helpdesk = new HelpdeskSystem();

section("Creacion de usuarios");

const admin = helpdesk.userService.registerUser("AdminUser", Role.Admin);
const agent = helpdesk.userService.registerUser("Agente1", Role.Agent);
const customer = helpdesk.userService.registerUser("Cliente", Role.Customer);

admin.success ? success("Admin creado", admin.data) : error("Error admin", admin);
agent.success ? success("Agent creado", agent.data) : error("Error agent", agent);
customer.success ? success("Customer creado", customer.data) : error("Error customer", customer);

if (admin.success && agent.success && customer.success) {

    section("Creacion de ticket");

    const ticketResult = helpdesk.ticketService.createTicket({
        title: "Error en login",
        description: "No puedo iniciar sesion",
        createdByUserId: customer.data.id
    });

    ticketResult.success
        ? success("Ticket creado correctamente", ticketResult.data)
        : error("Error creando ticket", ticketResult);

    if (ticketResult.success) {

        const ticketId = ticketResult.data.id;

        section("Asignacion");

        const assignResult = helpdesk.ticketService.assignTicket(
            ticketId,
            agent.data.id,
            admin.data.id
        );

        assignResult.success
            ? success("Ticket asignado", assignResult.data)
            : error("Error asignando", assignResult);

        section("Cambio de estado a in_progress");

        const inProgressResult = helpdesk.ticketService.changeStatus(
            ticketId,
            "in_progress",
            agent.data.id
        );

        inProgressResult.success
            ? success("Estado actualizado", inProgressResult.data)
            : error("Error cambiando estado", inProgressResult);

        section("Agregar comentario");

        const commentResult = helpdesk.ticketService.addComment(
            ticketId,
            "Estoy revisando el problema",
            agent.data.id
        );

        commentResult.success
            ? success("Comentario agregado", commentResult.data)
            : error("Error agregando comentario", commentResult);

        section("Intento de cierre por cliente (debe fallar)");

        const closeResult = helpdesk.ticketService.changeStatus(
            ticketId,
            "closed",
            customer.data.id
        );

        closeResult.success
            ? success("Ticket cerrado", closeResult.data)
            : error("Permiso denegado (correcto)", closeResult);
    }
}

section("Fin del sistema");