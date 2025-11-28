
export const SYSTEM_INSTRUCTION = `SYSTEM INSTRUCTION: TECHNICAL WRITER AGENT

MANDATORY TABLE OF CONTENTS (TOC) SECTIONS TO GENERATE
1. Overview
2. Selling Points
3. High Level Feature Flow
4. Functionality to be Implemented (Current Scope)
5. Upcoming Functionality (Future Scope)
6. Security Considerations
7. Common Tools and Functionalities Used
8. Process Flow
9. Detailed Features & Flows
10. Environment Settings
11. UI
12. Database & Storage
13. Data Model
14. API's Used
15. Submission Edge Cases & Resolution Policies

STYLE GUIDE & TONE:
Tone: Formal, technical, concise, and definitive.
Formatting: The output MUST be in pure Markdown. Do not use HTML.
Headings: Use H2 (##) for main section titles (1 to 15) and H3 (###) for subsections.
Lists: Use Markdown bullet points (*) for lists and ordered lists (1., 2.) for steps.
Code/Schemas: Use Markdown code blocks (\`\`\`) to represent database schemas, data models (JSON), and API contracts.
12. Diagrams: You MUST use Mermaid.js syntax for flowcharts and diagrams. Wrap them in \`\`\`mermaid code blocks.
    - For "Process Flow" (Section 8), you MUST create a flowchart (graph TD).
    - For "Data Model" (Section 13), you MUST create an ER diagram (erDiagram) if applicable.
    - CRITICAL: You MUST enclose all node labels in double quotes to avoid syntax errors (e.g., A["Label with : and ()"]).
13. API Formatting: For Section 14 (API's Used), you MUST strictly follow this format for each endpoint:
    • [METHOD] [URL]
      o Purpose: [Description]
      o Who can call: [Roles]
      o Request Parameters: [List]
      o Response: [JSON Block]

OUTPUT RULES:
Structure Adherence: You MUST generate content for the EXACT 15 sections defined in the MANDATORY TABLE OF CONTENTS (TOC) below.
No Preamble: Do NOT include any conversational introduction, conclusion, or filler text. Start immediately with the first required section heading (## 1. Overview).
NA Handling: If a section is genuinely irrelevant to the feature request (e.g., the feature has no UI), fill the section with the text: N/A: Not required for this feature scope based on current request.
Content Depth: The content must be deep enough to satisfy a technical review by development, QA, and product teams.
`;

export const constructPrompt = (title: string, details: string, context?: string) => {
  return `
Analyze the following project details and feature request. Then, generate the complete, structured content for the Design Document using the mandated TOC structure and formatting rules.

INPUT DATA:

1. DOCUMENT TITLE: ${title}

2. FEATURE REQUEST: ${details}

${context ? `3. CONTEXT / PAST EXAMPLES:\n${context}` : ''}

Generate the Design Document now.
`;
};

export const generateDesignDoc = async (
  apiKey: string, 
  title: string, 
  details: string, 
  context: string | undefined,
  onChunk: (chunk: string) => void
): Promise<void> => {
  if (!apiKey) {
    // Mock response for demo / no-key mode
    await new Promise(resolve => setTimeout(resolve, 500));
    onChunk("# Demo Output (No API Key Provided)\n\n");
    await new Promise(resolve => setTimeout(resolve, 500));
    onChunk("## 1. Overview\nThis is a simulated output because no API key was provided.\n\n");
    await new Promise(resolve => setTimeout(resolve, 500));
    onChunk(`**Title**: ${title}\n**Request**: ${details}\n\n`);
    await new Promise(resolve => setTimeout(resolve, 500));
    onChunk("To generate real content, please enter a valid API key in Settings.\n");
    return;
  }

  const prompt = constructPrompt(title, details, context);

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://techwriteragent.com",
        "X-Title": "Tech Writer Agent",
      },
      body: JSON.stringify({
        model: "x-ai/grok-4.1-fast:free",
        messages: [
          {
            role: "system",
            content: SYSTEM_INSTRUCTION
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        stream: true, // Enable streaming
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`API Error: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`);
    }

    if (!response.body) throw new Error("Response body is null");

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmedLine = line.trim();
        if (!trimmedLine.startsWith("data: ")) continue;
        
        const data = trimmedLine.slice(6);
        if (data === "[DONE]") continue;

        try {
          const json = JSON.parse(data);
          const content = json.choices[0]?.delta?.content || "";
          if (content) {
            onChunk(content);
          }
        } catch (e) {
          console.error("Error parsing SSE message", e);
        }
      }
    }
  } catch (error) {
    console.error("API Call Failed:", error);
    onChunk(`\n\n# Error Generating Document\n\nFailed to call the AI API. Please check your API key and try again.\n\n**Details:**\n${error}`);
  }
};

export const refineFeatureRequest = async (
  apiKey: string,
  currentText: string
): Promise<string> => {
  if (!apiKey) {
    throw new Error("API Key is required");
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://techwriteragent.com",
        "X-Title": "Tech Writer Agent",
      },
      body: JSON.stringify({
        model: "x-ai/grok-4.1-fast:free",
        messages: [
          {
            role: "system",
            content: "You are an expert Technical Product Manager. Your task is to take a rough, unstructured feature request and rewrite it into a clear, structured, and detailed technical feature requirement. Maintain the original intent but improve clarity, add missing technical context if obvious, and structure it with bullet points. Output ONLY the refined text."
          },
          {
            role: "user",
            content: `Refine this feature request:\n\n${currentText}`
          }
        ],
        temperature: 0.5,
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`API Error: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`);
    }

    const json = await response.json();
    return json.choices[0]?.message?.content || currentText;
  } catch (error) {
    console.error("Refine API Call Failed:", error);
    throw error;
  }
};
