/**
 * Sistema de Controle de Entrada/Saída com Reconhecimento Facial
 * Utiliza MediaPipe FaceMesh para reconhecimento em tempo real
 */

class ControleAcesso {
    constructor() {
        this.faceMesh = null;
        this.camera = null;
        this.videoElement = null;
        this.canvasElement = null;
        this.canvasCtx = null;
        this.alunosCadastrados = [];
        this.isMonitoring = false;
        this.lastRecognition = null;
        this.recognitionCooldown = 3000; // 3 segundos entre reconhecimentos
        this.confidenceThreshold = 0.7; // Limiar de confiança para reconhecimento
        
        this.initializeElements();
        this.setupEventListeners();
        this.carregarAlunos();
        this.carregarUltimosAcessos();
    }

    /**
     * Inicializa os elementos DOM
     */
    initializeElements() {
        this.videoElement = document.getElementById('videoElement');
        this.canvasElement = document.getElementById('canvasElement');
        this.canvasCtx = this.canvasElement.getContext('2d');
        
        // Elementos de controle
        this.iniciarBtn = document.getElementById('iniciarMonitoramento');
        this.pararBtn = document.getElementById('pararMonitoramento');
        this.continuarBtn = document.getElementById('continuarMonitoramento');
        
        // Elementos de status
        this.statusMessage = document.getElementById('statusMessage');
        this.statusReconhecimento = document.getElementById('statusReconhecimento');
        this.confiancaScore = document.getElementById('confiancaScore');
        this.totalAlunos = document.getElementById('totalAlunos');
        
        // Containers
        this.cameraContainer = document.getElementById('cameraContainer');
        this.resultadoContainer = document.getElementById('resultadoReconhecimento');
        this.ultimosAcessosDiv = document.getElementById('ultimosAcessos');
    }

    /**
     * Configura os event listeners
     */
    setupEventListeners() {
        this.iniciarBtn.addEventListener('click', () => this.iniciarMonitoramento());
        this.pararBtn.addEventListener('click', () => this.pararMonitoramento());
        this.continuarBtn.addEventListener('click', () => this.continuarMonitoramento());
    }

    /**
     * Carrega alunos cadastrados do IndexedDB
     */
    async carregarAlunos() {
        try {
            this.alunosCadastrados = await this.buscarAlunos();
            this.totalAlunos.textContent = this.alunosCadastrados.length;
            
            if (this.alunosCadastrados.length === 0) {
                this.showStatus('Nenhum aluno cadastrado. Cadastre alunos primeiro.', 'error');
                this.iniciarBtn.disabled = true;
            } else {
                this.showStatus(`${this.alunosCadastrados.length} aluno(s) carregado(s). Pronto para monitoramento.`, 'success');
            }
        } catch (error) {
            console.error('Erro ao carregar alunos:', error);
            this.showStatus('Erro ao carregar dados dos alunos.', 'error');
        }
    }

    /**
     * Busca alunos no IndexedDB
     */
    async buscarAlunos() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('BiometriaDB', 1);
            
            request.onerror = () => reject(request.error);
            
