/* Variáveis globais */
let apiKey = '';
let model = 'openai/gpt-oss-120b';
const messages = [];

const chatContainer = document.getElementById('chat-container');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');
const modelSelect = document.getElementById('model-select');
const settingsBtn = document.getElementById('settings-btn');

/* Funções auxiliares */
function addMessageBubble(content, type = 'ai') {
  const bubble = document.createElement('div');
  bubble.className = `message ${type}`;
  bubble.textContent = content;
  chatContainer.appendChild(bubble);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function showError(errorMsg) {
  addMessageBubble(errorMsg, 'error');
}

async function fetchChat() {
  const url = 'https://api.groq.com/openai/v1/chat/completions';
  const payload = {
    model,
    messages
  };

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'Erro desconhecido');
    }

    const data = await response.json();
    const aiMessage = data.choices[0].message.content.trim();
    messages.push({ role: 'assistant', content: aiMessage });
    addMessageBubble(aiMessage, 'ai');
  } catch (err) {
    showError(`Falha na requisição: ${err.message}`);
  }
}

/* Eventos */
messageForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!apiKey) {
    alert('Por favor, insira a chave da API na seção de configurações.');
    return;
  }
  const userText = messageInput.value.trim();
  if (!userText) return;
  addMessageBubble(userText, 'user');
  messages.push({ role: 'user', content: userText });
  messageInput.value = '';
  await fetchChat();
});

modelSelect.addEventListener('change', (e) => {
  model = e.target.value;
});

settingsBtn.addEventListener('click', () => {
  const key = prompt('Insira sua chave da API Groq (ex.: gsk_...):', apiKey);
  if (key !== null) {
    apiKey = key.trim();
    if (apiKey) {
      alert('Chave atualizada!');
    } else {
      alert('Chave vazia. A chave não foi alterada.');
    }
  }
});
