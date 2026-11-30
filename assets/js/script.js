/* =====================================================================
   Achei · Achados e Perdidos — código compartilhado entre as páginas
   ===================================================================== */

/* ---------- Configuração (edite aqui) ---------- */
const SECRETARIA = {
  nome: "Secretaria Geral",
  telefone: "(11) 4002-8922",
  whatsapp: "(11) 99999-8888",
  whatsappLink: "https://wa.me/5511999998888",
  local: "Secretaria Geral do campus",
  horario: "Segunda a sexta, das 8h às 21h"
};

const RAIZ = window.location.pathname.includes("/pages/") ? "../" : "";

// Acesso de demonstração. Em um sistema real, o login é validado no servidor.
const CREDENCIAIS = { email: "secretaria@faculdade.edu.br", senha: "123456" };

const CATEGORIAS = ["Eletrônicos", "Documentos", "Material Escolar", "Outros"];
const CHAVE_ITENS = "achei_itens";
const CHAVE_SESSAO = "achei_sessao";

/* ---------- Datas ---------- */
function dataISO(diasAtras = 0) {
  const d = new Date();
  d.setDate(d.getDate() - diasAtras);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function formatarData(iso) {
  if (!iso) return "";
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

/* ---------- Armazenamento dos itens (localStorage) ---------- */
function itensIniciais() {
  return [
    { id: 1, nome: "Calculadora científica Casio", categoria: "Material Escolar", local: "Auditório principal", data: dataISO(2), tipo: "Achado", foto: "assets/img/calculadora_casio.jpg" },
    { id: 2, nome: "Garrafa térmica preta", categoria: "Outros", local: "Quadra esportiva", data: dataISO(3), tipo: "Achado", foto: "assets/img/garrafa_termica.JPG" },
    { id: 3, nome: "Mochila Dell cinza", categoria: "Outros", local: "Biblioteca, 1º andar", data: dataISO(5), tipo: "Perdido", foto: "assets/img/mochila_dell.png" },
    { id: 4, nome: "Carteirinha estudantil", categoria: "Documentos", local: "Restaurante universitário", data: dataISO(1), tipo: "Achado", foto: "assets/img/carterinha_estudante.jpg" },
    { id: 5, nome: "Fone Bluetooth JBL", categoria: "Eletrônicos", local: "Laboratório 3", data: dataISO(2), tipo: "Achado", foto: "assets/img/fone_jbl.jpg" },
    { id: 6, nome: "Notebook Lenovo com capa azul", categoria: "Eletrônicos", local: "Sala 204", data: dataISO(4), tipo: "Perdido", foto: "assets/img/notebook_azul.jpg" },
    { id: 7, nome: "Olhar da minha ex", categoria: "Outros", local: "Coração", data: dataISO(152), tipo: "Perdido", foto: "assets/img/olhar.png" }
  ];
}

function salvarItens(itens) {
  try {
    localStorage.setItem(CHAVE_ITENS, JSON.stringify(itens));
    return true;
  } catch (erro) {
    return false; // armazenamento cheio ou bloqueado
  }
}

function carregarItens() {
  try {
    const bruto = localStorage.getItem(CHAVE_ITENS);
    if (bruto === null) {
      const iniciais = itensIniciais();
      salvarItens(iniciais);
      return iniciais;
    }
    const itens = JSON.parse(bruto);
    return Array.isArray(itens) ? itens : [];
  } catch (erro) {
    // Navegador bloqueou o armazenamento: mostra os itens de exemplo (sem salvar)
    return itensIniciais();
  }
}

function adicionarItem(dados) {
  const itens = carregarItens();
  itens.unshift({ id: Date.now(), ...dados });
  return salvarItens(itens);
}

function excluirItem(id) {
  const itens = carregarItens().filter((i) => i.id !== id);
  return salvarItens(itens);
}

/* ---------- Sessão da secretaria ---------- */
function estaLogado() {
  return sessionStorage.getItem(CHAVE_SESSAO) !== null;
}

function entrar(email, senha) {
  const ok = email.trim().toLowerCase() === CREDENCIAIS.email && senha === CREDENCIAIS.senha;
  if (ok) sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify({ email: CREDENCIAIS.email }));
  return ok;
}

function sair() {
  sessionStorage.removeItem(CHAVE_SESSAO);
  window.location.href = "../index.html";
}

function exigirLogin() {
  if (!estaLogado()) window.location.replace("login.html");
}

function emailLogado() {
  try { return JSON.parse(sessionStorage.getItem(CHAVE_SESSAO)).email; } catch (e) { return ""; }
}

/* ---------- Texto ---------- */
function escapeHtml(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function semAcento(texto) {
  return String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/* ---------- Ícones (SVG embutido) ---------- */
const ICONES = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  "Eletrônicos": '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
  "Documentos": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  "Material Escolar": '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  "Outros": '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>'
};

function iconeSvg(nome, tamanho = 18) {
  return `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nome] || ""}</svg>`;
}

// Foto do item ou, se não houver, um ícone da categoria
function miniaturaHtml(item, tamanhoIcone = 40) {
  if (item.foto) {
    // foto enviada pelo painel (data URL) ou caminho de arquivo
    const src = item.foto.startsWith("data:") ? item.foto : RAIZ + item.foto;
    return `<img src="${src}" alt="Foto de ${escapeHtml(item.nome)}">`;
  }
  return `<span class="sem-foto">${iconeSvg(item.categoria, tamanhoIcone)}</span>`;
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-icone]").forEach((el) => {
    el.innerHTML = iconeSvg(el.dataset.icone, Number(el.dataset.tamanho) || 18);
  });
});

