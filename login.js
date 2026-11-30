/* Página de login da secretaria */
(function () {
  if (estaLogado()) return window.location.replace("admin.html");

  const form = document.getElementById("form-login");
  const erro = document.getElementById("erro-login");

  function mostrarErro(texto) {
    erro.textContent = texto;
    erro.hidden = false;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    erro.hidden = true;

    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    if (!email.trim() || !senha) return mostrarErro("Preencha o e-mail e a senha.");
    if (!entrar(email, senha)) return mostrarErro("E-mail ou senha incorretos. Confira os dados e tente novamente.");

    window.location.href = "admin.html";
  });

  document.getElementById("email").focus();
})();
