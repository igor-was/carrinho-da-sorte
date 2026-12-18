# 🍀 Carrinho da Sorte — como usar

O **Carrinho da Sorte** é uma extensão para Google Chrome e Microsoft Edge que coloca no carrinho do site **Loterias Online** os jogos da sua lista, um por um. É só colar a lista e clicar num botão, sem marcar dezena por dezena.

A extensão **não paga nada**. Ela só preenche o volante e coloca os jogos no carrinho. Você confere o carrinho e faz o pagamento.

---

## Loterias aceitas

| Loteria | Dezenas por jogo | Faixa |
|---|---|---|
| Mega da Virada | 6 | 01 a 60 |
| Mega-Sena | 6 | 01 a 60 |
| Lotofácil | 15 | 01 a 25 |
| Quina | 5 | 01 a 80 |
| Dupla Sena | 6 | 01 a 50 |
| Lotomania | 50 | 00 a 99 |

A extensão lança só a quantidade de dezenas da tabela. Jogos com mais ou menos dezenas são ignorados.

---

## 1. Instalar

1. Baixe o arquivo da extensão (`.zip`) e **descompacte** numa pasta do seu computador, por exemplo em Documentos. Não apague essa pasta depois: o navegador usa a extensão a partir dela.
2. No navegador, abra:
   - **Chrome:** digite `chrome://extensions` na barra de endereço;
   - **Edge:** digite `edge://extensions`.
3. Ligue o **Modo do desenvolvedor** (no Chrome fica no canto superior direito; no Edge, no menu da esquerda).
4. Clique em **Carregar sem compactação** e escolha a pasta que você descompactou, a que tem o arquivo `manifest.json`.
5. Clique no ícone de **quebra-cabeça** 🧩 ao lado da barra de endereço e no **alfinete** 📌 ao lado de "Carrinho da Sorte". O trevo 🍀 passa a aparecer sempre na barra.

---

## 2. Usar

1. Entre no site **loteriasonline.caixa.gov.br** e **faça login**.
2. Abra a página da loteria em que quer apostar (por exemplo, Lotofácil) e deixe o **volante vazio**.
3. Clique no **trevo 🍀** na barra do navegador. A extensão reconhece sozinha qual loteria está aberta e mostra o nome dela no topo.
4. **Cole os seus jogos** na caixa de texto, **um jogo por linha**:
   ```
   01 05 12 23 34 45
   03 08 17 29 41 58
   ```
   As dezenas podem estar separadas por espaço, vírgula, ponto e vírgula, hífen ou barra, em qualquer ordem.
5. Confira a contagem embaixo da caixa. Linhas com problema aparecem em **vermelho**, com o motivo (dezenas a mais ou a menos, número fora da faixa, dezena repetida ou jogo repetido). Clique no erro para ir direto à linha. As linhas com problema **não são lançadas**.
6. Escolha **Início** e **Fim**: o primeiro e o último jogo da lista a lançar. Para lançar todos, deixe Início = 1 e Fim = total de jogos.
7. Clique em **Lançar no carrinho** e confirme na janela que aparece na página.
8. Deixe a aba aberta e espere. Para acompanhar o progresso, clique no trevo de novo. Para interromper, clique em **Parar**: a extensão termina o jogo atual e para.
9. No fim aparece quantos jogos foram para o carrinho. **Confira o carrinho e pague normalmente pelo site.**

**A sua lista fica salva.** Cada loteria guarda a sua própria lista, e ela continua lá quando você fecha e abre o navegador. Se você parar no meio, o campo **Início** já vem preenchido com o próximo jogo.

---

## Problemas comuns

| Mensagem | O que fazer |
|---|---|
| "Abra no site da Caixa a página da loteria…" | A aba aberta não é a página de uma loteria. Abra a página da loteria e clique no trevo de novo. |
| "Não encontrei o volante… nesta página" | Espere a página carregar por completo, deixe o volante vazio e tente de novo. Se ainda não der, aperte F5. |
| "Jogo X incompleto — NÃO foi para o carrinho" | O site demorou para marcar alguma dezena. Confira o volante, limpe-o e continue a partir do jogo indicado. Se acontecer sempre, aumente os **Tempos de espera**. |
| "Colocar no Carrinho indisponível" | O site bloqueou o botão (por exemplo, o limite diário de apostas foi atingido). Confira a mensagem na página. |

**Tempos de espera:** em conexões lentas, abra "Tempos de espera" no popup e aumente os valores, por exemplo 300 ms entre dezenas e 1000 ms após o carrinho.

---

## 🍀 Apoie o projeto

A extensão é gratuita. Se ela ajudou você, clique em **🍀 Apoie o projeto** no rodapé do popup e doe qualquer valor por Pix (QR code ou copia e cola). Antes de confirmar, confira no app do banco o nome do recebedor mostrado no popup.

---

## Avisos

- Extensão **independente, sem vínculo com a Caixa Econômica Federal**.
- A extensão não guarda nem envia sua senha, seus dados ou seus jogos para lugar nenhum. A lista fica salva **só no seu navegador**.
- Sempre **confira o carrinho antes de pagar**. A conferência e o pagamento são responsabilidade de quem aposta.
- Jogue com responsabilidade. Apostas são proibidas para menores de 18 anos.
