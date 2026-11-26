/* ========================================================
   1. CABEÇALHO — NAVEGAÇÃO SUAVE (Scroll Smooth)
======================================================== */
(() => {
    // Espera o HTML carregar completamente antes de buscar os elementos
    document.addEventListener("DOMContentLoaded", () => {
        // Voltar ao início suavemente pelo logo
        document.querySelector('#logo a[href="#inicio"]')?.addEventListener("click", (evento) => {
            evento.preventDefault(); // previne o comportamento padrão do navegador, no caso, ele faria um movimento seco para a seção, sem o "smooth"
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        const navLinks = document.querySelectorAll('nav a[href^="#"]'); // pega todos os links <a> dentro da <nav> que comecem com "#"
        const header = document.getElementById("cabecalho");

        navLinks.forEach((link) => {
            link.addEventListener("click", function (e) {
                const targetId = this.getAttribute("href"); // pega o atributo da href que foi clicado, se for "Href: #contato" vai guardar a string "#contato"

                // Ignora links vazios ou apenas "#"
                if (!targetId || targetId === "#") return;

                const targetElement = document.querySelector(targetId); // ele busca na página um elemento que possui uma ID igual ao targetID
                if (targetElement) {
                    e.preventDefault(); // previne o comportamento padrão do navegador, no caso, ele faria um movimento seco para a seção, sem o "smooth"

                    // todas essas constantes servem para calcular a posição de cada seção na página descontando a altura do cabeçalho fixo
                    const headerOffset = header ? header.offsetHeight : 0;
                    const elementPosition = targetElement.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                    window.scrollTo({ // faz a página se mover para a seção correta com o comportamento 'smooth'
                        top: offsetPosition,
                        behavior: "smooth"
                    });
                }
            });
        });
    });
})();


/* ========================================================
   2. CARROSSEL — BANNERS CLICÁVEIS
   Ao clicar no banner, abre a categoria certa, desce até
   os pratos que aparecem nele e faz eles brilharem.
   (data-pratos = data-id dos botões "Adicionar ao Carrinho")
======================================================== */
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".banner-link").forEach((link) => {
        link.addEventListener("click", (evento) => {
            evento.preventDefault();

            // Lê os IDs dos pratos no atributo data-pratos (ex.: "1,2" vira ["1", "2"])
            const ids = (link.dataset.pratos || "").split(",").map((id) => id.trim());

            // Encontra o card (.card) correspondente a cada ID de prato
            const cards = ids
                .map((id) => document.querySelector(`.btn-solid[data-id="${id}"]`)?.closest(".card"))
                .filter(Boolean); // remove valores nulos caso algum ID não exista
            if (!cards.length) return;

            // Abre a aba do cardápio onde o prato está (limpa a busca, se tiver)
            const secao = cards[0].closest(".secao-categoria");
            document.querySelector(`.icones-cardapio[data-target="${secao.id}"]`)?.click();

            // Aguarda a aba ficar visível na tela antes de calcular a posição da rolagem
            requestAnimationFrame(() => {
                // Desce até o primeiro prato, descontando o cabeçalho fixo
                const primeiro = cards.reduce((a, b) => (a.getBoundingClientRect().top <= b.getBoundingClientRect().top ? a : b));
                const header = document.getElementById("cabecalho");
                const alturaHeader = header ? header.offsetHeight : 0;
                const topo = primeiro.getBoundingClientRect().top + window.pageYOffset - alturaHeader - 20;
                window.scrollTo({ top: topo, behavior: "smooth" });

                // Aplica a classe de animação para destacar os pratos do banner
                cards.forEach((card) => {
                    card.classList.remove("prato-destaque");
                    void card.offsetWidth; // força o navegador a reiniciar a animação se clicar de novo
                    card.classList.add("prato-destaque");
                });
                // Remove a classe após os 3,2 segundos da animação CSS
                setTimeout(() => cards.forEach((card) => card.classList.remove("prato-destaque")), 3200);
            });
        });
    });
});