/* ---------- Avisos (toast) ---------- */
function mostrarToast(mensagem, tipo = "ok") {
  let area = document.getElementById("toast-area");
  if (!area) {
    area = document.createElement("div");
    area.id = "toast-area";
    area.className = "toast-area";
    area.setAttribute("aria-live", "polite");
    document.body.appendChild(area);
  }
  const toast = document.createElement("div");
  toast.className = `toast ${tipo === "erro" ? "toast-erro" : ""}`;
  toast.textContent = mensagem;
  area.appendChild(toast);
  setTimeout(() => toast.remove(), 4500);
}

/* ---------- Janelas (modais) ---------- */
let ultimoFoco = null;

function abrirModal(modal) {
  ultimoFoco = document.activeElement;
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  const alvo = modal.querySelector("[data-autofocus]") || modal.querySelector("button, input, select");
  if (alvo) alvo.focus();
}

function fecharModal(modal) {
  modal.hidden = true;
  document.body.style.overflow = "";
  if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
}

document.addEventListener("click", (e) => {
  if (e.target.classList && e.target.classList.contains("modal")) return fecharModal(e.target);
  const botao = e.target.closest("[data-fechar]");
  if (botao) fecharModal(botao.closest(".modal"));
});

document.addEventListener("keydown", (e) => {
  const aberto = [...document.querySelectorAll(".modal")].find((m) => !m.hidden);
  if (!aberto) return;
  if (e.key === "Escape") return fecharModal(aberto);
  if (e.key === "Tab") {
    const foco = [...aberto.querySelectorAll("button, input, select, a[href]")].filter((el) => !el.disabled && el.offsetParent !== null);
    if (!foco.length) return;
    const primeiro = foco[0], ultimo = foco[foco.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
  }
});

/* ---------- Foto: reduz o tamanho para caber no localStorage ---------- */
function reduzirImagem(arquivo, max = 640, qualidade = 0.72) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error("Não foi possível ler o arquivo."));
    leitor.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("O arquivo escolhido não é uma imagem válida."));
      img.onload = () => {
        const escala = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", qualidade));
      };
      img.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}
