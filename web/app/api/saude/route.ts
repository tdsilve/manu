const URL_PADRAO_DA_API = "http://localhost:8000";

function urlDaApi(): string {
  // Vazia vale como não definida (CA8).
  return process.env.MANU_API_URL || URL_PADRAO_DA_API;
}

export async function GET(): Promise<Response> {
  await fetch(`${urlDaApi()}/saude`);
  return Response.json({ status: "ok" });
}
