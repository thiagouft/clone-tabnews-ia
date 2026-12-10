import { query } from "@/infra/database";

export async function GET() {
  const updatedAt = new Date().toISOString();

  // As consultas rodam em sequência para que só uma conexão fique aberta por
  // vez e a contagem de conexões abertas não inclua as da própria rota.
  const versionResult = await query("SHOW server_version;");
  const maxConnectionsResult = await query("SHOW max_connections;");
  const openedConnectionsResult = await query({
    text: "SELECT count(*)::int AS count FROM pg_stat_activity WHERE datname = $1;",
    values: [process.env.POSTGRES_DB],
  });

  return Response.json({
    updated_at: updatedAt,
    dependencies: {
      database: {
        version: versionResult.rows[0].server_version,
        max_connections: Number(maxConnectionsResult.rows[0].max_connections),
        opened_connections: openedConnectionsResult.rows[0].count,
      },
    },
  });
}
