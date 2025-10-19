// Dashboard.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  Upload,
  Edit,
  Loader,
  CheckCircle,
  XCircle,
  ChevronLeft, ChevronRight
} from "lucide-react";
import "./DashBoard.css";
import { useLocation } from "react-router-dom";

function Dashboard() {
  const location = useLocation();
  const userName = location.state?.userName || "User";
  const userId = location.state?.userId || 1; // Get user ID from login

  // Document / upload state
  const [file, setFile] = useState(null);
  const [docId, setDocId] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showSummarizeConfirmationModal, setShowSummarizeConfirmationModal] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(""); // "", "uploading", "processing", "success", "error"
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [isDocsOpen, setIsDocsOpen] = useState(false);

  // Chat state
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const chatBodyRef = useRef(null);

  // Load conversations & documents on mount
  useEffect(() => {
    loadConversations();
    loadDocuments();
  }, []);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [activeChat?.messages]);

  // -------------------------
  // Data loading functions
  // -------------------------
  const loadConversations = async () => {
    try {
      const res = await fetch(`http://localhost:5000/conversations/101`);
      console.log('DATAAA',res);
      if (!res.ok) throw new Error("Failed to load conversations");
      const data = await res.json();
      setConversations(data);
    } catch (err) {
      console.error("Error loading conversations:", err);
    }
  };

  const loadDocuments = async () => {
    try {
      const res = await fetch(`http://localhost:5000/documents?user_id=101`);
      if (!res.ok) throw new Error("Failed to load documents");
      const data = await res.json();
      setDocuments(data);
      // Keep selectedDocument in sync if it exists in refreshed list
      if (selectedDocument) {
        const updated = data.find((d) => d.id === selectedDocument.id);
        if (updated) setSelectedDocument(updated);
      }
    } catch (err) {
      console.error("Error loading documents:", err);
    }
  };

  // -------------------------
  // Conversation / messages
  // -------------------------
  const handleConversationClick = async (conv) => {
    setActiveChat({ ...conv, messages: [] });
    try {
      const res = await fetch(`http://localhost:5000/messages/${conv.id}`);
      if (!res.ok) throw new Error("Failed to fetch messages");
      const msgs = await res.json();
      setActiveChat({ ...conv, messages: msgs });
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  const createNewTab = () => {
    const tempConversation = {
      id: null,
      title: `New Chat`,
      messages: [],
      created_at: new Date().toISOString(),
      isTemp: true,
    };
    setActiveChat(tempConversation);
  };

  // -------------------------
  // Upload handling (with status polling)
  // -------------------------
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setUploadStatus("uploading");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("user_id", userId);

    try {
      const res = await fetch("http://localhost:5000/documents/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`Upload failed ${text}`);
      }

      const data = await res.json();
      // backend might return { document_id } or { id } depending on implementation
      const newDocId = data.document_id ?? data.id ?? data.documentId;
      if (!newDocId) {
        console.warn("Upload succeeded but no document id in response", data);
        setUploadStatus("error");
        return;
      }

      setDocId(newDocId);
      setUploadStatus("processing");

      // Poll for status until processed or failed
      const pollStatus = async () => {
        try {
          const statusRes = await fetch(`http://localhost:5000/documents/${newDocId}/status`);
          if (!statusRes.ok) throw new Error("Failed to fetch status");
          const statusData = await statusRes.json();
          const status = statusData.status ?? statusData.state ?? null;

          if (status === "processed") {
            setUploadStatus("success");
            setShowUploadModal(false);
            setShowSummarizeConfirmationModal(true);
            await loadDocuments();
          } else if (status === "failed") {
            setUploadStatus("error");
            await loadDocuments();
          } else {
            // still processing
            setTimeout(pollStatus, 2500);
          }
        } catch (err) {
          console.error("Status poll error:", err);
          // Try again after small delay
          setTimeout(pollStatus, 3000);
        }
      };

      // start polling
      pollStatus();
    } catch (error) {
      console.error("Upload error:", error);
      setUploadStatus("error");
    }

    // clear file input so same file can be selected again
    event.target.value = "";
  };

  // -------------------------
  // Summarize (calls backend summarize; inserts summary into a new chat)
  // -------------------------
  const summarizeDocument = async () => {
    if (!docId) {
      alert("No document selected to summarize");
      return;
    }

    try {
      const summaryRes = await fetch(`http://localhost:5000/documents/${docId}/summarize`, {
        method: "POST",
      });

      if (!summaryRes.ok) {
        const t = await summaryRes.text().catch(() => "");
        throw new Error(`Summarize failed: ${t}`);
      }

      const summaryData = await summaryRes.json();
      // Create a new conversation and prefill the input with summary
      await createNewTab();

      // small delay to let UI show new tab before putting text into input
      setTimeout(() => {
        setInput(`Here's the summary of the document: ${summaryData.summary ?? summaryData.summary_text ?? ""}`);
      }, 300);

      setShowSummarizeConfirmationModal(false);
      // optionally load documents to ensure summary saved in db
      loadDocuments();
    } catch (err) {
      console.error("Summarize error:", err);
      alert("Failed to generate summary");
    }
  };

  // -------------------------
  // Sending messages & streaming assistant response
  // -------------------------
  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setInput("");
    setIsTyping(true);

    let currentConversation = activeChat;

    // If conversation not saved yet -> create it
    if (!activeChat || activeChat.isTemp || activeChat.id === null) {
      try {
        const res = await fetch("http://localhost:5000/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: userMessage.substring(0, 50) + (userMessage.length > 50 ? "..." : ""),
            user_id: userId,
            document_id: selectedDocument?.id || null,
          }),
        });

        if (!res.ok) throw new Error("Failed to create conversation");
        const data = await res.json();
        currentConversation = {
          id: data.conversation_id ?? data.id ?? data.conversationId,
          title: userMessage.substring(0, 50) + (userMessage.length > 50 ? "..." : ""),
          messages: [],
          created_at: new Date().toISOString(),
        };

        setConversations((prev) => [currentConversation, ...prev]);
        setActiveChat(currentConversation);
      } catch (err) {
        console.error("Error creating conversation:", err);
        alert("Failed to create conversation");
        setIsTyping(false);
        return;
      }
    }

    // Add user message to UI
    const updatedMessages = [
      ...currentConversation.messages,
      { sender: "user", text: userMessage, created_at: new Date().toISOString() },
    ];
    setActiveChat({ ...currentConversation, messages: updatedMessages });

    // Save user message to DB
    try {
      await fetch("http://localhost:5000/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversation_id: currentConversation.id,
          sender: "user",
          text: userMessage,
        }),
      });
    } catch (err) {
      console.error("Error saving message:", err);
    }

    // Add assistant placeholder
    const assistantMsg = { sender: "assistant", text: "", created_at: new Date().toISOString() };
    setActiveChat((prev) => ({
      ...prev,
      messages: [...prev.messages, assistantMsg],
    }));

    // Stream response from backend (SSE-like streaming via fetch reader)
    let accumulated = "";

    try {
      const response = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          document_id: selectedDocument?.id || null,
          conversation_id: currentConversation.id,
        }),
      });

      if (!response.ok) {
        throw new Error("Chat request failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        // chunk may contain multiple SSE lines; split safely
        const lines = chunk.split("\n").filter((line) => line.trim() !== "");

        for (const line of lines) {
          // Expecting lines like: data: {...} or data: [DONE]
          const trimmed = line.trim();
          if (trimmed === "data: [DONE]") {
            setIsTyping(false);

            // Save assistant final message to DB
            try {
              await fetch("http://localhost:5000/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  conversation_id: currentConversation.id,
                  sender: "assistant",
                  text: accumulated,
                }),
              });
            } catch (e) {
              console.warn("Failed to save assistant message:", e);
            }
            return;
          }

          if (trimmed.startsWith("data:")) {
            const jsonStr = trimmed.replace(/^data:\s*/, "");
            try {
              const data = JSON.parse(jsonStr);
              const token = data.token ?? "";
              accumulated += token;

              setActiveChat((prev) => {
                const newMessages = [...prev.messages];
                newMessages[newMessages.length - 1].text = accumulated;
                return { ...prev, messages: newMessages };
              });
            } catch (e) {
              // Not JSON? ignore
              console.warn("Failed to parse SSE data chunk:", e, jsonStr);
            }
          }
        }
      }

      // If loop ends naturally, clear typing
      setIsTyping(false);
    } catch (err) {
      console.error("Chat error:", err);
      setIsTyping(false);

      setActiveChat((prev) => {
        const newMessages = [...prev.messages];
        newMessages[newMessages.length - 1].text = "Sorry, something went wrong. Please try again.";
        return { ...prev, messages: newMessages };
      });
    }
  };

  // -------------------------
  // Logout
  // -------------------------
  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    window.location.href = "/";
  };

  // -------------------------
  // UI
  // -------------------------
  return (
    <div className="dashboard">
      {/* Top Navbar */}
      <div className="navbar">
        <div className="navbar-brand1">
          <h1>Summar<span className="sub-header1">AI</span>d</h1>
        </div>
        <div className="user-actions">
          <button onClick={() => setShowUploadModal(true)} className="upload-btn">
            <Upload size={18} />
            Upload Document
          </button>
          <span>Welcome, <b>{userName}</b></span>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="modal-overlay">
          <div className="modal-content upload-modal">
            <h3 className="modal-title">Upload Documents</h3>
            <div className="upload-area">
              {uploadStatus === "uploading" && (
                <>
                  <Loader size={48} className="upload-icon spinning" />
                  <p className="upload-text">Uploading...</p>
                </>
              )}
              {uploadStatus === "processing" && (
                <>
                  <Loader size={48} className="upload-icon spinning" />
                  <p className="upload-text">Processing and generating embeddings...</p>
                </>
              )}
              {uploadStatus === "success" && (
                <>
                  <CheckCircle size={48} className="upload-icon success" />
                  <p className="upload-text">Document uploaded successfully!</p>
                </>
              )}
              {uploadStatus === "error" && (
                <>
                  <XCircle size={48} className="upload-icon error" />
                  <p className="upload-text">Upload failed. Please try again.</p>
                </>
              )}
              {!uploadStatus && (
                <>
                  <Upload size={48} className="upload-icon" />
                  <p className="upload-text">Drop files here or click to browse</p>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="file-input"
                    id="fileInput"
                    accept=".pdf,.doc,.docx,.txt"
                  />
                  <button
                    onClick={() => document.getElementById("fileInput").click()}
                    className="browse-btn"
                  >
                    Choose Files
                  </button>
                </>
              )}
            </div>

            <div className="modal-actions">
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadStatus("");
                }}
                className="cancel-btn"
                disabled={uploadStatus === "processing"}
              >
                {uploadStatus === "processing" ? "Processing..." : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Summarize Confirmation Modal */}
      {showSummarizeConfirmationModal && (
        <div className="modal-overlay">
          <div className="modal-content upload-modal">
            <h3 className="modal-title">Ready to Summarize?</h3>
            <div className="area">
              <p>Would you like to generate a summary of the uploaded document now?</p>
              <p style={{ fontSize: "14px", color: "#666", marginTop: "10px" }}>
                This uses AI to create a concise summary of your document.
              </p>
              <p style={{ fontSize: "12px", color: "#333", marginTop: "8px" }}>
                Document ID: <b>{docId}</b>
              </p>
            </div>
            <div className="modal-actions">
              <button
                onClick={summarizeDocument}
                className="yes-btn"
                disabled={!docId}
              >
                Summarize
              </button>
              <button
                onClick={() => setShowSummarizeConfirmationModal(false)}
                className="no-btn"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      )}
      {/* No Documents Message */}
      {documents.length === 0 && (
        <div className="no-docs-overlay">
          <div className="no-docs-content">
            <p className="no-docs-text">
              <span className="no-docs-linked-first">You don’t have any active documents linked to your account.<br /></span>
              Please click on the below button to upload one.
            </p>
            <button onClick={() => setShowUploadModal(true)} className="upload-btn">
              <Upload size={18} /> Upload Document
            </button>
          </div>
        </div>
      )}

      <div className="dashboard-body">
        {/* Sidebar */}
        <div className="sidebar">
          <button className="sidebar-button" onClick={createNewTab}>
            <Edit size={18} />
            New Chat
          </button>

          {/* Document Selector */}
          {/* {documents.length > 0 && (
            <div style={{ margin: "15px 10px" }}>
              <label style={{ fontSize: "12px", color: "#666", display: "block", marginBottom: "5px" }}>
                Select Document (Optional)
              </label>
              <select
                value={selectedDocument?.id || ""}
                onChange={(e) => {
                  const doc = documents.find((d) => d.id === parseInt(e.target.value));
                  setSelectedDocument(doc || null);
                }}
                style={{
                  width: "100%",
                  padding: "8px",
                  borderRadius: "5px",
                  border: "1px solid #ddd",
                  fontSize: "14px",
                }}
              >
                <option value="">All Documents</option>
                {documents.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.title} {doc.status ? `(${doc.status})` : ""}
                  </option>
                ))}
              </select>
            </div>
          )} */}

          <h2 className="sidebar-title">History</h2>
          {conversations.map((conv) => (
            <div
              key={conv.id}
              className={`sidebar-item ${activeChat?.id === conv.id ? "active" : ""}`}
              onClick={() => handleConversationClick(conv)}
            >
              <FileText size={16} style={{ marginRight: "8px" }} />
              {conv.title}
            </div>
          ))}

          {/* <h2 className="sidebar-title" style={{ marginTop: 12 }}>Documents</h2>
          {documents.map((doc) => (
            <div
              key={doc.id}
              className={`sidebar-item ${selectedDocument?.id === doc.id ? "active" : ""}`}
              onClick={() => setSelectedDocument(doc)}
            >
              <FileText size={16} style={{ marginRight: "8px" }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {doc.title}
                </div>
                <div style={{ marginLeft: 8, textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: "#666" }}>{doc.file_type ?? ""} • {doc.file_size ? `${Math.round(doc.file_size / 1024)} KB` : ""}</div>
                  <div style={{ fontSize: 11, color: doc.status === "processed" ? "green" : "#999" }}>{doc.status}</div>
                </div>
              </div>
            </div>
          ))} */}
        </div>

        {/* Main Content */}
        <div className="main-content">
          <div className="content-area">
            {activeChat ? (
              <div className="chat-messages">
                <div className="chat-header">
                  {activeChat.title}
                  {selectedDocument && (
                    <span style={{ fontSize: "12px", color: "#666", marginLeft: "10px" }}>
                      • {selectedDocument.title} ({selectedDocument.status})
                    </span>
                  )}
                </div>
                <div className="chat-body" ref={chatBodyRef}>
                  {activeChat.messages.map((msg, i) => {
                    const isLastMessage = i === activeChat.messages.length - 1;
                    const isAssistantTyping = msg.sender === "assistant" && isLastMessage && isTyping;

                    return (
                      <div
                        key={i}
                        className={`chat-message ${msg.sender} ${isAssistantTyping ? "typing" : ""}`}
                      >
                        {msg.text || (isAssistantTyping && "●●●")}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                color: "#999",
              }}>
                <div style={{ textAlign: "center" }}>
                  <FileText size={64} style={{ marginBottom: "20px" }} />
                  <h3>No conversation selected</h3>
                  <p>Create a new chat or select one from history</p>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="chat-input-area">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                selectedDocument
                  ? `Ask anything about ${selectedDocument.title}...`
                  : "Ask anything about your documents..."
              }
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={isTyping}
            />
            <button onClick={handleSend} disabled={isTyping || !input.trim()}>
              {isTyping ? "..." : "Send"}
            </button>
          </div>
        </div>

        {/* RIGHT SIDEBAR – Collapsible Documents */}
        <div className={`right-sidebar ${isDocsOpen ? "open" : "collapsed"}`}>
          <div className="right-sidebar-header">
            <h2 className="sidebar-title">Documents</h2>
            <button
              className="toggle-btn"
              onClick={() => setIsDocsOpen(false)}
              title="Collapse"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="documents-list">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className={`sidebar-item ${selectedDocument?.id === doc.id ? "active" : ""}`}
                onClick={() => setSelectedDocument(doc)}
              >
                <FileText size={16} style={{ marginRight: "8px" }} />
                <div style={{ flex: 1 }}>
                  <div className="doc-title">{doc.title}</div>
                  <div className="doc-meta">
                    <span>{doc.file_type ?? ""}</span>
                    <span>• {doc.file_size ? `${Math.round(doc.file_size / 1024)} KB` : ""}</span>
                    <span style={{ color: doc.status === "processed" ? "green" : "#999" }}>
                      {doc.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
                    <button onClick={() => setShowUploadModal(true)} className="sidebar-button secondary">
            <Upload size={16} /> Add Document
          </button>
        </div>

        {/* COLLAPSED BUTTON (Visible only when sidebar is closed) */}
        {!isDocsOpen && (
          <button
            className="expand-btn"
            onClick={() => setIsDocsOpen(true)}
            title="Expand Documents"
          >
            <ChevronLeft size={22} />
          </button>
        )}
      </div>
    </div>
  );
}

export default Dashboard;