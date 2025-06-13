export class WSManager {
  constructor(url, token = null) {
    this.url = token ? `${url}?token=${token}` : url;
    this.ws = null;
  }

  connect(onMessage, onOpen, onClose, onError) {
    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      console.log("WebSocket Connected");
      if (onOpen) onOpen();
    };

    this.ws.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (onMessage) onMessage(data);
    };

    this.ws.onclose = () => {
      console.log("WebSocket Closed");
      if (onClose) onClose();
    };

    this.ws.onerror = (err) => {
      console.error("WebSocket Error", err);
      if (onError) onError(err);
    };
  }

  sendMessage(message) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  close() {
    if (this.ws) this.ws.close();
  }
}
