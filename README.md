# 🤖 Bot de Promoções de Notebooks no Telegram

Bot automatizado que monitora grupos do Telegram em busca de promoções de notebooks (especialmente Dell G15, acer v15, lenovo loq , i7 + RTX 3050) e te notifica quando encontrar bons preços ;)

## 🎯 Funcionalidades

- ✅ Monitora grupos e canais do Telegram em tempo real
- ✅ Busca palavras-chave configuráveis (G15, i7, 3050, etc)
- ✅ Detecta preços automaticamente nas mensagens
- ✅ Notifica quando encontra promoções abaixo do valor configurado
- ✅ Envia alertas para suas "Mensagens Salvas" no Telegram
- ✅ Evita notificações duplicadas
- ✅ Funciona em background enquanto você trabalha

## 📋 Pré-requisitos

- Node.js 18+ instalado
- Uma conta do Telegram
- Credenciais da API do Telegram (veja como obter abaixo)

## 🚀 Instalação

### 1. Instalar dependências

```bash
npm install
```

### 2. Obter credenciais da API do Telegram

1. Acesse: https://my.telegram.org/apps
2. Faça login com seu número de telefone
3. Clique em "API development tools"
4. Preencha o formulário:
   - **App title**: Bot Promoções (ou qualquer nome)
   - **Short name**: promobot (ou qualquer nome curto)
   - **Platform**: Desktop
5. Clique em "Create application"
6. Anote o **api_id** e **api_hash**

### 3. Configurar arquivo .env

```bash
cp .env.example .env
```

Edite o arquivo `.env` e preencha:

```env
API_ID=12345678                          # Seu api_id
API_HASH=abcdef1234567890abcdef12345678  # Seu api_hash
PHONE_NUMBER=+5511999999999              # Seu número com código do país
MAX_PRICE=4000                           # Preço máximo para alertar
KEYWORDS=g15,i7,3050,rtx 3050,dell g15   # Palavras-chave
```

**IMPORTANTE:** Não compartilhe essas credenciais!

## ▶️ Como Usar

### Primeira execução (Login)

```bash
npm start
```

Na primeira vez, você precisará:
1. Confirmar seu número de telefone
2. Digitar o código de verificação que recebeu no Telegram
3. Se tiver 2FA, digitar a senha

O bot vai gerar uma `STRING_SESSION`. **Copie e cole no arquivo .env** para não precisar fazer login novamente.

### Execuções seguintes

Depois de configurar a `STRING_SESSION`, basta rodar:

```bash
npm start
```

O bot vai:
1. Conectar ao Telegram
2. Listar todos os grupos/canais que você participa
3. Começar a monitorar mensagens

## 📱 Recebendo Notificações

As notificações serão enviadas para suas **"Mensagens Salvas"** no Telegram (aquele chat com você mesmo).

Cada alerta contém:
- 💰 Preço encontrado
- 📱 Nome do grupo/canal
- 👤 Quem enviou
- 📝 Texto da mensagem
- 🔗 Link direto para a mensagem

## ⚙️ Configurações Avançadas

### Monitorar apenas grupos específicos

1. Execute o bot normalmente
2. Veja a lista de IDs dos grupos exibida no console
3. Adicione os IDs no `.env`:

```env
MONITOR_GROUPS=-1001234567890,-1009876543210
```

### Ajustar palavras-chave

Edite no `.env`:

```env
KEYWORDS=asus rog,legion,alienware,rtx 4060,i9
```

### Mudar preço máximo

```env
MAX_PRICE=5000
```

## 🔧 Rodando em Background

### Linux/Mac (usando nohup)

```bash
nohup npm start > bot.log 2>&1 &
```

Para parar:
```bash
pkill -f "node index.js"
```

### Usando PM2 (recomendado)

```bash
npm install -g pm2
pm2 start index.js --name promo-bot
pm2 logs promo-bot     # Ver logs
pm2 stop promo-bot     # Parar
pm2 restart promo-bot  # Reiniciar
```

## 📝 Exemplo de Uso

Quando alguém postar no grupo:

> "Oferta imperdível! Dell G15 i7 11ª geração + RTX 3050 por apenas R$ 3.799! Link: bit.ly/..."

Você receberá uma notificação automática nas suas Mensagens Salvas! 🎉

## ❓ FAQ

### Preciso manter o computador ligado?

Sim, o bot precisa estar rodando. Opções:
- Deixar rodando no PC enquanto trabalha
- Usar um servidor VPS (AWS, DigitalOcean, etc)
- Usar um Raspberry Pi

### É seguro?

Sim! O bot usa sua própria conta do Telegram através da API oficial. Suas credenciais ficam apenas no seu arquivo `.env` local.

### Posso ser banido?

Não, você está usando a API oficial do Telegram para uso pessoal. Apenas evite fazer spam.

### Como adicionar notificação no WhatsApp?

Você pode integrar com:
- **Twilio API** (pago, mas barato)
- **WhatsApp Business API** (mais complexo)
- Ou usar o próprio Telegram mesmo (mais simples)

### O bot funciona 24/7?

Sim, desde que o processo esteja rodando. Use PM2 ou rode em um servidor para manter 24/7.

## 🐛 Problemas Comuns

### "Error: API_ID or API_HASH is invalid"

Verifique se você copiou corretamente as credenciais de https://my.telegram.org/apps

### "Error: PHONE_NUMBER_INVALID"

Certifique-se de incluir o código do país: `+5511999999999`

### "Error: SESSION_PASSWORD_NEEDED"

Você tem 2FA ativado. Digite sua senha quando solicitado.

## 📄 Licença

ISC - Livre para uso pessoal e comercial.

## 🤝 Contribuindo

Sugestões e melhorias são bem-vindas! Abra uma issue ou PR.

---

**⭐ Dica:** Entre em grupos do Telegram de promoções como:
- Pelando
- Promobit
- Hardmob
- Adrenaline Ofertas

Boa caça às promoções! 🎯
