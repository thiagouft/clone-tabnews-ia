import { spawn } from "node:child_process";

const port = 3001;
const baseUrl = `http://localhost:${port}`;

async function waitForServer(server, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`O servidor encerrou com código ${server.exitCode}.`);
    }

    try {
      await fetch(baseUrl);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  throw new Error(`O servidor não respondeu em ${timeoutMs / 1000} segundos.`);
}

export default async function setup({ provide }) {
  // Sobe o servidor de produção a partir do build gerado antes dos testes.
  // `detached` cria um grupo de processos próprio, para que o teardown
  // consiga encerrar o servidor e todos os processos filhos dele.
  const server = spawn("npx", ["next", "start", "--port", String(port)], {
    detached: true,
    stdio: "ignore",
  });

  const stopServer = () => {
    if (server.exitCode === null) {
      process.kill(-server.pid, "SIGTERM");
    }
  };

  try {
    await waitForServer(server);
  } catch (error) {
    stopServer();
    throw error;
  }

  provide("baseUrl", baseUrl);

  return stopServer;
}
