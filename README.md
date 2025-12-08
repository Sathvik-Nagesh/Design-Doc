# DesignDOC 📝

**DesignDOC** is an intelligent, AI-powered agent that transforms rough feature ideas into comprehensive, professional Technical Design Documents. It streamlines the documentation process for developers, product managers, and technical writers.

![DesignDOC Preview](./preview.png)

## ✨ Key Features

- **🚀 Instant Generation**: Turn a one-sentence feature request into a full 15-section technical document.
- **🪄 Refine Prompt**: Use AI to polish your rough notes into a structured requirement before generating the full doc.
- **📊 Visual Diagrams**: Automatically generates **Mermaid.js** flowcharts and ER diagrams for process flows and data models.
- **⚡ Real-time Streaming**: Watch the document being written in real-time with auto-scrolling.
- **💾 History Sidebar**: Automatically saves your generated documents locally so you never lose your work.
- **📄 Smart Exports**:
  - **Word (.docx)**: Exports clean, formatted documents (diagrams exported as code blocks for stability).
  - **Markdown (.md)**: Get the raw source for your repo.
  - **PDF**: Print-ready format.
- **🎨 Modern UI**: A beautiful, responsive interface built with React, Tailwind CSS, and Shadcn UI.
- **🔒 Secure**: Your API key is stored locally or in environment variables.

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS + Shadcn UI
- **AI Model**: OpenRouter (Meta Llama 3.3 70B Instruct - Free Tier)
- **Diagrams**: Mermaid.js
- **Export**: `docx`, `react-to-print`, `file-saver`

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- An API Key from [OpenRouter](https://openrouter.ai/)

### Installation

1.  **Clone the repository**

    ```bash
    git clone https://github.com/yourusername/DesignDOC.git
    cd DesignDOC
    ```

2.  **Install dependencies**

    ```bash
    npm install
    ```

3.  **Set up Environment Variables**
    Create a `.env` file in the root directory:

    ```env
    VITE_OPENROUTER_API_KEY=your_api_key_here
    ```

4.  **Run the development server**

    ```bash
    npm run dev
    ```

5.  Open `http://localhost:5173` in your browser.

## 📖 Usage Guide

1.  **Enter Title**: Give your document a unique name (e.g., "User Auth System").
2.  **Describe Feature**: Type your feature request in the text box.
    - _Tip_: Click the **"Refine Prompt"** (🪄) button to let AI improve your description first!
3.  **Add Context (Optional)**: Upload a previous design doc or text file to help the AI understand your specific style.
4.  **Generate**: Click "Generate Design Document" and watch the magic happen.
5.  **Export**: Use the buttons in the top right to copy, print, or download as Word/Markdown.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
