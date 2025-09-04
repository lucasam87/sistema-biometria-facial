/**
 * Sistema de Relatórios - Visualização de dados e estatísticas
 */

class RelatoriosSistema {
    constructor() {
        this.alunos = [];
        this.acessos = [];
        this.acessosFiltrados = [];
        
        this.initializeElements();
        this.setupEventListeners();
        this.carregarDados();
    }

    /**
     * Inicializa os elementos DOM
     */
    initializeElements() {
        // Filtros
        this.filtroAluno = document.getElementById('filtroAluno');
        this.filtroTipo = document.getElementById('filtroTipo');
        this.filtroData = document.getElementById('filtroData');
        this.aplicarFiltrosBtn = document.getElementById('aplicarFiltros');
        this.exportarBtn = document.getElementById('exportarDados');
        
        // Estatísticas
        this.totalAlunosSpan = document.getElementById('totalAlunos');
        this.acessosHojeSpan = document.getElementById('acessosHoje');
        this.entradasHojeSpan = document.getElementById('entradasHoje');
        this.saidasHojeSpan = document.getElementById('saidasHoje');
        
        // Tabelas
        this.tabelaAcessos = document.getElementById('tabelaAcessos');
        this.tabelaAlunos = document.getElementById('tabelaAlunos');
    }

    /**
     * Configura os event listeners
     */
    setupEventListeners() {
        this.aplicarFiltrosBtn.addEventListener('click', () => this.aplicarFiltros());
        this.exportarBtn.addEventListener('click', () => this.exportarCSV());
        
        // Aplicar filtros automaticamente quando mudar
        this.filtroAluno.addEventListener('change', () => this.aplicarFiltros());
        this.filtroTipo.addEventListener('change', () => this.aplicarFiltros());
        this.filtroData.addEventListener('change', () => this.aplicarFiltros());
    }

    /**
     * Carrega todos os dados do sistema
     */
    async carregarDados() {
        try {
            await Promise.all([
                this.carregarAlunos(),
                this.carregarAcessos()
            ]);
            
            this.preencherFiltroAlunos();
            this.calcularEstatisticas();
            this.aplicarFiltros();
            this.exibirTabelaAlunos();
            
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            this.mostrarErro('Erro ao carregar dados do sistema.');
        }
    }

    /**
     * Carrega alunos do IndexedDB
     */
    async carregarAlunos() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('BiometriaDB', 1);
            
            request.onerror = () => reject(request.error);
            
