const form = document.getElementById("form-inscricao");
const nomeInput = document.getElementById("nome-completo");
const dataInput = document.getElementById("data-nascimento");
const cpfInput = document.getElementById("cpf");
const sexoInput = document.getElementById("sexo");
const emailInput = document.getElementById("title-email");
const telefoneInput = document.getElementById("telefone");
const termosInput = document.getElementById("termos");

telefoneInput.addEventListener("input", () => {
  let digitos = telefoneInput.value.replace(/\D/g, "").slice(0, 11);

  if (digitos.length > 6) {
    digitos = digitos.replace(/^(\d{2})(\d{4,5})(\d{0,4})/, "($1) $2-$3");
  } else if (digitos.length > 2) {
    digitos = digitos.replace(/^(\d{2})(\d{0,5})/, "($1) $2");
  } else if (digitos.length > 0) {
    digitos = digitos.replace(/^(\d*)/, "($1");
  }
  telefoneInput.value = digitos;
});

// mascara do cpf: 000.000.000-00
cpfInput.addEventListener("input", () => {
  let digitos = cpfInput.value.replace(/\D/g, "").slice(0, 11);

  digitos = digitos.replace(/(\d{3})(\d)/, "$1.$2");
  digitos = digitos.replace(/(\d{3})(\d)/, "$1.$2");
  digitos = digitos.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

  cpfInput.value = digitos;
});

// confere os 2 digitos verificadores do cpf
function validarCpf(cpf) {
  const numeros = cpf.replace(/\D/g, "");

  // cpf com os 11 numeros iguais (111.111.111-11) passa na conta mas nao vale
  if (numeros.length !== 11 || /^(\d)\1+$/.test(numeros)) {
    return false;
  }

  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += Number(numeros[i]) * (10 - i);
  }
  let digito1 = (soma * 10) % 11;
  if (digito1 === 10) digito1 = 0;

  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += Number(numeros[i]) * (11 - i);
  }
  let digito2 = (soma * 10) % 11;
  if (digito2 === 10) digito2 = 0;

  return digito1 === Number(numeros[9]) && digito2 === Number(numeros[10]);
}

function validarEmail(email) {
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return regexEmail.test(email.trim());
}
// lista dos DDDs que existem no brasil
const ddds = [
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35,
  37, 38, 41, 42, 43, 44, 45, 46, 47, 48, 49, 51, 53, 54, 55, 61, 62, 63, 64,
  65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81, 82, 83, 84, 85, 86, 87, 88,
  89, 91, 92, 93, 94, 95, 96, 97, 98, 99,
];

function validarTelefone(telefone) {
const digitos = telefone.replace(/\D/g, "");
const ddd = Number(digitos.slice(0, 2));
return (digitos.length === 10 || digitos.length === 11) && ddds.includes(ddd);
}

// mostra a mensagem embaixo do campo (usando a classe .erro que ja tinha no css)
function mostrarErro(input, mensagem) {
  const caixa = input.closest(".input-box");
  caixa.classList.add("erro");
  caixa.querySelector(".erro-msg").textContent = mensagem;
}

function limparErro(input) {
  const caixa = input.closest(".input-box");
  caixa.classList.remove("erro");
  caixa.querySelector(".erro-msg").textContent = "";
}

// cada campo com a regra dele e a mensagem de erro
const regras = [
  {
    input: nomeInput,
    valido: () => nomeInput.value.trim().split(" ").filter((p) => p !== "").length >= 2,
    mensagem: "Digite seu nome completo",
  },
  {
    input: dataInput,
    valido: () => dataInput.value !== "" && new Date(dataInput.value) <= new Date(),
    mensagem: "Digite uma data de nascimento válida",
  },
  {
    input: cpfInput,
    valido: () => validarCpf(cpfInput.value),
    mensagem: "Insira um CPF válido",
  },
  {
    input: sexoInput,
    valido: () => sexoInput.value !== "",
    mensagem: "Selecione uma opção",
  },
  {
    input: emailInput,
    valido: () => validarEmail(emailInput.value),
    mensagem: "Insira um e-mail válido",
  },
  {
    input: telefoneInput,
    valido: () => validarTelefone(telefoneInput.value),
    mensagem: "Insira um número de telefone válido",
  },
  {
    input: termosInput,
    valido: () => termosInput.checked,
    mensagem: "Você precisa aceitar os termos para continuar",
  },
];

function conferir(regra) {
  if (regra.valido()) {
    limparErro(regra.input);
    return true;
  }
  mostrarErro(regra.input, regra.mensagem);
  return false;
}

// confere quando sai do campo, e se tiver com erro vai conferindo enquanto digita
regras.forEach((regra) => {
  regra.input.addEventListener("blur", () => conferir(regra));
  regra.input.addEventListener("change", () => conferir(regra));
  regra.input.addEventListener("input", () => {
    if (regra.input.closest(".input-box").classList.contains("erro")) {
      conferir(regra);
    }
  });
});

const sucesso = document.getElementById("sucesso");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  let tudoCerto = true;
  regras.forEach((regra) => {
    if (!conferir(regra)) {
      tudoCerto = false;
    }
  });

  if (!tudoCerto) {
    return;
  }

  form.reset();
  sucesso.style.display = "block";
});

// quando clicar em cancelar tira as mensagens de erro tambem
form.addEventListener("reset", () => {
  document.querySelectorAll(".input-box").forEach((caixa) => {
    caixa.classList.remove("erro");
    caixa.querySelector(".erro-msg").textContent = "";
  });
  sucesso.style.display = "none";
});
