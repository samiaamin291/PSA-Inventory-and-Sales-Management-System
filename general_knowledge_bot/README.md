# General Knowledge Chatbot

This is a local, source-aware chatbot added to PSA Inventory. It uses Qwen 3 through Ollama on your computer, the starter question-and-answer dataset in `data/questions.json`, and Wikipedia search when a question is not covered by the dataset. The chat screen is behind the app's existing sign-in.

The dataset is a small reference set, not a model and not a list of every possible question. The language model is already trained; this project connects it to the dataset and search results so it can answer questions and show sources. The initial web fallback searches Wikipedia, not the whole internet.

## Start it on Windows

1. Install [Ollama for Windows](https://ollama.com/download/windows). Ollama runs the AI model locally and does not require an AI API key.
2. Open PowerShell and download the starter model once:

   ```powershell
   ollama pull qwen3:1.7b
   ```

   This model download is about 1.4 GB. A larger model can give better answers but needs more computer memory and disk space.
3. In VS Code, open the project folder. Make sure the backend `.env` is set up for the existing app.
4. Open a terminal in the project folder and start the backend:

   ```powershell
   npm run dev:api
   ```

5. Open a second terminal in the project folder and start the website:

   ```powershell
   npm run dev:web
   ```

6. Sign in to the app and select **Knowledge AI** from the sidebar.

If dependencies have not been installed on this computer yet, run `npm install --prefix backend` and `npm install --prefix web` first.

The backend uses Ollama at `http://127.0.0.1:11434` and model `qwen3:1.7b` by default. You can change these with `OLLAMA_URL` and `OLLAMA_MODEL` in your local backend `.env`. Keep secrets in `.env`; never commit them to GitHub.

AI answers can be wrong. The assistant shows Wikipedia page links when it uses web search; check those links when accuracy matters.