/* ========================================================
   3. CARDÁPIO — CATEGORIAS E BARRA DE PESQUISA
======================================================== */
document.addEventListener("DOMContentLoaded", function () {
    // Seleciona os botões de categoria (Pratos, Bebidas, Sobremesas), as seções e os elementos da busca
    const botoesCategoria = document.querySelectorAll(".icones-cardapio");
    const secoesCategoria = Array.from(document.querySelectorAll(".secao-categoria"));
    const formularioBusca = document.getElementById("busca-form");
    const campoBusca = document.getElementById("search-input");
    const resultadoBusca = document.getElementById("resultado-pesquisa");
    const semResultados = document.getElementById("sem-resultados");
    let secaoSelecionada = document.querySelector(".secao-categoria.ativa")?.id || "secao-pratos";

    // Padroniza o texto (minúsculas e sem acentos) para facilitar a comparação na busca
    const normalizar = (texto) => texto
        .toLocaleLowerCase("pt-BR")
        .normalize("NFD") // separa os acentos das letras
        .replace(/[\u0300-\u036f]/g, "") // ignora os acentos que ficam "soltos"
        .trim(); // ignora espaços antes e depois da palavra

    // Filtra os cards conforme o texto digitado ou mostra apenas a categoria selecionada
    const atualizarResultados = () => {
        const consulta = campoBusca ? campoBusca.value.trim() : ""; // versão reduzida do if..else... "condição ? valor se for verdadeiro : valor se for falso"
        const termo = normalizar(consulta);
        let total = 0;

        secoesCategoria.forEach((secao) => {
            let encontradosNaSecao = 0;

            // Percorre cada card da seção verificando se o título, descrição ou categoria contém o termo buscado
            secao.querySelectorAll(".card").forEach((card) => {
                const titulo = card.querySelector(".card-title")?.textContent || "";
                const descricao = card.querySelector(".card-text")?.textContent || "";
                const categoria = secao.id.replace("secao-", ""); //busca inclusive o nome da seção
                const corresponde = !termo || normalizar(`${titulo} ${descricao} ${categoria}`).includes(termo);

                card.hidden = !corresponde; // esconde o card se não corresponder à pesquisa !=not
                if (corresponde) {
                    encontradosNaSecao += 1;
                    total += 1;
                }
            });

            // Se houver busca ativa, mostra todas as seções que têm resultados; senão, mostra só a aba clicada
            secao.classList.toggle("ativa", termo ? encontradosNaSecao > 0 : secao.id === secaoSelecionada);
        });

        // Exibe ou esconde o contador de resultados encontrados
        if (resultadoBusca) {
            resultadoBusca.hidden = !termo || total === 0;
            resultadoBusca.textContent = termo && total > 0
                ? `${total} ${total === 1 ? "resultado" : "resultados"} para “${consulta}”`
                : "";
        }

        // Exibe ou esconde o aviso quando nenhum item é encontrado
        if (semResultados) {
            semResultados.hidden = !termo || total > 0;
            semResultados.textContent = termo && total === 0
                ? `Nem cavalo aguenta! Não encontramos “${consulta}”. Tente buscar pelo nome de outro prato, bebida ou sobremesa.`
                : "";
        }
    };

    // Ao clicar em Pratos, Bebidas ou Sobremesas, troca a seção ativa e limpa o campo de busca
    botoesCategoria.forEach((botao) => {
        botao.addEventListener("click", function () {
            secaoSelecionada = this.getAttribute("data-target"); // pega o ID da seção no atributo data-target
            if (campoBusca) campoBusca.value = "";
            atualizarResultados();
        });
    });

    // Filtra em tempo real a cada letra digitada e rola até o cardápio ao apertar Enter
    campoBusca?.addEventListener("input", atualizarResultados);
    formularioBusca?.addEventListener("submit", function (evento) {
        evento.preventDefault();
        atualizarResultados();
        document.getElementById("secao-cardapio")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    atualizarResultados(); // garante o estado inicial correto ao abrir a página
});


/* ========================================================
   4. CARRINHO DE COMPRAS — ESTADO, CÁLCULOS E MODAL LATERAL
======================================================== */

// Recupera os itens salvos no navegador (localStorage) ou inicia com uma lista vazia
let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

// Abre (true) ou fecha (false) a gaveta lateral do carrinho e o fundo escuro (overlay)
function alternarModalCarrinho(abrir) {
    const modal = document.getElementById("modalCarrinho");
    const overlay = document.getElementById("modalOverlayCarrinho");
    if (abrir) {
        modal.classList.add("ativo"); // desliza o modal para dentro da tela via CSS
        overlay.style.display = "block";
    } else {
        modal.classList.remove("ativo");
        overlay.style.display = "none";
    }
}

// Salva o estado atual do array "carrinho" no localStorage e redesenha o carrinho na tela
function salvarCarrinho() {
    localStorage.setItem("carrinho", JSON.stringify(carrinho)); // converte o array em texto JSON para salvar
    atualizarCarrinhoNaTela();
}

// Adiciona um produto ao carrinho (ou soma +1 na quantidade se ele já estiver na lista)
function adicionarAoCarrinho(id, nome, preco) {
    const index = carrinho.findIndex((item) => item.id === id); // procura a posição do item pelo ID
    if (index > -1) {
        carrinho[index].quantidade += 1; // item já existe: só aumenta a quantidade
    } else {
        carrinho.push({ id, nome, preco, quantidade: 1 }); // item novo: adiciona no array
    }
    salvarCarrinho();
    alternarModalCarrinho(true); // abre o modal do carrinho automaticamente ao adicionar
}

// Aumenta (+1) ou diminui (-1) a quantidade de um item nos botões "+" e "-" do carrinho
function alterarQuantidade(id, delta) {
    const index = carrinho.findIndex((item) => item.id === id);
    if (index > -1) {
        carrinho[index].quantidade += delta;
        if (carrinho[index].quantidade <= 0) {
            carrinho.splice(index, 1); // se a quantidade zerar, remove o item da lista
        }
    }
    salvarCarrinho();
}

// Soma o valor total de todos os itens do carrinho (preço * quantidade de cada um)
function calcularTotalGeral() {
    return carrinho.reduce((total, item) => total + (item.preco * item.quantidade), 0);
}

// Monta o HTML dos itens dentro do modal do carrinho e atualiza o ícone contador do topo
function atualizarCarrinhoNaTela() {
    const container = document.getElementById("listaCarrinhoHtml");
    const contador = document.getElementById("contador-carrinho");
    const totalHtml = document.getElementById("valorTotalHtml");

    container.innerHTML = "";
    let totalGeral = 0;
    let quantidadeTotalItens = 0;

    if (carrinho.length === 0) {
        container.innerHTML = "<p style='text-align:center; color:#888; margin-top:20px;'>Seu carrinho está vazio.</p>";
    } else {
        // Cria o bloco HTML de cada produto adicionado com seus botões de "-" e "+"
        carrinho.forEach((item) => {
            quantidadeTotalItens += item.quantidade;
            let subtotal = item.preco * item.quantidade;
            totalGeral += subtotal;

            container.innerHTML += `
                <div class="item-carrinho">
                    <div class="item-info">
                        <h4>${item.nome}</h4>
                        <span>R$ ${item.preco.toFixed(2)} x ${item.quantidade} = <strong>R$ ${subtotal.toFixed(2)}</strong></span>
                    </div>
                    <div class="controles-qtd">
                        <button onclick="alterarQuantidade(${item.id}, -1)">-</button>
                        <span>${item.quantidade}</span>
                        <button onclick="alterarQuantidade(${item.id}, 1)">+</button>
                    </div>
                </div>
            `;
        });
    }

    // Atualiza a bolinha com o número de itens no cabeçalho e o valor total no rodapé do modal
    contador.innerText = quantidadeTotalItens;
    totalHtml.innerText = `R$ ${totalGeral.toFixed(2)}`;
}

// Liga todos os botões "Adicionar ao Carrinho" (.btn-solid) e carrega o contador inicial
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".btn-solid").forEach((botao) => {
        botao.addEventListener("click", (e) => {
            e.preventDefault();
            // Pega os dados do produto salvos nos atributos data-id, data-nome e data-preco do botão no HTML
            adicionarAoCarrinho(
                Number(botao.dataset.id),
                botao.dataset.nome,
                Number(botao.dataset.preco)
            );
        });
    });

    atualizarCarrinhoNaTela();
});


