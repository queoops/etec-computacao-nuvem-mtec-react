export function normalizarCep(valor) {
  const texto = valor.trim();
  return /^\d{5}-?\d{3}$/.test(texto) ? texto.replace('-', '') : null;
}

export async function consultarCep(base, cep, signal, buscar = fetch) {
  const resposta = await buscar(base.replace(/\/+$/, '') + '/' + cep + '/json/', { signal });
  if (!resposta.ok) throw new Error('Erro na consulta do ViaCEP');
  const endereco = await resposta.json();
  return endereco.erro === true || endereco.erro === 'true' ? null : endereco;
}
