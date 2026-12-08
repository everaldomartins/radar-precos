import { createStart, createCsrfMiddleware } from "@tanstack/react-start";
import { authMiddleware, base44RequestMiddleware } from "@/lib/auth-middleware";
import { errorCaptureFunctionMiddleware, errorCaptureRequestMiddleware } from "@/lib/error-capture";

// Every server function and server route gets `context.getBase44()`, acting as the visitor.
// Error capture goes first, so it sees what the other middlewares and the handlers throw.
// CSRF protection for server functions only (filter: 'serverFn') — the /api/*
// routes (promocoes/lojas, with x-api-key) are server routes and are not affected.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
  requestMiddleware: [errorCaptureRequestMiddleware, base44RequestMiddleware, csrfMiddleware],
  functionMiddleware: [errorCaptureFunctionMiddleware, authMiddleware],
}));
