# 🔐 Sistema de Biometria Facial

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Face%20Detection-blue.svg)](https://mediapipe.dev/)
[![Demo](https://img.shields.io/badge/Demo-Live-green.svg)](#-como-usar)

Sistema web completo para controle de acesso por reconhecimento facial usando MediaPipe e JavaScript puro.

![Sistema de Biometria](https://via.placeholder.com/800x400/667eea/ffffff?text=Sistema+de+Biometria+Facial)

## 🌟 Demonstração

**[🚀 Ver Demo Online](https://seu-usuario.github.io/sistema-biometria-facial)**

## ⭐ Características Principais

- 🎯 **Reconhecimento Facial Preciso** - Usando MediaPipe FaceMesh
- 📱 **100% Web** - Funciona em qualquer navegador moderno  
- 🔒 **Privacidade Total** - Dados armazenados localmente
- ⚡ **Tempo Real** - Reconhecimento instantâneo
- 📊 **Relatórios Completos** - Estatísticas e exportação
- 🎨 **Interface Moderna** - Design responsivo e intuitivo

## 📋 Funcionalidades

### 1. Cadastro de Alunos
- Formulário para cadastro com nome do aluno
- Geração automática de matrícula única
- Captura facial usando MediaPipe FaceMesh
- Análise de qualidade facial em tempo real
- Armazenamento seguro em IndexedDB

### 2. Controle de Entrada/Saída
- Reconhecimento facial em tempo real
- Detecção automática de entrada ou saída
- Sistema de confiança para reconhecimento
- Registro automático com data e hora
- Cooldown entre reconhecimentos

### 3. Relatórios e Estatísticas
- Visualização de todos os acessos
- Filtros por aluno, tipo e data
- Estatísticas em tempo real
- Exportação para CSV
- Lista de alunos cadastrados

## 🚀 Como Usar

### Pré-requisitos
- Navegador moderno com suporte a WebRTC
- Câmera funcionando
- Conexão com internet (para carregar MediaPipe)

### Instalação
1. Baixe todos os arquivos do projeto
2. Mantenha a estrutura de pastas conforme mostrado abaixo
3. Abra o arquivo `index.html` em um servidor web local

### Estrutura de Pastas
```
sistema-biometria/
├── index.html                 # Página principal
├── README.md                  # Este arquivo
├── assets/
│   └── css/
│       └── style.css         # Estilos do sistema
├── cadastro/
│   ├── index.html            # Página de cadastro
│   └── js/
│       └── cadastro.js       # Lógica do cadastro
├── controle/
│   ├── index.html            # Página de controle
│   └── js/
│       └── controle.js       # Lógica do controle
└── relatorios/
    ├── index.html            # Página de relatórios
    └── js/
        └── relatorios.js     # Lógica dos relatórios
```

### Executando o Sistema

#### Opção 1: Servidor Local Simples (Python)
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```
Acesse: http://localhost:8000

#### Opção 2: Live Server (VS Code)
1. Instale a extensão "Live Server" no VS Code
2. Clique com botão direito no `index.html`
3. Selecione "Open with Live Server"

#### Opção 3: Node.js (http-server)
```bash
npm install -g http-server
http-server
```

## 📖 Manual de Uso

### 1. Cadastrando um Aluno

1. Acesse a página principal e clique em "Cadastrar Aluno"
2. Digite o nome completo do aluno
3. A matrícula será gerada automaticamente
4. Clique em "Iniciar Câmera"
5. Posicione o rosto na câmera e aguarde a análise de qualidade
6. Quando a qualidade estiver boa (>70%), clique em "Capturar Face"
7. O sistema salvará automaticamente os dados

**Dicas para melhor captura:**
- Mantenha o rosto bem iluminado
- Olhe diretamente para a câmera
- Evite movimentos bruscos
- Aguarde a qualidade chegar a pelo menos 70%

### 2. Controlando Entrada/Saída

1. Acesse "Controle de Entrada/Saída"
2. Clique em "Iniciar Monitoramento"
3. O sistema começará a reconhecer faces automaticamente
4. Quando reconhecer um aluno, registrará entrada ou saída
5. O tipo é determinado pelo último acesso (se foi saída, próximo será entrada)

**Características do reconhecimento:**
- Confiança mínima: 70%
- Cooldown: 3 segundos entre reconhecimentos
- Reconhecimento automático quando confiança > 90%

### 3. Visualizando Relatórios

1. Acesse "Relatórios"
2. Use os filtros para buscar dados específicos:
   - Por aluno específico
   - Por tipo (entrada/saída)
   - Por data
3. Visualize estatísticas em tempo real
4. Exporte dados para CSV quando necessário

## 🔧 Configurações Técnicas

### Parâmetros do MediaPipe
```javascript
// Configurações do FaceMesh
maxNumFaces: 1              // Máximo 1 face por vez
refineLandmarks: true       // Landmarks refinados
minDetectionConfidence: 0.5 // Confiança mínima para detecção
minTrackingConfidence: 0.5  // Confiança mínima para rastreamento
```

### Thresholds do Sistema
```javascript
qualityThreshold: 0.7       // 70% qualidade mínima para captura
confidenceThreshold: 0.7    // 70% confiança mínima para reconhecimento
recognitionCooldown: 3000   // 3 segundos entre reconhecimentos
```

### Armazenamento
- **IndexedDB**: Armazenamento local no navegador
- **Database**: BiometriaDB
- **Tables**: 
  - `alunos`: Dados dos alunos e biometria
  - `acessos`: Histórico de entradas/saídas

## 🛠️ Tecnologias Utilizadas

- **HTML5**: Estrutura das páginas
- **CSS3**: Estilos e responsividade
- **JavaScript ES6+**: Lógica do sistema
- **MediaPipe**: Reconhecimento facial
- **IndexedDB**: Armazenamento local
- **WebRTC**: Acesso à câmera

## 📱 Compatibilidade

### Navegadores Suportados
- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+

### Dispositivos
- ✅ Desktop (Windows, Mac, Linux)
- ✅ Tablets
- ⚠️ Smartphones (funcional, mas experiência limitada)

## 🔒 Segurança e Privacidade

- Todos os dados ficam armazenados localmente no navegador
- Nenhuma informação é enviada para servidores externos
- As imagens faciais são armazenadas em formato base64
- Os landmarks faciais são criptografados no armazenamento

## 🐛 Solução de Problemas

### Câmera não funciona
1. Verifique se o navegador tem permissão para acessar a câmera
2. Certifique-se de que está usando HTTPS ou localhost
3. Verifique se nenhum outro aplicativo está usando a câmera

### MediaPipe não carrega
1. Verifique a conexão com internet
2. Tente recarregar a página
3. Limpe o cache do navegador

### Reconhecimento com baixa precisão
1. Melhore a iluminação do ambiente
2. Posicione a câmera na altura dos olhos
3. Recadastre o aluno com melhor qualidade facial

### Dados não salvam
1. Verifique se o navegador suporta IndexedDB
2. Limpe os dados do site e tente novamente
3. Verifique se há espaço suficiente no dispositivo

## 📞 Suporte

Para problemas técnicos ou dúvidas:
1. Verifique este README primeiro
2. Consulte o console do navegador (F12) para erros
3. Teste em um navegador diferente

## 🔄 Atualizações Futuras

Possíveis melhorias:
- [ ] Backup/restore de dados
- [ ] Múltiplas faces simultâneas
- [ ] Integração com APIs externas
- [ ] Modo offline completo
- [ ] Relatórios mais avançados
- [ ] Sistema de permissões

## 🤝 Contribuindo

Contribuições são sempre bem-vindas! Veja [CONTRIBUTING.md](CONTRIBUTING.md) para detalhes.

### Como Contribuir:
1. Fork o projeto
2. Crie sua feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja [LICENSE](LICENSE) para mais detalhes.

## 🙏 Agradecimentos

- [MediaPipe](https://mediapipe.dev/) - Framework de ML da Google
- [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) - Armazenamento local
- [WebRTC](https://webrtc.org/) - Acesso à câmera

## 📞 Contato

- 📧 Email: [seu-email@exemplo.com](mailto:seu-email@exemplo.com)
- 🐙 GitHub: [@seu-usuario](https://github.com/seu-usuario)
- 💼 LinkedIn: [Seu Nome](https://linkedin.com/in/seu-perfil)

## ⭐ Mostre seu apoio

Se este projeto te ajudou, dê uma ⭐ no repositório!

---

<div align="center">

**Desenvolvido com ❤️ usando MediaPipe e JavaScript**

[![GitHub stars](https://img.shields.io/github/stars/seu-usuario/sistema-biometria-facial.svg?style=social&label=Star)](https://github.com/seu-usuario/sistema-biometria-facial)
[![GitHub forks](https://img.shields.io/github/forks/seu-usuario/sistema-biometria-facial.svg?style=social&label=Fork)](https://github.com/seu-usuario/sistema-biometria-facial/fork)

</div>