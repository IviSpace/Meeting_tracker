import React, { useState } from 'react';
import { Upload, FileText, Mic, Mail, Download, Loader2, CheckCircle2, Users, X } from 'lucide-react';

export default function App() {
  const [transcriptText, setTranscriptText] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [emailList, setEmailList] = useState('');
  const [emailStatus, setEmailStatus] = useState('');
  const [processingMode, setProcessingMode] = useState('text');
  const [audioProcessing, setAudioProcessing] = useState(false);

  // OpenAI API Configuration
  const OPENAI_API_KEY = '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'; // Replace with your actual OpenAI API key
  const PROMPT_ID = 'pmpt_6914b12e79108190a09fafa212f33c85078a6e55f500fe4e';

  // Function to process transcript with OpenAI API
  const processTranscript = async (text) => {
    setLoading(true);
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4o', // or 'gpt-3.5-turbo' for faster/cheaper option
          messages: [
            {
              role: 'system',
              content: 'You are an expert at extracting action items from meeting transcripts. Return ONLY valid JSON with no markdown formatting or extra text.'
            },
            {
              role: 'user',
              content: `Extract action items from this meeting transcript. For each action item, identify the owner (person responsible) and the specific task. Return ONLY a JSON object with this exact structure, no other text or markdown:

{"actions": [{"owner": "Person Name", "task": "Description of task"}]}

If no owner is mentioned, use "Unassigned". Here's the transcript:

${text}`
            }
          ],
          temperature: 0.3,
          max_tokens: 1000
        })
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message);
      }

      const content = data.choices[0].message.content;
      
      // Extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        setActions(parsed.actions || []);
      } else {
        throw new Error('No valid JSON found in response');
      }
    } catch (error) {
      console.error('Error processing transcript:', error);
      alert(`Error processing transcript: ${error.message}\n\nPlease check your API key and try again.`);
    }
    setLoading(false);
  };

  // Handle text file upload
  const handleTextUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target.result;
        setTranscriptText(text);
      };
      reader.readAsText(file);
    }
  };

  // Handle audio file upload and convert to text using OpenAI Whisper
  const handleAudioUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setAudioFile(file);
      setAudioProcessing(true);
      
      try {
        // Create FormData for audio file
        const formData = new FormData();
        formData.append('file', file);
        formData.append('model', 'whisper-1');
        
        // Call OpenAI Whisper API for transcription
        const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`
          },
          body: formData
        });

        const data = await response.json();
        
        if (data.error) {
          throw new Error(data.error.message);
        }

        // Set the transcribed text
        setTranscriptText(data.text);
        setAudioProcessing(false);
        alert('Audio transcribed successfully! Review the text and click "Extract Action Items".');
        
      } catch (error) {
        console.error('Error processing audio:', error);
        alert(`Error processing audio file: ${error.message}\n\nMake sure your API key has access to Whisper API.`);
        setAudioProcessing(false);
      }
    }
  };

  // Process the transcript
  const handleProcess = () => {
    if (transcriptText.trim()) {
      processTranscript(transcriptText);
    } else {
      alert('Please enter or upload a transcript first');
    }
  };

  // Download results as JSON
  const handleDownload = () => {
    const dataStr = JSON.stringify({ actions }, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'meeting-actions.json';
    link.click();
  };

  // Send email (simulated - requires backend)
  const handleSendEmail = () => {
    if (!emailList.trim()) {
      alert('Please enter at least one email address');
      return;
    }
    
    // In a real app, this would call your backend API
    setEmailStatus('sending');
    setTimeout(() => {
      setEmailStatus('sent');
      alert(`Results would be sent to: ${emailList}\n\n(Note: Email functionality requires a backend server)`);
      setTimeout(() => setEmailStatus(''), 3000);
    }, 1000);
  };

  return (
    <div style={{ minHeight: '100vh', padding: '2rem' }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '2rem',
          color: 'white'
        }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            Meeting Action Tracker
          </h1>
          <p style={{ opacity: 0.9 }}>
            Extract action items from meeting transcripts with AI (Powered by OpenAI)
          </p>
        </div>

        {/* Main Content */}
        <div style={{ padding: '2rem' }}>
          {/* Mode Selection */}
          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>
              Input Mode
            </label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                onClick={() => setProcessingMode('text')}
                style={{
                  padding: '0.75rem 1.5rem',
                  borderRadius: '8px',
                  border: processingMode === 'text' ? '2px solid #667eea' : '2px solid #e5e7eb',
                  background: processingMode === 'text' ? '#ede9fe' : 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontWeight: '500'
                }}
              >
                <FileText size={20} />
                Text Transcript
              </button>
              <button
                onClick={() => setProcessingMode('audio')}
                style={{
                  padding: '0.75rem 1.5rem',
                  borderRadius: '8px',
                  border: processingMode === 'audio' ? '2px solid #667eea' : '2px solid #e5e7eb',
                  background: processingMode === 'audio' ? '#ede9fe' : 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontWeight: '500'
                }}
              >
                <Mic size={20} />
                Audio File (Whisper AI)
              </button>
            </div>
          </div>

          {/* Input Section */}
          {processingMode === 'text' ? (
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>
                Upload Transcript or Paste Text
              </label>
              <div style={{
                border: '2px dashed #d1d5db',
                borderRadius: '8px',
                padding: '1.5rem',
                marginBottom: '1rem'
              }}>
                <input
                  type="file"
                  accept=".txt,.doc,.docx"
                  onChange={handleTextUpload}
                  style={{ display: 'none' }}
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    background: '#f3f4f6',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  <Upload size={18} />
                  Upload File
                </label>
              </div>
              <textarea
                value={transcriptText}
                onChange={(e) => setTranscriptText(e.target.value)}
                placeholder="Or paste your meeting transcript here..."
                style={{
                  width: '100%',
                  minHeight: '200px',
                  padding: '1rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  fontFamily: 'inherit',
                  resize: 'vertical'
                }}
              />
            </div>
          ) : (
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>
                Upload Audio File (Supports MP3, WAV, M4A, etc.)
              </label>
              <div style={{
                border: '2px dashed #d1d5db',
                borderRadius: '8px',
                padding: '2rem',
                textAlign: 'center',
                background: '#f9fafb'
              }}>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleAudioUpload}
                  style={{ display: 'none' }}
                  id="audio-upload"
                  disabled={audioProcessing}
                />
                <label
                  htmlFor="audio-upload"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1.5rem',
                    background: audioProcessing ? '#d1d5db' : '#667eea',
                    color: 'white',
                    borderRadius: '8px',
                    cursor: audioProcessing ? 'not-allowed' : 'pointer',
                    fontWeight: '500'
                  }}
                >
                  {audioProcessing ? (
                    <>
                      <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                      Transcribing...
                    </>
                  ) : (
                    <>
                      <Mic size={20} />
                      Select Audio File
                    </>
                  )}
                </label>
                {audioFile && (
                  <p style={{ marginTop: '1rem', color: '#6b7280' }}>
                    Selected: {audioFile.name}
                  </p>
                )}
              </div>
              {transcriptText && (
                <div style={{ marginTop: '1rem' }}>
                  <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>
                    Transcribed Text (Edit if needed)
                  </label>
                  <textarea
                    value={transcriptText}
                    onChange={(e) => setTranscriptText(e.target.value)}
                    style={{
                      width: '100%',
                      minHeight: '150px',
                      padding: '1rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '0.95rem',
                      fontFamily: 'inherit',
                      resize: 'vertical'
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Process Button */}
          <button
            onClick={handleProcess}
            disabled={loading || !transcriptText.trim()}
            style={{
              width: '100%',
              padding: '1rem',
              background: loading || !transcriptText.trim() ? '#d1d5db' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: loading || !transcriptText.trim() ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              marginBottom: '2rem'
            }}
          >
            {loading ? (
              <>
                <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                Processing...
              </>
            ) : (
              <>Extract Action Items</>
            )}
          </button>

          {/* Results Section */}
          {actions.length > 0 && (
            <div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem'
              }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={24} color="#10b981" />
                  Action Items ({actions.length})
                </h2>
                <button
                  onClick={handleDownload}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#f3f4f6',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontWeight: '500'
                  }}
                >
                  <Download size={18} />
                  Download JSON
                </button>
              </div>

              {/* Actions Table */}
              <div style={{
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                overflow: 'hidden',
                marginBottom: '2rem'
              }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f9fafb' }}>
                      <th style={{
                        padding: '1rem',
                        textAlign: 'left',
                        fontWeight: '600',
                        borderBottom: '1px solid #e5e7eb',
                        width: '30%'
                      }}>
                        Owner
                      </th>
                      <th style={{
                        padding: '1rem',
                        textAlign: 'left',
                        fontWeight: '600',
                        borderBottom: '1px solid #e5e7eb'
                      }}>
                        Task
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {actions.map((action, index) => (
                      <tr key={index} style={{
                        borderBottom: index < actions.length - 1 ? '1px solid #e5e7eb' : 'none'
                      }}>
                        <td style={{
                          padding: '1rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}>
                          <Users size={16} color="#667eea" />
                          <strong>{action.owner}</strong>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          {action.task}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Email Section */}
              <div style={{
                background: '#f9fafb',
                padding: '1.5rem',
                borderRadius: '8px',
                border: '1px solid #e5e7eb'
              }}>
                <h3 style={{
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <Mail size={20} />
                  Share Results via Email
                </h3>
                <input
                  type="text"
                  value={emailList}
                  onChange={(e) => setEmailList(e.target.value)}
                  placeholder="Enter email addresses (comma-separated)"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    marginBottom: '1rem',
                    fontSize: '0.95rem'
                  }}
                />
                <button
                  onClick={handleSendEmail}
                  disabled={emailStatus === 'sending'}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: emailStatus === 'sent' ? '#10b981' : '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: emailStatus === 'sending' ? 'not-allowed' : 'pointer',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  {emailStatus === 'sending' ? (
                    <>
                      <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                      Sending...
                    </>
                  ) : emailStatus === 'sent' ? (
                    <>
                      <CheckCircle2 size={18} />
                      Sent!
                    </>
                  ) : (
                    <>
                      <Mail size={18} />
                      Send Email
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}