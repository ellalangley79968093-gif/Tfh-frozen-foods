import Icon from "./icon";

export default function WhatsAppHelp() {
  return <a className="tfh-whatsapp-float" href="https://wa.link/d265yg" target="_blank" rel="noopener noreferrer" aria-label="Chat with TFH customer care on WhatsApp">
    <span className="tfh-whatsapp-pulse" aria-hidden="true" />
    <span className="tfh-whatsapp-headset" aria-hidden="true"><Icon name="headset" size={24}/></span>
    <span className="tfh-whatsapp-copy"><strong>Need help?</strong><small>Chat with customer care</small></span>
  </a>;
}
