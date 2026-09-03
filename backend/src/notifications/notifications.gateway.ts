import { WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import type { Server } from "socket.io";

@WebSocketGateway({ cors: { origin: "*" }, namespace: "notifications" })
export class NotificationsGateway {
  @WebSocketServer()
  server!: Server;

  emitCompanyNotification(companyId: string, payload: unknown) {
    this.server?.to(companyId).emit("notification", payload);
  }
}