/* ========================================================
   5. PAGAMENTO E WHATSAPP — MODAL, MÁSCARAS E ENVIO
======================================================== */

// Valida se há itens no carrinho, fecha a gaveta lateral e abre o modal central de pagamento
function abrirModalPagamento() {
    if (carrinho.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
    }

    // Fecha o carrinho e abre o pagamento
    alternarModalCarrinho(false);

    document.getElementById("modalPagamento").style.display = "block";
    document.getElementById("modalOverlayPagamento").style.display = "block";

    // Preenche o resumo do pedido dentro do modal de pagamento
    atualizarResumoPagamento();
}

// Esconde o modal de pagamento e seu fundo escuro (overlay)
function fecharModalPagamento() {
    document.getElementById("modalPagamento").style.display = "none";
    document.getElementById("modalOverlayPagamento").style.display = "none";
}

// Mostra a lista resumida dos itens (ex.: "2x Feijoada, 1x Coca Cola") e o total no topo do pagamento
function atualizarResumoPagamento() {
    const resumoDiv = document.getElementById("resumoCarrinhoPagamento");
    let totalGeral = calcularTotalGeral();
    let itensTexto = carrinho.map((i) => `${i.quantidade}x ${i.nome}`).join(", ");

    resumoDiv.innerHTML = `
        <strong>Itens:</strong> ${itensTexto}<br>
        <strong>Total a pagar:</strong> <span style="color: #27ae60; font-size: 16px;">R$ ${totalGeral.toFixed(2)}</span>
    `;
}

