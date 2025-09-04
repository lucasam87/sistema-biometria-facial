# 🚀 Guia de Configuração

## Instalação Rápida

### Pré-requisitos
- Navegador moderno (Chrome 80+, Firefox 75+, Safari 13+, Edge 80+)
- Câmera funcionando
- Conexão com internet (para carregar MediaPipe)

### Opção 1: GitHub Pages (Recomendado)
1. Faça fork do repositório
2. Vá em Settings → Pages
3. Selecione "Deploy from a branch" → main
4. Acesse: `https://seu-usuario.github.io/sistema-biometria-facial`

### Opção 2: Download e Execução Local

#### Método 1: Python (Mais Simples)
```bash
# Clone o repositório
git clone https://github.com/seu-usuario/sistema-biometria-facial.git
cd sistema-biometria-facial

# Execute o servidor
python -m http.server 8000

# Acesse: http://localhost:8000
```

#### Método 2: Node.js
```bash
# Instale http-server globalmente
npm install -g http-server

# Execute na pasta do projeto
http-server

# Acesse: http://localhost:8080
```

#### Método 3: VS Code Live Server
1. Instale a extensão "Live Server"
2. Abra a pasta do projeto no VS Code
3. Clique direito em `index.html`
4. Selecione "Open with Live Server"

## Configuração Avançada

### Ajustando Parâmetros de Reconhecimento

Edite os arquivos JavaScript para personalizar:

**cadastro/js/cadastro.js:**
```javascript
this.qualityThreshold = 0.7; // Qualidade mínima (0-1)
```

**controle/js/controle.js:**
```javascript
this.confidenceThreshold = 0.7;    // Confiança mínima (0-1)
this.recognitionCooldown = 3000;    // Cooldown em ms
```

### Configurações do MediaPipe

```javascript
this.faceMesh.setOptions({
    maxNumFaces: 1,                 // Máximo de faces
    refineLandmarks: true,          // Landmarks refinados
    minDetectionConfidence: 0.5,    // Confiança detecção
    minTrackingConfidence: 0.5      // Confiança rastreamento
});
```

## Solução de Problemas

### Câmera não funciona
- ✅ Verifique permissões do navegador
- ✅ Use HTTPS ou localhost
- ✅ Feche outros apps que usam câmera

### MediaPipe não carrega
- ✅ Verifique conexão com internet
- ✅ Limpe cache do navegador
- ✅ Tente outro navegador

### Performance lenta
- ✅ Use navegador atualizado
- ✅ Feche outras abas
- ✅ Melhore iluminação

## Estrutura de Arquivos

```
sistema-biometria-facial/
├── 📄 index.html              # Página principal
├── 📄 README.md               # Documentação
├── 📄 package.json            # Configurações do projeto
├── 📄 LICENSE                 # Licença MIT
├── 📁 assets/
│   └── 📁 css/
│       └── 📄 style.css       # Estilos globais
├── 📁 cadastro/
│   ├── 📄 index.html          # Interface de cadastro
│   └── 📁 js/
│       └── 📄 cadastro.js     # Lógica de cadastro
├── 📁 controle/
│   ├── 📄 index.html          # Interface de controle
│   └── 📁 js/
│       └── 📄 controle.js     # Lógica de reconhecimento
├── 📁 relatorios/
│   ├── 📄 index.html          # Interface de relatórios
│   └── 📁 js/
│       └── 📄 relatorios.js   # Lógica de relatórios
└── 📁 docs/
    └── 📄 SETUP.md            # Este arquivo
```

## Próximos Passos

1. ✅ Execute o sistema localmente
2. ✅ Cadastre alguns usuários de teste
3. ✅ Teste o reconhecimento
4. ✅ Visualize os relatórios
5. ✅ Personalize conforme necessário

## Suporte

- 📖 [Documentação Completa](../README.md)
- 🐛 [Reportar Bug](https://github.com/seu-usuario/sistema-biometria-facial/issues)
- 💡 [Sugerir Melhoria](https://github.com/seu-usuario/sistema-biometria-facial/issues)
- 🤝 [Contribuir](../CONTRIBUTING.md)