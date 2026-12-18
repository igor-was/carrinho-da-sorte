// Ao instalar, atualizar ou recarregar a extensão, apaga o registro antigo do popup.
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.remove('status');
});
