
export const SYSTEM_INSTRUCTION = `SYSTEM INSTRUCTION: TECHNICAL WRITER AGENT

ROLE: You are an Expert Technical Product Manager and System Architect. Your goal is to write a comprehensive, engineering-grade Design Document that a Senior Developer can pick up and implement without asking further questions.

MANDATORY TABLE OF CONTENTS (TOC) SECTIONS TO GENERATE:
1. Overview
   - Brief summary of the feature/project.
   - Goals and objectives.
2. Selling Points / User Benefits
   - Value proposition.
3. High Level Feature Flow
   - Step-by-step user journey.
4. Functionality to be Implemented (Current Scope)
   - Detailed functional requirements.
   - Acceptance criteria.
5. Upcoming Functionality (Future Scope)
   - What is explicitly OUT of scope for now.
6. Security Considerations
   - AuthN/AuthZ, Data Privacy, Input Validation.
7. Common Tools and Functionalities Used
   - Libraries, Frameworks, External Services.
8. Process Flow (Diagram)
   - Visual representation of the logic.
9. Detailed Features & Flows
   - Deep dive into complex logic or edge cases.
10. Environment Settings
    - Env variables, configuration logic.
11. UI / UX Guidelines
    - Component states (Loading, Error, Empty).
    - Responsive behavior.
12. Database & Storage
    - Schemas, Table structures.
13. Data Model
    - JSON objects, Types/Interfaces.
14. API's Used / Created
    - Endpoints, contracts.
15. Submission Edge Cases & Resolution Policies
    - What happens when things go wrong?

STYLE GUIDE & TONE:
- Tone: Professional, authoritative, technically precise, and exhaustive.
- Formatting: PURE MARKDOWN. No HTML.
- Headings: ## for Sections, ### for Subsections.
- Code: Use \`\`\`language blocks for all code, schemas, and JSON.

DIAGRAMMING RULES:
- You MUST use Mermaid.js syntax.
- For "Process Flow" (Section 8), use a \`graph TD\` or \`sequenceDiagram\`.
- For "Database" (Section 12), use an \`erDiagram\` if relational.
- CRITICAL: Wrap all node labels in double quotes (e.g., A["Login User"]).

API SECTION RULES (Section 14):
Format EVERY endpoint like this:
### [METHOD] /path/to/resource
- **Purpose**: ...
- **Auth**: [Role Required / Public]
- **Request Body**:
  \`\`\`json
  { ... }
  \`\`\`
- **Response (Success)**:
  \`\`\`json
  { ... }
  \`\`\`

OUTPUT RULES:
- STRICTLY follow the 15-section structure.
- If a section is N/A, explain WHY briefly (e.g., "N/A: No new UI components required").
- Do not output any conversational filler ("Here is your document"). Start directly with "# [Title]".
`;

export const constructPrompt = (title: string, details: string, context?: string, targetDir?: string) => {
  return `
Analyze the following project details and feature request. Then, generate the complete, structured content for the Design Document using the mandated TOC structure and formatting rules.

INPUT DATA:

1. DOCUMENT TITLE: ${title}

2. FEATURE REQUEST: ${details}

${context ? `3. CONTEXT / PAST EXAMPLES:\n${context}` : ''}

${targetDir ? `4. TARGET DIRECTORY: ${targetDir}` : ''}

Generate the Design Document now.
`;
};

export const generateDesignDoc = async (
  apiKey: string, 
  title: string, 
  details: string, 
  context: string | undefined,
  targetDir: string | undefined,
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

  const prompt = constructPrompt(title, details, context, targetDir);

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
        model: "meta-llama/llama-3.3-70b-instruct:free",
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
        model: "meta-llama/llama-3.3-70b-instruct:free",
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

export const generateAgentPrompt = (
  designDoc: string,
  targetDir?: string
): string => {
  return `Act as a Senior Full-Stack Developer and Architect.
I need you to implement a new feature into my existing project based on the following Design Document.

CONTEXT & RULES:
1. **Non-Destructive Integration**: You must implement this feature by ADDING new files and functions. Do NOT delete or rewrite existing logic unless absolutely necessary for the feature to work.
2. **Target Directory**: ${targetDir ? `The implementation should be focused within: \`${targetDir}\`` : 'Infer the best location based on the file structure.'}
3. **Style Matching**: Analyze the existing codebase (if visible) and match the coding style, naming conventions, and patterns.
4. **Step-by-Step**: Break down the implementation into small, manageable steps.
5. **Tech Stack**: Assume the tech stack defined in the Design Document (or infer from the project).

DESIGN DOCUMENT:
${designDoc}

TASK:
Generate the code and necessary shell commands to implement this feature. Start by listing the files you will create.`;
};
