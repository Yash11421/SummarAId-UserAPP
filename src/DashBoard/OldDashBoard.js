// import React, { useState } from "react";
// import { FileText, Upload, Search, Users, Eye, Trash2, Download, Edit } from "lucide-react";
// // import "../DashBoard/DashBoard.css";
// import "./DashBoard.css"; // import chat styles
// import { useLocation } from "react-router-dom";
// import logo from "../LoginRegister/SummarAId_4.svg";

// function Dashboard() {
//   const location = useLocation();
//   const userName = location.state?.userName || "User"; // fallback if username missing
//   const [file, setFile] = useState(null);
//   const [docId, setDocId] = useState();
//   const [showUploadModal, setShowUploadModal] = useState(false);
//   const [showSummarizeConfirmationModal, setShowSummarizeConfirmationModal] = useState(false)

//   // Dummy conversations (replace later with DB)
//   const [conversations, setConversations] = useState([
//     {
//       id: 1,
//       title: "Project Summary",
//       messages: [
//         { sender: "user", text: "Summarize project doc" },
//         { sender: "assistant", text: "Here’s a short summary of project doc..." },
//       ],
//     },
//     {
//       id: 2,
//       title: "AI Research Notes",
//       messages: [
//         { sender: "user", text: "Give me insights on doc 2" },
//         { sender: "assistant", text: "Doc 2 highlights key findings in AI..." },
//       ],
//     },
//   ]);
//   const [activeChat, setActiveChat] = useState(conversations[0]);
//   const [input, setInput] = useState("");

//   // const handleSend = () => {
//   //   if (!input.trim()) return;
//   //   const updated = {
//   //     ...activeChat,
//   //     messages: [...activeChat.messages, { sender: "user", text: input }],
//   //   };
//   //   setActiveChat(updated);
//   //   setConversations(conversations.map(c => c.id === updated.id ? updated : c));
//   //   setInput("");

//   //   // Simulated assistant reply
//   //   setTimeout(() => {
//   //     const reply = {
//   //       ...updated,
//   //       messages: [...updated.messages, { sender: "assistant", text: "Dummy AI response..." }],
//   //     };
//   //     setActiveChat(reply);
//   //     setConversations(conversations.map(c => c.id === reply.id ? reply : c));
//   //   }, 800);
//   // };

//   const handleSend = async () => {
//     if (!input.trim()) return;
  
//     // Add user message first
//     const updated = {
//       ...activeChat,
//       messages: [...activeChat.messages, { sender: "user", text: input }],
//     };
//     setActiveChat(updated);
//     setConversations(conversations.map(c => c.id === updated.id ? updated : c));
    
//     const userMessage = input;
//     setInput("");
  
//     // Prepare assistant reply placeholder
//     let accumulated = "";
//     const reply = {
//       ...updated,
//       messages: [...updated.messages, { sender: "assistant", text: "" }],
//     };
//     setActiveChat(reply);
//     setConversations(conversations.map(c => c.id === reply.id ? reply : c));
  
//     // Call backend (SSE stream)
//     const response = await fetch("http://localhost:5000/chat", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ message: userMessage }),
//     });
  
//     const reader = response.body.getReader();
//     const decoder = new TextDecoder("utf-8");
  
//     while (true) {
//       const { done, value } = await reader.read();
//       if (done) break;
    
//       const chunk = decoder.decode(value, { stream: true });
//       const lines = chunk.split("\n").filter(line => line.trim() !== "");
    
//       for (const line of lines) {
//         if (line === "data: [DONE]") {
//           // Finalize by removing cursor
//           setActiveChat(prev => {
//             const newMessages = [...prev.messages];
//             newMessages[newMessages.length - 1].text = newMessages[newMessages.length - 1].text + " "; 
//             return { ...prev, messages: newMessages };
//           });
//           return;
//         }
//         if (line.startsWith("data:")) {
//           const data = JSON.parse(line.replace("data: ", ""));
//           accumulated += data.token;
    