            request.onsuccess = () => {
                const db = request.result;
                
                if (!db.objectStoreNames.contains('alunos')) {
                    resolve([]);
                    return;
                }
                
                const transaction = db.transaction(['alunos'], 'readonly');
                const store = transaction.objectStore('alunos');
                const getAllRequest = store.getAll();
                
                getAllRequest.onsuccess = () => resolve(getAllRequest.result);
                getAllRequest.onerror = () => reject(getAllRequest.error);
            };
        });
    }

    /**
     * Inicia o monitoramento facial
     */
    async iniciarMonitoramento() {
        if (this.alunosCadastrados.length === 0) {
            this.showStatus('Nenhum aluno cadastrado para reconhecimento.', 'error');
            return;
        }

        try {
            this.showStatus('Inicializando sistema de reconhecimento...', 'info');
            
            // Inicializar MediaPipe FaceMesh
            this.faceMesh = new FaceMesh({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
                }
            });

            this.faceMesh.setOptions({
                maxNumFaces: 1,
                refineLandmarks: true,
                minDetectionConfidence: 0.7,
                minTrackingConfidence: 0.7
            });

            this.faceMesh.onResults((results) => this.onFaceMeshResults(results));

            // Inicializar câmera
            this.camera = new Camera(this.videoElement, {
                onFrame: async () => {
                    if (this.isMonitoring) {
                        await this.faceMesh.send({ image: this.videoElement });
                    }
                },
                width: 640,
                height: 480
            });

            await this.camera.start();
            
            this.isMonitoring = true;
            this.cameraContainer.style.display = 'block';
            this.iniciarBtn.disabled = true;
            this.pararBtn.disabled = false;
            
            this.showStatus('Monitoramento ativo. Aguardando reconhecimento facial.', 'success');
            this.statusReconhecimento.textContent = 'Monitorando...';
            
        } catch (error) {
            console.error('Erro ao iniciar monitoramento:', error);
            this.showStatus('Erro ao iniciar câmera. Verifique as permissões.', 'error');
        }
    }

    /**
     * Processa os resultados do MediaPipe FaceMesh
     */
    onFaceMeshResults(results) {
        if (!this.isMonitoring) return;
        
        // Limpar canvas
        this.canvasCtx.save();
        this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
        this.canvasCtx.drawImage(results.image, 0, 0, this.canvasElement.width, this.canvasElement.height);

        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
            const landmarks = results.multiFaceLandmarks[0];
            
            // Desenhar landmarks faciais
            this.drawFaceLandmarks(landmarks);
            
            // Tentar reconhecer o aluno
            this.reconhecerAluno(landmarks);
            
        } else {
            this.statusReconhecimento.textContent = 'Nenhuma face detectada';
            this.confiancaScore.textContent = '0%';
        }

        this.canvasCtx.restore();
    }

    /**
     * Desenha os landmarks faciais no canvas
     */
    drawFaceLandmarks(landmarks) {
        // Desenhar contorno do rosto em azul para monitoramento
        this.canvasCtx.strokeStyle = '#0066FF';
        this.canvasCtx.lineWidth = 2;
        this.canvasCtx.beginPath();
        
        // Contorno facial
        const faceOval = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
        
        for (let i = 0; i < faceOval.length; i++) {
            const point = landmarks[faceOval[i]];
            const x = point.x * this.canvasElement.width;
            const y = point.y * this.canvasElement.height;
            
            if (i === 0) {
                this.canvasCtx.moveTo(x, y);
            } else {
                this.canvasCtx.lineTo(x, y);
            }
        }
        this.canvasCtx.closePath();
        this.canvasCtx.stroke();
    }

    /**
     * Reconhece o aluno comparando landmarks faciais
     */
    async reconhecerAluno(landmarks) {
        // Verificar cooldown
        if (this.lastRecognition && (Date.now() - this.lastRecognition) < this.recognitionCooldown) {
            return;
        }

        let melhorMatch = null;
        let melhorConfianca = 0;

        // Comparar com todos os alunos cadastrados
        for (const aluno of this.alunosCadastrados) {
            const confianca = this.compararLandmarks(landmarks, aluno.dadosFaciais.landmarks);
            
            if (confianca > melhorConfianca && confianca > this.confidenceThreshold) {
                melhorConfianca = confianca;
                melhorMatch = aluno;
            }
        }

        this.confiancaScore.textContent = `${Math.round(melhorConfianca * 100)}%`;

        if (melhorMatch) {
            this.statusReconhecimento.textContent = `Reconhecido: ${melhorMatch.nome}`;
            
            // Registrar acesso
            await this.registrarAcesso(melhorMatch, melhorConfianca);
            this.lastRecognition = Date.now();
            
        } else {
            this.statusReconhecimento.textContent = 'Pessoa não reconhecida';
        }
    }

    /**
     * Compara landmarks faciais usando distância euclidiana
     */
    compararLandmarks(landmarks1, landmarks2) {
        if (!landmarks1 || !landmarks2 || landmarks1.length !== landmarks2.length) {
            return 0;
        }

        // Pontos-chave para comparação (olhos, nariz, boca)
        const keyPoints = [
            // Olho esquerdo
            33, 7, 163, 144, 145, 153, 154, 155, 133, 173,
            // Olho direito
            362, 382, 381, 380, 374, 373, 390, 249, 263, 466,
            // Nariz
            1, 2, 5, 4, 6, 19, 20, 94, 125, 141, 235, 236, 3, 51, 48, 115, 131, 134, 102, 49, 220, 305, 281, 363, 360, 279,
            // Boca
            61, 84, 17, 314, 405, 320, 307, 375, 321, 308, 324, 318
        ];

        let totalDistance = 0;
        let validPoints = 0;

        for (const pointIndex of keyPoints) {
            if (pointIndex < landmarks1.length && pointIndex < landmarks2.length) {
                const p1 = landmarks1[pointIndex];
                const p2 = landmarks2[pointIndex];
                
                const distance = Math.sqrt(
                    Math.pow(p1.x - p2.x, 2) + 
                    Math.pow(p1.y - p2.y, 2) + 
                    Math.pow(p1.z - p2.z, 2)
                );
                
                totalDistance += distance;
                validPoints++;
            }
        }

        if (validPoints === 0) return 0;

        // Converter distância em confiança (quanto menor a distância, maior a confiança)
        const averageDistance = totalDistance / validPoints;
        const confidence = Math.max(0, 1 - (averageDistance * 10)); // Ajustar multiplicador conforme necessário
        
        return confidence;
    }

    /**
     * Registra o acesso do aluno
     */
    async registrarAcesso(aluno, confianca) {
        try {
            // Determinar se é entrada ou saída
            const ultimoAcesso = await this.buscarUltimoAcesso(aluno.matricula);
            const tipoAcesso = (!ultimoAcesso || ultimoAcesso.tipo === 'saida') ? 'entrada' : 'saida';
            
            const acessoData = {
                matricula: aluno.matricula,
                nome: aluno.nome,
                tipo: tipoAcesso,
                confianca: Math.round(confianca * 100),
                timestamp: new Date().toISOString(),
                dataHora: new Date().toLocaleString('pt-BR')
            };

            await this.salvarAcesso(acessoData);
            
            // Pausar monitoramento e mostrar resultado
            this.isMonitoring = false;
            this.mostrarResultadoReconhecimento(acessoData);
            this.carregarUltimosAcessos();
            
        } catch (error) {
            console.error('Erro ao registrar acesso:', error);
            this.showStatus('Erro ao registrar acesso.', 'error');
        }
    }

    /**
     * Busca o último acesso de um aluno
     */
    async buscarUltimoAcesso(matricula) {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('BiometriaDB', 1);
            
            request.onerror = () => reject(request.error);
            
            request.onsuccess = () => {
                const db = request.result;
                
                if (!db.objectStoreNames.contains('acessos')) {
                    resolve(null);
                    return;
                }
                
                const transaction = db.transaction(['acessos'], 'readonly');
                const store = transaction.objectStore('acessos');
                const index = store.index('matricula');
                const getRequest = index.getAll(matricula);
                
                getRequest.onsuccess = () => {
                    const acessos = getRequest.result;
                    if (acessos.length > 0) {
                        // Ordenar por timestamp e pegar o mais recente
                        acessos.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                        resolve(acessos[0]);
                    } else {
                        resolve(null);
                    }
                };
                getRequest.onerror = () => reject(getRequest.error);
            };
        });
    }

    /**
     * Salva o acesso no IndexedDB
     */
    async salvarAcesso(acessoData) {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('BiometriaDB', 1);
            
            request.onerror = () => reject(request.error);
            
            request.onsuccess = () => {
                const db = request.result;
                const transaction = db.transaction(['acessos'], 'readwrite');
                const store = transaction.objectStore('acessos');
                
                const addRequest = store.add(acessoData);
                addRequest.onsuccess = () => resolve();
                addRequest.onerror = () => reject(addRequest.error);
            };
        });
    }

    /**
     * Mostra o resultado do reconhecimento
     */
    mostrarResultadoReconhecimento(acessoData) {
        const titulo = document.getElementById('tituloResultado');
        const dadosDiv = document.getElementById('dadosAlunoReconhecido');
        const statusDiv = document.getElementById('statusAcesso');
        
        titulo.textContent = 'Aluno Reconhecido!';
        
        dadosDiv.innerHTML = `
            <p><strong>Nome:</strong> ${acessoData.nome}</p>
            <p><strong>Matrícula:</strong> ${acessoData.matricula}</p>
            <p><strong>Confiança:</strong> ${acessoData.confianca}%</p>
            <p><strong>Data/Hora:</strong> ${acessoData.dataHora}</p>
        `;
        
        const tipoClass = acessoData.tipo === 'entrada' ? 'success' : 'info';
        const tipoTexto = acessoData.tipo === 'entrada' ? 'ENTRADA' : 'SAÍDA';
        
        statusDiv.innerHTML = `
            <div class="status-message status-${tipoClass}">
                <strong>${tipoTexto} REGISTRADA</strong>
            </div>
        `;
        
        this.resultadoContainer.style.display = 'block';
    }

    /**
     * Continua o monitoramento após reconhecimento
     */
    continuarMonitoramento() {
        this.resultadoContainer.style.display = 'none';
        this.isMonitoring = true;
        this.statusReconhecimento.textContent = 'Monitorando...';
        this.showStatus('Monitoramento retomado.', 'info');
    }

    /**
     * Para o monitoramento
     */
    pararMonitoramento() {
        this.isMonitoring = false;
        
        if (this.camera) {
            this.camera.stop();
            this.camera = null;
        }
        
        if (this.faceMesh) {
            this.faceMesh.close();
            this.faceMesh = null;
        }
        
        this.cameraContainer.style.display = 'none';
        this.resultadoContainer.style.display = 'none';
        this.iniciarBtn.disabled = false;
        this.pararBtn.disabled = true;
        
        this.showStatus('Monitoramento parado.', 'info');
    }

    /**
     * Carrega e exibe os últimos acessos
     */
    async carregarUltimosAcessos() {
        try {
            const acessos = await this.buscarUltimosAcessos(10);
            
            if (acessos.length === 0) {
                this.ultimosAcessosDiv.innerHTML = '<p>Nenhum acesso registrado ainda.</p>';
                return;
            }
            
            let html = `
                <table>
                    <thead>
                        <tr>
                            <th>Nome</th>
                            <th>Matrícula</th>
                            <th>Tipo</th>
                            <th>Data/Hora</th>
                            <th>Confiança</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            acessos.forEach(acesso => {
                const tipoClass = acesso.tipo === 'entrada' ? 'success' : 'info';
                html += `
                    <tr>
                        <td>${acesso.nome}</td>
                        <td>${acesso.matricula}</td>
                        <td><span class="status-message status-${tipoClass}" style="padding: 4px 8px; font-size: 0.8em;">${acesso.tipo.toUpperCase()}</span></td>
                        <td>${acesso.dataHora}</td>
                        <td>${acesso.confianca}%</td>
                    </tr>
                `;
            });
            
            html += '</tbody></table>';
            this.ultimosAcessosDiv.innerHTML = html;
            
        } catch (error) {
            console.error('Erro ao carregar acessos:', error);
            this.ultimosAcessosDiv.innerHTML = '<p>Erro ao carregar histórico de acessos.</p>';
        }
    }

    /**
     * Busca os últimos acessos
     */
    async buscarUltimosAcessos(limite = 10) {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('BiometriaDB', 1);
            
            request.onerror = () => reject(request.error);
            
            request.onsuccess = () => {
                const db = request.result;
                
                if (!db.objectStoreNames.contains('acessos')) {
                    resolve([]);
                    return;
                }
                
                const transaction = db.transaction(['acessos'], 'readonly');
                const store = transaction.objectStore('acessos');
                const getAllRequest = store.getAll();
                
                getAllRequest.onsuccess = () => {
                    const acessos = getAllRequest.result;
                    // Ordenar por timestamp decrescente e limitar
                    acessos.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                    resolve(acessos.slice(0, limite));
                };
                getAllRequest.onerror = () => reject(getAllRequest.error);
            };
        });
    }

    /**
     * Exibe mensagens de status
     */
    showStatus(message, type) {
        this.statusMessage.textContent = message;
        this.statusMessage.className = `status-message status-${type}`;
    }
}

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new ControleAcesso();
});