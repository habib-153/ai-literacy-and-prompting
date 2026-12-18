import { RouteShell } from "@/components/layout/route-shell";

export default function MessagesPage() {
  return (
    <RouteShell
      title="Real-Time Messaging"
      route="/messages"
      phase="Phase 3"
      owner="Rishi + Habibur"
      description="Buyer-seller and customer support chat powered by Socket.io with persistent REST message history."
      endpoints={[
        "GET /api/messages/:roomId",
        "POST /api/messages/:roomId",
        "Socket.io: chat:join, chat:leave, chat:message, chat:typing",
      ]}
      checklist={[
        "Room switcher sidebar (support-general + product rooms via ?room=)",
        "Load message history via REST and stream live updates over Socket.io",
        "Typing indicators and automatic REST fallback when socket is offline",
      ]}
    />
  );
}