//           setActiveChat(prev => {
//             const newMessages = [...prev.messages];
//             newMessages[newMessages.length - 1].text = accumulated;
//             return { ...prev, messages: newMessages };
//           });
//         }
//       }
//     }
    
//   };
  

//   const handleLogout = () => {
//     localStorage.removeItem("isLoggedIn");
//     window.location.href = "/";
//   };


//   const handleFileUpload = async (event) => {
//     // const files = Array.from(event.target.files);
    
//     // try {
//     //   for (const file of files) {
//     //     // Replace with your actual API call
//     //     // const formData = new FormData();
//     //     // formData.append('file', file);
//     //     // const uploadResponse = await axios.post("http://localhost:5000/documents/upload", formData);
        
//     //     // const newDoc = {
//     //     //   id: documents.length + Math.random(),
//     //     //   name: file.name,
//     //     //   size: (file.size / (1024 * 1024)).toFixed(1) + " MB",
//     //     //   uploadedBy: "current.admin",
//     //     //   uploadDate: new Date().toISOString(),
//     //     //   assignedUsers: [],
//     //     //   status: "pending"
//     //     // };
        
//     //     // setDocuments(prev => [...prev, newDoc]);
//     //     console.log("Document uploaded:");
//     //   }
//     // } catch (error) {
//     //   console.error("Error uploading documents:", error);
//     // }

//   const file = event.target.files[0];
//   if (!file) return;

//   const formData = new FormData();
//   formData.append("file", file);

//   const res = await fetch("http://localhost:5000/documents/upload", {
//     method: "POST",
//     body: formData,
//   });
//   const data = await res.json();
//   console.log('UPLOADED DATA', data)
//   setDocId(data.document_id);
//     setShowUploadModal(false);
//     // Reset file input
//     event.target.value = '';
//     setShowSummarizeConfirmationModal(true);
//   };

// // Create a new chat
// const createNewTab = () => {
//   const newConversation = {
//     id: Date.now(),
//     title: `New Chat`,
//     messages: [],
//   };

//   setConversations((prev) => [...prev, newConversation]);
//   setActiveChat(newConversation);
// };


// // Fix conversation click (pass conv instead of conv.id)
// const handleConversationClick = async (conv) => {
//   setActiveChat({ ...conv, messages: [] }); // temporary empty
//   try {
//     const res = await fetch(`http://localhost:5000/messages/${conv.id}`);
//     const msgs = await res.json();
//     setActiveChat({ ...conv, messages: msgs });
//   } catch (err) {
//     console.error("Error fetching messages:", err);
//   }
// };

// const summarizeDocument = async () => {
//   console.log('summarize document set to yes');
//       const summaryRes = await fetch(`http://localhost:5000/documents/${docId}/summarize`, {
//       method: "POST",
//     });
//     const summaryData = await summaryRes.json();
//     alert("Summary: " + summaryData.summary);
//      setShowSummarizeConfirmationModal(false);
// }


//   return (
//     <div className="dashboard">
//       {/* Top Navbar */}
//       <div className="navbar">
//                 <div className="navbar-brand1">
//                   <h1>Summar<span className="sub-header1">AI</span>d</h1>
//                 </div>  
//         <div className="user-actions">
//         <button
//             onClick={() => setShowUploadModal(true)}
//             className="upload-btn"
//           >
//             <Upload size={18} />
//             Upload Document
//           </button>
//           <span>Welcome, <b>{userName}</b></span>
//           <button className="logout-btn" onClick={handleLogout}>Logout</button>
//         </div>
//       </div>

