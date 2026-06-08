document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================================================
       1. CONTROLE DE ACESSIBILIDADE: FONTE E MODO ESCURO
       ========================================================================== */
    let currentFontSize = 100; // Percentual padrão
    const body = document.body;
    
    const btnIncreaseFont = document.getElementById('btn-increase-font');
    const btnDecreaseFont = document.getElementById('btn-decrease-font');
    const btnToggleDark = document.getElementById('btn-toggle-dark');

    btnIncreaseFont.addEventListener('click', () => {
        if (currentFontSize < 140) {
            currentFontSize += 10;
            document.documentElement.style.fontSize = `${currentFontSize}%`;
        }
    });

    btnDecreaseFont.addEventListener('click', () => {
        if (currentFontSize > 80) {
            currentFontSize -= 10;
            document.documentElement.style.fontSize = `${currentFontSize}%`;
        }
    });

    btnToggleDark.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
    });

    /* ==========================================================================
       2. ACESSIBILIDADE: LEITURA POR VOZ (SpeechSynthesis API)
       ========================================================================== */
    const btnSpeak = document.getElementById('btn-speak');
    const btnStopSpeak = document.getElementById('btn-stop-speak');
    let synth = window.speechSynthesis;
    let utterance = null;

    btnSpeak.addEventListener('click', () => {
        // Se já estiver falando, para antes de reiniciar
        if (synth.speaking) {
            synth.cancel();
        }

        // Seleciona exclusivamente o conteúdo principal para leitura limpa
        const mainContent = document.getElementById('conteudo-principal');
        if (!mainContent) return;

        // Limpeza simples do texto para remover redundâncias de elementos estruturais
        const textToRead = mainContent.innerText;

        utterance = new SpeechSynthesisUtterance(textToRead);
        utterance.lang = 'pt-BR';
        utterance.rate = 1.0; // Velocidade natural

        // Controle dos botões de estado da voz
        utterance.onstart = () => {
            btnSpeak.style.display = 'none';
            btnStopSpeak.style.display = 'inline-block';
        };

        utterance.onend = () => {
            btnSpeak.style.display = 'inline-block';
            btnStopSpeak.style.display = 'none';
        };

        utterance.onerror = () => {
            btnSpeak.style.display = 'inline-block';
            btnStopSpeak.style.display = 'none';
        };

        synth.speak(utterance);
    });

    btnStopSpeak.addEventListener('click', () => {
        if (synth.speaking) {
            synth.cancel();
        }
        btnSpeak.style.display = 'inline-block';
        btnStopSpeak.style.display = 'none';
    });

    // Parar a voz caso o usuário feche ou saia da aba
    window.addEventListener('beforeunload', () => {
        if (synth) synth.cancel();
    });

    /* ==========================================================================
       3. COMPONENTE ACCORDION (SEÇÕES EXPANSÍVEIS)
       ========================================================================== */
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const currentItem = header.parentElement;
            const isOpen = currentItem.classList.contains('active');

            // Opcional: Fecha outros itens abertos para comportamento Single Open
            document.querySelectorAll('.accordion-item').forEach(item => {
                item.classList.remove('active');
                item.querySelector('.accordion-header').setAttribute('aria-expanded', 'false');
            });

            if (!isOpen) {
                currentItem.classList.add('active');
                header.setAttribute('aria-expanded', 'true');
            }
        });
    });

    /* ==========================================================================
       4. INTERATIVIDADE: FORMULÁRIO DE INSCRIÇÃO DO SEMINÁRIO
       ========================================================================== */
    const seminarForm = document.getElementById('seminar-form');
    const formStatus = document.getElementById('form-status');

    seminarForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Simulação de requisição/validação de sucesso
        formStatus.style.color = 'var(--color-green-primary)';
        formStatus.textContent = 'Inscrição realizada com sucesso! Verifique seu e-mail para acessar o link do seminário.';
        
        // Reseta o formulário após envio limpo
        seminarForm.reset();

        // Limpa a mensagem após 5 segundos
        setTimeout(() => {
            formStatus.textContent = '';
        }, 6000);
    });

    /* ==========================================================================
       5. INTERATIVIDADE: ÁREA DE COMENTÁRIOS DO LEITOR
       ========================================================================== */
    const commentForm = document.getElementById('comment-form');
    const commentText = document.getElementById('comment-text');
    const commentsList = document.getElementById('comments-list');
    const commentStatus = document.getElementById('comment-status');

    commentForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const text = commentText.value.trim();
        if (text === '') return;

        // Criando elemento visual do novo comentário de forma dinâmica
        const commentItem = document.createElement('div');
        commentItem.classList.add('comment-item');

        // Captura a data/hora atual de forma limpa
        const now = new Date();
        const formattedDate = now.toLocaleDateString('pt-BR') + ' às ' + now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

        commentItem.innerHTML = `
            <div class="meta"><strong>Leitor Anônimo</strong> • Enviado em ${formattedDate}</div>
            <p>${escapeHTML(text)}</p>
        `;

        // Insere o novo comentário no topo da lista
        commentsList.insertBefore(commentItem, commentsList.firstChild);

        // Feedback visual e reset
        commentText.value = '';
        commentStatus.style.color = 'var(--color-green-primary)';
        commentStatus.textContent = 'Comentário enviado e publicado com sucesso!';

        setTimeout(() => {
            commentStatus.textContent = '';
        }, 4000);
    });

    // Função utilitária para prevenir XSS nos comentários injetados pelo usuário
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
});