// Máscaras e validação em tempo real dos campos do formulário de pagamento
(function () {
    // 1. Garante que os elementos só serão buscados após o DOM estar pronto
    const inicializarMascaras = () => {
        const inputNome = document.getElementById("nome");
        const inputTelefone = document.getElementById("telefone");
        const inputEndereco = document.getElementById("endereco");
        const inputNumero = document.getElementById("numero");

        // 2. O '?' (optional chaining) evita travar o script se algum campo mudar de id ou sumir
        // Impede digitar números no campo Nome
        inputNome?.addEventListener("input", (e) => {
            e.target.value = e.target.value.replace(/[0-9]/g, "");
        });

        // Endereço aceita letras E números (ex.: "Rua 7 de Setembro", "Av. 25 de Março").
        // Só tira espaços repetidos no começo, pra não começar com espaço em branco.
        inputEndereco?.addEventListener("input", (e) => {
            e.target.value = e.target.value.replace(/^\s+/, "");
        });

        // Permite apenas números no campo Número da residência (\D remove tudo que não for dígito)
        inputNumero?.addEventListener("input", (e) => {
            e.target.value = e.target.value.replace(/\D/g, "");
        });

        // Formata automaticamente o telefone no padrão (XX) XXXXX-XXXX enquanto o usuário digita
        inputTelefone?.addEventListener("input", (e) => {
            let valor = e.target.value.replace(/\D/g, ""); // mantém apenas os números
            if (valor.length > 11) valor = valor.slice(0, 11); // limita a 11 dígitos (DDD + 9 dígitos)

            if (valor.length > 6) {
                valor = valor.replace(/^(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3");
            } else if (valor.length > 2) {
                valor = valor.replace(/^(\d{2})(\d{0,5})/, "($1) $2");
            } else if (valor.length > 0) {
                valor = valor.replace(/^(\d{0,2})/, "($1");
            }

            e.target.value = valor;
        });
    };

    // 3. Executa no momento certo, respeitando outros scripts
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", inicializarMascaras);
    } else {
        inicializarMascaras();
    }
})();

// Envio do pedido para o WhatsApp ao submeter o formulário de pagamento
document.getElementById("formPagamento").addEventListener("submit", function (event) {
    event.preventDefault(); // impede o recarregamento da página ao enviar o formulário

    // Captura os dados preenchidos pelo cliente no formulário
    const nome = document.getElementById("nome").value;
    const telefone = document.getElementById("telefone").value;
    const endereco = document.getElementById("endereco").value;
    const numero = document.getElementById("numero").value;
    const pagamentoEl = document.querySelector('input[name="pagamento"]:checked'); // pega a opção de pagamento marcada

    if (!pagamentoEl) {
        alert("Selecione um método de pagamento!");
        return;
    }
    const pagamento = pagamentoEl.value;

    // Monta a lista de itens formatada para texto e calcula o valor final
    let mensagemItens = carrinho.map((item) => `• ${item.quantidade}x ${item.nome} (R$ ${(item.preco * item.quantidade).toFixed(2)})`).join("\n");
    let totalGeral = calcularTotalGeral();

    // Monta a mensagem completa para o WhatsApp (%0A representa quebra de linha na URL e * deixa em negrito)
    let mensagem = `*NOVO PEDIDO - ALMOÇO*%0A%0A` +
                   `*Cliente:* ${nome}%0A` +
                   `*Telefone:* ${telefone}%0A` +
                   `*Endereço:* ${endereco}, Nº ${numero}%0A%0A` +
                   `*ITENS DO PEDIDO:*%0A${mensagemItens}%0A%0A` +
                   `*Total:* R$ ${totalGeral.toFixed(2)}%0A` +
                   `*Forma de Pagamento:* ${pagamento}`;

    // Substitua pelo número de WhatsApp do restaurante (Ex: DDI + DDD + Número)
    const numeroWhatsAppRestaurante = "5521964084119";

    // Abre o WhatsApp em uma nova aba com a mensagem pronta para envio
    window.open(`https://api.whatsapp.com/send?phone=${numeroWhatsAppRestaurante}&text=${mensagem}`, "_blank");

    // Limpa o carrinho, atualiza o localStorage e fecha o modal após o envio
    carrinho = [];
    salvarCarrinho();
    fecharModalPagamento();
    alert("Pedido enviado com sucesso! Redirecionando para o WhatsApp...");
});