//             {/* Upload Modal */}
//             {showUploadModal && (
//         <div className="modal-overlay">
//           <div className="modal-content upload-modal">
//             <h3 className="modal-title">Upload Documents</h3>
//             <div className="upload-area">
//               <Upload size={48} className="upload-icon" />
//               <p className="upload-text">Drop files here or click to browse</p>
//               <input
//                 type="file"
//                 multiple
//                 onChange={handleFileUpload}
//                 className="file-input"
//                 id="fileInput"
//                 accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.xls,.xlsx"
//               />
//               <button
//                 onClick={() => document.getElementById('fileInput').click()}
//                 className="browse-btn"
//               >
//                 Choose Files
//               </button>
//             </div>
//             <div className="modal-actions">
//               <button
//                 onClick={() => setShowUploadModal(false)}
//                 className="cancel-btn"
//               >
//                 Cancel
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//                   {/* Summarize User Confirmation */}
//             {showSummarizeConfirmationModal && (
//         <div className="modal-overlay">
//           <div className="modal-content upload-modal">
//             <h3 className="modal-title">Ready to Summarize?</h3>
//             <div className="area">
//               {/* <Upload size={48} className="upload-icon" /> */}
//               <p>Would you like to generate a summary of the uploaded document now?</p>
//               {/* <input
//                 type="file"
//                 multiple
//                 onChange={handleFileUpload}
//                 className="file-input"
//                 id="fileInput"
//                 accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.xls,.xlsx"
//               /> */}
//               {/* <button
//                 onClick={() => document.getElementById('fileInput').click()}
//                 className="browse-btn"
//               >
//                 Choose Files
//               </button> */}
//             </div>
//             <div className="modal-actions">
//               <button
//                 onClick={summarizeDocument}
//                 className="yes-btn"
//               >
//                 Summarize
//               </button>
//               <button
//                 onClick={() => setShowSummarizeConfirmationModal(false)}
//                 className="no-btn"
//               >
//                 Later
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
  
//       <div className="dashboard-body">
//         {/* Sidebar */}
//         <div className="sidebar">
//             <button className="sidebar-button" onClick={createNewTab}><Edit size={18} />New Chat</button>
//           <h2 className="sidebar-title">History</h2>
//           {conversations.map((conv) => (
//             <div
//               key={conv.id}
//               className={`sidebar-item ${activeChat.id === conv.id ? "active" : ""}`}
//               onClick={() => handleConversationClick(conv)}
//             >
//               {conv.title}
//             </div>
//           ))}
//         </div>
  
//         {/* Main Content */}
//         <div className="main-content">
//           {/* Scrollable Content Area */}
//           <div className="content-area">
  
//             {/* Chat Messages */}
//             <div className="chat-messages">
//               <div className="chat-header">{activeChat.title}</div>
//               {/* <div className="chat-body">
//                 {activeChat.messages.map((msg, i) => (
//                   <div
//                     key={i}
//                     className={`chat-message ${msg.sender === "user" ? "user" : "assistant"}`}
//                   >
//                     {msg.text}
//                   </div>
//                 ))}
//               </div> */}
//               <div className="chat-body">
//                 {activeChat.messages.map((msg, i) => {
//                   const isLastMessage = i === activeChat.messages.length - 1;
//                   const isAssistantTyping =
//                     msg.sender === "assistant" && isLastMessage && msg.text !== "" && !msg.text.endsWith("[DONE]");

//                   return (
//                     <div
//                       key={i}
//                       className={`chat-message ${msg.sender} ${isAssistantTyping ? "typing" : ""}`}
//                     >
//                       {msg.text}
//                     </div>
//                   );
//                 })}
//               </div>

//             </div>
//           </div>
  
//           {/* Fixed Input at Bottom */}
//           <div className="chat-input-area">
//             <input
//               type="text"
//               value={input}
//               onChange={(e) => setInput(e.target.value)}
//               placeholder="Ask anything about this document........."
//               onKeyDown={(e) => e.key === "Enter" && handleSend()}
//             />
//             <button onClick={handleSend}>Send</button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Dashboard;

// import React, { useState, useEffect, useRef } from "react";
// import { FileText, Upload, Search, Users, Eye, Trash2, Download, Edit, Loader, CheckCircle, XCircle } from "lucide-react";
// import "./DashBoard.css";
// import { useLocation } from "react-router-dom";

