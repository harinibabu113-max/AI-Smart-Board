# AI Smart Board

## Run the app locally

1. Keep `GEMINI_API_KEY` in the root `.env` file. Do not add it to frontend variables or commit it.
2. In one terminal, from the project root, start the backend:

   ```powershell
   npm start --prefix backend
   ```

3. In a second terminal, from the project root, start the frontend:

   ```powershell
   npm run dev
   ```

4. Open the local Vite URL printed by the frontend. The backend health check is available at `http://localhost:3001/api/health`.

In the board toolbar, select **AI Summarization** to create notes from text on every page. You can copy the notes or save them to **Saved Notes**. Drawings are kept unchanged; summaries use typed or transcribed lesson text.

The Gemini API key is read by the Express backend only. It is never sent to the browser. The `.gitignore` rules exclude local environment files.
