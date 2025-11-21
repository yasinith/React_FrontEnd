import React, { useEffect, useCallback } from 'react';
import useWebSocket from 'react-use-websocket';

function App() {
  const { sendMessage, lastJsonMessage, readyState } = useWebSocket('ws://127.0.0.1:8000/ws?session_id=default', {
    onOpen: () => console.log('Connected to MCP server'),
    shouldReconnect: () => true,
  });

  const handleMessage = useCallback((message) => {
    if (!message) return;
    const { type, message: alertMsg, question } = message;

    let response = {};
    switch (type) {
      case 'snapshot':
        response = { success: true, html: document.documentElement.outerHTML };
        break;
      case 'confirm':
        const confirmed = window.confirm(alertMsg || 'Confirm?');
        response = { confirmed };
        break;
      case 'prompt':
        const answer = window.prompt(question || 'Enter answer:');
        response = { answer: answer || '' };
        break;
      default:
        response = { error: 'Unknown type' };
    }
    sendMessage(JSON.stringify(response));
  }, [sendMessage]);

  useEffect(() => {
    if (lastJsonMessage) {
      handleMessage(lastJsonMessage);
    }
  }, [lastJsonMessage, handleMessage]);

  // Ready states: https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/readyState
  const connectionStatus = {
    0: 'Connecting...',
    1: 'Connected',
    2: 'Disconnecting...',
    3: 'Disconnected',
  }[readyState] || 'Unknown';

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Interactive Web Page (Connected to MCP Server)</h1>
      <p><strong>WebSocket Status:</strong> {connectionStatus}</p>
      <p>Open the browser console (F12) to see logs. Interact via Claude Desktop tools!</p>
      <div style={{ border: '1px solid #ccc', padding: '10px', marginTop: '10px' }}>
        <h3>Sample Page Content</h3>
        <p>This is some dummy content. The snapshot tool will capture the full HTML.</p>
        <button onClick={() => alert('Local button - not MCP controlled')}>Click Me</button>
      </div>
    </div>
  );
}

export default App;