// function Dashboard() {
//   const location = useLocation();
//   const userName = location.state?.userName || "User";
//   const userId = location.state?.userId || 1; // Get user ID from login
  
//   const [file, setFile] = useState(null);
//   const [docId, setDocId] = useState(null);
//   const [showUploadModal, setShowUploadModal] = useState(false);
//   const [showSummarizeConfirmationModal, setShowSummarizeConfirmationModal] = useState(false);
//   const [uploadStatus, setUploadStatus] = useState(""); // "uploading", "processing", "success", "error"
//   const [documents, setDocuments] = useState([]);
//   const [selectedDocument, setSelectedDocument] = useState(null);
  
//   const [conversations, setConversations] = useState([]);
//   const [activeChat, setActiveChat] = useState(null);
//   const [input, setInput] = useState("");
//   const [isTyping, setIsTyping] = useState(false);
  
//   const chatBodyRef = useRef(null);

//   // Load conversations on mount
//   useEffect(() => {
//     loadConversations();
//     loadDocuments();
//   }, []);

//   // Auto-scroll chat to bottom
//   useEffect(() => {
//     if (chatBodyRef.current) {
//       chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
//     }
//   }, [activeChat?.messages]);

//   const loadConversations = async () => {
//     try {
//       const res = await fetch(`http://localhost:5000/conversations/${userId}`);
//       const data = await res.json();
//       setConversations(data);
      
//       // Don't auto-select if no conversations
//       // User needs to click "New Chat" to start
//     } catch (err) {
//       console.error("Error loading conversations:", err);
//     }
//   };

//   const loadDocuments = async () => {
//     try {
//       const res = await fetch(`http://localhost:5000/documents?user_id=${userId}`);
//       const data = await res.json();
//       setDocuments(data);
//     } catch (err) {
//       console.error("Error loading documents:", err);
//     }
//   };

//   const handleConversationClick = async (conv) => {
//     setActiveChat({ ...conv, messages: [] });
//     try {
//       const res = await fetch(`http://localhost:5000/messages/${conv.id}`);
//       const msgs = await res.json();
//       setActiveChat({ ...conv, messages: msgs });
//     } catch (err) {
//       console.error("Error fetching messages:", err);
//     }
//   };

//   const createNewTab = () => {
//     // Create a temporary conversation (not saved to DB yet)
//     const tempConversation = {
//       id: null, // null indicates it's not saved yet
//       title: `New Chat`,
//       messages: [],
//       created_at: new Date().toISOString(),
//       isTemp: true, // flag to indicate temporary conversation
//     };

//     setActiveChat(tempConversation);
//     // Don't add to conversations list until first message is sent
//   };

// const handleFileUpload = async (event) => {
//   const file = event.target.files[0];
//   console.log('FILESSSSSSSSSS', file)
//   if (!file) return;

//   setUploadStatus("uploading");
//   const formData = new FormData();
//   formData.append("file", file);
//   formData.append("user_id", userId);

//   try {
//     const res = await fetch("http://localhost:5000/documents/upload", {
//       method: "POST",
//       body: formData,
//     });

//     if (!res.ok) throw new Error("Upload failed");
//     const data = await res.json();
//     const newDocId = data.document_id;
//     setDocId(newDocId);
//     setUploadStatus("processing");

//     // 🕐 Poll backend every 3s until document is processed
//     const checkStatus = async () => {
//       const statusRes = await fetch(`http://localhost:5000/documents/${newDocId}/status`);
//       const statusData = await statusRes.json();

//       if (statusData.status === "processed") {
//         setUploadStatus("success");
//         setShowUploadModal(false);
//         setShowSummarizeConfirmationModal(true);
//         loadDocuments();
//       } else if (statusData.status === "failed") {
//         setUploadStatus("error");
//       } else {
//         setTimeout(checkStatus, 3000);
//       }
//     };

//     checkStatus();
//   } catch (error) {
//     console.error("Upload error:", error);
//     setUploadStatus("error");
//   }

//   event.target.value = "";
// };


