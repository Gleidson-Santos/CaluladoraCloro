const $ = (id) => document.getElementById(id);
const fields = ['identificacao','volume','atual','desejado','ativo'];
let ultimoTexto = '';

function parseNumero(valor){
  if (typeof valor !== 'string') return NaN;
  return Number(valor.trim().replace(',', '.'));
}

function formatNumero(n, casas = 2){
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: casas }).format(n);
}

function mostrarErro(msg){
  const alerta = $('alerta');
  alerta.textContent = msg;
  alerta.classList.add('show');
}

function limparErro(){
  $('alerta').classList.remove('show');
  $('alerta').textContent = '';
}

function montarTexto(doseTexto){
  const tanque = $('identificacao').value.trim() || 'Não informado';
  return `Calculadora de Cloro\n\nTanque: ${tanque}\nVolume: ${formatNumero(parseNumero($('volume').value))} m³\nCloro atual: ${formatNumero(parseNumero($('atual').value))} ppm\nCloro desejado: ${formatNumero(parseNumero($('desejado').value))} ppm\nCloro ativo: ${formatNumero(parseNumero($('ativo').value))}%\n\n${doseTexto}`;
}

function calcular(){
  limparErro();
  const volume = parseNumero($('volume').value);
  const atual = parseNumero($('atual').value);
  const desejado = parseNumero($('desejado').value);
  const ativo = parseNumero($('ativo').value);

  if ([volume, atual, desejado, ativo].some(Number.isNaN)) return mostrarErro('Preencha todos os campos numéricos com valores válidos.');
  if (volume <= 0) return mostrarErro('O volume deve ser maior que zero.');
  if (ativo <= 0) return mostrarErro('O percentual de cloro ativo deve ser maior que zero.');
  if (desejado <= atual) return mostrarErro('A concentração desejada deve ser maior que a concentração atual.');

  const quantidade = ((desejado - atual) * volume * 1000) / (ativo * 10);
  const doseTexto = quantidade < 1000
    ? `Dosagem: ${Math.round(quantidade)} mL`
    : `Dosagem: ${formatNumero(quantidade / 1000, 1)} Litros`;

  $('resultadoPrincipal').textContent = doseTexto;
  $('outTanque').textContent = $('identificacao').value.trim() || 'Não informado';
  $('outVolume').textContent = `${formatNumero(volume)} m³`;
  $('outAtual').textContent = `${formatNumero(atual)} ppm`;
  $('outDesejado').textContent = `${formatNumero(desejado)} ppm`;
  $('outAtivo').textContent = `${formatNumero(ativo)}%`;
  ultimoTexto = montarTexto(doseTexto);
  $('resultadoCard').classList.remove('hidden');
  setTimeout(() => $('resultadoCard').scrollIntoView({behavior:'smooth', block:'start'}), 80);
}

function limpar(){
  fields.forEach(id => $(id).value = '');
  $('ativo').value = '10';
  $('resultadoCard').classList.add('hidden');
  ultimoTexto = '';
  limparErro();
}

async function copiar(){
  if (!ultimoTexto) calcular();
  try {
    await navigator.clipboard.writeText(ultimoTexto);
    $('btnCopiar').textContent = 'Copiado!';
    setTimeout(() => $('btnCopiar').textContent = 'Copiar', 1500);
  } catch {
    mostrarErro('Não foi possível copiar automaticamente. Selecione o texto do resultado e copie manualmente.');
  }
}

async function compartilhar(){
  if (!ultimoTexto) calcular();
  if (!ultimoTexto) return;
  if (navigator.share) {
    try { await navigator.share({ title:'Calculadora de Cloro', text: ultimoTexto }); return; }
    catch(e) { if (e.name === 'AbortError') return; }
  }
  abrirWhatsapp();
}

function abrirWhatsapp(){
  if (!ultimoTexto) calcular();
  if (!ultimoTexto) return;
  window.open(`https://wa.me/?text=${encodeURIComponent(ultimoTexto)}`, '_blank', 'noopener,noreferrer');
}

$('btnCalcular').addEventListener('click', calcular);
$('btnLimpar').addEventListener('click', limpar);
$('btnCopiar').addEventListener('click', copiar);
$('btnCompartilhar').addEventListener('click', compartilhar);
$('btnWhatsapp').addEventListener('click', abrirWhatsapp);

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter') calcular();
});
