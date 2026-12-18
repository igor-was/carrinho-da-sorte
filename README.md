# 🍀 Carrinho da Sorte

Extensão para **Google Chrome** e **Microsoft Edge** que automatiza o preenchimento de vários jogos no site [Loterias Online](https://www.loteriasonline.caixa.gov.br). Você cola a lista e a extensão marca as dezenas de cada jogo e coloca tudo no carrinho.

A extensão **não faz pagamentos**: você confere o carrinho e paga.

> Extensão independente, sem vínculo com a Caixa Econômica Federal.

## Loterias aceitas

Mega da Virada, Mega-Sena, Lotofácil, Quina, Dupla Sena e Lotomania. A loteria é reconhecida pelo endereço da aba aberta.

## Instalar a partir do código

```bash
git clone <URL-DESTE-REPOSITÓRIO>
```

1. Abra `chrome://extensions` (ou `edge://extensions` no Edge).
2. Ligue o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e escolha a pasta clonada.

Para atualizar depois: `git pull` e clique em **↻ Recarregar** no cartão da extensão.

O passo a passo completo de uso está em [COMO_USAR.md](COMO_USAR.md).

## Arquivos

| Arquivo | Função |
|---|---|
| `manifest.json` | Configuração da extensão (Manifest V3). |
| `loterias.js` | Lista das loterias (dezenas por jogo, faixa de números) e reconhecimento pela URL. |
| `content.js` | Roda na página da Caixa: encontra o volante, marca as dezenas e coloca no carrinho. |
| `popup.html` / `popup.js` | Janela da extensão: lista de jogos, validação, Início/Fim e botão de lançar. |
| `background.js` | Limpa o estado salvo ao instalar ou atualizar. |
| `icone*.png`, `pix.png` | Ícones e QR code de doação. |

## Privacidade

A lista de jogos fica salva só no navegador (`chrome.storage.local`). Nada é enviado para servidores.

## Apoie

Se a extensão te ajudou, use o botão **Apoie o projeto** dentro dela para doar por Pix.
