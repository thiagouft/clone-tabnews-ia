import { spawn } from "node:child_process";
import { Client } from "pg";

const port = 3001;
const baseUrl = `http://localhost:${port}`;

// O `next start` só carrega o .env.production, então as credenciais do banco
// local são carregadas aqui e herdadas pelo servidor.
process.loadEnvFile(".env.development");

async function waitFor(check, description, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    try {
      await check();
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  throw new Error(
    `${description} não respondeu em ${timeoutMs / 1000} segundos.`,
  );
}

async function checkDatabase() {
  // Conecta no banco `postgres`, e não no da aplicação, para não aparecer na
  // contagem de conexões abertas que a rota de status faz.
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: "postgres",
  });

  await client.connect();
  await client.end();
}

export default async function setup({ provide }) {
  await waitFor(checkDatabase, "O banco de dados");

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
    await waitFor(async () => {
      if (server.exitCode !== null) {
        throw new Error(`O servidor encerrou com código ${server.exitCode}.`);
      }
      await fetch(baseUrl);
    }, "O servidor");
  } catch (error) {
    stopServer();
    throw error;
  }

  provide("baseUrl", baseUrl);

  return stopServer;
}