//   const summarizeDocument = async () => {
//     try {
//       const summaryRes = await fetch(`http://localhost:5000/documents/${docId}/summarize`, {
//         method: "POST",
//       });
//       const summaryData = await summaryRes.json();
      
//       // Create a new chat with the summary
//       await createNewTab();
//       setTimeout(() => {
//         setInput(`Here's the summary of the document: ${summaryData.summary}`);
//       }, 500);
      
//       setShowSummarizeConfirmationModal(false);
//     } catch (err) {
//       console.error("Summarize error:", err);
//       alert("Failed to generate summary");
//     }
//   };

//   const handleSend = async () => {
//     if (!input.trim()) return;

//     const userMessage = input;
//     setInput("");
//     setIsTyping(true);

//     // Check if this is a temporary conversation (first message)
//     let currentConversation = activeChat;
    
//     if (!activeChat || activeChat.isTemp || activeChat.id === null) {
//       // Create conversation in DB on first message
//       try {
//         const res = await fetch("http://localhost:5000/conversations", {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             title: userMessage.substring(0, 50) + (userMessage.length > 50 ? "..." : ""), // Use first message as title
//             user_id: userId,
//             document_id: selectedDocument?.id || null,
//           }),
//         });
//         const data = await res.json();
        
//         currentConversation = {
//           id: data.conversation_id,
//           title: userMessage.substring(0, 50) + (userMessage.length > 50 ? "..." : ""),
//           messages: [],
//           created_at: new Date().toISOString(),
//         };

//         // Add to conversations list
//         setConversations((prev) => [currentConversation, ...prev]);
//         setActiveChat(currentConversation);
//       } catch (err) {
//         console.error("Error creating conversation:", err);
//         alert("Failed to create conversation");
//         setIsTyping(false);
//         return;
//       }
//     }

//     // Add user message to UI
//     const updatedMessages = [
//       ...currentConversation.messages,
//       { sender: "user", text: userMessage, created_at: new Date().toISOString() }
//     ];
    
//     setActiveChat({ ...currentConversation, messages: updatedMessages });

//     // Save user message to DB
//     try {
//       await fetch("http://localhost:5000/messages", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           conversation_id: currentConversation.id,
//           sender: "user",
//           text: userMessage,
//         }),
//       });
//     } catch (err) {
//       console.error("Error saving message:", err);
//     }

//     // Add assistant placeholder
//     const assistantMsg = { sender: "assistant", text: "", created_at: new Date().toISOString() };
//     setActiveChat(prev => ({
//       ...prev,
//       messages: [...prev.messages, assistantMsg]
//     }));

//     // Stream response from backend
//     let accumulated = "";
    
//     try {
//       const response = await fetch("http://localhost:5000/chat", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           message: userMessage,
//           document_id: selectedDocument?.id || null,
//           conversation_id: currentConversation.id,
//         }),
//       });

//       const reader = response.body.getReader();
//       const decoder = new TextDecoder("utf-8");

//       while (true) {
//         const { done, value } = await reader.read();
//         if (done) break;

//         const chunk = decoder.decode(value, { stream: true });
//         const lines = chunk.split("\n").filter(line => line.trim() !== "");

//         for (const line of lines) {
//           if (line === "data: [DONE]") {
//             setIsTyping(false);
            
//             // Save assistant message
//             await fetch("http://localhost:5000/messages", {
//               method: "POST",
//               headers: { "Content-Type": "application/json" },
//               body: JSON.stringify({
//                 conversation_id: currentConversation.id,
//                 sender: "assistant",
//                 text: accumulated,
//               }),
//             });
            
//             return;
//           }
          
//           if (line.startsWith("data:")) {
//             const data = JSON.parse(line.replace("data: ", ""));
//             accumulated += data.token;

//             setActiveChat(prev => {
//               const newMessages = [...prev.messages];
//               newMessages[newMessages.length - 1].text = accumulated;
//               return { ...prev, messages: newMessages };
//             });
//           }
//         }
//       }
//     } catch (err) {
//       console.error("Chat error:", err);
//       setIsTyping(false);
      
