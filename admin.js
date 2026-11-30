/* Painel da secretaria: listar, cadastrar e excluir itens */
(function () {
  exigirLogin();

  let itens = carregarItens();
  let fotoAtual = "";       // foto escolhida no cadastro (data URL)
  let idParaExcluir = null; // item aguardando confirmação

  const $tabela = document.getElementById("tabela");
  const $resumo = document.getElementById("resumo");
  const $busca = document.getElementById("busca");
  const $filtroTipo = document.getElementById("filtro-tipo");

  const $modalCadastro = document.getElementById("modal-cadastro");
  const $form = document.getElementById("form-cadastro");
  const $erroCadastro = document.getElementById("erro-cadastro");
  const $inputFoto = document.getElementById("foto");
  const $areaFoto = document.getElementById("area-foto");
  const $fotoTexto = document.getElementById("foto-texto");
  const $removerFoto = document.getElementById("remover-foto");
  const $data = document.getElementById("data");

  const $modalExcluir = document.getElementById("modal-excluir");

  document.getElementById("usuario").textContent = emailLogado();
  document.getElementById("categoria").innerHTML = CATEGORIAS.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");

  /* ----- Lista ----- */
  function render() {
    const termo = semAcento($busca.value.trim());
    const tipo = $filtroTipo.value;

    const lista = itens
      .filter((i) => (tipo === "todos" || i.tipo === tipo) && (!termo || semAcento(i.nome).includes(termo) || semAcento(i.local).includes(termo)))
      .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);

    const achados = itens.filter((i) => i.tipo === "Achado").length;
    const perdidos = itens.length - achados;
    $resumo.textContent = itens.length === 0
      ? "Nenhum item cadastrado."
      : `${itens.length} ${itens.length === 1 ? "item" : "itens"}: ${achados} ${achados === 1 ? "encontrado" : "encontrados"} e ${perdidos} ${perdidos === 1 ? "perdido" : "perdidos"}.`;

    if (!lista.length) {
      $tabela.innerHTML = `<tr><td colspan="7" class="table-empty">${itens.length === 0 ? "Nenhum item cadastrado. Use “Novo item” para começar." : "Nenhum item encontrado com esses filtros."}</td></tr>`;
      return;
    }

    $tabela.innerHTML = lista.map((i) => `
      <tr>
        <td><div class="thumb">${miniaturaHtml(i, 22)}</div></td>
        <td class="cell-nome">${escapeHtml(i.nome)}</td>
        <td>${escapeHtml(i.categoria)}</td>
        <td><span class="badge badge-${i.tipo.toLowerCase()}">${escapeHtml(i.tipo)}</span></td>
        <td>${escapeHtml(i.local)}</td>
        <td>${formatarData(i.data)}</td>
        <td class="col-acao">
          <button type="button" class="btn btn-danger-ghost" data-excluir="${i.id}" aria-label="Excluir ${escapeHtml(i.nome)}">
            ${iconeSvg("trash", 15)} Excluir
          </button>
        </td>
      </tr>`).join("");
  }

  /* ----- Cadastro ----- */
  function atualizarPreviaFoto() {
    $areaFoto.querySelectorAll("img").forEach((img) => img.remove());
    if (fotoAtual) {
      const img = document.createElement("img");
      img.src = fotoAtual;
      img.alt = "Prévia da foto escolhida";
      $areaFoto.appendChild(img);
      $fotoTexto.hidden = true;
    } else {
      $fotoTexto.hidden = false;
    }
    $areaFoto.classList.toggle("tem-foto", Boolean(fotoAtual));
    $removerFoto.hidden = !fotoAtual;
  }

  function abrirCadastro() {
    $form.reset();
    fotoAtual = "";
    atualizarPreviaFoto();
    $erroCadastro.hidden = true;
    $data.value = dataISO(0);
    $data.max = dataISO(0);
    abrirModal($modalCadastro);
    document.getElementById("nome").focus();
  }

  $inputFoto.addEventListener("change", async () => {
    const arquivo = $inputFoto.files[0];
    if (!arquivo) return;
    try {
      fotoAtual = await reduzirImagem(arquivo);
      atualizarPreviaFoto();
    } catch (erro) {
      mostrarToast(erro.message, "erro");
    }
    $inputFoto.value = "";
  });

  $removerFoto.addEventListener("click", () => { fotoAtual = ""; atualizarPreviaFoto(); });

  $form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = document.getElementById("nome").value.trim();
    const local = document.getElementById("local").value.trim();
    const data = $data.value;

    if (!nome || !local || !data) {
      $erroCadastro.textContent = "Preencha o nome do item, o local e a data.";
      $erroCadastro.hidden = false;
      return;
    }

    const ok = adicionarItem({
      nome,
      categoria: document.getElementById("categoria").value,
      local,
      data,
      tipo: $form.querySelector('input[name="tipo"]:checked').value,
      foto: fotoAtual
    });

    if (!ok) {
      $erroCadastro.textContent = "Não foi possível salvar: o armazenamento do navegador está cheio. Remova itens antigos ou cadastre sem foto.";
      $erroCadastro.hidden = false;
      return;
    }

    itens = carregarItens();
    fecharModal($modalCadastro);
    render();
    mostrarToast("Item cadastrado.");
  });

  /* ----- Exclusão ----- */
  $tabela.addEventListener("click", (e) => {
    const botao = e.target.closest("[data-excluir]");
    if (!botao) return;
    const item = itens.find((i) => i.id === Number(botao.dataset.excluir));
    if (!item) return;
    idParaExcluir = item.id;
    document.getElementById("exc-texto").textContent = `“${item.nome}” será removido da lista. Use quando o item já foi devolvido ao dono. Essa ação não pode ser desfeita.`;
    abrirModal($modalExcluir);
  });

  document.getElementById("confirmar-exclusao").addEventListener("click", () => {
    if (idParaExcluir === null) return;
    if (excluirItem(idParaExcluir)) {
      itens = carregarItens();
      render();
      mostrarToast("Item excluído.");
    } else {
      mostrarToast("Não foi possível excluir o item.", "erro");
    }
    idParaExcluir = null;
    fecharModal($modalExcluir);
  });

  /* ----- Outros eventos ----- */
  document.getElementById("btn-novo").addEventListener("click", abrirCadastro);
  document.getElementById("btn-sair").addEventListener("click", sair);
  $busca.addEventListener("input", render);
  $filtroTipo.addEventListener("change", render);

  render();
})();
