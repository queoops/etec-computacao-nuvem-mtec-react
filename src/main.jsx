import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { consultarCep, normalizarCep } from './cep.js';
import './style.css';

const API = import.meta.env.VITE_API_URL || 'https://viacep.com.br/ws';

function lerRota() {
  const caminho = window.location.pathname;
  if (caminho === '/') return { cep: null, erro: '' };
  const trecho = caminho.match(/^\/cep\/([^/]+)\/?$/);
  const cep = trecho && normalizarCep(trecho[1]);
  return cep ? { cep, erro: '' } : { cep: null, erro: 'Endereço da página inválido. Consulte um CEP abaixo.' };
}

function App() {
  const [rota, setRota] = useState(lerRota);
  const [entrada, setEntrada] = useState(rota.cep || '');
  const [erroCampo, setErroCampo] = useState('');
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    function voltar() {
      const novaRota = lerRota();
      setRota(novaRota);
      setEntrada(novaRota.cep || '');
      setErroCampo('');
    }
    window.addEventListener('popstate', voltar);
    return () => window.removeEventListener('popstate', voltar);
  }, []);

  useEffect(() => {
    if (!rota.cep) return;
    const controle = new AbortController();
    consultarCep(API, rota.cep, controle.signal).then(
      endereco => { if (!controle.signal.aborted) setResultado({ rota, endereco }); },
      () => { if (!controle.signal.aborted) setResultado({ rota, falha: true }); }
    );
    return () => controle.abort();
  }, [rota]);

  function enviar(evento) {
    evento.preventDefault();
    const cep = normalizarCep(entrada);
    if (!cep) {
      setErroCampo('Digite um CEP de oito dígitos, com ou sem hífen.');
      return;
    }
    setErroCampo('');
    const caminho = '/cep/' + cep;
    if (window.location.pathname !== caminho) window.history.pushState(null, '', caminho);
    setRota({ cep, erro: '' });
  }

  const atual = resultado?.rota === rota ? resultado : null;
  const endereco = atual?.endereco;
  return (
    <main>
      <header><p>ETEC · Computação em Nuvem</p><h1>Consulta CEP</h1>
        <p>Encontre o endereço associado a um CEP brasileiro usando o ViaCEP.</p></header>
      <form onSubmit={enviar} noValidate>
        <label htmlFor="cep">CEP</label>
        <div className="campos"><input id="cep" value={entrada} onChange={e => { setEntrada(e.target.value); setErroCampo(''); }} inputMode="numeric" autoComplete="postal-code" maxLength={10} placeholder="01001-000" aria-invalid={Boolean(erroCampo)} aria-describedby="erro-cep" /><button>Consultar</button></div>
        <p id="erro-cep" className="erro" role="status">{erroCampo}</p>
      </form>
      <section aria-live="polite">
        {rota.erro && <p className="erro">{rota.erro}</p>}
        {rota.cep && !atual && <p>Consultando CEP…</p>}
        {atual?.falha && <p className="erro">Falha na consulta. Confira a conexão e tente novamente.</p>}
        {atual && !atual.falha && !endereco && <p>CEP não encontrado.</p>}
        {endereco && <div className="resultado"><h2>Endereço encontrado</h2><dl>
          <dt>CEP</dt><dd>{endereco.cep}</dd><dt>Logradouro</dt><dd>{endereco.logradouro || 'Não informado'}</dd>
          <dt>Bairro</dt><dd>{endereco.bairro || 'Não informado'}</dd><dt>Município</dt><dd>{endereco.localidade} · {endereco.uf}</dd>
        </dl></div>}
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);

