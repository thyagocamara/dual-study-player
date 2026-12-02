<div align="center">
  <img src="public/logo.svg" alt="amarelo." width="220" />
  <p>
    Player web de estudo de idiomas com legendas bilíngues sincronizadas, focado em escuta ativa e mineração de frases para o Anki. Roda <strong>100% client-side</strong> no navegador, sem backend, sem login e com suporte a uso offline.
  </p>
</div>

## Funcionalidades

- **Mídia e legendas locais:** carrega arquivos de vídeo/áudio e legendas `.srt` ou `.vtt` diretamente da máquina do usuário.
- **Mesclagem bilíngue:** alinha a legenda traduzida com a original por sobreposição de intervalos de tempo.
- **Transcrição sincronizada:** destaque da fala ativa, auto-scroll e clique em qualquer frase para pular direto ao trecho.
- **Tradução sob demanda:** oculta a tradução com desfoque (*blur*) e revela individualmente ao passar o mouse.
- **Controles de estudo:** loop por frase, pausa automática ao fim de cada fala e seletor de velocidade (`0.5x`, `0.75x`, `1x`, `1.25x`).
- **Busca na transcrição:** filtro em tempo real por trechos no texto original ou na tradução.
- **Exportação para o Anki:** seleção de frases durante o estudo e download em formato `.tsv` pronto para importação.
- **Layout responsivo:** adaptado para desktop, tablet e celular.

## Atalhos de teclado

| Tecla | Ação |
| --- | --- |
| `Espaço` | Play / Pause |
| `←` / `→` | Frase anterior / Próxima frase |
| `T` | Mostrar / ocultar tradução |
| `L` | Ativar / desativar loop na frase atual |

## Como baixar e rodar no seu computador

### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão 18 ou superior) instalado na máquina.

### Passo a passo

1. **Baixe o projeto** clonando o repositório (ou baixando o `.zip` em **Code → Download ZIP** no GitHub):
   ```bash
   git clone https://github.com/thyagocamara/dual-study-player.git
   cd dual-study-player
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Inicie o servidor local:**
   ```bash
   npm run dev
   ```

4. **Abra no navegador:** acesse o endereço exibido no terminal (por padrão, `http://localhost:5173`).

Para gerar o build de produção:
```bash
npm run build
```

## Uso rápido

1. Ao abrir a aplicação, um clipe de demonstração já vem carregado para teste imediato.
2. Para estudar com arquivos próprios, clique em **Vídeo**, **Legenda** e **Tradução** na barra superior.
3. Marque as frases desejadas com **Salvar** e clique em **Exportar Anki (.tsv)** para importar diretamente no Anki (campos separados por tabulação).

## Arquitetura e stack

- **React + Vite** para interface e gerenciamento de estado.
- **CSS puro** (Grid, Flexbox e variáveis CSS) com tema escuro de alto contraste.
- **APIs nativas do navegador:**
  - `URL.createObjectURL` e `URL.revokeObjectURL` para leitura local de mídia sem vazamento de memória.
  - `File.text()` para leitura e parsing de legendas `.srt` e `.vtt`.
  - `Blob` para geração e download do arquivo `.tsv`.

```text
src/
├── components/
│   ├── Topbar.jsx           # Cabeçalho e inputs de upload
│   ├── VideoStage.jsx       # Player de vídeo, controles de estudo e exportação
│   └── TranscriptPanel.jsx  # Busca e lista sincronizada de legendas
├── data/
│   └── mockTranscript.json  # Transcrição de demonstração
├── utils/
│   ├── parseSubtitles.js    # Parser .srt/.vtt e mesclagem bilíngue
│   └── exportAnki.js        # Geração do arquivo .tsv
├── App.jsx                  # Estado principal, sincronização e atalhos
└── index.css                # Estilos globais e responsividade
```