//       setActiveChat(prev => {
//         const newMessages = [...prev.messages];
//         newMessages[newMessages.length - 1].text = "Sorry, something went wrong. Please try again.";
//         return { ...prev, messages: newMessages };
//       });
//     }
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("isLoggedIn");
//     window.location.href = "/";
//   };

//   return (
//     <div className="dashboard">
//       {/* Top Navbar */}
//       <div className="navbar">
//         <div className="navbar-brand1">
//           <h1>Summar<span className="sub-header1">AI</span>d</h1>
//         </div>
//         <div className="user-actions">
//           <button onClick={() => setShowUploadModal(true)} className="upload-btn">
//             <Upload size={18} />
//             Upload Document
//           </button>
//           <span>Welcome, <b>{userName}</b></span>
//           <button className="logout-btn" onClick={handleLogout}>Logout</button>
//         </div>
//       </div>

//       {/* Upload Modal */}
//       {showUploadModal && (
//         <div className="modal-overlay">
//           <div className="modal-content upload-modal">
//             <h3 className="modal-title">Upload Documents</h3>
//             <div className="upload-area">
//               {uploadStatus === "uploading" && (
//                 <>
//                   <Loader size={48} className="upload-icon spinning" />
//                   <p className="upload-text">Uploading...</p>
//                 </>
//               )}
//               {uploadStatus === "processing" && (
//                 <>
//                   <Loader size={48} className="upload-icon spinning" />
//                   <p className="upload-text">Processing and generating embeddings...</p>
//                 </>
//               )}
//               {uploadStatus === "success" && (
//                 <>
//                   <CheckCircle size={48} className="upload-icon success" />
//                   <p className="upload-text">Document uploaded successfully!</p>
//                 </>
//               )}
//               {uploadStatus === "error" && (
//                 <>
//                   <XCircle size={48} className="upload-icon error" />
//                   <p className="upload-text">Upload failed. Please try again.</p>
//                 </>
//               )}
//               {!uploadStatus && (
//                 <>
//                   <Upload size={48} className="upload-icon" />
//                   <p className="upload-text">Drop files here or click to browse</p>
//                   <input
//                     type="file"
//                     onChange={handleFileUpload}
//                     className="file-input"
//                     id="fileInput"
//                     accept=".pdf,.doc,.docx,.txt"
//                   />
//                   <button
//                     onClick={() => document.getElementById('fileInput').click()}
//                     className="browse-btn"
//                   >
//                     Choose Files
//                   </button>
//                 </>
//               )}
//             </div>
//             <div className="modal-actions">
//               <button
//                 onClick={() => {
//                   setShowUploadModal(false);
//                   setUploadStatus("");
//                 }}
//                 className="cancel-btn"
//                 disabled={uploadStatus === "processing"}
//               >
//                 {uploadStatus === "processing" ? "Processing..." : "Close"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Summarize Confirmation Modal */}
//       {showSummarizeConfirmationModal && (
//         <div className="modal-overlay">
//           <div className="modal-content upload-modal">
//             <h3 className="modal-title">Ready to Summarize?</h3>
//             <div className="area">
//               <p>Would you like to generate a summary of the uploaded document now?</p>
//               <p style={{ fontSize: "14px", color: "#666", marginTop: "10px" }}>
//                 This uses AI to create a concise summary of your document.
//               </p>
//             </div>
//             <div className="modal-actions">
//               <button onClick={summarizeDocument} className="yes-btn">
//                 Summarize
//               </button>
//               <button onClick={() => setShowSummarizeConfirmationModal(false)} className="no-btn">
//                 Later
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       <div className="dashboard-body">
//         {/* Sidebar */}
//         <div className="sidebar">
//           <button className="sidebar-button" onClick={createNewTab}>
//             <Edit size={18} />
//             New Chat
//           </button>
          
