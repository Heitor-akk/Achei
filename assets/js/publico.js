/* Página pública: busca, filtros e detalhes do item */
(function () {
  const estado = { busca: "", categoria: "todas", tipo: "todos" };
  let itens = carregarItens();

  const $busca = document.getElementById("busca");
  const $categorias = document.getElementById("categorias");
  const $tipos = document.getElementById("tipos");
  const $grade = document.getElementById("grade");
  const $info = document.getElementById("info-resultado");
  const $modal = document.getElementById("modal-detalhes");

  function combinaBusca(item) {
    const termo = semAcento(estado.busca.trim());
    return !termo || semAcento(item.nome).includes(termo) || semAcento(item.local).includes(termo);
  }
  function combinaTipo(item) {
    return estado.tipo === "todos" || item.tipo === estado.tipo;
  }

  function renderCategorias() {
    // A contagem respeita a busca e o tipo, mas não a categoria escolhida
    const base = itens.filter((i) => combinaBusca(i) && combinaTipo(i));
    const linhas = [{ valor: "todas", rotulo: "Todas", qtd: base.length }].concat(
      CATEGORIAS.map((c) => ({ valor: c, rotulo: c, qtd: base.filter((i) => i.categoria === c).length }))
    );
    $categorias.innerHTML = linhas.map((l) => `
      <button type="button" class="cat-btn" data-valor="${escapeHtml(l.valor)}" aria-pressed="${estado.categoria === l.valor}">
        <span>${escapeHtml(l.rotulo)}</span><span class="count">${l.qtd}</span>
      </button>`).join("");
  }

  function renderTipos() {
    $tipos.querySelectorAll("button").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.valor === estado.tipo));
    });
  }

  function renderGrade() {
    const lista = itens
      .filter((i) => combinaBusca(i) && combinaTipo(i) && (estado.categoria === "todas" || i.categoria === estado.categoria))
      .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);

    $info.textContent = lista.length === 1 ? "1 item encontrado" : `${lista.length} itens encontrados`;

    if (!lista.length) {
      $grade.innerHTML = itens.length === 0
        ? `<div class="empty"><p class="empty-title">Nenhum item na secretaria agora</p><p>Volte mais tarde ou fale com a secretaria.</p></div>`
        : `<div class="empty"><p class="empty-title">Nenhum item encontrado</p><p>Tente outra palavra ou remova os filtros.</p><button type="button" class="btn btn-ghost" id="limpar">Limpar filtros</button></div>`;
      return;
    }

    $grade.innerHTML = lista.map((i) => `
      <button type="button" class="card" data-id="${i.id}">
        <div class="card-media">${miniaturaHtml(i)}</div>
        <div class="card-body">
          <span class="badge badge-${i.tipo.toLowerCase()}">${escapeHtml(i.tipo)}</span>
          <h3 class="card-title">${escapeHtml(i.nome)}</h3>
          <p class="card-meta">${iconeSvg("pin", 14)}<span>${escapeHtml(i.local)}</span></p>
          <p class="card-meta">${iconeSvg("clock", 14)}<span>${formatarData(i.data)}</span></p>
        </div>
      </button>`).join("");
  }

  function render() {
    renderCategorias();
    renderTipos();
    renderGrade();
  }

  function abrirDetalhes(id) {
    const item = itens.find((i) => i.id === id);
    if (!item) return;

    document.getElementById("det-titulo").textContent = item.nome;
    document.getElementById("det-foto").innerHTML = miniaturaHtml(item, 56);
    const tipo = document.getElementById("det-tipo");
    tipo.textContent = item.tipo;
    tipo.className = `badge badge-${item.tipo.toLowerCase()}`;
    document.getElementById("det-categoria").textContent = item.categoria;
    document.getElementById("det-local").textContent = item.local;
    document.getElementById("det-data").textContent = formatarData(item.data);

    const achado = item.tipo === "Achado";
    document.getElementById("det-contato-titulo").textContent = achado ? "Como resgatar" : "Encontrou este item?";
    document.getElementById("det-orientacao").textContent = achado
      ? "Este item está guardado na secretaria. Para retirá-lo, procure a secretaria e descreva o objeto."
      : "Um aluno está procurando este item. Se você o encontrou, entregue na secretaria ou entre em contato.";

    document.getElementById("det-contato").innerHTML = `
      <li>${iconeSvg("phone", 16)}<span>Telefone: <a href="tel:${SECRETARIA.telefone.replace(/\D/g, "")}">${escapeHtml(SECRETARIA.telefone)}</a></span></li>
      <li>${iconeSvg("phone", 16)}<span>WhatsApp: <a href="${SECRETARIA.whatsappLink}" target="_blank" rel="noopener">${escapeHtml(SECRETARIA.whatsapp)}</a></span></li>
      <li>${iconeSvg("pin", 16)}<span>${escapeHtml(SECRETARIA.local)}</span></li>
      <li>${iconeSvg("clock", 16)}<span>${escapeHtml(SECRETARIA.horario)}</span></li>`;

    abrirModal($modal);
  }

  /* ----- Eventos ----- */
  $busca.addEventListener("input", () => { estado.busca = $busca.value; render(); });

  $categorias.addEventListener("click", (e) => {
    const b = e.target.closest(".cat-btn");
    if (!b) return;
    estado.categoria = b.dataset.valor;
    render();
  });

  $tipos.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    estado.tipo = b.dataset.valor;
    render();
  });

  $grade.addEventListener("click", (e) => {
    if (e.target.id === "limpar") {
      estado.busca = ""; estado.categoria = "todas"; estado.tipo = "todos";
      $busca.value = "";
      return render();
    }
    const card = e.target.closest(".card");
    if (card) abrirDetalhes(Number(card.dataset.id));
  });

  // Atualiza se a secretaria alterar a lista em outra aba
  window.addEventListener("storage", (e) => {
    if (e.key === CHAVE_ITENS) { itens = carregarItens(); render(); }
  });

  render();
})();