            request.onsuccess = () => {
                const db = request.result;
                
                if (!db.objectStoreNames.contains('alunos')) {
                    this.alunos = [];
                    resolve();
                    return;
                }
                
                const transaction = db.transaction(['alunos'], 'readonly');
                const store = transaction.objectStore('alunos');
                const getAllRequest = store.getAll();
                
                getAllRequest.onsuccess = () => {
                    this.alunos = getAllRequest.result;
                    resolve();
                };
                getAllRequest.onerror = () => reject(getAllRequest.error);
            };
        });
    }

    /**
     * Carrega acessos do IndexedDB
     */
    async carregarAcessos() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('BiometriaDB', 1);
            
            request.onerror = () => reject(request.error);
            
            request.onsuccess = () => {
                const db = request.result;
                
                if (!db.objectStoreNames.contains('acessos')) {
                    this.acessos = [];
                    resolve();
                    return;
                }
                
                const transaction = db.transaction(['acessos'], 'readonly');
                const store = transaction.objectStore('acessos');
                const getAllRequest = store.getAll();
                
                getAllRequest.onsuccess = () => {
                    this.acessos = getAllRequest.result;
                    // Ordenar por timestamp decrescente
                    this.acessos.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                    resolve();
                };
                getAllRequest.onerror = () => reject(getAllRequest.error);
            };
        });
    }

    /**
     * Preenche o filtro de alunos
     */
    preencherFiltroAlunos() {
        // Limpar opções existentes (exceto "Todos")
        while (this.filtroAluno.children.length > 1) {
            this.filtroAluno.removeChild(this.filtroAluno.lastChild);
        }
        
        // Adicionar alunos
        this.alunos.forEach(aluno => {
            const option = document.createElement('option');
            option.value = aluno.matricula;
            option.textContent = `${aluno.nome} (${aluno.matricula})`;
            this.filtroAluno.appendChild(option);
        });
    }

    /**
     * Calcula estatísticas gerais
     */
    calcularEstatisticas() {
        const hoje = new Date().toDateString();
        const acessosHoje = this.acessos.filter(acesso => 
            new Date(acesso.timestamp).toDateString() === hoje
        );
        
        const entradasHoje = acessosHoje.filter(acesso => acesso.tipo === 'entrada');
        const saidasHoje = acessosHoje.filter(acesso => acesso.tipo === 'saida');
        
        this.totalAlunosSpan.textContent = this.alunos.length;
        this.acessosHojeSpan.textContent = acessosHoje.length;
        this.entradasHojeSpan.textContent = entradasHoje.length;
        this.saidasHojeSpan.textContent = saidasHoje.length;
    }

    /**
     * Aplica filtros aos dados
     */
    aplicarFiltros() {
        let acessosFiltrados = [...this.acessos];
        
        // Filtro por aluno
        if (this.filtroAluno.value) {
            acessosFiltrados = acessosFiltrados.filter(acesso => 
                acesso.matricula === this.filtroAluno.value
            );
        }
        
        // Filtro por tipo
        if (this.filtroTipo.value) {
            acessosFiltrados = acessosFiltrados.filter(acesso => 
                acesso.tipo === this.filtroTipo.value
            );
        }
        
        // Filtro por data
        if (this.filtroData.value) {
            const dataFiltro = new Date(this.filtroData.value).toDateString();
            acessosFiltrados = acessosFiltrados.filter(acesso => 
                new Date(acesso.timestamp).toDateString() === dataFiltro
            );
        }
        
        this.acessosFiltrados = acessosFiltrados;
        this.exibirTabelaAcessos();
    }

    /**
     * Exibe a tabela de acessos
     */
    exibirTabelaAcessos() {
        if (this.acessosFiltrados.length === 0) {
            this.tabelaAcessos.innerHTML = '<p>Nenhum acesso encontrado com os filtros aplicados.</p>';
            return;
        }
        
        let html = `
            <table>
                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>Matrícula</th>
                        <th>Tipo</th>
                        <th>Data</th>
                        <th>Hora</th>
                        <th>Confiança</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        this.acessosFiltrados.forEach(acesso => {
            const data = new Date(acesso.timestamp);
            const dataFormatada = data.toLocaleDateString('pt-BR');
            const horaFormatada = data.toLocaleTimeString('pt-BR');
            const tipoClass = acesso.tipo === 'entrada' ? 'success' : 'info';
            
            html += `
                <tr>
                    <td>${acesso.nome}</td>
                    <td>${acesso.matricula}</td>
                    <td><span class="status-message status-${tipoClass}" style="padding: 4px 8px; font-size: 0.8em;">${acesso.tipo.toUpperCase()}</span></td>
                    <td>${dataFormatada}</td>
                    <td>${horaFormatada}</td>
                    <td>${acesso.confianca}%</td>
                </tr>
            `;
        });
        
        html += '</tbody></table>';
        this.tabelaAcessos.innerHTML = html;
    }

    /**
     * Exibe a tabela de alunos
     */
    exibirTabelaAlunos() {
        if (this.alunos.length === 0) {
            this.tabelaAlunos.innerHTML = '<p>Nenhum aluno cadastrado no sistema.</p>';
            return;
        }
        
        let html = `
            <table>
                <thead>
                    <tr>
                        <th>Matrícula</th>
                        <th>Nome</th>
                        <th>Data de Cadastro</th>
                        <th>Qualidade Facial</th>
                        <th>Último Acesso</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        this.alunos.forEach(aluno => {
            const dataCadastro = new Date(aluno.cadastradoEm).toLocaleString('pt-BR');
            const qualidade = Math.round(aluno.dadosFaciais.quality * 100);
            
            // Buscar último acesso
            const ultimoAcesso = this.acessos.find(acesso => acesso.matricula === aluno.matricula);
            const ultimoAcessoTexto = ultimoAcesso ? 
                new Date(ultimoAcesso.timestamp).toLocaleString('pt-BR') : 
                'Nunca acessou';
            
            html += `
                <tr>
                    <td>${aluno.matricula}</td>
                    <td>${aluno.nome}</td>
                    <td>${dataCadastro}</td>
                    <td>${qualidade}%</td>
                    <td>${ultimoAcessoTexto}</td>
                </tr>
            `;
        });
        
        html += '</tbody></table>';
        this.tabelaAlunos.innerHTML = html;
    }

    /**
     * Exporta dados para CSV
     */
    exportarCSV() {
        if (this.acessosFiltrados.length === 0) {
            alert('Nenhum dado para exportar com os filtros aplicados.');
            return;
        }
        
        // Cabeçalho do CSV
        let csv = 'Nome,Matrícula,Tipo,Data,Hora,Confiança\n';
        
        // Dados
        this.acessosFiltrados.forEach(acesso => {
            const data = new Date(acesso.timestamp);
            const dataFormatada = data.toLocaleDateString('pt-BR');
            const horaFormatada = data.toLocaleTimeString('pt-BR');
            
            csv += `"${acesso.nome}","${acesso.matricula}","${acesso.tipo}","${dataFormatada}","${horaFormatada}","${acesso.confianca}%"\n`;
        });
        
        // Criar e baixar arquivo
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `relatorio_acessos_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }

    /**
     * Mostra mensagem de erro
     */
    mostrarErro(mensagem) {
        this.tabelaAcessos.innerHTML = `<p style="color: red;">${mensagem}</p>`;
        this.tabelaAlunos.innerHTML = `<p style="color: red;">${mensagem}</p>`;
    }
}

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new RelatoriosSistema();
});