//           {/* Document Selector */}
//           {documents.length > 0 && (
//             <div style={{ margin: "15px 10px" }}>
//               <label style={{ fontSize: "12px", color: "#666", display: "block", marginBottom: "5px" }}>
//                 Select Document (Optional)
//               </label>
//               <select 
//                 value={selectedDocument?.id || ""} 
//                 onChange={(e) => {
//                   const doc = documents.find(d => d.id === parseInt(e.target.value));
//                   setSelectedDocument(doc || null);
//                 }}
//                 style={{
//                   width: "100%",
//                   padding: "8px",
//                   borderRadius: "5px",
//                   border: "1px solid #ddd",
//                   fontSize: "14px"
//                 }}
//               >
//                 <option value="">All Documents</option>
//                 {documents.map(doc => (
//                   <option key={doc.id} value={doc.id}>
//                     {doc.title}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           )}

//           <h2 className="sidebar-title">History</h2>
//           {conversations.map((conv) => (
//             <div
//               key={conv.id}
//               className={`sidebar-item ${activeChat?.id === conv.id ? "active" : ""}`}
//               onClick={() => handleConversationClick(conv)}
//             >
//               <FileText size={16} style={{ marginRight: "8px" }} />
//               {conv.title}
//             </div>
//           ))}
//           <h2 className="sidebar-title">Documents</h2>
//           {documents.map((doc) => (
//             <div
//               key={doc.id}
//               className={`sidebar-item ${selectedDocument?.id === doc.id ? "active" : ""}`}
//               onClick={() => setSelectedDocument(doc)}
//             >
//               <FileText size={16} style={{ marginRight: "8px" }} />
//               {doc.title}
//               <span style={{
//                 fontSize: "10px",
//                 color: doc.status === "processed" ? "green" : "#999",
//                 marginLeft: "6px"
//               }}>
//                 {doc.status}
//               </span>
//             </div>
//           ))}

//         </div>

//         {/* Main Content */}
//         <div className="main-content">
//           <div className="content-area">
//             {activeChat ? (
//               <div className="chat-messages">
//                 <div className="chat-header">
//                   {activeChat.title}
//                   {selectedDocument && (
//                     <span style={{ fontSize: "12px", color: "#666", marginLeft: "10px" }}>
//                       • {selectedDocument.title}
//                     </span>
//                   )}
//                 </div>
//                 <div className="chat-body" ref={chatBodyRef}>
//                   {activeChat.messages.map((msg, i) => {
//                     const isLastMessage = i === activeChat.messages.length - 1;
//                     const isAssistantTyping = msg.sender === "assistant" && isLastMessage && isTyping;

//                     return (
//                       <div
//                         key={i}
//                         className={`chat-message ${msg.sender} ${isAssistantTyping ? "typing" : ""}`}
//                       >
//                         {msg.text || (isAssistantTyping && "●●●")}
//                       </div>
//                     );
//                   })}
//                 </div>
//               </div>
//             ) : (
//               <div style={{ 
//                 display: "flex", 
//                 alignItems: "center", 
//                 justifyContent: "center", 
//                 height: "100%",
//                 color: "#999" 
//               }}>
//                 <div style={{ textAlign: "center" }}>
//                   <FileText size={64} style={{ marginBottom: "20px" }} />
//                   <h3>No conversation selected</h3>
//                   <p>Create a new chat or select one from history</p>
//                 </div>
//               </div>
//             )}
//           </div>

//           {/* Input Area */}
//           <div className="chat-input-area">
//             <input
//               type="text"
//               value={input}
//               onChange={(e) => setInput(e.target.value)}
//               placeholder={
//                 selectedDocument 
//                   ? `Ask anything about ${selectedDocument.title}...` 
//                   : "Ask anything about your documents..."
//               }
//               onKeyDown={(e) => e.key === "Enter" && handleSend()}
//               disabled={isTyping}
//             />
//             <button onClick={handleSend} disabled={isTyping || !input.trim()}>
//               {isTyping ? "..." : "Send"}
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Dashboard;