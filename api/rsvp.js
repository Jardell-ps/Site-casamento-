export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: 'Configuração do servidor ausente.' });
  }

  const { nome, telefone, vai_acompanhante, acompanhantes, mensagem } = req.body || {};
  if (!nome || !telefone) {
    return res.status(400).json({ error: 'Nome e telefone são obrigatórios.' });
  }

  const r = await fetch(`${supabaseUrl}/rest/v1/confirmacoes_presenca`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      Prefer: 'return=minimal'
    },
    body: JSON.stringify({
      nome: String(nome).trim().slice(0, 120),
      telefone: String(telefone).trim().slice(0, 20),
      vai_acompanhante: Boolean(vai_acompanhante),
      acompanhantes: Array.isArray(acompanhantes)
        ? acompanhantes.map((a) => String(a).trim().slice(0, 120)).filter(Boolean)
        : [],
      mensagem: mensagem ? String(mensagem).trim().slice(0, 1000) : null
    })
  });

  if (!r.ok) {
    const detalhe = await r.text();
    console.error('Supabase erro (rsvp):', r.status, detalhe);
    return res.status(500).json({ error: 'Erro ao salvar confirmação.', status: r.status, detalhe });
  }

  return res.status(200).json({ ok: true });
}
